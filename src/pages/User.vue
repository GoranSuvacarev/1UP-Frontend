<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { UserService } from '../services/user.service'
import { GameService } from '../services/game.service'
import { AuthService } from '../services/auth.service'
// AuthService is used only for login check; favourite genre comes from the DB.
import type { ProfileResponse, UserModel } from '../models/user.model'
import type { Gender } from '../models/auth.model'
import type { GameModel, FilterItem } from '../models/game.model'
import Loading from '../components/Loading.vue'

const router = useRouter()

const profile = ref<ProfileResponse | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)
const genres = ref<FilterItem[]>([])

const showEdit = ref(false)
const editFirst = ref('')
const editLast = ref('')
const editGenre = ref('')
const saving = ref(false)
const saveError = ref<string | null>(null)
const saveSuccess = ref(false)

function openEdit() {
  const u = profile.value?.user
  editFirst.value = u?.firstName ?? ''
  editLast.value = u?.lastName ?? ''
  editGenre.value = u?.favoriteGenre ?? ''
  saveError.value = null
  saveSuccess.value = false
  showEdit.value = true
}

async function saveDetails() {
  if (saving.value) return
  saving.value = true
  saveError.value = null
  saveSuccess.value = false
  try {
    const updated = (await UserService.updateDetails({
      firstName: editFirst.value,
      lastName: editLast.value,
      favoriteGenre: editGenre.value || null,
    })).data
    if (profile.value) profile.value.user = updated as UserModel
    saveSuccess.value = true
    showEdit.value = false
  } catch (e) {
    saveError.value = e instanceof Error ? e.message : 'FAILED'
  } finally {
    saving.value = false
  }
}

const showPwChange = ref(false)
const pwOld = ref('')
const pwNew = ref('')
const pwConfirm = ref('')
const pwSaving = ref(false)
const pwError = ref<string | null>(null)
const pwSuccess = ref(false)

function openPwChange() {
  pwOld.value = ''
  pwNew.value = ''
  pwConfirm.value = ''
  pwError.value = null
  pwSuccess.value = false
  showPwChange.value = true
}

async function savePassword() {
  if (pwSaving.value) return
  if (pwNew.value !== pwConfirm.value) {
    pwError.value = 'New passwords do not match.'
    return
  }
  if (pwNew.value.length < 6) {
    pwError.value = 'Password must be at least 6 characters.'
    return
  }
  pwSaving.value = true
  pwError.value  = null
  try {
    await UserService.updatePassword(pwOld.value, pwNew.value)
    pwSuccess.value    = true
    showPwChange.value = false
  } catch (e) {
    pwError.value = e instanceof Error ? e.message : 'FAILED'
  } finally {
    pwSaving.value = false
  }
}

const genderLabel: Record<Gender, string> = { M: 'Male', F: 'Female', O: 'Other' }

const favGenreName = computed(() => {
  const slug = profile.value?.user.favoriteGenre
  if (!slug) return null
  return genres.value.find((g) => g.slug === slug)?.name ?? slug
})

const ownedGames = computed<GameModel[]>(() => {
  if (!profile.value) return []
  const seen = new Set<number>()
  const games: GameModel[] = []
  for (const invoice of profile.value.invoices) {
    for (const item of invoice.items) {
      if (item.game && !seen.has(item.rawgGameId)) {
        seen.add(item.rawgGameId)
        games.push(item.game)
      }
    }
  }
  return games
})

function formatDate(iso: string | null): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString()
}

function invoiceTotal(inv: { items: { pricePerItem: number; count: number }[] }): number {
  return inv.items.reduce((sum, item) => sum + item.pricePerItem * item.count, 0)
}

