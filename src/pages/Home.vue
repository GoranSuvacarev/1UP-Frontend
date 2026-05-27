<script setup lang="ts">
import { onMounted, ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { GameService, type GameFilters } from '../services/game.service'
import { UserService } from '../services/user.service'
import { AuthService } from '../services/auth.service'
import type { GameModel, FilterItem } from '../models/game.model'
import Loading from '../components/Loading.vue'
import GameCard from '../components/GameCard.vue'

const PAGE_SIZE = 20
const MAX_PAGES = 10

const router = useRouter()

const search = ref('')
const genreSlug = ref('')
const platformId = ref('')
const page = ref(1)

const favGenreSlug = ref<string | null>(null)
const useFavGenre = ref(false)

const favGenreName = computed(() => {
  if (!favGenreSlug.value) return null
  return genres.value.find((g) => g.slug === favGenreSlug.value)?.name ?? favGenreSlug.value
})

function onFavGenreToggle() {
  genreSlug.value = useFavGenre.value ? (favGenreSlug.value ?? '') : ''
}

watch(genreSlug, (val) => {
  if (useFavGenre.value && val !== favGenreSlug.value) {
    useFavGenre.value = false
  }
})

const games = ref<GameModel[]>([])
const totalCount = ref(0)
const genres = ref<FilterItem[]>([])
const platforms = ref<FilterItem[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

const totalPages = computed(() =>
  Math.min(Math.max(1, Math.ceil(totalCount.value / PAGE_SIZE)), MAX_PAGES)
)

const pageWindow = computed(() => {
  const total = totalPages.value
  const cur = page.value
  const radius = 2
  const start = Math.max(1, Math.min(cur - radius, total - radius * 2))
  const end = Math.min(total, start + radius * 2)
  const pages: number[] = []
  for (let p = start; p <= end; p++) pages.push(p)
  return pages
})

function hasFilters() {
  return search.value || genreSlug.value || platformId.value
}

function clearFilters() {
  search.value = ''
  genreSlug.value = ''
  platformId.value = ''
  page.value = 1
}

async function loadGames() {
  loading.value = true
  error.value = null
  try {
    const filters: GameFilters = {
      page: page.value,
      page_size: PAGE_SIZE,
    }
    if (search.value) filters.search = search.value
    if (genreSlug.value) filters.genres = genreSlug.value
    if (platformId.value) filters.platforms = platformId.value

    const res = (await GameService.getAllGames(filters)).data
    games.value = res.results
    totalCount.value = res.count
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'FAILED'
  } finally {
    loading.value = false
  }
}

let searchTimer: ReturnType<typeof setTimeout> | null = null

function onSearchInput() {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    page.value = 1
    loadGames()
  }, 400)
}

function clearSearch() {
  if (searchTimer) clearTimeout(searchTimer)
  search.value = ''
  page.value = 1
  loadGames()
}

watch([genreSlug, platformId], () => {
  page.value = 1
  loadGames()
})

