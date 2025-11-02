<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import VInput from '@/components/common/VInput.vue'
import VTextArea from '@/components/common/VTextArea.vue'
import VSelect from '@/components/common/VSelect.vue'
import VButton from '@/components/common/VButton.vue'
import VConfirmDialog from '@/components/common/VConfirmDialog.vue'
import type { Claim } from '@/interfaces/claim.interface'
import type { ProcessClaimRequest } from '@/interfaces/claim.interface'

interface Props {
  claim: Claim | null
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  claim: null,
  loading: false
})

const emit = defineEmits<{
  submit: [data: ProcessClaimRequest]
  cancel: []
}>()

// Form state
const decision = ref<string>('')
const acceptanceNote = ref<string>('')
const rejectionReason = ref<string>('')
const rejectionDescription = ref<string>('')

// Confirmation dialog
const showConfirmDialog = ref(false)
const confirmDialogTitle = ref('')
const confirmDialogMessage = ref('')
const confirmDialogIcon = ref<'info' | 'warning'>('info')

// Validation errors
const errors = ref<Record<string, string>>({})

// Decision options
const decisionOptions = computed(() => [
  { label: 'Accept Claim', value: 'ACCEPT' },
  { label: 'Reject Claim', value: 'REJECT' }
])

// Rejection reason options
const rejectionReasonOptions = computed(() => [
  { label: 'Invalid proof', value: 'Invalid proof' },
  { label: 'Missing documentation', value: 'Missing documentation' },
  { label: 'Insufficient evidence', value: 'Insufficient evidence' },
  { label: 'Out of coverage period', value: 'Out of coverage period' }
])

// Check if decision is ACCEPT
const isAcceptDecision = computed(() => decision.value === 'ACCEPT')

// Check if decision is REJECT
const isRejectDecision = computed(() => decision.value === 'REJECT')

// Validation
const validate = () => {
  errors.value = {}
  
  if (!decision.value || decision.value.trim() === '') {
    errors.value.decision = 'Decision is required'
  }
  
  if (isAcceptDecision.value) {
    if (!acceptanceNote.value || acceptanceNote.value.trim() === '') {
      errors.value.acceptanceNote = 'Acceptance Note is required when decision is ACCEPT'
    }
  }
  
  if (isRejectDecision.value) {
    if (!rejectionReason.value || rejectionReason.value.trim() === '') {
      errors.value.rejectionReason = 'Rejection Reason is required when decision is REJECT'
    }
    if (!rejectionDescription.value || rejectionDescription.value.trim() === '') {
      errors.value.rejectionDescription = 'Rejection Description is required when decision is REJECT'
    }
  }
  
  return Object.keys(errors.value).length === 0
}

// Handle submit - show confirmation dialog
const handleSubmit = () => {
  if (!validate()) {
    return
  }
  
  // Show confirmation dialog
  if (isAcceptDecision.value) {
    confirmDialogTitle.value = 'Confirm Claim Approval'
    confirmDialogMessage.value = 'Are you sure you want to approve this claim?'
    confirmDialogIcon.value = 'info'
  } else if (isRejectDecision.value) {
    confirmDialogTitle.value = 'Confirm Claim Rejection'
    confirmDialogMessage.value = 'Are you sure you want to reject this claim?'
    confirmDialogIcon.value = 'warning'
  }
  
  showConfirmDialog.value = true
}

// Handle confirm from dialog
const handleConfirm = () => {
  if (!props.claim) return
  
  const processRequest: ProcessClaimRequest = {
    claimId: props.claim.id,
    decision: decision.value,
    acceptanceNote: isAcceptDecision.value ? acceptanceNote.value.trim() : null,
    rejectionReason: isRejectDecision.value ? rejectionReason.value : null,
    rejectionDescription: isRejectDecision.value ? rejectionDescription.value.trim() : null
  }
  
  emit('submit', processRequest)
  showConfirmDialog.value = false
}

// Handle cancel
const handleCancel = () => {
  emit('cancel')
}

// Reset form when claim changes
watch(() => props.claim, (newClaim) => {
  if (newClaim) {
    decision.value = ''
    acceptanceNote.value = ''
    rejectionReason.value = ''
    rejectionDescription.value = ''
    errors.value = {}
  }
}, { immediate: true })
</script>

<template>
  <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <div class="mb-6">
      <h2 class="text-xl font-bold text-gray-900 mb-1">Process Claim</h2>
      <p class="text-sm text-gray-600">Review and make a decision on the submitted claim.</p>
    </div>

    <!-- Form Fields -->
    <div class="space-y-6">
      <!-- Claim ID Field (Read-only) -->
      <VInput
        :model-value="claim?.id || ''"
        label="Claim ID"
        required
        readonly
        disabled
        class="bg-gray-50"
        helper-text="This field is automatically filled and cannot be changed."
      />

      <!-- Claim Proof Display -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1.5">
          Claim Proof
        </label>
        <div class="px-4 py-3 bg-blue-50 border border-blue-200 rounded-lg min-h-[100px]">
          <p class="text-gray-800 whitespace-pre-wrap">{{ claim?.proof || '-' }}</p>
        </div>
        <p class="mt-1.5 text-sm text-gray-500">
          This is the proof submitted by the claimant for review.
        </p>
      </div>

      <!-- Decision Field -->
      <VSelect
        v-model="decision"
        label="Decision"
        placeholder="Select decision..."
        :options="decisionOptions"
        required
        :error="errors.decision"
      />

      <!-- Acceptance Note (conditional) -->
      <VTextArea
        v-if="isAcceptDecision"
        v-model="acceptanceNote"
        label="Acceptance Note"
        placeholder="Add notes about the claim acceptance..."
        :rows="4"
        required
        :error="errors.acceptanceNote"
        helper-text="Provide notes about why this claim is being approved."
      />

      <!-- Rejection Reason (conditional) -->
      <VSelect
        v-if="isRejectDecision"
        v-model="rejectionReason"
        label="Rejection Reason"
        placeholder="Select rejection reason..."
        :options="rejectionReasonOptions"
        required
        :error="errors.rejectionReason"
      />

      <!-- Rejection Description (conditional) -->
      <VTextArea
        v-if="isRejectDecision"
        v-model="rejectionDescription"
        label="Rejection Description"
        placeholder="Provide detailed explanation for the rejection..."
        :rows="4"
        required
        :error="errors.rejectionDescription"
        helper-text="Provide a detailed explanation for why this claim is being rejected."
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
          class="bg-blue-600 hover:bg-blue-700 text-white"
          :disabled="loading || !decision"
          @click="handleSubmit"
        >
          Process Claim
        </VButton>
      </div>
    </div>

    <!-- Confirmation Dialog -->
    <VConfirmDialog
      v-model="showConfirmDialog"
      :title="confirmDialogTitle"
      :message="confirmDialogMessage"
      :icon-type="confirmDialogIcon"
      confirm-text="Confirm"
      cancel-text="Cancel"
      confirm-variant="primary"
      @confirm="handleConfirm"
      @cancel="showConfirmDialog = false"
    />
  </div>
</template>

