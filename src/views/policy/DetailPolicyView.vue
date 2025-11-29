<script setup lang="ts">
import { computed, ref, onMounted, h } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import VButton from '@/components/common/VButton.vue'
import VInput from '@/components/common/VInput.vue'
import VConfirmDialog from '@/components/common/VConfirmDialog.vue'
import VDataTable from '@/components/common/VDataTable.vue'
import { usePolicyStore } from '@/stores/policy/policy'
import { useAuthStore } from '@/stores/auth/auth.store'
import type { Policy, PayPolicySummary } from '@/interfaces/policy.interface'
import type { OrderedPlan } from '@/interfaces/orderedplan.interface'
import { ServiceEnum } from '@/interfaces/insuranceplan.interface'
import type { ColumnDef } from '@tanstack/vue-table'

const route = useRoute()
const router = useRouter()
const policyStore = usePolicyStore()
const authStore = useAuthStore()

// RBAC: Check if user can view policy detail (Customer and Superadmin)
const canViewDetail = computed(() => {
  return authStore.isCustomer || authStore.isSuperAdmin
})

const policyId = computed(() => route.params.id as string)
const policy = computed(() => policyStore.policy)
const loading = computed(() => policyStore.loading)
const error = computed(() => policyStore.error)

// Dialog state
const showPayDialog = ref(false)
const paySummary = ref<PayPolicySummary | null>(null)

// Billing service URL from env (jangan hardcode)
const BILLING_SERVICE_URL = import.meta.env.VITE_BILLING_SERVICE_URL || 'http://localhost:5175'

// Format currency Rupiah dengan format khusus (Rp X.XXX.XXX,XX)
const formatRupiah = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

// Format date to DD MMMM YYYY
const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

// Format date to DD MMMM YYYY pukul HH.mm
const formatDateTime = (dateString: string) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  const datePart = formatDate(dateString)
  const timePart = date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  })
  return `${datePart} pukul ${timePart}`
}

// Format service
const formatService = (service: ServiceEnum) => {
  const labels: Record<ServiceEnum, string> = {
    [ServiceEnum.FLIGHT]: 'Flight',
    [ServiceEnum.ACCOMMODATION]: 'Accommodation',
    [ServiceEnum.RENTALS]: 'Rentals',
    [ServiceEnum.TOUR_PACKAGE]: 'Tour Package'
  }
  return labels[service] || service
}

// Format status
const formatStatus = (status: string) => {
  return status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase())
}

// Check if policy is paid
const isPaid = computed(() => policy.value?.status === 'PAID')

// Check if policy is expired
const isExpired = computed(() => policy.value?.status === 'EXPIRED')

// Check if policy status is CREATED (untuk menampilkan tombol Pay)
const isCreated = computed(() => policy.value?.status === 'CREATED')

// Handle Pay button click - fetch bill information first
const handlePayClick = async () => {
  if (!policy.value) return
  
  // Fetch bill information from backend
  const result = await policyStore.payPolicy({ id: policy.value.id })
  if (result) {
    paySummary.value = result
    // Jika bill sudah PAID, tidak perlu tampilkan modal
    if (result.billStatus === 'PAID') {
      toast.success('Payment successful')
      await policyStore.fetchPolicyById(policyId.value)
      return
    }
    // Jika bill belum PAID, tampilkan modal konfirmasi
    showPayDialog.value = true
  }
}

// Handle Continue to Payment - redirect ke billing service
// Setelah menekan "Continue to Payment", sistem menampilkan halaman pembayaran dari Billing Service berdasarkan billId
const handleContinueToPayment = () => {
  if (!paySummary.value || !paySummary.value.billId) {
    toast.error('Bill ID tidak ditemukan')
    return
  }
  
  // Set flag untuk detect ketika user kembali dari payment
  sessionStorage.setItem('fromPayment', 'true')
  
  // Redirect ke halaman pembayaran billing service berdasarkan billId
  const paymentUrl = `${BILLING_SERVICE_URL}/bills/${paySummary.value.billId}`
  window.location.href = paymentUrl
}

// Handle Pay cancel
const handlePayCancel = () => {
  showPayDialog.value = false
  paySummary.value = null
}

// Handle view ordered plan detail
const handleViewOrderedPlanDetail = (orderedPlanId: string) => {
  router.push(`/orderedplans/${orderedPlanId}`)
}

