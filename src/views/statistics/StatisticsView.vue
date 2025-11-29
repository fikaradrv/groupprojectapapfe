<script setup lang="ts">
import { onMounted, ref, watch, computed } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import VSelect from '@/components/common/VSelect.vue'
import LineChart from '@/components/statistic/LineChart.vue'
import { useStatisticsStore } from '@/stores/statistics/statistics'
import { useAuthStore } from '@/stores/auth/auth.store'
import { ServiceEnum } from '@/interfaces/insuranceplan.interface'

const router = useRouter()
const statisticsStore = useStatisticsStore()
const authStore = useAuthStore()

// RBAC: Check if user can view statistics (Superadmin and Insurance Provider only, Customer cannot access)
const canViewStatistics = computed(() => {
  return authStore.isSuperAdmin || authStore.isInsuranceProvider
})

const months = ref<number>(3)
const service = ref<string>('ALL')

const monthOptions = [
  { label: '3 Months', value: 3 },
  { label: '6 Months', value: 6 },
  { label: '12 Months', value: 12 }
]

const serviceOptions = [
  { label: 'All Services', value: 'ALL' },
  { label: 'Accommodation', value: ServiceEnum.ACCOMMODATION },
  { label: 'Flight', value: ServiceEnum.FLIGHT },
  { label: 'Tour Package', value: ServiceEnum.TOUR_PACKAGE },
  { label: 'Rental', value: ServiceEnum.RENTALS }
]

const labels = computed(() => statisticsStore.orderedPlanStats?.points?.map(p => p.label) || [])
const data = computed(() => statisticsStore.orderedPlanStats?.points?.map(p => p.count) || [])

async function load() {
  await statisticsStore.fetchOrderedPlanStats(months.value, service.value)
}

onMounted(async () => {
  // RBAC check: Customer tidak bisa mengakses halaman statistics
  if (!canViewStatistics.value) {
    toast.error('You do not have permission to view statistics')
    router.push('/')
    return
  }
  
  await load()
})

watch([months, service], load)
</script>

<template>
  <div class="min-h-screen bg-gray-50 pt-24 pb-12 px-6">
    <div class="max-w-7xl mx-auto">
      <h1 class="text-2xl font-bold text-gray-900 mb-2">Insurance Plan Statistics</h1>
      <p class="text-gray-600 mb-6">View the number of insurance plans ordered over time</p>

      <!-- Filters -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <VSelect v-model="months" :options="monthOptions" label="Time Period" />
          <VSelect v-model="service" :options="serviceOptions" label="Service" />
        </div>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-gray-900">
            Insurance Plans Ordered Over Time
            <span class="text-gray-500 text-sm"> ({{ months }} Months, {{ service }})</span>
          </h2>
        </div>

        <div v-if="statisticsStore.loading" class="text-gray-600">Loading...</div>
        <div v-else>
          <LineChart :labels="labels" :series="data" y-label="Insurance Plans Ordered" />
        </div>
      </div>
    </div>
  </div>
</template>


