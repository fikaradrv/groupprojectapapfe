<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import VInput from '@/components/common/VInput.vue'
import VTextArea from '@/components/common/VTextArea.vue'
import VButton from '@/components/common/VButton.vue'
import type { ClaimRequest } from '@/interfaces/claim.interface'
import type { OrderedPlan } from '@/interfaces/orderedplan.interface'

interface Props {
  orderedPlan: OrderedPlan | null
  orderedPlanId: string
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  orderedPlan: null,
  orderedPlanId: '',
  loading: false
})

const emit = defineEmits<{
  submit: [data: ClaimRequest]
  cancel: []
}>()

// Form state
const proof = ref('')

// Validation errors
const errors = ref<Record<string, string>>({})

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
  }
  return 'bg-gray-100 text-gray-800'
}

// Validation
const validate = () => {
  errors.value = {}
  
  if (!proof.value.trim()) {
    errors.value.proof = 'Proof is required'
  }
  
  return Object.keys(errors.value).length === 0
}

// Handle submit
const handleSubmit = () => {
  if (!validate()) {
    return
  }
  
  const claimRequest: ClaimRequest = {
    orderedPlanId: props.orderedPlanId,
    proof: proof.value.trim()
  }
  
  emit('submit', claimRequest)
}

// Handle cancel
const handleCancel = () => {
  emit('cancel')
}

// Reset form when orderedPlanId changes
watch(() => props.orderedPlanId, () => {
  proof.value = ''
  errors.value = {}
})
</script>

<template>
  <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <div class="mb-6">
      <h2 class="text-xl font-bold text-gray-900 mb-1">Claim Ordered Plan</h2>
      <p class="text-sm text-gray-600">Submit a claim for your ordered insurance plan.</p>
    </div>

    <!-- Ordered Plan Information -->
    <div v-if="orderedPlan" class="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
      <h3 class="text-sm font-semibold text-gray-900 mb-3">Ordered Plan Information</h3>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
        <div>
          <span class="font-medium text-gray-700">Plan ID:</span>
          <span class="ml-2 text-gray-900">{{ orderedPlan.id }}</span>
        </div>
        <div>
          <span class="font-medium text-gray-700">Insurance Plan ID:</span>
          <span class="ml-2 text-gray-900">{{ orderedPlan.insurancePlanId }}</span>
        </div>
        <div>
          <span class="font-medium text-gray-700">Status:</span>
          <span
            :class="[
              'ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium',
              getStatusBadgeClass(orderedPlan.status)
            ]"
          >
            {{ formatStatus(orderedPlan.status) }}
          </span>
        </div>
      </div>
    </div>

    <!-- Claim Form Fields -->
    <div class="space-y-6">
      <!-- Ordered Plan ID Field -->
      <VInput
        :model-value="orderedPlanId"
        label="Ordered Plan ID"
        required
        readonly
        disabled
        class="bg-gray-50"
        helper-text="This field is automatically filled and cannot be changed."
      />

      <!-- Proof Field -->
      <VTextArea
        v-model="proof"
        label="Proof"
        placeholder="Enter your proof of claim (e.g., receipts, documents, incident description...)"
        :rows="6"
        required
        :error="errors.proof"
        helper-text="Provide detailed evidence to support your claim."
      />

      <!-- Action Buttons -->
      <div class="flex justify-end gap-3 pt-4 border-t border-gray-200">
        <VButton
          variant="outline"
          size="md"
          :disabled="loading"
          @click="handleCancel"
        >
          Cancel
        </VButton>
        <VButton
          variant="primary"
          size="md"
          class="bg-orange-500 hover:bg-orange-600 text-white"
          :disabled="loading"
          @click="handleSubmit"
        >
          Submit Claim
        </VButton>
      </div>
    </div>
  </div>
</template>

