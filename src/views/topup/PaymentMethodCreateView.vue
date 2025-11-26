<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

import { useAuthStore } from '@/stores/auth/auth.store'
import { usePaymentMethodStore } from '@/stores/topup/payment-method.store'

import PaymentMethodNavbar from '@/components/topup/PaymentMethodNavbar.vue'
import VInput from '@/components/common/VInput.vue'
import VButton from '@/components/common/VButton.vue'

const router = useRouter()
const authStore = useAuthStore()
const paymentMethodStore = usePaymentMethodStore()

const isSuperadmin = computed(() => authStore.userRole === 'SUPERADMIN')

const methodName = ref('')
const provider = ref('')

const errors = ref<{ methodName?: string; provider?: string }>({})

const isSubmitting = computed(() => paymentMethodStore.loading)

function validate(): boolean {
  const newErrors: { methodName?: string; provider?: string } = {}

  if (!methodName.value.trim()) {
    newErrors.methodName = 'Method name wajib diisi'
  }
  if (!provider.value.trim()) {
    newErrors.provider = 'Provider wajib diisi'
  }

  errors.value = newErrors
  return Object.keys(newErrors).length === 0
}

async function handleSubmit() {
  if (!validate()) return

  const result = await paymentMethodStore.createPaymentMethod({
    methodName: methodName.value.trim(),
    provider: provider.value.trim(),
  })

  if (result) {
    router.push('/payment-methods')
  }
}

function handleCancel() {
  router.push('/payment-methods')
}
</script>

<template>
  <div class="min-h-screen bg-slate-950">
    <PaymentMethodNavbar
      :is-superadmin="isSuperadmin"
      @refresh="handleCancel"
      @back="handleCancel"
    />

    <main class="max-w-3xl mx-auto px-6 py-10 space-y-6">
      <section
        v-if="!isSuperadmin"
        class="mt-10 rounded-2xl border border-rose-200 bg-rose-50 px-6 py-4 text-sm text-rose-700"
      >
        Halaman ini hanya dapat diakses oleh akun dengan role
        <span class="font-semibold">SUPERADMIN</span>.
      </section>

      <section v-else class="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
        <div class="space-y-1">
          <h2 class="text-xl font-semibold text-slate-900">
            Create Payment Method
          </h2>
          <p class="text-sm text-slate-500">
            Tambahkan metode pembayaran baru yang dapat digunakan oleh user saat melakukan top up saldo.
          </p>
        </div>

        <form class="space-y-5" @submit.prevent="handleSubmit">
          <VInput
            v-model="methodName"
            label="Method Name"
            placeholder="Contoh: QRIS, Virtual Account, Bank Transfer"
            :error="errors.methodName"
            required
          />

          <VInput
            v-model="provider"
            label="Provider"
            placeholder="Contoh: BCA, Mandiri, OVO"
            :error="errors.provider"
            required
          />

          <div class="flex items-center justify-end gap-3 pt-4">
            <VButton
              type="button"
              variant="ghost"
              :disabled="isSubmitting"
              @click="handleCancel"
            >
              Batal
            </VButton>
            <VButton
              type="submit"
              variant="primary"
              :loading="isSubmitting"
            >
              Create Payment Method
            </VButton>
          </div>
        </form>
      </section>
    </main>
  </div>
</template>


