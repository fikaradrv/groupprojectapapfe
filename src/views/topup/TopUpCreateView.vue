<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import { useAuthStore } from '@/stores/auth/auth.store'
import { useTopUpStore } from '@/stores/topup/topup.store'
import { usePaymentMethodStore } from '@/stores/topup/payment-method.store'

import TopUpNavbar from '@/components/topup/TopUpNavbar.vue'
import VInput from '@/components/common/VInput.vue'
import VSelect from '@/components/common/VSelect.vue'
import VButton from '@/components/common/VButton.vue'

const router = useRouter()
const authStore = useAuthStore()
const topUpStore = useTopUpStore()
const paymentMethodStore = usePaymentMethodStore()

const isSuperadmin = computed(() => authStore.userRole === 'SUPERADMIN')
const isCustomer = computed(() => authStore.userRole === 'CUSTOMER')

const amount = ref<number | string>('')
const paymentMethodId = ref<string>('')

const errors = ref<{ amount?: string; paymentMethodId?: string }>({})

const isSubmitting = computed(() => topUpStore.loading)

const paymentMethodOptions = computed(() =>
  paymentMethodStore.methods.map((m) => ({
    label: `${m.methodName} - ${m.provider}`,
    value: m.id,
  })),
)

function validate(): boolean {
  const newErrors: { amount?: string; paymentMethodId?: string } = {}

  const numericAmount = Number(amount.value)
  if (!numericAmount || numericAmount <= 0) {
    newErrors.amount = 'Amount harus lebih besar dari 0'
  }

  if (!paymentMethodId.value) {
    newErrors.paymentMethodId = 'Payment method wajib dipilih'
  }

  errors.value = newErrors
  return Object.keys(newErrors).length === 0
}

async function handleSubmit() {
  if (!authStore.user || !isCustomer.value) return
  if (!validate()) return

  const result = await topUpStore.createTopUp({
    endUserId: authStore.user.id,
    amount: Number(amount.value),
    paymentMethodId: paymentMethodId.value,
  })

  if (result) {
    router.push('/topups')
  }
}

function handleBack() {
  router.push('/topups')
}

onMounted(async () => {
  if (!isCustomer.value) {
    router.replace('/topups')
    return
  }

  await paymentMethodStore.fetchActiveForCustomer()
})
</script>

<template>
  <div class="min-h-screen bg-slate-900 text-slate-100">
    <TopUpNavbar :is-superadmin="false" @refresh="handleBack" @back="handleBack" />

    <main class="max-w-3xl mx-auto px-6 py-10 space-y-6">
      <section
        v-if="!isCustomer"
        class="mt-10 rounded-2xl border border-rose-200 bg-rose-50 px-6 py-4 text-sm text-rose-700 text-left"
      >
        Halaman ini hanya dapat diakses oleh akun dengan role
        <span class="font-semibold">CUSTOMER</span>.
      </section>

      <section
        v-else
        class="bg-slate-950 border border-slate-800 rounded-2xl shadow-lg p-6 space-y-6"
      >
        <div class="space-y-1">
          <h2 class="text-xl font-semibold text-slate-50">
            Top Up Balance
          </h2>
          <p class="text-sm text-slate-400">
            Isi saldo wallet kamu dengan memilih jumlah top up dan metode pembayaran yang tersedia.
          </p>
        </div>

        <form class="space-y-5" @submit.prevent="handleSubmit">
          <VInput
            v-model="amount"
            type="number"
            label="Amount"
            placeholder="Masukkan jumlah saldo yang ingin di-top up"
            :error="errors.amount"
            required
          />

          <VSelect
            v-model="paymentMethodId"
            label="Payment Method"
            placeholder="Pilih payment method (contoh: QRIS - BCA)"
            :options="paymentMethodOptions"
            :error="errors.paymentMethodId"
            required
          />

          <div class="flex items-center justify-end gap-3 pt-4">
            <VButton
              type="button"
              variant="ghost"
              :disabled="isSubmitting"
              @click="handleBack"
            >
              Batal
            </VButton>
            <VButton
              type="submit"
              variant="secondary"
              :loading="isSubmitting"
            >
              Top Up
            </VButton>
          </div>
        </form>
      </section>
    </main>
  </div>
</template>


