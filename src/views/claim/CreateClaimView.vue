<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
  import ClaimForm from '@/components/claim/ClaimForm.vue'
import { useClaimStore } from '@/stores/claim/claim'
import { useOrderedPlanStore } from '@/stores/orderedplan/orderedplan'
import { useAuthStore } from '@/stores/auth/auth.store'
import type { ClaimRequest } from '@/interfaces/claim.interface'

const route = useRoute()
const router = useRouter()
const claimStore = useClaimStore()
const orderedPlanStore = useOrderedPlanStore()
const authStore = useAuthStore()

// RBAC: Check if user can create claims (Customer and Superadmin)
const canCreateClaim = computed(() => {
  return authStore.isCustomer || authStore.isSuperAdmin
})

// Get orderedPlanId from route query or params
const orderedPlanId = computed(() => {
  return (route.query.orderedPlanId as string) || (route.params.orderedPlanId as string) || ''
})

const orderedPlan = computed(() => orderedPlanStore.orderedPlan)
const loading = computed(() => claimStore.loading)

// Handle submit
const handleSubmit = async (data: ClaimRequest) => {
  const result = await claimStore.createClaim(data)
  if (result) {
    // Redirect back to Ordered Plan Detail page after successful create
    router.push(`/orderedplans/${orderedPlanId.value}`)
  }
}

// Handle cancel
const handleCancel = () => {
  // Redirect back to Ordered Plan Detail page
  if (orderedPlanId.value) {
    router.push(`/orderedplans/${orderedPlanId.value}`)
  } else {
    router.push('/policies')
  }
}

// Fetch ordered plan data on mount
onMounted(async () => {
  // RBAC check: hanya Customer dan Superadmin yang boleh mengakses
  if (!canCreateClaim.value) {
    toast.error('You do not have permission to create claims')
    if (orderedPlanId.value) {
      router.push(`/orderedplans/${orderedPlanId.value}`)
    } else {
      router.push('/policies')
    }
    return
  }
  
  if (orderedPlanId.value) {
    await orderedPlanStore.fetchOrderedPlanById(orderedPlanId.value)
  }
})
</script>

<template>
  <div class="min-h-screen bg-gray-50 pt-24 pb-12 px-6">
    <div class="max-w-4xl mx-auto">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-black-600 mb-4">Claim Ordered Plan</h1>
        <div class="space-y-2 text-gray-700">
          <p>
            Submit a claim for your ordered insurance plan.
          </p>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="orderedPlanStore.loading" class="text-center text-gray-600 py-12">
        Loading ordered plan details...
      </div>

      <!-- Error State -->
      <div v-else-if="orderedPlanStore.error" class="text-center text-red-600 py-12">
        Error: {{ orderedPlanStore.error }}
      </div>

      <!-- Ordered Plan Not Found -->
      <div v-else-if="!orderedPlanId || !orderedPlan" class="text-center text-gray-600 py-12">
        Ordered plan not found or orderedPlanId is missing.
      </div>

      <!-- Claim Form -->
      <ClaimForm
        v-else
        :ordered-plan="orderedPlan"
        :ordered-plan-id="orderedPlanId"
        :loading="loading"
        @submit="handleSubmit"
        @cancel="handleCancel"
      />
    </div>
  </div>
</template>

