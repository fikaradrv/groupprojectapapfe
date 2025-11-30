<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import VInput from '@/components/common/VInput.vue'
import VSelect from '@/components/common/VSelect.vue'
import VButton from '@/components/common/VButton.vue'
import type { PolicyRequest } from '@/interfaces/policy.interface'
import type { InsurancePlan } from '@/interfaces/insuranceplan.interface'
import { ServiceEnum } from '@/interfaces/insuranceplan.interface'
import { useInsurancePlanStore } from '@/stores/insuranceplan/insuranceplan'
import apiClient from '@/lib/axios'

interface Props {
  mode?: 'create' | 'update'
  initialData?: any | null
}

const props = withDefaults(defineProps<Props>(), {
  mode: 'create',
  initialData: null
})

const emit = defineEmits<{
  submit: [data: PolicyRequest]
  cancel: []
}>()

const insurancePlanStore = useInsurancePlanStore()

// Form state
const bookingId = ref('')
const service = ref<ServiceEnum | ''>('')
const selectedInsurancePlanIds = ref<string[]>([])
const insurancePlanOptions = ref<InsurancePlan[]>([])
const availableInsurancePlans = ref<InsurancePlan[]>([])

// Validation errors
const errors = ref<Record<string, string>>({})

// Booking options (untuk dropdown booking yang pernah dibuat user)
interface BookingOption {
  id: string
  label: string
  service: ServiceEnum
}

const bookingOptions = ref<BookingOption[]>([])

// Computed properties
const isCreateMode = computed(() => props.mode === 'create')
const title = computed(() => isCreateMode.value ? 'Create Policy' : 'Update Policy')
const subtitle = computed(() => 
  isCreateMode.value 
    ? 'Add a new policy to the system'
    : 'Update existing policy in the system'
)
const submitButtonText = computed(() => isCreateMode.value ? 'Create Policy' : 'Update Policy')

// Helper text for service
const serviceHelperText = computed(() => {
  if (!service.value) {
    return 'Select a booking to see available insurance plans'
  }
  const count = availableInsurancePlans.value.length
  return `${count} insurance plan(s) available for ${service.value}`
})

// Watch service change to filter insurance plans
watch(service, async (newService) => {
  if (newService) {
    // Fetch insurance plans filtered by service
    await fetchInsurancePlansByService(newService as ServiceEnum)
    // Clear selected insurance plans when service changes
    selectedInsurancePlanIds.value = []
  } else {
    availableInsurancePlans.value = []
    selectedInsurancePlanIds.value = []
  }
}, { immediate: false })

// Fetch insurance plans by service
const fetchInsurancePlansByService = async (serviceEnum: ServiceEnum) => {
  try {
    const plans = await insurancePlanStore.fetchInsurancePlansByService(serviceEnum)
    availableInsurancePlans.value = plans
  } catch (error) {
    console.error('Error fetching insurance plans by service:', error)
    availableInsurancePlans.value = []
  }
}

// Get insurance plan display text
const getInsurancePlanDisplay = (planId: string) => {
  const plan = availableInsurancePlans.value.find(p => p.id === planId)
  if (!plan) return planId
  return `${plan.id} - ${plan.planName}`
}

// Get insurance plan options (exclude already selected, except current index)
const getAvailableOptions = (currentIndex: number) => {
  return availableInsurancePlans.value
    .filter((plan) => {
      // Find if this plan is selected by any dropdown (excluding empty strings)
      const selectedIndex = selectedInsurancePlanIds.value.findIndex((id, idx) => id === plan.id && id !== '')
      
      // If not selected at all, include it
      if (selectedIndex === -1) {
        return true
      }
      
      // If selected by current index, include it (to show current selection)
      if (selectedIndex === currentIndex) {
        return true
      }
      
      // Otherwise, exclude it (already selected by another dropdown)
      return false
    })
    .map(plan => ({
      value: plan.id,
      label: `${plan.id} - ${plan.planName}`
    }))
}

// Add insurance plan
const addInsurancePlan = () => {
  if (service.value && availableInsurancePlans.value.length > 0) {
    // Add empty string as placeholder - user will select from dropdown
    selectedInsurancePlanIds.value.push('')
  }
}

