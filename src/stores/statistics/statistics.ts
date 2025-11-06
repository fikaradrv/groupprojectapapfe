import { defineStore } from 'pinia'
import { ref } from 'vue'
import axios from 'axios'
import type { OrderedPlanStatisticsResponseDTO } from '@/interfaces/statistics.interface'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'

export const useStatisticsStore = defineStore('statistics', () => {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const orderedPlanStats = ref<OrderedPlanStatisticsResponseDTO | null>(null)

  async function fetchOrderedPlanStats(months: number, service: string) {
    loading.value = true
    error.value = null
    try {
      const params = new URLSearchParams({ months: String(months), service: String(service) })
      const url = `${API_BASE_URL}/statistics/ordered-plans?${params.toString()}`
      const response = await axios.get<OrderedPlanStatisticsResponseDTO>(url)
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


