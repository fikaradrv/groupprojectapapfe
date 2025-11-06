<script setup lang="ts">
import { computed, ref, onMounted, watch, h } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import VButton from '@/components/common/VButton.vue'
import VInput from '@/components/common/VInput.vue'
import VDataTable from '@/components/common/VDataTable.vue'
import ClaimDetailModal from '@/components/claim/ClaimDetailModal.vue'
import { useOrderedPlanStore } from '@/stores/orderedplan/orderedplan'
import { useInsurancePlanStore } from '@/stores/insuranceplan/insuranceplan'
import type { OrderedPlan } from '@/interfaces/orderedplan.interface'
import type { Claim } from '@/interfaces/claim.interface'
import type { ColumnDef } from '@tanstack/vue-table'

const route = useRoute()
const router = useRouter()
const orderedPlanStore = useOrderedPlanStore()
const insurancePlanStore = useInsurancePlanStore()

const orderedPlanId = computed(() => route.params.id as string)
const orderedPlan = computed(() => orderedPlanStore.orderedPlan)
const loading = computed(() => orderedPlanStore.loading)
const error = computed(() => orderedPlanStore.error)

// Format date to DD MMMM YYYY (Indonesian format)
const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

// Format date to DD MMMM YYYY pukul HH.mm (Indonesian format)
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

// Format status
const formatStatus = (status: string) => {
  return status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase())
}

// Get status badge class
const getStatusBadgeClass = (status: string) => {
  const statusLower = status.toLowerCase()
  if (statusLower === 'waiting_for_review' || statusLower === 'waiting for review') {
    return 'bg-blue-100 text-blue-700'
  } else if (statusLower === 'accepted') {
    return 'bg-green-100 text-green-700'
  } else if (statusLower === 'rejected') {
    return 'bg-red-100 text-red-700'
  } else if (statusLower === 'paid') {
    return 'bg-green-400 text-white'
  } else if (statusLower === 'expired') {
    return 'bg-red-100 text-red-700'
  }
  return 'bg-gray-100 text-gray-800'
}

// Calculate days since claimed
const calculateDaysSinceClaimed = (createdAt: string) => {
  if (!createdAt) return '0 days'
  const claimDate = new Date(createdAt)
  const today = new Date()
  const diffTime = Math.abs(today.getTime() - claimDate.getTime())
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
  return `${diffDays} days`
}

// Get insurance plan name from store
const getInsurancePlanName = (insurancePlanId: string) => {
  if (!insurancePlanId) return '-'
  // Check if already in store
  const existingPlan = insurancePlanStore.insurancePlans.find(p => p.id === insurancePlanId)
  if (existingPlan) {
    return existingPlan.planName
  }
  // If not in store, return insurancePlanId as fallback
  return insurancePlanId
}

// Get insurance plan name for current ordered plan
const insurancePlanName = computed(() => {
  if (!orderedPlan.value?.insurancePlanId) return '-'
  return getInsurancePlanName(orderedPlan.value.insurancePlanId)
})

// Check if there is an active claim (status WAITING_FOR_REVIEW)
const hasActiveClaim = computed(() => {
  if (!orderedPlan.value?.claims || orderedPlan.value.claims.length === 0) {
    return false
  }
  return orderedPlan.value.claims.some(
    claim => claim.status.toUpperCase() === 'WAITING_FOR_REVIEW'
  )
})

// Check if there is an accepted claim
const hasAcceptedClaim = computed(() => {
  if (!orderedPlan.value?.claims || orderedPlan.value.claims.length === 0) {
    return false
  }
  return orderedPlan.value.claims.some(
    claim => claim.status.toUpperCase() === 'ACCEPTED'
  )
})

// Check if can create new claim (no active claim and no accepted claim)
const isPaid = computed(() => orderedPlan.value?.status?.toUpperCase() === 'PAID')
const canCreateClaim = computed(() => {
  return isPaid.value && !hasActiveClaim.value && !hasAcceptedClaim.value
})

// Check if ordered plan is expired
const isExpired = computed(() => {
  return orderedPlan.value?.status?.toUpperCase() === 'EXPIRED'
})

// Check if ordered plan is rejected (after 3 rejects)
const isRejected = computed(() => {
  return orderedPlan.value?.status?.toUpperCase() === 'REJECTED'
})

// Handle Claim button click
const handleClaimClick = () => {
  if (orderedPlanId.value && canCreateClaim.value && !isExpired.value) {
    router.push(`/claims/create?orderedPlanId=${orderedPlanId.value}`)
  }
}

// Modal state
const showClaimDetailModal = ref(false)
const selectedClaim = ref<Claim | null>(null)

// Handle view claim detail
const handleViewClaimDetail = (claimId: string) => {
  // Find the claim from orderedPlan claims
  if (orderedPlan.value?.claims) {
    const claim = orderedPlan.value.claims.find(c => c.id === claimId)
    if (claim) {
      selectedClaim.value = claim
      showClaimDetailModal.value = true
    }
  }
}

// Check if claim detail button should be shown
const shouldShowDetailButton = (status: string) => {
  const statusLower = status.toLowerCase()
  return statusLower === 'accepted' || statusLower === 'rejected'
}

