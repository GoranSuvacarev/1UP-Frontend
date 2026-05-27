<script setup lang="ts">
import { RouterLink } from 'vue-router'
import type { GameModel } from '../models/game.model'

defineProps<{ game: GameModel }>()
</script>

<template>
  <RouterLink
    :to="`/details/${game.id}`"
    class="group block rounded-lg overflow-hidden bg-zinc-900 border border-zinc-800 hover:border-zinc-600 transition-colors"
  >
    <div class="aspect-video bg-zinc-800 overflow-hidden">
      <img
        v-if="game.background_image"
        :src="game.background_image"
        :alt="game.name"
        class="w-full h-full object-cover group-hover:scale-[1.02] transition-transform"
        loading="lazy"
      />
    </div>
    <div class="p-3">
      <div class="flex items-start justify-between gap-2">
        <h3 class="font-semibold text-zinc-100 line-clamp-2">{{ game.name }}</h3>
        <span
          v-if="game.metacritic !== null"
          class="shrink-0 text-xs px-1.5 py-0.5 rounded bg-emerald-900/40 text-emerald-300 border border-emerald-800/60"
        >
          {{ game.metacritic }}
        </span>
      </div>
      <div class="mt-2 flex items-center justify-between">
        <span class="text-zinc-400 text-xs">
          {{ game.genres.slice(0, 2).map((g) => g.name).join(' • ') }}
        </span>
        <span class="font-bold text-zinc-100">${{ game.price.toFixed(2) }}</span>
      </div>
    </div>
  </RouterLink>
</template>
