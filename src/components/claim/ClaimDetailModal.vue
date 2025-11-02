<script setup lang="ts">
import { computed } from 'vue'
import VButton from '@/components/common/VButton.vue'
import type { Claim } from '@/interfaces/claim.interface'

interface Props {
  modelValue: boolean
  claim: Claim | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const handleClose = () => {
  isOpen.value = false
}

// Format date to DD MMMM YYYY pukul HH.mm (Indonesian format)
const formatDateTime = (dateString: string | null | undefined) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  const datePart = date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  const timePart = date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  })
  return `${datePart} pukul ${timePart}`
}

// Check if claim is accepted
const isAccepted = computed(() => {
  return props.claim?.status?.toUpperCase() === 'ACCEPTED'
})

// Check if claim is rejected
const isRejected = computed(() => {
  return props.claim?.status?.toUpperCase() === 'REJECTED'
})

// Get modal title
const modalTitle = computed(() => {
  if (isAccepted.value) return 'Accepted Claim Details'
  if (isRejected.value) return 'Rejected Claim Details'
  return 'Claim Details'
})

// Get icon type
const iconType = computed(() => {
  if (isAccepted.value) return 'success'
  if (isRejected.value) return 'error'
  return 'info'
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-300"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-300"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isOpen"
        class="fixed inset-0 z-50 flex items-center justify-center backdrop-brightness-75 p-4"
        @click.self="handleClose"
      >
        <Transition
          enter-active-class="transition-all duration-300"
          enter-from-class="opacity-0 scale-95 translate-y-4"
          enter-to-class="opacity-100 scale-100 translate-y-0"
          leave-active-class="transition-all duration-300"
          leave-from-class="opacity-100 scale-100 translate-y-0"
          leave-to-class="opacity-0 scale-95 translate-y-4"
        >
          <div
            v-if="isOpen && claim"
            class="bg-white rounded-lg shadow-xl max-w-md w-full p-6 relative"
          >
            <!-- Icon -->
            <div class="flex justify-center mb-4">
              <div
                :class="[
                  'w-16 h-16 rounded-full flex items-center justify-center',
                  isAccepted ? 'bg-green-100' : 
                  isRejected ? 'bg-red-100' :
                  'bg-blue-100'
                ]"
              >
                <svg
                  v-if="isAccepted"
                  class="w-8 h-8 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                <svg
                  v-else-if="isRejected"
                  class="w-8 h-8 text-red-600"
                  fill="none"
                  stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
                <svg
                  v-else
                  class="w-8 h-8 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>

            <!-- Title -->
            <h3 class="text-xl font-bold text-gray-900 text-center mb-6">
              {{ modalTitle }}
            </h3>

            <!-- Claim Details -->
            <div class="space-y-4 mb-6">
              <!-- Claim ID -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1.5">
                  Claim ID
                </label>
                <div class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-900">
                  {{ claim.id }}
                </div>
              </div>

              <!-- For Accepted Claims -->
              <template v-if="isAccepted">
                <!-- Note -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1.5">
                    Note
                  </label>
                  <div class="px-4 py-2.5 bg-green-50 border border-green-200 rounded-lg text-green-800">
                    {{ claim.acceptedNote || '-' }}
                  </div>
                </div>

                <!-- Accepted Timestamp -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1.5">
                    Accepted Timestamp
                  </label>
                  <div class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-900">
                    {{ formatDateTime(claim.acceptedTimestamp) }}
                  </div>
                </div>
              </template>

              <!-- For Rejected Claims -->
              <template v-if="isRejected">
                <!-- Rejection Reason -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1.5">
                    Rejection Reason
                  </label>
                  <div class="px-4 py-2.5 bg-red-50 border border-red-200 rounded-lg text-red-800">
                    {{ claim.rejectionReason || '-' }}
                  </div>
                </div>

                <!-- Rejection Description -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1.5">
                    Rejection Description
                  </label>
                  <div class="px-4 py-2.5 bg-red-50 border border-red-200 rounded-lg text-red-800 whitespace-pre-wrap">
                    {{ claim.rejectionDescription || '-' }}
                  </div>
                </div>

                <!-- Rejection Timestamp -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1.5">
                    Rejection Timestamp
                  </label>
                  <div class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-900">
                    {{ formatDateTime(claim.rejectionTimestamp) }}
                  </div>
                </div>
              </template>
            </div>

            <!-- Close Button -->
            <div class="flex items-center justify-center">
              <VButton
                variant="outline"
                size="md"
                @click="handleClose"
                class="bg-gray-600 hover:bg-gray-700 text-white border-gray-600"
              >
                Close
              </VButton>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

