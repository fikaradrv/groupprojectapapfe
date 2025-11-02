<script setup lang="ts">
import { computed, ref, onMounted, h } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import VButton from '@/components/common/VButton.vue'
import VInput from '@/components/common/VInput.vue'
import VConfirmDialog from '@/components/common/VConfirmDialog.vue'
import { usePolicyStore } from '@/stores/policy/policy'
import type { Policy } from '@/interfaces/policy.interface'
import type { OrderedPlan } from '@/interfaces/orderedplan.interface'
import { ServiceEnum } from '@/interfaces/insuranceplan.interface'
import type { ColumnDef } from '@tanstack/vue-table'

const route = useRoute()
const router = useRouter()
const policyStore = usePolicyStore()

const policyId = computed(() => route.params.id as string)
const policy = computed(() => policyStore.policy)
const loading = computed(() => policyStore.loading)
const error = computed(() => policyStore.error)

// Dialog state
const showPayDialog = ref(false)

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

// Handle Pay button click
const handlePayClick = () => {
  if (!policy.value) return
  showPayDialog.value = true
}

// Handle Pay confirmation
const handlePayConfirm = async () => {
  if (!policy.value) return
  
  const result = await policyStore.payPolicy({ id: policy.value.id })
  if (result) {
    toast.success('Policy berhasil dibayar')
    // Refresh policy data
    await policyStore.fetchPolicyById(policyId.value)
  }
  showPayDialog.value = false
}

// Handle Pay cancel
const handlePayCancel = () => {
  showPayDialog.value = false
}

// Handle view ordered plan detail
const handleViewOrderedPlanDetail = (orderedPlanId: string) => {
  router.push(`/orderedplans/${orderedPlanId}`)
}

// Define columns for ordered plans table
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
            ? 'bg-green-400 text-white' 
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
      return h('a', {
        href: '#',
        class: 'text-blue-600 hover:text-blue-800 font-medium',
        onClick: (e: Event) => {
          e.preventDefault()
          handleViewOrderedPlanDetail(row.original.id)
        }
      }, 'View Detail')
    },
  },
])

// Fetch data on mount
onMounted(async () => {
  if (policyId.value) {
    await policyStore.fetchPolicyById(policyId.value)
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
        <VButton
          v-if="policy && !isPaid && !isExpired"
          variant="primary"
          size="md"
          class="bg-green-600 hover:bg-green-700 text-white"
          :disabled="loading"
          @click="handlePayClick"
        >
          Pay
        </VButton>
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

        <!-- Ordered Plans -->
        <div class="lg:col-span-3 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 class="text-xl font-bold text-gray-900 mb-4">
            Ordered Plans ({{ policy.orderedPlans?.length || 0 }})
          </h2>
          <div class="overflow-x-auto">
            <table class="w-full border-collapse">
              <thead>
                <tr class="border-b border-gray-200 bg-gray-50">
                  <th class="px-6 py-3 text-left text-sm font-medium text-gray-700">PLAN ID</th>
                  <th class="px-6 py-3 text-left text-sm font-medium text-gray-700">INSURANCE PLAN ID</th>
                  <th class="px-6 py-3 text-left text-sm font-medium text-gray-700">STATUS</th>
                  <th class="px-6 py-3 text-left text-sm font-medium text-gray-700">EXPIRED DATE</th>
                  <th class="px-6 py-3 text-left text-sm font-medium text-gray-700">CLAIMS COUNT</th>
                  <th class="px-6 py-3 text-left text-sm font-medium text-gray-700">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="orderedPlan in policy.orderedPlans"
                  :key="orderedPlan.id"
                  class="border-b border-gray-200 hover:bg-gray-50"
                >
                  <td class="px-6 py-4 text-sm text-gray-900">{{ orderedPlan.id }}</td>
                  <td class="px-6 py-4 text-sm text-gray-600">{{ orderedPlan.insurancePlanId }}</td>
                  <td class="px-6 py-4 text-sm">
                    <span
                      :class="[
                        'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium',
                        orderedPlan.status === 'PAID'
                          ? 'bg-green-400 text-white'
                          : 'bg-gray-100 text-gray-800'
                      ]"
                    >
                      {{ formatStatus(orderedPlan.status) }}
                    </span>
                  </td>
                  <td class="px-6 py-4 text-sm text-gray-600">{{ formatDate(orderedPlan.expiredDate) }}</td>
                  <td class="px-6 py-4 text-sm text-gray-600">{{ orderedPlan.claimsCount }}</td>
                  <td class="px-6 py-4 text-sm">
                    <a
                      href="#"
                      class="text-blue-600 hover:text-blue-800 font-medium"
                      @click.prevent="handleViewOrderedPlanDetail(orderedPlan.id)"
                    >
                      View Detail
                    </a>
                  </td>
                </tr>
                <tr v-if="!policy.orderedPlans || policy.orderedPlans.length === 0">
                  <td colspan="6" class="px-6 py-8 text-center text-sm text-gray-500">
                    No ordered plans found
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- Confirm Payment Dialog -->
    <VConfirmDialog
      v-model="showPayDialog"
      title="Confirm Payment"
      message="Are you sure you want to process the payment for this policy?"
      confirm-text="Continue Payment"
      cancel-text="Cancel"
      confirm-variant="primary"
      icon-type="payment"
      @confirm="handlePayConfirm"
      @cancel="handlePayCancel"
    >
      <template v-if="policy">
        <div class="space-y-2 text-sm text-gray-700">
          <p>
            <span class="font-semibold">Policy ID:</span> {{ policy.id }}
          </p>
          <p>
            <span class="font-semibold">Total Amount:</span>
            <span class="text-green-600 font-semibold ml-2">{{ formatRupiah(policy.totalPrice) }}</span>
          </p>
        </div>
      </template>
    </VConfirmDialog>
  </div>
</template>