onMounted(async () => {
  if (!AuthService.isLoggedIn()) {
    router.replace('/login')
    return
  }
  try {
    const [profileRes, genresRes] = await Promise.allSettled([
      UserService.getProfile(),
      GameService.getGenres(),
    ])
    if (profileRes.status === 'fulfilled') {
      profile.value = profileRes.value.data
    } else {
      throw profileRes.reason
    }
    if (genresRes.status === 'fulfilled') genres.value = genresRes.value.data
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'FAILED'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <Loading v-if="loading" />
  <p v-else-if="error" class="text-red-400">Could not load profile: {{ error }}</p>
  <div v-else-if="profile" class="space-y-10">

    <section>
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-2xl font-semibold">Profile</h2>
        <button
          class="text-sm px-3 py-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
          @click="openEdit"
        >
          Edit profile
        </button>
      </div>

      <div class="rounded-lg border border-zinc-800 bg-zinc-900 p-4 grid sm:grid-cols-2 gap-3">
        <div>
          <div class="text-xs text-zinc-500 uppercase tracking-wide">Name</div>
          <div>{{ profile.user.firstName }} {{ profile.user.lastName }}</div>
        </div>
        <div>
          <div class="text-xs text-zinc-500 uppercase tracking-wide">Email</div>
          <div>{{ profile.user.email }}</div>
        </div>
        <div>
          <div class="text-xs text-zinc-500 uppercase tracking-wide">Gender</div>
          <div>{{ genderLabel[profile.user.gender] }}</div>
        </div>
        <div>
          <div class="text-xs text-zinc-500 uppercase tracking-wide">Favourite genre</div>
          <div>{{ favGenreName ?? '—' }}</div>
        </div>
        <div>
          <div class="text-xs text-zinc-500 uppercase tracking-wide">Member since</div>
          <div>{{ formatDate(profile.user.createdAt) }}</div>
        </div>
      </div>

      <div v-if="showEdit" class="mt-4 rounded-lg border border-zinc-700 bg-zinc-900 p-4 space-y-3">
        <h3 class="font-semibold text-zinc-200">Edit profile</h3>

        <div class="grid sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs text-zinc-400 mb-1">First name</label>
            <input
              v-model="editFirst"
              class="w-full rounded bg-zinc-800 border border-zinc-700 px-3 py-1.5 text-sm focus:outline-none focus:border-zinc-500"
            />
          </div>
          <div>
            <label class="block text-xs text-zinc-400 mb-1">Last name</label>
            <input
              v-model="editLast"
              class="w-full rounded bg-zinc-800 border border-zinc-700 px-3 py-1.5 text-sm focus:outline-none focus:border-zinc-500"
            />
          </div>
        </div>

        <div>
          <label class="block text-xs text-zinc-400 mb-1">Favourite genre</label>
          <select
            v-model="editGenre"
            class="w-full rounded bg-zinc-800 border border-zinc-700 px-3 py-1.5 text-sm focus:outline-none focus:border-zinc-500"
          >
            <option value="">None</option>
            <option v-for="g in genres" :key="g.id" :value="g.slug">{{ g.name }}</option>
          </select>
        </div>

        <p v-if="saveError" class="text-red-400 text-sm">{{ saveError }}</p>

        <div class="flex gap-2">
          <button
            class="px-4 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-sm font-semibold text-white"
            :disabled="saving"
            @click="saveDetails"
          >
            {{ saving ? 'Saving…' : 'Save' }}
          </button>
          <button
            class="px-4 py-1.5 rounded bg-zinc-700 hover:bg-zinc-600 text-sm"
            @click="showEdit = false"
          >
            Cancel
          </button>
        </div>
      </div>
      <p v-if="saveSuccess" class="mt-2 text-sm text-emerald-400">Profile updated.</p>
      <p v-if="pwSuccess"   class="mt-2 text-sm text-emerald-400">Password changed successfully.</p>

      <div class="mt-4">
        <button
          v-if="!showPwChange"
          class="text-sm px-3 py-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
          @click="openPwChange"
        >
          Change password
        </button>

        <div v-else class="rounded-lg border border-zinc-700 bg-zinc-900 p-4 space-y-3">
          <h3 class="font-semibold text-zinc-200">Change password</h3>

          <div>
            <label class="block text-xs text-zinc-400 mb-1">Current password</label>
            <input
              v-model="pwOld"
              type="password"
              autocomplete="current-password"
              class="w-full rounded bg-zinc-800 border border-zinc-700 px-3 py-1.5 text-sm focus:outline-none focus:border-zinc-500"
            />
          </div>
          <div>
            <label class="block text-xs text-zinc-400 mb-1">New password</label>
            <input
              v-model="pwNew"
              type="password"
              autocomplete="new-password"
              class="w-full rounded bg-zinc-800 border border-zinc-700 px-3 py-1.5 text-sm focus:outline-none focus:border-zinc-500"
            />
          </div>
          <div>
            <label class="block text-xs text-zinc-400 mb-1">Confirm new password</label>
            <input
              v-model="pwConfirm"
              type="password"
              autocomplete="new-password"
              class="w-full rounded bg-zinc-800 border border-zinc-700 px-3 py-1.5 text-sm focus:outline-none focus:border-zinc-500"
            />
          </div>

          <p v-if="pwError" class="text-red-400 text-sm">{{ pwError }}</p>

          <div class="flex gap-2">
            <button
              class="px-4 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-sm font-semibold text-white"
              :disabled="pwSaving"
              @click="savePassword"
            >
              {{ pwSaving ? 'Saving…' : 'Save' }}
            </button>
            <button
              class="px-4 py-1.5 rounded bg-zinc-700 hover:bg-zinc-600 text-sm"
              @click="showPwChange = false"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </section>

    <section>
      <h3 class="text-xl font-semibold mb-4">
        Games Owned
        <span class="ml-2 text-sm font-normal text-zinc-400">({{ ownedGames.length }})</span>
      </h3>
      <p v-if="ownedGames.length === 0" class="text-zinc-400">
        No games yet.
        <RouterLink to="/" class="underline hover:text-zinc-200">Browse the store</RouterLink>.
      </p>
      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <div
          v-for="g in ownedGames"
          :key="g.id"
          class="block rounded-lg overflow-hidden bg-zinc-900 border border-zinc-800"
        >
          <div class="aspect-video bg-zinc-800 overflow-hidden relative">
            <img
              v-if="g.background_image"
              :src="g.background_image"
              :alt="g.name"
              class="w-full h-full object-cover"
              loading="lazy"
            />
            <span class="absolute top-2 right-2 text-xs px-2 py-0.5 rounded bg-emerald-700/80 text-emerald-100 font-medium">
              Owned
            </span>
          </div>
          <div class="p-3">
            <div class="flex items-start justify-between gap-2">
              <h3 class="font-semibold text-zinc-100 line-clamp-2">{{ g.name }}</h3>
              <span
                v-if="g.metacritic !== null"
                class="shrink-0 text-xs px-1.5 py-0.5 rounded bg-emerald-900/40 text-emerald-300 border border-emerald-800/60"
              >
                {{ g.metacritic }}
              </span>
            </div>
            <div class="mt-1 text-zinc-400 text-xs">
              {{ g.genres.slice(0, 2).map((genre) => genre.name).join(' • ') }}
            </div>
            <button
              class="mt-3 w-full flex items-center justify-center gap-1.5 rounded bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-200 cursor-default"
              tabindex="-1"
            >
              ↓ Download
            </button>
          </div>
        </div>
      </div>
    </section>

    <section>
      <h3 class="text-xl font-semibold mb-4">Order history</h3>
      <p v-if="profile.invoices.length === 0" class="text-zinc-400">
        No orders yet.
        <RouterLink to="/" class="underline hover:text-zinc-200">Browse games</RouterLink>.
      </p>
      <ul v-else class="space-y-3">
        <RouterLink
          v-for="inv in profile.invoices"
          :key="inv.invoiceId"
          :to="`/invoice/${inv.invoiceId}`"
          class="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900 p-4 hover:border-zinc-600"
        >
          <div>
            <div class="font-semibold">Order #{{ inv.pursCounter ?? inv.invoiceId }}</div>
            <div class="text-zinc-400 text-sm">
              {{ formatDate(inv.pursTime) }} · {{ inv.items.length }}
              item{{ inv.items.length === 1 ? '' : 's' }}
            </div>
          </div>
          <div class="font-bold tabular-nums">${{ invoiceTotal(inv).toFixed(2) }}</div>
        </RouterLink>
      </ul>
    </section>

  </div>
</template>
