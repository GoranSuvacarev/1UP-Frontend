<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { UserService } from '../services/user.service'

const router = useRouter()
const email = ref('')
const password = ref('')
const submitting = ref(false)
const error = ref<string | null>(null)

async function submit() {
  if (submitting.value) return
  submitting.value = true
  error.value = null
  try {
    await UserService.login({ email: email.value, password: password.value })
    router.replace('/')
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'LOGIN_FAILED'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="max-w-sm mx-auto">
    <h2 class="text-2xl font-semibold mb-4">Login</h2>
    <form class="space-y-3" @submit.prevent="submit">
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
          autocomplete="current-password"
          class="w-full rounded bg-zinc-900 border border-zinc-800 px-3 py-2 focus:outline-none focus:border-zinc-500"
        />
      </div>
      <p v-if="error" class="text-red-400 text-sm">{{ error }}</p>
      <button
        type="submit"
        :disabled="submitting"
        class="w-full rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 py-2 font-semibold text-white"
      >
        {{ submitting ? 'Signing in…' : 'Sign in' }}
      </button>
    </form>
    <p class="mt-4 text-sm text-zinc-400">
      No account?
      <RouterLink to="/signup" class="text-emerald-400 hover:underline">Create one</RouterLink>
    </p>
  </div>
</template>