// Remove insurance plan
const removeInsurancePlan = (index: number) => {
  selectedInsurancePlanIds.value.splice(index, 1)
}

// Update insurance plan selection
const updateInsurancePlanSelection = (index: number, planId: string | number) => {
  const planIdString = String(planId)
  
  // Check if this plan is already selected by another dropdown (except current index)
  const existingIndex = selectedInsurancePlanIds.value.findIndex((id, idx) => id === planIdString && idx !== index)
  
  if (existingIndex !== -1) {
    // If selected by another dropdown, clear it first to prevent duplicates
    selectedInsurancePlanIds.value[existingIndex] = ''
  }
  
  // Always update current index (allows reselecting same option)
  selectedInsurancePlanIds.value[index] = planIdString || ''
}

// Validation
const validate = () => {
  errors.value = {}
  
  if (!bookingId.value.trim()) {
    errors.value.bookingId = 'Booking is required'
  }
  
  if (!service.value) {
    errors.value.service = 'Service is required'
  }
  
  // Filter out empty strings
  const validInsurancePlanIds = selectedInsurancePlanIds.value.filter(id => id && id.trim() !== '')
  
  if (validInsurancePlanIds.length === 0) {
    errors.value.insurancePlanIds = 'At least one insurance plan is required'
  }
  
  // Check for duplicates
  const uniqueIds = new Set(validInsurancePlanIds)
  if (uniqueIds.size !== validInsurancePlanIds.length) {
    errors.value.insurancePlanIds = 'Insurance plans cannot contain duplicates'
  }
  
  return Object.keys(errors.value).length === 0
}

// Handle submit
const handleSubmit = () => {
  if (!validate()) {
    return
  }
  
  // Filter out empty strings
  const validInsurancePlanIds = selectedInsurancePlanIds.value.filter(id => id && id.trim() !== '')
  
  const formData: PolicyRequest = {
    bookingId: bookingId.value.trim(),
    service: service.value as ServiceEnum,
    insurancePlanIds: validInsurancePlanIds
  }
  
  emit('submit', formData)
}

// Handle cancel
const handleCancel = () => {
  emit('cancel')
}

// Initialize form
onMounted(async () => {
  // Fetch all insurance plans initially (akan difilter berdasarkan service)
  await insurancePlanStore.fetchAllInsurancePlans()
  insurancePlanOptions.value = insurancePlanStore.insurancePlans

  // Fetch bookings milik user dari berbagai service via insurance-be
  const allBookings: BookingOption[] = []
  
  // Fetch flight bookings
  try {
    const flightResponse = await apiClient.get('/policies/flight-bookings')
    const flightData = (flightResponse.data?.data as any[]) || []
    const flightBookings = flightData.map((b) => ({
      id: b.id,
      label: `${b.id} - ${b.code || ''}`,
      service: ServiceEnum.FLIGHT
    }))
    allBookings.push(...flightBookings)
  } catch (error) {
    console.error('Error fetching flight bookings for policy form:', error)
  }
  
  // Fetch accommodation bookings
  try {
    const accommodationResponse = await apiClient.get('/policies/accommodation-bookings')
    const accommodationData = (accommodationResponse.data?.data as any[]) || []
    const accommodationBookings = accommodationData.map((b) => ({
      id: b.id,
      label: `${b.id} - ${b.code || ''}`,
      service: ServiceEnum.ACCOMMODATION
    }))
    allBookings.push(...accommodationBookings)
  } catch (error) {
    console.error('Error fetching accommodation bookings for policy form:', error)
  }
  
  // Fetch vehicle rental bookings
  try {
    const vehicleRentalResponse = await apiClient.get('/policies/vehicle-rental-bookings')
    const vehicleRentalData = (vehicleRentalResponse.data?.data as any[]) || []
    const vehicleRentalBookings = vehicleRentalData.map((b) => ({
      id: b.id,
      label: `${b.id} - ${b.code || ''}`,
      service: ServiceEnum.RENTALS
    }))
    allBookings.push(...vehicleRentalBookings)
  } catch (error) {
    console.error('Error fetching vehicle rental bookings for policy form:', error)
  }
  
  // Fetch tour package bookings
  try {
    const tourPackageResponse = await apiClient.get('/policies/tour-package-bookings')
    const tourPackageData = (tourPackageResponse.data?.data as any[]) || []
    const tourPackageBookings = tourPackageData.map((b) => ({
      id: b.id,
      label: `${b.id} - ${b.code || ''}`,
      service: ServiceEnum.TOUR_PACKAGE
    }))
    allBookings.push(...tourPackageBookings)
  } catch (error) {
    console.error('Error fetching tour package bookings for policy form:', error)
  }
  
  bookingOptions.value = allBookings
  
  if (props.initialData && !isCreateMode.value) {
    bookingId.value = props.initialData.bookingId || ''
    service.value = props.initialData.service || ''
    selectedInsurancePlanIds.value = props.initialData.orderedPlans?.map((op: any) => op.insurancePlanId) || []
  }
})

