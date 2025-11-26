import { defineStore } from 'pinia'
import { ref } from 'vue'
import apiClient from '@/lib/axios'
import type { OrderedPlanStatisticsResponseDTO } from '@/interfaces/statistics.interface'

export const useStatisticsStore = defineStore('statistics', () => {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const orderedPlanStats = ref<OrderedPlanStatisticsResponseDTO | null>(null)

  async function fetchOrderedPlanStats(months: number, service: string) {
    loading.value = true
    error.value = null
    try {
      const params = new URLSearchParams({ months: String(months), service: String(service) })
      const url = `/statistics/ordered-plans?${params.toString()}`
      const response = await apiClient.get<OrderedPlanStatisticsResponseDTO>(url)
      orderedPlanStats.value = response.data
    } catch (e: any) {
      error.value = e?.response?.data?.message || e?.message || 'Failed to fetch statistics'
      orderedPlanStats.value = null
    } finally {
      loading.value = false
    }
  }

  return { loading, error, orderedPlanStats, fetchOrderedPlanStats }
})


