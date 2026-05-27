<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { GameService } from '../services/game.service'
import { InvoiceService } from '../services/invoice.service'
import { AuthService } from '../services/auth.service'
import type { GameModel } from '../models/game.model'
import Loading from '../components/Loading.vue'
import GameCard from '../components/GameCard.vue'

interface MediaItem {
  type: 'video' | 'image'
  src: string
  thumb: string
}

const route = useRoute()
const router = useRouter()

const game = ref<GameModel | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)

const media = ref<MediaItem[]>([])
const activeIndex = ref(0)
const playing = ref(false)
const activeMedia = computed<MediaItem | null>(() => media.value[activeIndex.value] ?? null)

function selectMedia(index: number) {
  activeIndex.value = index
  playing.value = false
}

const adding = ref(false)
const added = ref(false)
const owned = ref(false)
const addError = ref<string | null>(null)

const similar = ref<GameModel[]>([])
const similarLoading = ref(false)

async function load(id: string) {
  loading.value = true
  error.value = null
  added.value = false
  owned.value = false
  addError.value = null
  similar.value = []
  media.value = []
  activeIndex.value = 0
  playing.value = false

  try {
    game.value = (await GameService.getById(id)).data

    const gameId = game.value!.id
    const [cartRes, ownedRes] = await Promise.allSettled([
      InvoiceService.getCartGameIds(),
      InvoiceService.getOwnedIds(),
    ])
    if (cartRes.status === 'fulfilled' && cartRes.value.data.includes(gameId)) added.value = true
    if (ownedRes.status === 'fulfilled' && ownedRes.value.data.includes(gameId)) owned.value = true

    loadMedia(gameId, game.value!.background_image)
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'FAILED'
  } finally {
    loading.value = false
  }

  if (game.value) {
    similarLoading.value = true
    GameService.getSimilar(String(game.value.id))
      .then((res) => { similar.value = res.data })
      .catch(() => {})
      .finally(() => { similarLoading.value = false })
  }
}

async function loadMedia(id: number, background: string | null) {
  const [moviesRes, shotsRes] = await Promise.allSettled([
    GameService.getMovies(id),
    GameService.getScreenshots(id),
  ])

  const items: MediaItem[] = []

  if (background) {
    items.push({ type: 'image', src: background, thumb: background })
  }

  if (moviesRes.status === 'fulfilled') {
    const m = moviesRes.value.data[0]
    const src = m?.data['480'] ?? m?.data.max
    if (m && src) items.push({ type: 'video', src, thumb: m.preview || background || '' })
  }

  if (shotsRes.status === 'fulfilled') {
    for (const s of shotsRes.value.data) {
      if (s.image === background) continue
      items.push({ type: 'image', src: s.image, thumb: s.image })
    }
  }

  media.value = items
}

onMounted(() => {
  if (!AuthService.isLoggedIn()) {
    router.replace('/login')
    return
  }
  load(String(route.params.id))
})

watch(
  () => route.params.id,
  (id) => { if (typeof id === 'string') load(id) },
)

async function addToCart() {
  if (!game.value || added.value || owned.value) return
  adding.value = true
  addError.value = null
  try {
    await InvoiceService.addToCart(game.value.id)
    added.value = true
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'FAILED'
    if (msg === 'ALREADY_IN_CART') added.value = true
    else if (msg === 'ALREADY_OWNED') owned.value = true
    else addError.value = msg
  } finally {
    adding.value = false
  }
}
</script>

