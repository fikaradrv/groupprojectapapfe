<script setup lang="ts">
import { computed, ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import VButton from '@/components/common/VButton.vue'
import VConfirmDialog from '@/components/common/VConfirmDialog.vue'
import { useInsurancePlanStore } from '@/stores/insuranceplan/insuranceplan'
import { useAuthStore } from '@/stores/auth/auth.store'
import type { InsurancePlan } from '@/interfaces/insuranceplan.interface'
import { ServiceEnum } from '@/interfaces/insuranceplan.interface'

const route = useRoute()
const router = useRouter()
const insurancePlanStore = useInsurancePlanStore()
const authStore = useAuthStore()

const planId = computed(() => route.params.id as string)

// Computed for insurance plan data
const insurancePlan = computed(() => insurancePlanStore.insurancePlan)

// RBAC: Check if user can view detail (Superadmin, Insurance Provider, Customer)
const canViewDetail = computed(() => {
  return authStore.isSuperAdmin || authStore.isInsuranceProvider || authStore.isCustomer
})

// RBAC: Check if user can update/delete (Superadmin, Insurance Provider)
const canUpdateOrDelete = computed(() => {
  return authStore.isSuperAdmin || authStore.isInsuranceProvider
})

// Dialog state
const showDeleteDialog = ref(false)

// Computed delete message
const deleteMessage = computed(() => {
  if (!insurancePlan.value) {
    return 'Are you sure you want to delete this insurance plan? This action cannot be undone.'
  }
  return `Are you sure you want to delete "${insurancePlan.value.planName}"? This action cannot be undone.`
})

// Format currency Rupiah
const formatRupiah = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

// Format date
const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  const options: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }
  return date.toLocaleDateString('id-ID', options).replace('pukul', 'pukul')
}

// Format services
const formatServiceLabel = (service: ServiceEnum) => {
  const labels: Record<ServiceEnum, string> = {
    [ServiceEnum.FLIGHT]: 'Flight',
    [ServiceEnum.ACCOMMODATION]: 'Accommodation',
    [ServiceEnum.RENTALS]: 'Rentals',
    [ServiceEnum.TOUR_PACKAGE]: 'Tour Package'
  }
  return labels[service] || service
}

// Handle Update
const handleUpdate = () => {
  if (planId.value) {
    router.push(`/insuranceplans/update/${planId.value}`)
  }
}

// Handle Delete - Open confirmation dialog
const handleDeleteClick = () => {
  if (!insurancePlan.value) return
  showDeleteDialog.value = true
}

// Handle Delete Confirmation
const handleDeleteConfirm = async () => {
  if (!planId.value || !insurancePlan.value) return
  
  const result = await insurancePlanStore.deleteInsurancePlan(planId.value)
  if (result) {
    // Setelah sukses, muncul notifikasi "Insurance Plan deleted successfully" dan redirect ke halaman Read All Insurance Plan
    toast.success('Insurance Plan deleted successfully')
    // Add delay to allow toast notification to be visible before redirect
    setTimeout(() => {
      router.push('/insuranceplans')
    }, 1500) // 1.5 second delay to see the toast
  }
}

// Handle Delete Cancel
const handleDeleteCancel = () => {
  showDeleteDialog.value = false
}

