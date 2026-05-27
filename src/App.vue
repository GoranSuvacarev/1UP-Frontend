<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
import { loggedIn, userEmail } from './services/auth.service'
import { useLogout } from './hooks/logout.hook'

const logout = useLogout()
</script>

<template>
  <div class="min-h-screen flex flex-col bg-zinc-950 text-zinc-100">
    <header class="border-b border-zinc-800">
      <nav class="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4">
        <RouterLink to="/" class="font-bold text-lg">1UP Video Game Store</RouterLink>
        <RouterLink v-if="loggedIn" to="/" class="hover:text-white text-zinc-400">Browse</RouterLink>
        <RouterLink v-if="loggedIn" to="/cart" class="hover:text-white text-zinc-400">Cart</RouterLink>
        <RouterLink v-if="loggedIn" to="/user" class="hover:text-white text-zinc-400">Profile</RouterLink>
        <span class="flex-1" />
        <template v-if="loggedIn">
          <span class="text-zinc-400 text-sm">{{ userEmail }}</span>
          <button class="text-zinc-400 hover:text-white cursor-pointer" @click="logout()">Logout</button>
        </template>
        <template v-else>
          <RouterLink to="/login" class="hover:text-white text-zinc-400">Login</RouterLink>
          <RouterLink to="/signup" class="hover:text-white text-zinc-400">Sign up</RouterLink>
        </template>
      </nav>
    </header>

    <main class="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
      <RouterView />
    </main>

    <footer class="border-t border-zinc-800 text-zinc-500 text-sm">
      <div class="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row sm:justify-between gap-1">
        <span>&copy; Goran Suvacarev 2022205201</span>
        <span>
          Game data by
          <a
            href="https://rawg.io"
            target="_blank"
            rel="noopener noreferrer"
            class="text-zinc-400 hover:text-zinc-200 underline"
          >RAWG</a>
        </span>
      </div>
    </footer>
  </div>
</template>
