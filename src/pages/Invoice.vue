<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { InvoiceService } from '../services/invoice.service'
import { AuthService } from '../services/auth.service'
import type { InvoiceModel } from '../models/invoice.model'
import Loading from '../components/Loading.vue'

const route = useRoute()
const router = useRouter()
const invoice = ref<InvoiceModel | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)

const appInvoiceNumber = computed(() => {
  if (!invoice.value?.pursCounter) return ''
  return `#${invoice.value.pursCounter}`
})

const totalAmount = computed(() => {
  if (!invoice.value) return 0
  return invoice.value.items.reduce((sum, item) => sum + item.pricePerItem * item.count, 0)
})

const totalItems = computed(() => {
  if (!invoice.value) return 0
  return invoice.value.items.reduce((sum, item) => sum + item.count, 0)
})

const paidAt = computed(() => {
  if (!invoice.value?.pursTime) return '—'
  return new Date(invoice.value.pursTime).toLocaleString('sr-RS', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
})

const createdAt = computed(() => {
  if (!invoice.value?.createdAt) return '—'
  return new Date(invoice.value.createdAt).toLocaleString('sr-RS', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
})

const verificationQrUrl = computed(() => {
  if (!invoice.value?.pursId) return ''
  return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=${encodeURIComponent(invoice.value.pursId)}`
})

function formatMoney(value: number): string {
  return new Intl.NumberFormat('sr-RS', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

function getItemTotal(pricePerItem: number, count: number): number {
  return pricePerItem * count
}

onMounted(async () => {
  if (!AuthService.isLoggedIn()) {
    router.replace('/login')
    return
  }
  try {
    invoice.value = (await InvoiceService.getDetails(String(route.params.id))).data
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'FAILED'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <Loading v-if="loading" />
  <p v-else-if="error" class="text-red-400">Could not load receipt: {{ error }}</p>

  <div v-else-if="invoice" class="xl:grid xl:grid-cols-[3fr_1fr] xl:gap-6 xl:items-start">

    <div class="space-y-4">

      <div class="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
        <div class="flex flex-col sm:flex-row sm:justify-between gap-4">
          <div>
            <div class="text-xs font-bold uppercase tracking-widest text-emerald-400 mb-1">
              Game store order
            </div>
            <h1 class="text-2xl font-bold mb-1">Invoice {{ appInvoiceNumber }}</h1>
            <div class="text-zinc-400 text-sm">Paid at {{ paidAt }}</div>
          </div>
          <div class="sm:text-right">
            <span class="inline-block px-3 py-0.5 rounded-full text-xs font-semibold bg-emerald-700 text-emerald-100 mb-2">
              Paid ✓
            </span>
            <div class="text-zinc-500 text-xs">ПФР ИД</div>
            <div class="font-mono text-xs text-zinc-300 break-all max-w-[160px] sm:max-w-none">{{ invoice.pursId }}</div>
          </div>
        </div>
      </div>

      <div class="grid sm:grid-cols-2 gap-4">

        <div class="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
          <div class="text-xs text-zinc-500 uppercase tracking-wide mb-2">Customer</div>
          <div v-if="invoice.user">
            <div class="font-semibold text-lg">
              {{ invoice.user.firstName }} {{ invoice.user.lastName }}
            </div>
            <div class="text-zinc-400 text-sm mt-0.5">{{ invoice.user.email }}</div>
          </div>
          <div v-else class="text-zinc-500 text-sm">—</div>
        </div>

        <div class="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
          <div class="text-xs text-zinc-500 uppercase tracking-wide mb-2">Order info</div>
          <div class="space-y-1 text-sm">
            <div class="flex justify-between">
              <span class="text-zinc-400">Created</span>
              <span>{{ createdAt }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-zinc-400">Paid</span>
              <span>{{ paidAt }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-zinc-400">Items</span>
              <span>{{ totalItems }}</span>
            </div>
            <div class="flex justify-between font-bold pt-1 border-t border-zinc-800 mt-1">
              <span>Total</span>
              <span>${{ totalAmount.toFixed(2) }}</span>
            </div>
          </div>
        </div>

      </div>

      <div class="rounded-lg border border-zinc-800 bg-zinc-900 overflow-hidden">
        <div class="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
          <h2 class="font-semibold text-lg">Ordered games</h2>
          <span class="text-xs px-2 py-0.5 rounded-full bg-zinc-700 text-zinc-300">
            {{ invoice.items.length }} item{{ invoice.items.length === 1 ? '' : 's' }}
          </span>
        </div>

        <ul class="divide-y divide-zinc-800">
          <li
            v-for="item in invoice.items"
            :key="item.invoiceItemId"
            class="p-4"
          >
            <div class="flex gap-4">
              <div class="shrink-0">
                <img
                  v-if="item.game?.background_image"
                  :src="item.game.background_image"
                  :alt="item.game?.name ?? ''"
                  class="invoice-poster rounded border border-zinc-800"
                />
                <div
                  v-else
                  class="invoice-poster rounded border border-zinc-800 bg-zinc-800 flex items-center justify-center text-zinc-600"
                >
                  🎮
                </div>
              </div>

              <div class="flex-1 min-w-0">
                <RouterLink
                  :to="`/details/${item.rawgGameId}`"
                  class="font-semibold text-zinc-100 hover:text-white block truncate"
                >
                  {{ item.game?.name ?? `Game #${item.rawgGameId}` }}
                </RouterLink>
                <div class="text-zinc-400 text-xs mt-1">
                  {{ item.game?.genres?.slice(0, 2).map(g => g.name).join(' · ') }}
                </div>
                <div v-if="item.game?.metacritic" class="mt-1">
                  <span class="text-xs px-1.5 py-0.5 rounded bg-emerald-900/40 text-emerald-300 border border-emerald-800/60">
                    Metacritic {{ item.game.metacritic }}
                  </span>
                </div>
              </div>
            </div>
          </li>
        </ul>

        <div class="flex items-center justify-between px-4 py-3 border-t border-zinc-700 bg-zinc-800/40">
          <span class="font-semibold">Grand total</span>
          <span class="font-bold text-lg tabular-nums">${{ totalAmount.toFixed(2) }}</span>
        </div>
      </div>

      <div>
        <RouterLink to="/user" class="text-sm text-zinc-400 hover:text-zinc-200">
          ← Back to order history
        </RouterLink>
      </div>

    </div>

    <div class="mt-8 xl:mt-0 flex justify-center xl:block">
      <div class="receipt shadow-2xl mx-auto xl:mx-0">

        <div class="receipt-edge receipt-edge-top"></div>

        <div class="receipt-content">
          <div class="text-center mb-2">
            <div class="fw-bold receipt-title font-bold tracking-wide">ФИСКАЛНИ РАЧУН</div>
            <div class="text-sm">1UP Game Shop</div>
            <div class="text-sm">Онлајн продаја игрица</div>
          </div>

          <div class="receipt-line"></div>

          <div class="text-sm">
            <div class="flex justify-between gap-2">
              <span>Касир:</span>
              <span class="text-right font-semibold">Веб продавница</span>
            </div>
            <div class="flex justify-between gap-2">
              <span>Рачун:</span>
              <span class="text-right">{{ appInvoiceNumber }}</span>
            </div>
            <div class="flex justify-between gap-2">
              <span>ПФР време:</span>
              <span class="text-right">{{ paidAt }}</span>
            </div>
            <div v-if="invoice.pursCounter" class="mt-1">
              <div>ПФР бројач:</div>
              <div class="font-mono receipt-break">{{ invoice.pursCounter }}</div>
            </div>
          </div>

          <div class="receipt-line"></div>

          <div class="text-sm font-bold mb-1">Промет Продаја</div>
          <div
            v-for="item in invoice.items"
            :key="`r-${item.invoiceItemId}`"
            class="receipt-item text-sm"
          >
            <div class="font-semibold leading-snug">
              {{ item.game?.name ?? `Game #${item.rawgGameId}` }}
            </div>
            <div class="flex justify-between">
              <span>{{ item.count }} x {{ formatMoney(item.pricePerItem) }} USD</span>
              <span>{{ formatMoney(getItemTotal(item.pricePerItem, item.count)) }} USD</span>
            </div>
          </div>

          <div class="receipt-line"></div>

          <div class="text-sm">
            <div class="flex justify-between">
              <span>Укупан износ:</span>
              <span class="font-bold">{{ formatMoney(totalAmount) }} USD</span>
            </div>
            <div class="flex justify-between">
              <span>Плаћено картицом:</span>
              <span>{{ formatMoney(totalAmount) }} USD</span>
            </div>
            <div class="flex justify-between">
              <span>За уплату:</span>
              <span>0,00 USD</span>
            </div>
          </div>

          <div class="receipt-line"></div>

          <div v-if="invoice.pursId" class="text-center">
            <div class="text-sm mb-2">ПФР верификациони QR код</div>
            <img
              :src="verificationQrUrl"
              alt="Invoice verification QR code"
              width="220"
              height="220"
              class="receipt-qr mx-auto"
            />
            <div class="font-mono text-xs mt-2 receipt-break">{{ invoice.pursId }}</div>
          </div>

          <div class="receipt-line"></div>

          <div class="text-center text-sm">
            <div>КРАЈ ФИСКАЛНОГ РАЧУНА</div>
            <div>Хвала на куповини</div>
          </div>
        </div>

        <div class="receipt-edge receipt-edge-bottom"></div>

      </div>
    </div>

  </div>
</template>

<style scoped>
.invoice-poster {
  width: 112px;
  height: 64px;
  object-fit: cover;
}

.receipt {
  width: 100%;
  max-width: 360px;
  font-family: 'Courier New', Courier, monospace;
  background: #ffffff;
  color: #111111;
  border-radius: 2px;
  position: sticky;
  top: 1rem;
  print-color-adjust: exact;
  -webkit-print-color-adjust: exact;
}

.receipt-content {
  padding: 0.75rem;
}

.receipt-title {
  letter-spacing: 0.04em;
  font-size: 1rem;
}

.receipt-line {
  border-top: 1px dashed #111;
  margin: 0.65rem 0;
}

.receipt-item + .receipt-item {
  margin-top: 0.5rem;
}

.receipt-break {
  word-break: break-all;
}

.receipt-qr {
  background: #fff;
  border: 1px solid #111;
  padding: 0.25rem;
  display: block;
}

.receipt-edge {
  height: 10px;
  background: radial-gradient(circle at 5px 5px, transparent 5px, #fff 5px) repeat-x;
  background-size: 10px 10px;
}

.receipt-edge-top {
  transform: rotate(180deg);
}

.receipt-edge-bottom {
  margin-top: -1px;
}

@media print {
  .receipt {
    position: static;
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45) !important;
    border: 1px solid #d0d0d0;
    transform: translateY(-2px);
  }
}
</style>
