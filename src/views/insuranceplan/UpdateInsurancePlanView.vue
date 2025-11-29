<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import InsurancePlanForm from '@/components/insuranceplan/InsurancePlanForm.vue'
import { useInsurancePlanStore } from '@/stores/insuranceplan/insuranceplan'
import { useAuthStore } from '@/stores/auth/auth.store'
import type { InsurancePlanRequest } from '@/interfaces/insuranceplan.interface'

const route = useRoute()
const router = useRouter()
const insurancePlanStore = useInsurancePlanStore()
const authStore = useAuthStore()

const planId = computed(() => route.params.id as string)

// Computed for insurance plan data
const insurancePlan = computed(() => insurancePlanStore.insurancePlan)

// RBAC: Check if user can update insurance plans
const canUpdate = computed(() => {
  return authStore.isSuperAdmin || authStore.isInsuranceProvider
})

// Handle Update Submit
const handleUpdate = async (data: InsurancePlanRequest) => {
  const result = await insurancePlanStore.updateInsurancePlan(data)
  if (result) {
    // Setelah update berhasil, muncul notifikasi "Insurance Plan updated successfully" dan redirect ke halaman Detail Plan
    toast.success('Insurance Plan updated successfully')
    router.push(`/insuranceplans/${planId.value}`)
  }
}

// Handle Cancel
const handleCancel = () => {
  // Redirect back to previous page or detail page
  if (route.query.from === 'detail') {
    router.push(`/insuranceplans/${planId.value}`)
  } else {
    router.push('/insuranceplans')
  }
}

// Fetch data on mount
onMounted(async () => {
  // RBAC check: hanya Superadmin dan Insurance Provider yang boleh update
  if (!canUpdate.value) {
    toast.error('You do not have permission to update insurance plans')
    router.push('/insuranceplans')
    return
  }
  
  if (planId.value) {
    await insurancePlanStore.fetchInsurancePlanById(planId.value)
  }
})

// Watch for route changes
watch(() => route.params.id, async (newId) => {
  if (newId) {
    await insurancePlanStore.fetchInsurancePlanById(newId as string)
  }
})
</script>

<template>
  <InsurancePlanForm
    v-if="insurancePlan"
    mode="update"
    :initial-data="insurancePlan"
    @submit="handleUpdate"
    @cancel="handleCancel"
  />
  <div v-else-if="insurancePlanStore.loading" class="min-h-screen bg-gray-50 pt-24 pb-12 px-6 flex items-center justify-center">
    <p class="text-gray-600">Loading insurance plan...</p>
  </div>
  <div v-else class="min-h-screen bg-gray-50 pt-24 pb-12 px-6 flex items-center justify-center">
    <div class="text-center">
      <p class="text-red-600 mb-4">{{ insurancePlanStore.error || 'Insurance plan not found' }}</p>
      <button
        @click="router.push('/insuranceplans')"
        class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
      >
        Back to Insurance Plans
      </button>
    </div>
  </div>
</template>

