import { defineStore } from 'pinia'
import apiClient from '@/lib/axios'
import { toast } from 'vue-sonner'
import type { Policy, PolicyRequest, PayPolicyRequest, PayPolicySummary } from '@/interfaces/policy.interface'
import type { CommonResponseInterface } from '@/interfaces/common.response.interface'

export const usePolicyStore = defineStore('policy', {
  state: () => ({
    policies: [] as Policy[],
    policy: null as Policy | null,
    loading: false,
    error: null as null | string,
  }),

  actions: {
    // Get all policies
    async fetchAllPolicies(search?: string) {
      this.loading = true
      this.error = null
      try {
        const params = search ? { search } : {}
        const response = await apiClient.get<CommonResponseInterface<Policy[]>>(
          '/policies',
          { params }
        )
        if (response.data.status === 200) {
          this.policies = response.data.data || []
          if (this.policies.length === 0) {
            toast.warning('Data policy kosong')
          } else {
            toast.success('Data policy berhasil dimuat')
          }
        } else {
          this.error = response.data.message
        }
      } catch (err: any) {
        this.error = err.response?.data?.message || err.message || 'Failed to fetch policies'
        toast.error(`Error saat memuat policy: ${this.error}`)
      } finally {
        this.loading = false
      }
    },

    // Get policy by id
    async fetchPolicyById(id: string) {
      this.loading = true
      this.error = null
      try {
        const response = await apiClient.get<CommonResponseInterface<Policy>>(
          `/policies/${id}`
        )
        if (response.data.status === 200) {
          this.policy = response.data.data || null
        } else {
          this.error = response.data.message
        }
      } catch (err: any) {
        this.error = err.response?.data?.message || err.message || 'Failed to fetch policy'
        toast.error(`Error saat memuat policy: ${this.error}`)
      } finally {
        this.loading = false
      }
    },

    // Create policy
    async createPolicy(request: PolicyRequest) {
      this.loading = true
      this.error = null
      try {
        const response = await apiClient.post<CommonResponseInterface<Policy>>(
          '/policies/create',
          request
        )
        if (response.data.status === 201 || response.status === 200) {
          this.policy = response.data.data || null
          await this.fetchAllPolicies() // Refresh list
          toast.success('Policy berhasil dibuat')
          return response.data.data
        } else if (response.data.status === 400) {
          toast.warning('Gagal membuat policy: Data tidak valid atau ada kesalahan pada permintaan.')
          this.error = response.data.message
          return null
        } else {
          this.error = response.data.message
          return null
        }
      } catch (err: any) {
        this.error = err.response?.data?.message || err.message || 'Failed to create policy'
        toast.error(`Error saat membuat policy: ${this.error}`)
        return null
      } finally {
        this.loading = false
      }
    },

    // Pay policy - returns PayPolicySummary with bill information
    async payPolicy(request: PayPolicyRequest) {
      this.loading = true
      this.error = null
      try {
        const response = await apiClient.post<CommonResponseInterface<PayPolicySummary>>(
          '/policies/pay',
          request
        )
        if (response.data.status === 200) {
          const summary = response.data.data
          if (summary) {
            // Jika bill sudah PAID, refresh policy data
            if (summary.billStatus === 'PAID' || response.data.message?.includes('already PAID')) {
              await this.fetchPolicyById(request.id) // Refresh policy data
              toast.success('Payment successful')
            }
            return summary
          }
          return null
        } else if (response.data.status === 400) {
          toast.warning('Gagal membayar policy: Data tidak valid atau ada kesalahan pada permintaan.')
          this.error = response.data.message
          return null
        } else if (response.data.status === 404) {
          toast.warning('Policy tidak ditemukan: Data policy yang akan dibayar tidak ditemukan.')
          this.error = response.data.message
          return null
        } else {
          this.error = response.data.message
          return null
        }
      } catch (err: any) {
        this.error = err.response?.data?.message || err.message || 'Failed to pay policy'
        toast.error(`Error saat membayar policy: ${this.error}`)
        return null
      } finally {
        this.loading = false
      }
    },

    // Get policy count
    async fetchPolicyCount() {
      this.loading = true
      this.error = null
      try {
        const response = await apiClient.get<CommonResponseInterface<number>>(
          '/policies/count'
        )
        if (response.data.status === 200) {
          return response.data.data || 0
        } else {
          this.error = response.data.message
          return 0
        }
      } catch (err: any) {
        this.error = err.response?.data?.message || err.message || 'Failed to fetch policy count'
        return 0
      } finally {
        this.loading = false
      }
    },

    // Reset store
    reset() {
      this.policies = []
      this.policy = null
      this.error = null
    }
  }
})

