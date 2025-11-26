import axios, { type AxiosInstance, type AxiosError } from 'axios'
import { useAuthStore } from '@/stores/auth/auth.store'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8082/api'

const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor - add token automatically (sama seperti ti-fe-2306245680)
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
      console.log('Token added to request:', config.url)
    } else {
      console.warn('No token available for request:', config.url)
    }
    return config
  },
  (error) => {
    console.error('Request interceptor error:', error)
    return Promise.reject(error)
  }
)

// Response interceptor - handle errors (sama seperti ti-fe-2306245680)
axiosInstance.interceptors.response.use(
  (response) => {
    console.log('Response received:', response.status, response.config.url)
    return response
  },
  (error: AxiosError) => {
    console.error('Response error:', error.response?.status, error.message)

    // Handle 401 Unauthorized
    if (error.response?.status === 401) {
      console.error('Unauthorized (401) - Session expired')
      const authStore = useAuthStore()
      authStore.logout()

      // Redirect to SSO
      const returnUrl = window.location.href
      const ssoUrl = `${import.meta.env.VITE_SSO_AUTH_URL || 'http://localhost:8083'}/api/auth/sso/authorize?returnUrl=${encodeURIComponent(returnUrl)}`
      window.location.href = ssoUrl

      return Promise.reject(error)
    }

    return Promise.reject(error)
  }
)

export default axiosInstance

