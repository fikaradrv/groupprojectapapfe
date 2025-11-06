import { defineStore } from 'pinia'
import axios from 'axios'
import { toast } from 'vue-sonner'
import type { InsurancePlan, InsurancePlanRequest } from '@/interfaces/insuranceplan.interface'
import type { CommonResponseInterface } from '@/interfaces/common.response.interface'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'

export const useInsurancePlanStore = defineStore('insuranceplan', {
  state: () => ({
    insurancePlans: [] as InsurancePlan[],
    insurancePlan: null as InsurancePlan | null,
    count: 0 as number,
    loading: false,
    error: null as null | string,
  }),

  actions: {
    // Get all insurance plans
    async fetchAllInsurancePlans(search?: string) {
      this.loading = true
      this.error = null
      try {
        const params = search ? { search } : {}
        const response = await axios.get<CommonResponseInterface<InsurancePlan[]>>(
          `${API_BASE_URL}/insuranceplans`,
          { params }
        )
        if (response.data.status === 200) {
          this.insurancePlans = response.data.data || []
          if (this.insurancePlans.length === 0) {
            toast.warning('Data insurance plan kosong')
          } else {
            toast.success('Data insurance plan berhasil dimuat')
          }
        } else {
          this.error = response.data.message
        }
      } catch (err: any) {
        this.error = err.response?.data?.message || err.message || 'Failed to fetch insurance plans'
        toast.error(`Error saat memuat insurance plan: ${this.error}`)
      } finally {
        this.loading = false
      }
    },

    // Get insurance plan by id
    async fetchInsurancePlanById(id: string) {
      this.loading = true
      this.error = null
      try {
        const response = await axios.get<CommonResponseInterface<InsurancePlan>>(
          `${API_BASE_URL}/insuranceplans/${id}`
        )
        if (response.data.status === 200) {
          this.insurancePlan = response.data.data || null
        } else {
          this.error = response.data.message
        }
      } catch (err: any) {
        this.error = err.response?.data?.message || err.message || 'Failed to fetch insurance plan'
        toast.error(`Error saat memuat insurance plan: ${this.error}`)
      } finally {
        this.loading = false
      }
    },

    // Create insurance plan
    async createInsurancePlan(request: InsurancePlanRequest) {
      this.loading = true
      this.error = null
      try {
        const response = await axios.post<CommonResponseInterface<InsurancePlan>>(
          `${API_BASE_URL}/insuranceplans/create`,
          request
        )
        if (response.data.status === 201 || response.status === 200) {
          this.insurancePlan = response.data.data || null
          await this.fetchAllInsurancePlans() // Refresh list
          toast.success('Insurance plan berhasil dibuat')
          return response.data.data
        } else if (response.data.status === 400) {
          toast.warning('Gagal membuat insurance plan: Data tidak valid atau ada kesalahan pada permintaan.')
          this.error = response.data.message
          return null
        } else {
          this.error = response.data.message
          return null
        }
      } catch (err: any) {
        this.error = err.response?.data?.message || err.message || 'Failed to create insurance plan'
        toast.error(`Error saat membuat insurance plan: ${this.error}`)
        return null
      } finally {
        this.loading = false
      }
    },

    // Update insurance plan
    async updateInsurancePlan(request: InsurancePlanRequest) {
      if (!request.id) {
        this.error = 'ID is required for update'
        return null
      }
      this.loading = true
      this.error = null
      try {
        const response = await axios.put<CommonResponseInterface<InsurancePlan>>(
          `${API_BASE_URL}/insuranceplans/update`,
          request
        )
        if (response.data.status === 200) {
          this.insurancePlan = response.data.data || null
          await this.fetchAllInsurancePlans() // Refresh list
          toast.success('Insurance plan berhasil diperbarui')
          return response.data.data
        } else if (response.data.status === 400) {
          toast.warning('Gagal memperbarui insurance plan: Data tidak valid atau ada kesalahan pada permintaan.')
          this.error = response.data.message
          return null
        } else if (response.data.status === 404) {
          toast.warning('Insurance plan tidak ditemukan: Data insurance plan yang akan diperbarui tidak ditemukan.')
          this.error = response.data.message
          return null
        } else {
          this.error = response.data.message
          return null
        }
      } catch (err: any) {
        this.error = err.response?.data?.message || err.message || 'Failed to update insurance plan'
        toast.error(`Error saat memperbarui insurance plan: ${this.error}`)
        return null
      } finally {
        this.loading = false
      }
    },

    // Delete insurance plan
    async deleteInsurancePlan(id: string) {
      this.loading = true
      this.error = null
      try {
        const response = await axios.delete<CommonResponseInterface<boolean>>(
          `${API_BASE_URL}/insuranceplans/delete`,
          {
            data: { id }
          }
        )
        if (response.data.status === 200 && response.data.data) {
          await this.fetchAllInsurancePlans() // Refresh list
          toast.success('Insurance plan berhasil dihapus: Data insurance plan telah berhasil dihapus.')
          return true
        } else if (response.data.status === 404) {
          toast.warning('Insurance plan tidak ditemukan: Data insurance plan yang akan dihapus tidak ditemukan.')
          this.error = response.data.message
          return false
        } else {
          this.error = response.data.message
          return false
        }
      } catch (err: any) {
        this.error = err.response?.data?.message || err.message || 'Failed to delete insurance plan'
        toast.error(`Error saat menghapus insurance plan: ${this.error}`)
        return false
      } finally {
        this.loading = false
      }
    },

    // Get insurance plan count
    async fetchInsurancePlanCount() {
      this.loading = true
      this.error = null
      try {
        const response = await axios.get<CommonResponseInterface<number>>(
          `${API_BASE_URL}/insuranceplans/count`
        )
        if (response.data.status === 200) {
          this.count = response.data.data || 0
        } else {
          this.error = response.data.message
        }
      } catch (err: any) {
        this.error = err.response?.data?.message || err.message || 'Failed to fetch insurance plan count'
        toast.error(`Error saat memuat jumlah insurance plan: ${this.error}`)
      } finally {
        this.loading = false
      }
    },

    // Get insurance plans by service
    async fetchInsurancePlansByService(service: string) {
      this.loading = true
      this.error = null
      try {
        const response = await axios.get<CommonResponseInterface<InsurancePlan[]>>(
          `${API_BASE_URL}/insuranceplans/service/${service}`
        )
        if (response.data.status === 200) {
          return response.data.data || []
        } else {
          this.error = response.data.message
          return []
        }
      } catch (err: any) {
        this.error = err.response?.data?.message || err.message || 'Failed to fetch insurance plans by service'
        return []
      } finally {
        this.loading = false
      }
    },

    // Reset store
    reset() {
      this.insurancePlans = []
      this.insurancePlan = null
      this.count = 0
      this.error = null
    }
  }
})