<template>
  <Loading v-if="loading" />
  <p v-else-if="error" class="text-red-400">Could not load game: {{ error }}</p>

  <div v-else-if="game" class="space-y-10">

    <article class="grid lg:grid-cols-[2fr_1fr] gap-6">
      <div>
        <div v-if="activeMedia" class="space-y-2">
          <div class="relative aspect-video w-full overflow-hidden rounded-lg border border-zinc-800 bg-black">
            <template v-if="activeMedia.type === 'video'">
              <video
                v-if="playing"
                :key="activeMedia.src"
                :src="activeMedia.src"
                class="absolute inset-0 h-full w-full object-contain"
                controls
                autoplay
                playsinline
              />
              <button
                v-else
                type="button"
                class="group absolute inset-0 h-full w-full"
                @click="playing = true"
              >
                <img :src="activeMedia.thumb" :alt="game.name" class="h-full w-full object-cover" />
                <span class="absolute inset-0 grid place-items-center bg-black/30 transition-colors group-hover:bg-black/40">
                  <span class="grid h-16 w-16 place-items-center rounded-full bg-black/60 text-2xl text-white">
                    ▶
                  </span>
                </span>
              </button>
            </template>
            <img
              v-else
              :src="activeMedia.src"
              :alt="game.name"
              class="absolute inset-0 h-full w-full object-cover"
            />
          </div>

          <div v-if="media.length > 1" class="flex gap-2 overflow-x-auto pb-1">
            <button
              v-for="(m, i) in media"
              :key="m.src"
              type="button"
              class="relative h-14 w-24 shrink-0 overflow-hidden rounded border transition-colors"
              :class="i === activeIndex ? 'border-emerald-500' : 'border-zinc-800 hover:border-zinc-600'"
              @click="selectMedia(i)"
            >
              <img :src="m.thumb" :alt="`${game.name} media ${i + 1}`" class="h-full w-full object-cover" />
              <span
                v-if="m.type === 'video'"
                class="absolute inset-0 grid place-items-center bg-black/40 text-white text-lg"
              >
                ▶
              </span>
            </button>
          </div>
        </div>
        <img
          v-else-if="game.background_image"
          :src="game.background_image"
          :alt="game.name"
          class="w-full rounded-lg border border-zinc-800"
        />
        <h1 class="mt-4 text-3xl font-bold">{{ game.name }}</h1>
        <div class="mt-2 text-zinc-400 text-sm flex flex-wrap gap-2">
          <span v-if="game.released">Released {{ game.released }}</span>
          <span v-if="game.metacritic !== null">• Metacritic {{ game.metacritic }}</span>
          <span>• Rating {{ game.rating }}</span>
        </div>
        <p
          v-if="game.description_raw"
          class="mt-4 whitespace-pre-line text-zinc-300 leading-relaxed"
        >
          {{ game.description_raw }}
        </p>
      </div>

      <aside class="space-y-4">
        <div class="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
          <div class="text-3xl font-bold">${{ game.price.toFixed(2) }}</div>

          <div v-if="owned" class="mt-3">
            <div class="w-full rounded bg-zinc-700 px-4 py-2 font-semibold text-zinc-300 text-center">
              Already owned ✓
            </div>
            <RouterLink
              to="/user"
              class="mt-2 block text-center text-sm text-emerald-400 hover:text-emerald-300"
            >
              View your library →
            </RouterLink>
          </div>

          <template v-else>
            <button
              class="mt-3 w-full rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 px-4 py-2 font-semibold text-white"
              :disabled="adding || added"
              @click="addToCart"
            >
              {{ adding ? 'Adding…' : added ? 'Added ✓' : 'Add to cart' }}
            </button>
            <RouterLink
              v-if="added"
              to="/cart"
              class="mt-2 block text-center text-sm text-emerald-400 hover:text-emerald-300"
            >
              View cart →
            </RouterLink>
            <p v-if="addError" class="mt-2 text-sm text-red-400">{{ addError }}</p>
          </template>
        </div>

        <div
          v-if="game.publishers?.length"
          class="rounded-lg border border-zinc-800 bg-zinc-900 p-4"
        >
          <div class="text-xs text-zinc-400 uppercase tracking-wide mb-2">
            {{ game.publishers.length === 1 ? 'Publisher' : 'Publishers' }}
          </div>
          <div class="text-zinc-200">
            {{ game.publishers.map((p) => p.name).join(', ') }}
          </div>
        </div>

        <div v-if="game.genres.length" class="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
          <div class="text-xs text-zinc-400 uppercase tracking-wide mb-2">Genres</div>
          <div class="flex flex-wrap gap-1.5">
            <span
              v-for="g in game.genres"
              :key="g.id"
              class="text-xs px-2 py-0.5 rounded bg-zinc-800 text-zinc-300"
            >
              {{ g.name }}
            </span>
          </div>
        </div>

        <div v-if="game.platforms.length" class="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
          <div class="text-xs text-zinc-400 uppercase tracking-wide mb-2">Platforms</div>
          <div class="flex flex-wrap gap-1.5">
            <span
              v-for="p in game.platforms"
              :key="p.platform.id"
              class="text-xs px-2 py-0.5 rounded bg-zinc-800 text-zinc-300"
            >
              {{ p.platform.name }}
            </span>
          </div>
        </div>
      </aside>
    </article>

    <section>
      <h2 class="text-xl font-semibold mb-4">Similar games</h2>
      <Loading v-if="similarLoading" />
      <p v-else-if="similar.length === 0" class="text-zinc-500 text-sm">No similar games found.</p>
      <div v-else class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
        <GameCard v-for="g in similar" :key="g.id" :game="g" />
      </div>
    </section>

  </div>
</template>