// When booking changes, automatically set service based on booking's service
const onBookingChange = (val: string) => {
  bookingId.value = val
  const selected = bookingOptions.value.find(b => b.id === val)
  if (selected) {
    service.value = selected.service
  }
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
            <!-- Booking -->
            <VSelect
              v-model="bookingId"
              label="Booking"
              placeholder="Select booking"
              :options="bookingOptions.map(b => ({ value: b.id, label: b.label }))"
              required
              :error="errors.bookingId"
              @update:modelValue="(val: string | number) => onBookingChange(String(val))"
            />
          </div>

          <!-- Service -->
          <div class="mb-6">
            <VInput
              v-model="service"
              label="Service"
              placeholder="Automatically set from selected booking"
              :error="errors.service"
              :helper-text="serviceHelperText"
              disabled
            />
          </div>

          <!-- Insurance Plans -->
          <div class="mb-6">
            <div class="flex items-center justify-between mb-4">
              <label class="block text-sm font-medium text-gray-700">
                Insurance Plans
                <span class="text-red-500 ml-1">*</span>
              </label>
              <VButton
                type="button"
                variant="primary"
                size="sm"
                :disabled="!service || availableInsurancePlans.length === 0"
                @click="addInsurancePlan"
              >
                <svg class="w-4 h-4 mr-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                </svg>
                Add Insurance Plan
              </VButton>
            </div>

            <!-- Empty State -->
            <div v-if="selectedInsurancePlanIds.length === 0" class="px-8 py-12 bg-blue-50 border border-blue-200 rounded-lg text-center">
              <svg class="w-12 h-12 mx-auto mb-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p class="text-gray-700 font-medium mb-1">No insurance plans selected</p>
              <p class="text-gray-500 text-sm">Please select a service first to see available insurance plans</p>
            </div>

            <!-- Selected Insurance Plans -->
            <div v-else class="space-y-3">
              <div
                v-for="(planId, index) in selectedInsurancePlanIds"
                :key="index"
                class="flex items-center gap-3 p-4 border border-gray-200 rounded-lg bg-gray-50"
              >
                <div class="flex-1">
                  <VSelect
                    :model-value="planId"
                    placeholder="Select insurance plan"
                    :options="getAvailableOptions(index)"
                    @update:model-value="updateInsurancePlanSelection(index, $event)"
                  />
                </div>
                <VButton
                  type="button"
                  variant="outline"
                  size="sm"
                  class="text-red-600 border-red-300 hover:bg-red-50"
                  @click="removeInsurancePlan(index)"
                >
                  Remove
                </VButton>
              </div>
            </div>

            <p v-if="errors.insurancePlanIds" class="mt-1.5 text-sm text-red-600">
              {{ errors.insurancePlanIds }}
            </p>
          </div>

          <!-- Action Buttons -->
          <div class="flex justify-end gap-3 mt-8">
            <VButton
              type="button"
              variant="outline"
              @click="handleCancel"
            >
              Cancel
            </VButton>
            <VButton
              type="submit"
              variant="primary"
              class="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {{ submitButtonText }}
            </VButton>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

