<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { UserService } from '../services/user.service'
import { GameService } from '../services/game.service'
import type { Gender } from '../models/auth.model'
import type { FilterItem } from '../models/game.model'

const router = useRouter()
const firstName = ref('')
const lastName = ref('')
const gender = ref<Gender>('M')
const favoriteGenre = ref('')
const email = ref('')
const password = ref('')
const submitting = ref(false)
const error = ref<string | null>(null)
const genres = ref<FilterItem[]>([])

onMounted(async () => {
  try {
    genres.value = (await GameService.getGenres()).data
  } catch {}
})

async function submit() {
  if (submitting.value) return
  submitting.value = true
  error.value = null
  try {
    await UserService.signup({
      firstName: firstName.value,
      lastName: lastName.value,
      gender: gender.value,
      email: email.value,
      password: password.value,
      favoriteGenre: favoriteGenre.value || null,
    })
    await UserService.login({ email: email.value, password: password.value })
    router.replace('/')
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'SIGNUP_FAILED'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="max-w-md mx-auto">
    <h2 class="text-2xl font-semibold mb-4">Create account</h2>
    <form class="space-y-3" @submit.prevent="submit">
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="block text-sm text-zinc-400 mb-1">First name</label>
          <input
            v-model="firstName"
            required
            class="w-full rounded bg-zinc-900 border border-zinc-800 px-3 py-2 focus:outline-none focus:border-zinc-500"
          />
        </div>
        <div>
          <label class="block text-sm text-zinc-400 mb-1">Last name</label>
          <input
            v-model="lastName"
            required
            class="w-full rounded bg-zinc-900 border border-zinc-800 px-3 py-2 focus:outline-none focus:border-zinc-500"
          />
        </div>
      </div>
      <div>
        <label class="block text-sm text-zinc-400 mb-1">Gender</label>
        <select
          v-model="gender"
          class="w-full rounded bg-zinc-900 border border-zinc-800 px-3 py-2 focus:outline-none focus:border-zinc-500"
        >
          <option value="M">Male</option>
          <option value="F">Female</option>
          <option value="O">Other</option>
        </select>
      </div>
      <div>
        <label class="block text-sm text-zinc-400 mb-1">Favourite genre <span class="text-zinc-600">(optional)</span></label>
        <select
          v-model="favoriteGenre"
          class="w-full rounded bg-zinc-900 border border-zinc-800 px-3 py-2 focus:outline-none focus:border-zinc-500"
        >
          <option value="">No preference</option>
          <option v-for="g in genres" :key="g.id" :value="g.slug">{{ g.name }}</option>
        </select>
      </div>
      <div>
        <label class="block text-sm text-zinc-400 mb-1">Email</label>
        <input
          v-model="email"
          type="email"
          required
          autocomplete="email"
          class="w-full rounded bg-zinc-900 border border-zinc-800 px-3 py-2 focus:outline-none focus:border-zinc-500"
        />
      </div>
      <div>
        <label class="block text-sm text-zinc-400 mb-1">Password</label>
        <input
          v-model="password"
          type="password"
          required
          minlength="6"
          autocomplete="new-password"
          class="w-full rounded bg-zinc-900 border border-zinc-800 px-3 py-2 focus:outline-none focus:border-zinc-500"
        />
      </div>
      <p v-if="error" class="text-red-400 text-sm">{{ error }}</p>
      <button
        type="submit"
        :disabled="submitting"
        class="w-full rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 py-2 font-semibold text-white"
      >
        {{ submitting ? 'Creating account…' : 'Create account' }}
      </button>
    </form>
    <p class="mt-4 text-sm text-zinc-400">
      Already have an account?
      <RouterLink to="/login" class="text-emerald-400 hover:underline">Sign in</RouterLink>
    </p>
  </div>
</template>
