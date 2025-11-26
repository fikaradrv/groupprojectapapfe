import { defineStore } from 'pinia'
import type { AuthState } from '@/interfaces/auth.interface'
import { authService } from '@/services/auth.service'

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    user: null,
    token: localStorage.getItem('token'),
    isAuthenticated: !!localStorage.getItem('token'),
    isLoading: false
  }),

  getters: {
    userRole: (state) => state.user?.roleName,
    isSuperAdmin: (state) => state.user?.roleName === 'SUPERADMIN',
    isCustomer: (state) => state.user?.roleName === 'CUSTOMER',
    isInsuranceProvider: (state) => state.user?.roleName === 'INSURANCE_PROVIDER',
  },

  actions: {
    // Set auth data dari OTT exchange (SSO)
    setAuthData(data: { user: any; token: string }) {
      console.log('📝 Setting auth data from OTT exchange')

      this.user = data.user
      this.token = data.token
      this.isAuthenticated = true

      // Save to localStorage (sama seperti ti-fe-2306245680)
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))

      console.log('✅ Auth data set for user:', data.user.username)
    },

    // Logout - bersihkan localStorage
    logout() {
      console.log('🚪 Logging out...')

      // Clear local state
      this.user = null
      this.token = null
      this.isAuthenticated = false

      // Clear localStorage
      localStorage.removeItem('token')
      localStorage.removeItem('user')

      console.log('✅ Logout complete - localStorage cleared')
    },

    async logoutAndRedirect() {
      try {
        this.isLoading = true
        await authService.logoutFromSSO()
      } catch (error) {
        console.error('❌ Failed to logout from SSO:', error)
      } finally {
        this.logout()
        this.isLoading = false
      }

      const returnUrl = window.location.origin
      authService.redirectToSSOLogin(returnUrl)
    },

    // Initialize auth - restore dari localStorage
    async initializeAuth() {
      try {
        console.log('🚀 Initializing auth...')

        // Check localStorage untuk token
        const storedToken = localStorage.getItem('token')
        const storedUser = localStorage.getItem('user')

        if (!storedToken) {
          console.log('⚠️ No token found in localStorage')
          this.isAuthenticated = false
          return
        }

        console.log('📍 Token found in localStorage, restoring auth state...')
        this.token = storedToken

        // Restore user data
        if (storedUser) {
          try {
            this.user = JSON.parse(storedUser)
            this.isAuthenticated = true
            console.log('✅ User data restored:', this.user?.username)
          } catch {
            console.warn('⚠️ Failed to parse stored user data')
            localStorage.removeItem('user')
            this.isAuthenticated = false
          }
        }

        console.log('✅ Auth initialized successfully')

      } catch (error) {
        console.error('❌ Auth initialization error:', error)
        this.logout()
      }
    },
  }
})