// Fetch data on mount
onMounted(async () => {
  // RBAC check: hanya Superadmin, Insurance Provider, dan Customer yang boleh melihat detail
  if (!canViewDetail.value) {
    toast.error('You do not have permission to view insurance plan details')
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
  <div class="min-h-screen bg-gray-50 pt-24 pb-12 px-6">
    <div class="max-w-4xl mx-auto">
      <!-- Header with Title and Action Buttons -->
      <div class="mb-8 flex items-start justify-between">
        <div>
          <h1 class="text-3xl font-bold text-gray-900 mb-2">Insurance Plan Details</h1>
          <p v-if="insurancePlan" class="text-xl text-gray-600">{{ insurancePlan.planName }}</p>
        </div>
        <!-- Action Buttons: hanya muncul untuk Superadmin dan Insurance Provider -->
        <div v-if="insurancePlan && canUpdateOrDelete" class="flex gap-3">
          <VButton
            variant="primary"
            size="md"
            @click="handleUpdate"
          >
            Update Plan
          </VButton>
          <VButton
            variant="danger"
            size="md"
            @click="handleDeleteClick"
          >
            Delete Plan
          </VButton>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="insurancePlanStore.loading" class="text-center py-12">
        <p class="text-gray-600">Loading insurance plan details...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="insurancePlanStore.error || !insurancePlan" class="text-center py-12">
        <p class="text-red-600">{{ insurancePlanStore.error || 'Insurance plan not found' }}</p>
        <VButton
          variant="primary"
          size="md"
          class="mt-4"
          @click="router.push('/insuranceplans')"
        >
          Back to Insurance Plans
        </VButton>
      </div>

      <!-- Detail Content -->
      <div v-else class="bg-white rounded-lg shadow-sm border border-gray-200 p-8 space-y-8">
        <!-- Basic Information -->
        <section>
          <h2 class="text-xl font-bold text-gray-900 mb-4">Basic Information</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">ID</label>
              <div class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-900">
                {{ insurancePlan.id }}
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Plan Name</label>
              <div class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-900">
                {{ insurancePlan.planName }}
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Provider ID</label>
              <div class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-900">
                {{ insurancePlan.providerId }}
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Expired By Days</label>
              <div class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-900">
                {{ insurancePlan.expiredByDays }} days
              </div>
            </div>
          </div>
        </section>

        <!-- Financial Information -->
        <section>
          <h2 class="text-xl font-bold text-gray-900 mb-4">Financial Information</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Price</label>
              <div class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-green-600 font-semibold">
                {{ formatRupiah(insurancePlan.price) }}
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Coverage Amount</label>
              <div class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-blue-600 font-semibold">
                {{ formatRupiah(insurancePlan.coverage) }}
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Created Date</label>
              <div class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-900">
                {{ formatDate(insurancePlan.createdAt) }}
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Last Updated</label>
              <div class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-900">
                {{ formatDate(insurancePlan.updatedAt) }}
              </div>
            </div>
          </div>
        </section>

        <!-- Coverage Details -->
        <section>
          <h2 class="text-xl font-bold text-gray-900 mb-4">Coverage Details</h2>
          <div class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-900 whitespace-pre-wrap">
            {{ insurancePlan.coverageDetails }}
          </div>
        </section>

        <!-- Applicable Services -->
        <section>
          <h2 class="text-xl font-bold text-gray-900 mb-4">Applicable Services</h2>
          <div class="flex flex-wrap gap-3">
            <span
              v-for="service in insurancePlan.applicableService"
              :key="service"
              class="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg font-medium text-sm"
            >
              {{ formatServiceLabel(service) }}
            </span>
          </div>
        </section>
      </div>
    </div>

    <!-- Delete Confirmation Dialog -->
    <VConfirmDialog
      v-model="showDeleteDialog"
      title="Delete Insurance Plan"
      :message="deleteMessage"
      confirm-text="Delete"
      cancel-text="Cancel"
      confirm-variant="danger"
      @confirm="handleDeleteConfirm"
      @cancel="handleDeleteCancel"
    >
      <!-- Informasi singkat plan -->
      <div v-if="insurancePlan" class="bg-gray-50 rounded-lg p-4 mb-4">
        <div class="space-y-2 text-sm">
          <div class="flex justify-between">
            <span class="font-medium text-gray-700">Plan ID:</span>
            <span class="text-gray-900">{{ insurancePlan.id }}</span>
          </div>
          <div class="flex justify-between">
            <span class="font-medium text-gray-700">Plan Name:</span>
            <span class="text-gray-900">{{ insurancePlan.planName }}</span>
          </div>
        </div>
      </div>
    </VConfirmDialog>
  </div>
</template>