function goTo(p: number) {
  page.value = p
  loadGames()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(async () => {
  if (!AuthService.isLoggedIn()) {
    router.replace('/login')
    return
  }

  const [genreRes, platformRes, meRes] = await Promise.allSettled([
    GameService.getGenres(),
    GameService.getPlatforms(),
    UserService.getMe(),
  ])
  if (genreRes.status === 'fulfilled') genres.value = genreRes.value.data
  if (platformRes.status === 'fulfilled') platforms.value = platformRes.value.data
  if (meRes.status === 'fulfilled') {
    favGenreSlug.value = meRes.value.data.favoriteGenre
  }

  await loadGames()
})
</script>

<template>
  <div class="mb-5 space-y-3">
    <div class="flex flex-wrap gap-2 items-end">
      <div class="flex-1 min-w-48">
        <label class="block text-xs text-zinc-400 mb-1">Search</label>
        <div class="relative">
          <input
            v-model="search"
            type="search"
            placeholder="Game title…"
            class="w-full rounded bg-zinc-900 border border-zinc-800 px-3 py-1.5 pr-8 text-sm focus:outline-none focus:border-zinc-500 [&::-webkit-search-cancel-button]:hidden"
            @input="onSearchInput"
          />
          <button
            v-if="search"
            type="button"
            class="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200"
            aria-label="Clear search"
            @click="clearSearch"
          >
            ✕
          </button>
        </div>
      </div>

      <div class="min-w-36">
        <label class="block text-xs text-zinc-400 mb-1">Genre</label>
        <select
          v-model="genreSlug"
          class="w-full rounded bg-zinc-900 border border-zinc-800 px-3 py-1.5 text-sm focus:outline-none focus:border-zinc-500"
        >
          <option value="">All genres</option>
          <option v-for="g in genres" :key="g.id" :value="g.slug">{{ g.name }}</option>
        </select>
      </div>

      <div class="min-w-36">
        <label class="block text-xs text-zinc-400 mb-1">Platform</label>
        <select
          v-model="platformId"
          class="w-full rounded bg-zinc-900 border border-zinc-800 px-3 py-1.5 text-sm focus:outline-none focus:border-zinc-500"
        >
          <option value="">All platforms</option>
          <option v-for="p in platforms" :key="p.id" :value="String(p.id)">{{ p.name }}</option>
        </select>
      </div>

      <button
        v-if="hasFilters()"
        class="self-end px-3 py-1.5 rounded text-sm bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
        @click="clearFilters"
      >
        Clear
      </button>
    </div>

    <div v-if="favGenreSlug" class="flex items-center gap-2">
      <input
        id="fav-genre-cb"
        v-model="useFavGenre"
        type="checkbox"
        class="accent-emerald-500 h-4 w-4 cursor-pointer"
        @change="onFavGenreToggle"
      />
      <label for="fav-genre-cb" class="text-sm text-zinc-300 cursor-pointer select-none">
        Show only my favourite genre
        <span class="text-zinc-500">({{ favGenreName }})</span>
      </label>
    </div>

    <p v-if="!loading && !error" class="text-xs text-zinc-500">
      {{ totalCount.toLocaleString() }} game{{ totalCount === 1 ? '' : 's' }} found
    </p>
  </div>

  <Loading v-if="loading" />
  <p v-else-if="error" class="text-red-400">Could not load games: {{ error }}</p>
  <p v-else-if="games.length === 0" class="text-zinc-400">
    No games match your filters.
    <button class="underline hover:text-zinc-200" @click="clearFilters">Clear filters</button>
  </p>
  <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
    <GameCard v-for="g in games" :key="g.id" :game="g" />
  </div>

  <div v-if="!loading && !error && totalPages > 1" class="mt-8 flex items-center justify-center gap-2 flex-wrap">
    <button
      class="px-3 py-1.5 rounded bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 text-sm"
      :disabled="page <= 1"
      @click="goTo(page - 1)"
    >
      ← Prev
    </button>

    <template v-if="(pageWindow.at(0) ?? 1) > 1">
      <button class="w-8 h-8 rounded text-sm bg-zinc-800 hover:bg-zinc-700" @click="goTo(1)">1</button>
      <span v-if="(pageWindow.at(0) ?? 1) > 2" class="text-zinc-500 text-sm px-1">…</span>
    </template>

    <button
      v-for="p in pageWindow"
      :key="p"
      class="w-8 h-8 rounded text-sm"
      :class="p === page ? 'bg-emerald-600 text-white font-semibold' : 'bg-zinc-800 hover:bg-zinc-700'"
      @click="goTo(p)"
    >{{ p }}</button>

    <template v-if="(pageWindow.at(-1) ?? totalPages) < totalPages">
      <span v-if="(pageWindow.at(-1) ?? totalPages) < totalPages - 1" class="text-zinc-500 text-sm px-1">…</span>
      <button class="w-8 h-8 rounded text-sm bg-zinc-800 hover:bg-zinc-700" @click="goTo(totalPages)">
        {{ totalPages }}
      </button>
    </template>

    <button
      class="px-3 py-1.5 rounded bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 text-sm"
      :disabled="page >= totalPages"
      @click="goTo(page + 1)"
    >
      Next →
    </button>
  </div>
</template>