// Define columns for ordered plans table (menggunakan VDataTable)
const orderedPlansColumns = computed<ColumnDef<OrderedPlan>[]>(() => [
  {
    accessorKey: 'id',
    header: 'PLAN ID',
  },
  {
    accessorKey: 'insurancePlanId',
    header: 'INSURANCE PLAN ID',
  },
  {
    accessorKey: 'status',
    header: 'STATUS',
    cell: ({ row }: any) => {
      const status = row.original.status
      const isPaidStatus = status === 'PAID'
      return h('span', {
        class: [
          'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium',
          isPaidStatus 
            ? 'bg-green-100 text-green-700' 
            : 'bg-gray-100 text-gray-800'
        ]
      }, formatStatus(status))
    },
  },
  {
    accessorKey: 'expiredDate',
    header: 'EXPIRED DATE',
    cell: ({ row }: any) => formatDate(row.original.expiredDate),
  },
  {
    accessorKey: 'claimsCount',
    header: 'CLAIMS COUNT',
  },
  {
    id: 'actions',
    header: 'ACTIONS',
    cell: ({ row }: any) => {
      return h(VButton, {
        variant: 'outline',
        size: 'sm',
        class: 'bg-blue-500 hover:bg-blue-600 text-white border-blue-500',
        onClick: () => handleViewOrderedPlanDetail(row.original.id)
      }, () => 'View Detail')
    },
  },
])

// Fetch data on mount
onMounted(async () => {
  // RBAC check: hanya Customer dan Superadmin yang boleh mengakses
  if (!canViewDetail.value) {
    toast.error('You do not have permission to view policy details')
    router.push('/policies')
    return
  }
  
  if (policyId.value) {
    await policyStore.fetchPolicyById(policyId.value)
    
    // Check if user is returning from payment (callback dari billing service)
    // Jika status policy sudah PAID, tampilkan success message
    // Note: Callback dari billing service akan mengupdate status policy di backend
    // Setelah transaksi berhasil, tampil alert "Payment successful" dan halaman Policy diperbarui (status = PAID)
    if (policy.value && policy.value.status === 'PAID') {
      // Check if this is a fresh page load (not from payment redirect)
      const fromPayment = sessionStorage.getItem('fromPayment')
      if (fromPayment === 'true') {
        toast.success('Payment successful')
        sessionStorage.removeItem('fromPayment')
      }
    }
  }
})
</script>