// Define columns for claims table
const claimsColumns = computed<ColumnDef<Claim>[]>(() => [
  {
    accessorKey: 'id',
    header: 'CLAIM ID',
  },
  {
    id: 'planName',
    header: 'PLAN NAME',
    cell: ({ row }: any) => {
      const insurancePlanId = orderedPlan.value?.insurancePlanId
      if (insurancePlanId) {
        const planName = getInsurancePlanName(insurancePlanId)
        return h('span', planName)
      }
      return h('span', '-')
    },
  },
  {
    accessorKey: 'status',
    header: 'STATUS',
    cell: ({ row }: any) => {
      const status = row.original.status
      return h('span', {
        class: [
          'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium',
          getStatusBadgeClass(status)
        ]
      }, formatStatus(status))
    },
  },
  {
    id: 'daysSinceClaimed',
    header: 'DAYS SINCE CLAIMED',
    cell: ({ row }: any) => calculateDaysSinceClaimed(row.original.createdAt),
  },
  {
    id: 'detail',
    header: 'DETAIL',
    cell: ({ row }: any) => {
      const claim = row.original
      if (shouldShowDetailButton(claim.status)) {
        return h('a', {
          href: '#',
          class: 'text-blue-600 hover:text-blue-800 font-medium',
          onClick: (e: Event) => {
            e.preventDefault()
            handleViewClaimDetail(claim.id)
          }
        }, 'Detail')
      }
      return h('span', '-')
    },
  },
])

// Fetch data on mount
onMounted(async () => {
  if (orderedPlanId.value) {
    await orderedPlanStore.fetchOrderedPlanById(orderedPlanId.value)
    // Also fetch all insurance plans to have plan names available
    await insurancePlanStore.fetchAllInsurancePlans()
  }
})

// Watch for route changes
watch(() => route.params.id, async (newId) => {
  if (newId) {
    await orderedPlanStore.fetchOrderedPlanById(newId as string)
  }
})
</script>

<template>
  <div class="min-h-screen bg-gray-50 pt-24 pb-12 px-6">
    <div class="max-w-7xl mx-auto">
      <!-- Header -->
      <div class="mb-6 flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-black-600 mb-2">Ordered Plan Details</h1>
          <p v-if="orderedPlan" class="text-gray-600">Plan ID: {{ orderedPlan.id }}</p>
        </div>
        <VButton
          v-if="orderedPlan && !isExpired && canCreateClaim"
          variant="primary"
          size="md"
          class="bg-orange-500 hover:bg-orange-600 text-white"
          :disabled="loading"
          @click="handleClaimClick"
        >
          Claim
        </VButton>
        <VButton
          v-else-if="orderedPlan && isExpired"
          variant="outline"
          size="md"
          disabled
          class="bg-red-200 text-red-600 cursor-not-allowed"
        >
          Expired
        </VButton>
        <VButton
          v-else-if="orderedPlan && isRejected"
          variant="outline"
          size="md"
          disabled
          class="bg-red-100 text-red-700 cursor-not-allowed"
        >
          Rejected
        </VButton>
        <VButton
          v-else-if="orderedPlan && hasAcceptedClaim"
          variant="outline"
          size="md"
          disabled
          class="bg-green-200 text-green-600 cursor-not-allowed"
        >
          Already Claimed
        </VButton>
        <VButton
          v-else-if="orderedPlan && hasActiveClaim"
          variant="outline"
          size="md"
          disabled
          class="bg-blue-200 text-blue-600 cursor-not-allowed"
        >
          Claim in Review
        </VButton>
        <VButton
          v-else-if="orderedPlan && !isPaid"
          variant="outline"
          size="md"
          disabled
          class="bg-gray-200 text-gray-600 cursor-not-allowed"
        >
          Not Paid
        </VButton>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="text-center text-gray-600 py-12">
        Loading ordered plan details...
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="text-center text-red-600 py-12">
        Error: {{ error }}
      </div>

      <!-- Ordered Plan Not Found -->
      <div v-else-if="!orderedPlan" class="text-center text-gray-600 py-12">
        Ordered plan not found.
      </div>

      <!-- Ordered Plan Details -->
      <div v-else class="space-y-6">
        <!-- Information Columns -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Basic Information -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 class="text-xl font-bold text-gray-900 mb-4">Basic Information</h2>
            <div class="space-y-4">
              <VInput
                :model-value="orderedPlan.id"
                label="Plan ID"
                readonly
                class="bg-gray-50"
              />
              <VInput
                :model-value="orderedPlan.insurancePlanId"
                label="Insurance Plan ID"
                readonly
                class="bg-gray-50"
              />
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
                <span
                  :class="[
                    'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium',
                    getStatusBadgeClass(orderedPlan.status)
                  ]"
                >
                  {{ formatStatus(orderedPlan.status) }}
                </span>
              </div>
            </div>
          </div>

          <!-- Date Information -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 class="text-xl font-bold text-gray-900 mb-4">Date Information</h2>
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1.5">Expired Date</label>
                <div class="px-4 py-2.5 bg-red-50 border border-red-200 rounded-lg text-gray-900">
                  {{ formatDate(orderedPlan.expiredDate) }}
                </div>
              </div>
              <VInput
                :model-value="formatDateTime(orderedPlan.createdAt)"
                label="Created Date"
                readonly
                class="bg-gray-50"
              />
              <VInput
                :model-value="formatDateTime(orderedPlan.updatedAt)"
                label="Last Updated"
                readonly
                class="bg-gray-50"
              />
            </div>
          </div>
        </div>

        <!-- Claims Section -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 class="text-xl font-bold text-gray-900 mb-4">
            Claims ({{ orderedPlan.claims?.length || 0 }})
          </h2>
          
          <!-- No Claims Message -->
          <div v-if="!orderedPlan.claims || orderedPlan.claims.length === 0" class="text-center text-gray-500 py-8">
            No claims found for this ordered plan.
          </div>

          <!-- Claims Table -->
          <VDataTable
            v-else
            :data="orderedPlan.claims || []"
            :columns="claimsColumns"
            :page-size="10"
          />
        </div>
      </div>

      <!-- Claim Detail Modal -->
      <ClaimDetailModal
        v-model="showClaimDetailModal"
        :claim="selectedClaim"
      />
    </div>
  </div>
</template>

