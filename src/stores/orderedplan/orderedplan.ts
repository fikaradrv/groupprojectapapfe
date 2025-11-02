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
    // Note: OrderedPlan is typically fetched through Policy
    // This store can be used if there's a direct endpoint for OrderedPlan in the future
    // For now, OrderedPlans are accessed via Policy.orderedPlans

    // Reset store
    reset() {
      this.orderedPlans = []
      this.orderedPlan = null
      this.error = null
    }
  }
})

