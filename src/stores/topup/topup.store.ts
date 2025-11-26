import { defineStore } from 'pinia'
import apiClient from '@/lib/axios'
import { toast } from 'vue-sonner'
import type { CommonResponseInterface } from '@/interfaces/common.response.interface'
import type { TopUpTransaction } from '@/interfaces/topup.interface'

export const useTopUpStore = defineStore('topup', {
  state: () => ({
    topups: [] as TopUpTransaction[],
    loading: false,
    error: null as string | null,
  }),

  actions: {
    async fetchAllTopUps(status?: string) {
      this.loading = true
      this.error = null
      try {
        const params = status ? { status } : undefined
        const response = await apiClient.get<CommonResponseInterface<TopUpTransaction[]>>('/topups', {
          params
        })
        if (response.data.status === 200) {
          this.topups = response.data.data ?? []
        } else {
          this.error = response.data.message ?? 'Gagal memuat data top up'
          toast.error(this.error ?? 'Gagal memuat data top up')
        }
      } catch (error: any) {
        this.error = error.response?.data?.message || error.message || 'Gagal memuat data top up'
        toast.error(this.error ?? 'Gagal memuat data top up')
      } finally {
        this.loading = false
      }
    },

    async fetchCustomerTopUps(status?: string) {
      this.loading = true
      this.error = null
      try {
        const params = status ? { status } : undefined
        const response = await apiClient.get<CommonResponseInterface<TopUpTransaction[]>>(
          '/topups/my',
          {
            params,
          },
        )
        if (response.data.status === 200) {
          this.topups = response.data.data ?? []
        } else {
          this.error = response.data.message ?? 'Gagal memuat data top up'
          toast.error(this.error ?? 'Gagal memuat data top up')
        }
      } catch (error: any) {
        this.error = error.response?.data?.message || error.message || 'Gagal memuat data top up'
        toast.error(this.error ?? 'Gagal memuat data top up')
      } finally {
        this.loading = false
      }
    },

    async updateTopUpStatus(payload: { transactionId: string; status: 'SUCCESS' | 'FAILED' }) {
      this.loading = true
      this.error = null
      try {
        const response = await apiClient.put<CommonResponseInterface<TopUpTransaction>>(
          '/topups/update-status',
          payload,
        )

        if (response.data.status === 200) {
          toast.success('Status top up berhasil diperbarui')
          return response.data.data
        }

        this.error = response.data.message ?? 'Gagal mengubah status top up'
        toast.error(this.error ?? 'Gagal mengubah status top up')
        return null
      } catch (error: any) {
        this.error =
          error.response?.data?.message || error.message || 'Gagal mengubah status top up'
        toast.error(this.error ?? 'Gagal mengubah status top up')
        return null
      } finally {
        this.loading = false
      }
    },

    async createTopUp(payload: { endUserId: string; amount: number; paymentMethodId: string }) {
      this.loading = true
      this.error = null
      try {
        const response = await apiClient.post<CommonResponseInterface<TopUpTransaction>>(
          '/topups/create',
          payload,
        )

        if (response.data.status === 201 || response.data.status === 200) {
          toast.success('Top up berhasil dibuat')
          // refresh list customer topup
          await this.fetchCustomerTopUps()
          return response.data.data
        }

        this.error = response.data.message ?? 'Gagal membuat top up'
        toast.error(this.error ?? 'Gagal membuat top up')
        return null
      } catch (error: any) {
        this.error = error.response?.data?.message || error.message || 'Gagal membuat top up'
        toast.error(this.error ?? 'Gagal membuat top up')
        return null
      } finally {
        this.loading = false
      }
    },

    async deleteTopUp(transactionId: string) {
      this.loading = true
      this.error = null
      try {
        const response = await apiClient.delete<CommonResponseInterface<TopUpTransaction>>(
          '/topups/delete',
          {
            data: { transactionId },
          },
        )

        if (response.data.status === 200) {
          toast.success('Top up transaction berhasil dihapus')
          return true
        }

        this.error = response.data.message ?? 'Gagal menghapus top up transaction'
        toast.error(this.error ?? 'Gagal menghapus top up transaction')
        return false
      } catch (error: any) {
        this.error =
          error.response?.data?.message || error.message || 'Gagal menghapus top up transaction'
        toast.error(this.error ?? 'Gagal menghapus top up transaction')
        return false
      } finally {
        this.loading = false
      }
    },

    reset() {
      this.topups = []
      this.error = null
      this.loading = false
    },
  },
})

