<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import VInput from '@/components/common/VInput.vue'
import VTextArea from '@/components/common/VTextArea.vue'
import VCheckBox from '@/components/common/VCheckBox.vue'
import VButton from '@/components/common/VButton.vue'
import { useAuthStore } from '@/stores/auth/auth.store'
import type { InsurancePlan, InsurancePlanRequest } from '@/interfaces/insuranceplan.interface'
import { ServiceEnum } from '@/interfaces/insuranceplan.interface'

interface Props {
  mode?: 'create' | 'update'
  initialData?: InsurancePlan | null
}

const props = withDefaults(defineProps<Props>(), {
  mode: 'create',
  initialData: null
})

const emit = defineEmits<{
  submit: [data: InsurancePlanRequest]
  cancel: []
}>()

const authStore = useAuthStore()

// Form state
const providerId = ref('')
const planName = ref('')
const price = ref<number>(0)
const coverage = ref<number>(0)
const coverageDetails = ref('')
const expiredByDays = ref<number>(1)
const applicableServices = ref<ServiceEnum[]>([])

// Validation errors
const errors = ref<Record<string, string>>({})

// Service options
const serviceOptions = [
  { value: ServiceEnum.FLIGHT, label: 'Flight' },
  { value: ServiceEnum.ACCOMMODATION, label: 'Accommodation' },
  { value: ServiceEnum.RENTALS, label: 'Rentals' },
  { value: ServiceEnum.TOUR_PACKAGE, label: 'Tour Package' }
]

// Computed properties
const isUpdateMode = computed(() => props.mode === 'update')
const title = computed(() => isUpdateMode.value ? 'Update Insurance Plan' : 'Create Insurance Plan')
const subtitle = computed(() => 
  isUpdateMode.value 
    ? 'Update existing Insurance Plan in the system'
    : 'Add a new insurance plan to the system'
)
const submitButtonText = computed(() => isUpdateMode.value ? 'Save Changes' : 'Create Insurance Plan')

// Initialize form with initialData if in update mode
watch(() => props.initialData, (newData) => {
  if (newData && isUpdateMode.value) {
    providerId.value = newData.providerId
    planName.value = newData.planName
    price.value = newData.price
    coverage.value = newData.coverage
    coverageDetails.value = newData.coverageDetails
    expiredByDays.value = newData.expiredByDays
    applicableServices.value = [...newData.applicableService]
  }
}, { immediate: true })

// Initialize providerId from session login (for create mode)
onMounted(() => {
  if (!isUpdateMode.value && authStore.user?.id) {
    // Provider ID diambil otomatis dari session login Provider
    providerId.value = authStore.user.id
  }
})

// Toggle service
const toggleService = (service: ServiceEnum) => {
  const index = applicableServices.value.indexOf(service)
  if (index > -1) {
    applicableServices.value.splice(index, 1)
  } else {
    applicableServices.value.push(service)
  }
}

// Check if service is selected
const isServiceSelected = (service: ServiceEnum) => {
  return applicableServices.value.includes(service)
}

// Validation
const validate = () => {
  errors.value = {}
  
  if (!isUpdateMode.value && !providerId.value.trim()) {
    errors.value.providerId = 'Provider ID is required'
  }
  
  if (!planName.value.trim()) {
    errors.value.planName = 'Plan Name is required'
  }
  
  // Validasi: price, coverage, expiredByDays > 0
  if (!price.value || price.value <= 0) {
    errors.value.price = 'Price must be greater than 0'
  }
  
  if (!coverage.value || coverage.value <= 0) {
    errors.value.coverage = 'Coverage must be greater than 0'
  }
  
  if (!coverageDetails.value.trim()) {
    errors.value.coverageDetails = 'Coverage Details is required'
  }
  
  if (!expiredByDays.value || expiredByDays.value <= 0) {
    errors.value.expiredByDays = 'Expired By Days must be greater than 0'
  }
  
  if (applicableServices.value.length === 0) {
    errors.value.applicableServices = 'At least one applicable service must be selected'
  }
  
  return Object.keys(errors.value).length === 0
}

// Computed untuk check if form is valid (untuk enable/disable tombol)
const isFormValid = computed(() => {
  return planName.value.trim() !== '' &&
         price.value > 0 &&
         coverage.value > 0 &&
         coverageDetails.value.trim() !== '' &&
         expiredByDays.value > 0 &&
         applicableServices.value.length > 0 &&
         (!isUpdateMode.value ? providerId.value.trim() !== '' : true)
})

