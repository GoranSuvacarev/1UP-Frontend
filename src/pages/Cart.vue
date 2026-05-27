<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { InvoiceService } from '../services/invoice.service'
import { AuthService } from '../services/auth.service'
import type { InvoiceModel } from '../models/invoice.model'
import Loading from '../components/Loading.vue'

const router = useRouter()
const cart = ref<InvoiceModel | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)
const removing = ref(false)
const paying = ref(false)

const total = computed(() =>
  cart.value ? cart.value.items.reduce((sum, item) => sum + item.pricePerItem * item.count, 0) : 0,
)

async function load() {
  loading.value = true
  error.value = null
  try {
    cart.value = (await InvoiceService.getCart()).data
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'FAILED'
  } finally {
    loading.value = false
  }
}

async function remove(invoiceItemId: number) {
  if (removing.value) return
  removing.value = true
  try {
    cart.value = (await InvoiceService.removeItem(invoiceItemId)).data
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'FAILED'
  } finally {
    removing.value = false
  }
}

async function pay() {
  if (paying.value) return
  paying.value = true
  error.value = null
  try {
    const receipt = (await InvoiceService.pay()).data
    router.push(`/invoice/${receipt.invoiceId}`)
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'FAILED'
  } finally {
    paying.value = false
  }
}

onMounted(() => {
  if (!AuthService.isLoggedIn()) {
    router.replace('/login')
    return
  }
  load()
})
</script>

<template>
  <h2 class="text-2xl font-semibold mb-4">Cart</h2>

  <Loading v-if="loading" />
  <p v-else-if="error && !cart" class="text-red-400">Could not load cart: {{ error }}</p>
  <p v-else-if="!cart || cart.items.length === 0" class="text-zinc-400">
    Your cart is empty.
    <RouterLink to="/" class="underline hover:text-zinc-200">Browse games</RouterLink>.
  </p>

  <div v-else class="grid lg:grid-cols-[2fr_1fr] gap-6 items-start">
    <ul class="space-y-3">
      <li
        v-for="item in cart.items"
        :key="item.invoiceItemId"
        class="flex gap-4 rounded-lg border border-zinc-800 bg-zinc-900 p-3"
      >
        <img
          v-if="item.game?.background_image"
          :src="item.game.background_image"
          :alt="item.game?.name ?? ''"
          class="h-20 w-32 object-cover rounded border border-zinc-800 shrink-0"
        />
        <div class="flex-1 min-w-0">
          <RouterLink
            :to="`/details/${item.rawgGameId}`"
            class="font-semibold hover:text-white block truncate"
          >
            {{ item.game?.name ?? `Game #${item.rawgGameId}` }}
          </RouterLink>
          <div class="text-zinc-400 text-sm mt-0.5">${{ item.pricePerItem.toFixed(2) }} each</div>

          <div class="mt-2">
            <button
              class="text-sm text-red-400 hover:text-red-300 disabled:opacity-40"
              :disabled="removing"
              @click="remove(item.invoiceItemId)"
            >
              Remove
            </button>
          </div>
        </div>
        <div class="font-semibold tabular-nums shrink-0">
          ${{ (item.pricePerItem * item.count).toFixed(2) }}
        </div>
      </li>
    </ul>

    <aside class="rounded-lg border border-zinc-800 bg-zinc-900 p-4 space-y-3">
      <div class="flex justify-between text-lg">
        <span>Total</span>
        <span class="font-bold tabular-nums">${{ total.toFixed(2) }}</span>
      </div>
      <button
        class="w-full rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 px-4 py-2 font-semibold text-white"
        :disabled="paying || removing"
        @click="pay"
      >
        {{ paying ? 'Processing…' : 'Checkout' }}
      </button>
      <p v-if="error" class="text-red-400 text-sm">{{ error }}</p>
    </aside>
  </div>
</template>
