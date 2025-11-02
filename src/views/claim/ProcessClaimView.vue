<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ProcessClaimForm from '@/components/claim/ProcessClaimForm.vue'
import { useClaimStore } from '@/stores/claim/claim'
import type { ProcessClaimRequest } from '@/interfaces/claim.interface'

const route = useRoute()
const router = useRouter()
const claimStore = useClaimStore()

// Get claimId from route params
const claimId = computed(() => route.params.id as string)

const claim = computed(() => claimStore.claim)
const loading = computed(() => claimStore.loading)

// Handle submit
const handleSubmit = async (data: ProcessClaimRequest) => {
  const result = await claimStore.processClaim(data)
  if (result) {
    // Redirect back to Claims list after successful process
    setTimeout(() => {
      router.push('/claims')
    }, 1500)
  }
}

// Handle cancel
const handleCancel = () => {
  // Redirect back to Claims list
  router.push('/claims')
}

// Fetch claim data on mount
onMounted(async () => {
  if (claimId.value) {
    await claimStore.fetchClaimById(claimId.value)
  }
})
</script>

<template>
  <div class="min-h-screen bg-gray-50 pt-24 pb-12 px-6">
    <div class="max-w-4xl mx-auto">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-4">Process Claim</h1>
        <div class="space-y-2 text-gray-700">
          <p>
            Review and make a decision on the submitted claim.
          </p>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="claimStore.loading && !claim" class="text-center text-gray-600 py-12">
        Loading claim details...
      </div>

      <!-- Error State -->
      <div v-else-if="claimStore.error && !claim" class="text-center text-red-600 py-12">
        Error: {{ claimStore.error }}
        <div class="mt-4">
          <button
            @click="router.push('/claims')"
            class="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-md text-gray-700"
          >
            Back to Claims
          </button>
        </div>
      </div>

      <!-- Claim Not Found -->
      <div v-else-if="!claimId || !claim" class="text-center text-gray-600 py-12">
        Claim not found or claimId is missing.
        <div class="mt-4">
          <button
            @click="router.push('/claims')"
            class="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-md text-gray-700"
          >
            Back to Claims
          </button>
        </div>
      </div>

      <!-- Process Claim Form -->
      <ProcessClaimForm
        v-else
        :claim="claim"
        :loading="loading"
        @submit="handleSubmit"
        @cancel="handleCancel"
      />
    </div>
  </div>
</template>

