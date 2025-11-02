import { defineStore } from 'pinia'
import axios from 'axios'
import { toast } from 'vue-sonner'
import type { OrderedPlan } from '@/interfaces/orderedplan.interface'
import type { CommonResponseInterface } from '@/interfaces/common.response.interface'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'

export const useOrderedPlanStore = defineStore('orderedplan', {
  state: () => ({
    orderedPlans: [] as OrderedPlan[],
    orderedPlan: null as OrderedPlan | null,
    loading: false,
    error: null as null | string,
  }),

  actions: {
    // Get ordered plan by id
    async fetchOrderedPlanById(id: string) {
      this.loading = true
      this.error = null
      try {
        const response = await axios.get<CommonResponseInterface<OrderedPlan>>(
          `${API_BASE_URL}/orderedplans/${id}`
        )
        if (response.data.status === 200) {
          this.orderedPlan = response.data.data || null
        } else if (response.data.status === 404) {
          this.error = 'Ordered plan not found'
          this.orderedPlan = null
          toast.warning('Ordered plan tidak ditemukan')
        } else {
          this.error = response.data.message
          this.orderedPlan = null
        }
      } catch (err: any) {
        this.error = err.response?.data?.message || err.message || 'Failed to fetch ordered plan'
        this.orderedPlan = null
        toast.error(`Error saat memuat ordered plan: ${this.error}`)
      } finally {
        this.loading = false
      }
    },

    // Reset store
    reset() {
      this.orderedPlans = []
      this.orderedPlan = null
      this.error = null
    }
  }
})