// Computed untuk check if there are valid changes (untuk update mode)
const hasValidChanges = computed(() => {
  if (!isUpdateMode.value || !props.initialData) {
    return isFormValid.value
  }
  
  // Check if any field has changed from initial data
  const hasChanges = 
    planName.value !== props.initialData.planName ||
    price.value !== props.initialData.price ||
    coverage.value !== props.initialData.coverage ||
    coverageDetails.value !== props.initialData.coverageDetails ||
    expiredByDays.value !== props.initialData.expiredByDays ||
    JSON.stringify(applicableServices.value.sort()) !== JSON.stringify([...props.initialData.applicableService].sort())
  
  // Button should be enabled only if there are changes AND form is valid
  return hasChanges && isFormValid.value
})

// Handle submit
const handleSubmit = () => {
  if (!validate()) {
    return
  }
  
  const formData: InsurancePlanRequest = {
    planName: planName.value,
    price: price.value,
    coverage: coverage.value,
    coverageDetails: coverageDetails.value,
    expiredByDays: expiredByDays.value,
    applicableService: applicableServices.value
  }
  
  if (isUpdateMode.value && props.initialData) {
    formData.id = props.initialData.id
  }
  
  // Provider ID tidak perlu dikirim karena backend mengambil dari JWT token
  // providerId hanya digunakan untuk display dan validasi di frontend
  
  emit('submit', formData)
}

// Handle cancel
const handleCancel = () => {
  emit('cancel')
}

// Format currency for display (helper)
const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}
</script>

<template>
  <div class="min-h-screen bg-gray-50 pt-24 pb-12 px-6">
    <div class="max-w-4xl mx-auto">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-2">{{ title }}</h1>
        <p class="text-gray-600">{{ subtitle }}</p>
      </div>

      <!-- Form Card -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
        <form @submit.prevent="handleSubmit">
          <!-- Two Column Layout -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <!-- Left Column -->
            <div class="space-y-6">
              <!-- Insurance Plan ID (Update Mode Only) -->
              <VInput
                v-if="isUpdateMode && initialData"
                v-model="initialData.id"
                label="Insurance Plan ID"
                placeholder="Insurance Plan ID"
                disabled
                required
                helper-text="Insurance Plan ID cannot be changed"
                class="bg-gray-50"
              />

              <!-- Provider ID (Auto-filled from session, disabled) -->
              <VInput
                v-if="!isUpdateMode"
                v-model="providerId"
                label="Provider ID"
                placeholder="Provider ID"
                required
                disabled
                :error="errors.providerId"
                helper-text="Automatically taken from your login session"
                class="bg-gray-50"
              />
              <VInput
                v-else-if="initialData"
                :model-value="initialData.providerId"
                label="Provider ID"
                placeholder="Provider ID"
                disabled
                required
                helper-text="Provider ID cannot be changed"
                class="bg-gray-50"
              />

              <!-- Price (IDR) -->
              <VInput
                v-model.number="price"
                type="number"
                label="Price (IDR)"
                placeholder="0"
                required
                :error="errors.price"
                :min="1"
              />

              <!-- Coverage Details -->
              <VTextArea
                v-model="coverageDetails"
                label="Coverage Details"
                placeholder="Describe what this insurance plan covers..."
                :rows="4"
                required
                :error="errors.coverageDetails"
              />

              <!-- Expired By Days -->
              <VInput
                v-model.number="expiredByDays"
                type="number"
                label="Expired By Days"
                placeholder="1"
                required
                :error="errors.expiredByDays"
                :min="1"
              />
            </div>

            <!-- Right Column -->
            <div class="space-y-6">
              <!-- Plan Name -->
              <VInput
                v-model="planName"
                label="Plan Name"
                placeholder="Enter plan name"
                required
                :error="errors.planName"
              />

              <!-- Coverage (IDR) -->
              <VInput
                v-model.number="coverage"
                type="number"
                label="Coverage (IDR)"
                placeholder="0"
                required
                :error="errors.coverage"
                :min="1"
              />
            </div>
          </div>

          <!-- Applicable Services (Full Width) -->
          <div class="mb-6">
            <label class="block text-sm font-medium text-gray-700 mb-3">
              Applicable Services
              <span class="text-red-500 ml-1">*</span>
            </label>
            <div class="flex flex-wrap gap-4">
              <div
                v-for="option in serviceOptions"
                :key="option.value"
                class="flex items-center"
              >
                <VCheckBox
                  :model-value="isServiceSelected(option.value)"
                  :label="option.label"
                  @update:model-value="toggleService(option.value)"
                />
              </div>
            </div>
            <p v-if="errors.applicableServices" class="mt-1.5 text-sm text-red-600">
              {{ errors.applicableServices }}
            </p>
          </div>

          <!-- Action Buttons -->
          <div class="flex items-center justify-end gap-4 pt-6 border-t border-gray-200">
            <VButton
              type="button"
              variant="ghost"
              size="md"
              @click="handleCancel"
            >
              Cancel
            </VButton>
            <VButton
              type="submit"
              variant="primary"
              size="md"
              :disabled="isUpdateMode ? !hasValidChanges : !isFormValid"
            >
              {{ submitButtonText }}
            </VButton>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