<template>
  <div class="min-h-screen bg-gray-50 pt-24 pb-12 px-6">
    <div class="max-w-7xl mx-auto">
      <!-- Header -->
      <div class="mb-6 flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 mb-2">Policy Details</h1>
          <p class="text-gray-600">Policy ID: {{ policyId }}</p>
        </div>
        <!-- Terdapat tombol Pay (jika status CREATED), dengan modal konfirmasi sebelum pembayaran -->
        <VButton
          v-if="policy && isCreated"
          variant="primary"
          size="md"
          class="bg-green-600 hover:bg-green-700 text-white"
          :disabled="loading"
          @click="handlePayClick"
        >
          Pay
        </VButton>
        <!-- Setelah pembayaran berhasil, status berubah menjadi PAID dan tombol menjadi "Already Paid" -->
        <VButton
          v-else-if="policy && isPaid"
          variant="outline"
          size="md"
          disabled
          class="bg-gray-200 text-gray-500 cursor-not-allowed"
        >
          Already Paid
        </VButton>
        <VButton
          v-else-if="policy && isExpired"
          variant="outline"
          size="md"
          disabled
          class="bg-red-200 text-red-600 cursor-not-allowed"
        >
          Expired
        </VButton>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="text-center text-gray-600 py-12">
        Loading policy details...
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="text-center text-red-600 py-12">
        Error: {{ error }}
      </div>

      <!-- Policy Not Found -->
      <div v-else-if="!policy" class="text-center text-gray-600 py-12">
        Policy not found.
      </div>

      <!-- Policy Details -->
      <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Basic Information -->
        <div class="lg:col-span-2 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 class="text-xl font-bold text-gray-900 mb-4">Basic Information</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <VInput
              :model-value="policy.id"
              label="Policy ID"
              readonly
              class="bg-gray-50"
            />
            <VInput
              :model-value="policy.bookingId"
              label="Booking ID"
              readonly
              class="bg-gray-50"
            />
            <VInput
              :model-value="policy.userId"
              label="User ID"
              readonly
              class="bg-gray-50"
            />
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Service</label>
              <div class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-blue-600 font-medium">
                {{ formatService(policy.service) }}
              </div>
            </div>
            <VInput
              :model-value="formatDate(policy.startDate)"
              label="Start Date"
              readonly
              class="bg-gray-50"
            />
            <VInput
              :model-value="formatDateTime(policy.createdAt)"
              label="Created Date"
              readonly
              class="bg-gray-50"
            />
            <VInput
              :model-value="formatDateTime(policy.updatedAt)"
              label="Last Updated"
              readonly
              class="bg-gray-50"
            />
          </div>
        </div>

        <!-- Status & Financial Information -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 class="text-xl font-bold text-gray-900 mb-4">Status & Financial Information</h2>
          <div class="space-y-4">
            <!-- Status -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
              <span
                :class="[
                  'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium',
                  isPaid 
                    ? 'bg-green-400 text-white' 
                    : isExpired
                    ? 'bg-red-100 text-red-700'
                    : 'bg-yellow-100 text-gray-800'
                ]"
              >
                {{ formatStatus(policy.status) }}
              </span>
            </div>

            <!-- Total Price -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Total Price</label>
              <div class="px-4 py-2.5 bg-green-100 border border-green-200 rounded-lg text-green-700 font-semibold">
                {{ formatRupiah(policy.totalPrice) }}
              </div>
            </div>

            <!-- Total Coverage -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Total Coverage</label>
              <div class="px-4 py-2.5 bg-blue-100 border border-blue-200 rounded-lg text-blue-700 font-semibold">
                {{ formatRupiah(policy.totalCoverage) }}
              </div>
            </div>

            <!-- Plan Amount -->
            <VInput
              :model-value="`${policy.planAmount} plan(s)`"
              label="Plan Amount"
              readonly
              class="bg-gray-50"
            />
          </div>
        </div>

        <!-- Ordered Plans - Halaman Detail Policy menampilkan informasi lengkap Policy beserta OrderedPlans terkait dalam data table -->
        <div class="lg:col-span-3 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 class="text-xl font-bold text-gray-900 mb-4">
            Ordered Plans ({{ policy.orderedPlans?.length || 0 }})
          </h2>
          <VDataTable
            v-if="policy.orderedPlans && policy.orderedPlans.length > 0"
            :data="policy.orderedPlans"
            :columns="orderedPlansColumns"
            :page-size="10"
            :show-entries-per-page="false"
            :show-pagination="false"
          />
          <div v-else class="text-center py-8 text-sm text-gray-500">
            No ordered plans found
          </div>
        </div>
      </div>
    </div>

    <!-- Confirm Payment Dialog - Tombol Pay menampilkan modal konfirmasi berisi Policy ID, Total Price, dan informasi Bill ID yang sudah dibuat otomatis saat Policy dibuat -->
    <VConfirmDialog
      v-model="showPayDialog"
      title="Confirm Payment"
      message="Please review the payment details before continuing to the payment page."
      confirm-text="Continue to Payment"
      cancel-text="Cancel"
      confirm-variant="primary"
      icon-type="payment"
      @confirm="handleContinueToPayment"
      @cancel="handlePayCancel"
    >
      <template v-if="policy && paySummary">
        <div class="space-y-3 text-sm text-gray-700">
          <div class="border-b border-gray-200 pb-2">
            <p class="font-semibold text-gray-900 mb-1">Policy ID:</p>
            <p class="text-gray-700">{{ policy.id }}</p>
          </div>
          <div class="border-b border-gray-200 pb-2">
            <p class="font-semibold text-gray-900 mb-1">Total Price:</p>
            <p class="text-green-600 font-semibold text-lg">{{ formatRupiah(policy.totalPrice) }}</p>
          </div>
          <div v-if="paySummary.billId">
            <p class="font-semibold text-gray-900 mb-1">Bill ID:</p>
            <p class="text-gray-700">{{ paySummary.billId }}</p>
            <p class="text-xs text-gray-500 mt-1">Bill ID yang sudah dibuat otomatis saat Policy dibuat</p>
          </div>
          <div v-else class="text-yellow-600 text-xs">
            Bill ID tidak ditemukan. Silakan hubungi administrator.
          </div>
        </div>
      </template>
    </VConfirmDialog>
  </div>
</template>
