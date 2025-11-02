import { defineStore } from 'pinia'
import axios from 'axios'
import { toast } from 'vue-sonner'
import type { Claim, ClaimRequest, ProcessClaimRequest } from '@/interfaces/claim.interface'
import type { CommonResponseInterface } from '@/interfaces/common.response.interface'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'

export const useClaimStore = defineStore('claim', {
  state: () => ({
    claims: [] as Claim[],
    claim: null as Claim | null,
    loading: false,
    error: null as null | string,
  }),

  actions: {
    // Create claim
    async createClaim(request: ClaimRequest) {
      this.loading = true
      this.error = null
      try {
        const response = await axios.post<CommonResponseInterface<Claim>>(
          `${API_BASE_URL}/claims/create`,
          request
        )
        if (response.data.status === 201 || response.status === 200) {
          this.claim = response.data.data || null
          toast.success('Claim berhasil dibuat')
          return response.data.data
        } else if (response.data.status === 400) {
          toast.warning('Gagal membuat claim: Data tidak valid atau ada kesalahan pada permintaan.')
          this.error = 'Bad Request'
          return null
        }
      } catch (err: any) {
        console.error('Error creating claim:', err)
        console.error('Error response:', err.response?.data)
        this.error = err.response?.data?.message || err.message || 'Unknown error'
        toast.error(`Error saat membuat claim: ${this.error}`)
        return null
      } finally {
        this.loading = false
      }
    },

    // Process claim (accept/reject)
    async processClaim(request: ProcessClaimRequest) {
      this.loading = true
      this.error = null
      try {
        const response = await axios.put<CommonResponseInterface<Claim>>(
          `${API_BASE_URL}/claims/process`,
          request
        )
        if (response.data.status === 200) {
          this.claim = response.data.data || null
          toast.success('Claim berhasil diproses')
          return response.data.data
        } else if (response.data.status === 400) {
          toast.warning('Gagal memproses claim: Data tidak valid atau ada kesalahan pada permintaan.')
          this.error = response.data.message
          return null
        } else {
          this.error = response.data.message
          return null
        }
      } catch (err: any) {
        console.error('Error processing claim:', err)
        console.error('Error response:', err.response?.data)
        this.error = err.response?.data?.message || err.message || 'Unknown error'
        toast.error(`Error saat memproses claim: ${this.error}`)
        return null
      } finally {
        this.loading = false
      }
    },

    // Get all claims with optional filters
    async fetchAllClaims(status?: string, insurancePlanId?: string, showToast: boolean = true) {
      this.loading = true
      this.error = null
      try {
        const params: Record<string, string> = {}
        if (status) params.status = status
        if (insurancePlanId) params.insurancePlanId = insurancePlanId

        const response = await axios.get<CommonResponseInterface<Claim[]>>(
          `${API_BASE_URL}/claims`,
          { params }
        )
        if (response.data.status === 200) {
          this.claims = response.data.data || []
          if (showToast) {
            if (this.claims.length === 0) {
              toast.warning('Data claim kosong')
            } else {
              toast.success('Data claim berhasil dimuat')
            }
          }
          return response.data.data
        } else {
          this.error = response.data.message
          return []
        }
      } catch (err: any) {
        this.error = err.response?.data?.message || err.message || 'Failed to fetch claims'
        if (showToast) {
          toast.error(`Error saat memuat claim: ${this.error}`)
        }
        return []
      } finally {
        this.loading = false
      }
    },

    // Get claim by id
    async fetchClaimById(id: string) {
      this.loading = true
      this.error = null
      try {
        const response = await axios.get<CommonResponseInterface<Claim>>(
          `${API_BASE_URL}/claims/${id}`
        )
        if (response.data.status === 200) {
          this.claim = response.data.data || null
          return response.data.data
        } else {
          this.error = response.data.message
          return null
        }
      } catch (err: any) {
        this.error = err.response?.data?.message || err.message || 'Failed to fetch claim'
        toast.error(`Error saat memuat claim: ${this.error}`)
        return null
      } finally {
        this.loading = false
      }
    },

    // Get claim count
    async fetchClaimCount() {
      this.loading = true
      this.error = null
      try {
        const response = await axios.get<CommonResponseInterface<number>>(
          `${API_BASE_URL}/claims/count`
        )
        if (response.data.status === 200) {
          return response.data.data || 0
        } else {
          this.error = response.data.message
          return 0
        }
      } catch (err: any) {
        this.error = err.response?.data?.message || err.message || 'Failed to fetch claim count'
        return 0
      } finally {
        this.loading = false
      }
    },

    // Reset store
    reset() {
      this.claims = []
      this.claim = null
      this.error = null
    }
  }
})

