import { defineStore } from 'pinia'
import apiClient from '@/lib/axios'
import { toast } from 'vue-sonner'
import type { CommonResponseInterface } from '@/interfaces/common.response.interface'
import type { PaymentMethod } from '@/interfaces/payment-method.interface'

export const usePaymentMethodStore = defineStore('payment-method', {
  state: () => ({
    methods: [] as PaymentMethod[],
    loading: false,
    error: null as string | null,
  }),

  actions: {
    async fetchAll(status?: string) {
      this.loading = true
      this.error = null
      try {
        const params = status && status !== 'ALL' ? { status } : {}
        const response = await apiClient.get<CommonResponseInterface<PaymentMethod[]>>('/payment-methods', {
          params,
        })

        if (response.data.status === 200) {
          this.methods = response.data.data ?? []
        } else {
          this.error = response.data.message ?? 'Gagal memuat payment method'
          toast.error(this.error ?? 'Gagal memuat payment method')
        }
      } catch (error: any) {
        this.error = error.response?.data?.message || error.message || 'Gagal memuat payment method'
        toast.error(this.error ?? 'Gagal memuat payment method')
      } finally {
        this.loading = false
      }
    },

    async fetchActiveForCustomer() {
      this.loading = true
      this.error = null
      try {
        const response = await apiClient.get<CommonResponseInterface<PaymentMethod[]>>(
          '/payment-methods/active-list',
        )

        if (response.data.status === 200) {
          this.methods = (response.data.data ?? []).filter(
            (m) => m.status?.toUpperCase() === 'ACTIVE',
          )
        } else {
          this.error = response.data.message ?? 'Gagal memuat payment method'
          toast.error(this.error ?? 'Gagal memuat payment method')
        }
      } catch (error: any) {
        this.error = error.response?.data?.message || error.message || 'Gagal memuat payment method'
        toast.error(this.error ?? 'Gagal memuat payment method')
      } finally {
        this.loading = false
      }
    },

    async createPaymentMethod(payload: { methodName: string; provider: string }) {
      this.loading = true
      this.error = null
      try {
        const response = await apiClient.post<CommonResponseInterface<PaymentMethod>>(
          '/payment-methods/create',
          payload,
        )

        if (response.data.status === 201 || response.data.status === 200) {
          toast.success('Payment method berhasil dibuat')
          // refresh list supaya view all langsung update
          await this.fetchAll()
          return response.data.data
        }

        this.error = response.data.message ?? 'Gagal membuat payment method'
        toast.error(this.error ?? 'Gagal membuat payment method')
        return null
      } catch (error: any) {
        this.error = error.response?.data?.message || error.message || 'Gagal membuat payment method'
        toast.error(this.error ?? 'Gagal membuat payment method')
        return null
      } finally {
        this.loading = false
      }
    },

    async updatePaymentMethodStatus(payload: { paymentMethodId: string; status: 'ACTIVE' | 'INACTIVE' }) {
      this.loading = true
      this.error = null
      try {
        const response = await apiClient.put<CommonResponseInterface<PaymentMethod>>(
          '/payment-methods/update-status',
          payload,
        )

        if (response.data.status === 200) {
          toast.success('Status payment method berhasil diperbarui')
          await this.fetchAll()
          return response.data.data
        }

        this.error = response.data.message ?? 'Gagal mengubah status payment method'
        toast.error(this.error ?? 'Gagal mengubah status payment method')
        return null
      } catch (error: any) {
        this.error =
          error.response?.data?.message || error.message || 'Gagal mengubah status payment method'
        toast.error(this.error ?? 'Gagal mengubah status payment method')
        return null
      } finally {
        this.loading = false
      }
    },

    async deletePaymentMethod(id: string) {
      this.loading = true
      this.error = null
      try {
        const response = await apiClient.delete<CommonResponseInterface<PaymentMethod>>(
          '/payment-methods/delete',
          {
            data: { paymentMethodId: id },
          },
        )

        if (response.data.status === 200) {
          toast.success('Payment method berhasil dihapus')
          await this.fetchAll()
          return true
        }

        this.error = response.data.message ?? 'Gagal menghapus payment method'
        toast.error(this.error ?? 'Gagal menghapus payment method')
        return false
      } catch (error: any) {
        this.error =
          error.response?.data?.message || error.message || 'Gagal menghapus payment method'
        toast.error(this.error ?? 'Gagal menghapus payment method')
        return false
      } finally {
        this.loading = false
      }
    },

    reset() {
      this.methods = []
      this.error = null
      this.loading = false
    },
  },
})


