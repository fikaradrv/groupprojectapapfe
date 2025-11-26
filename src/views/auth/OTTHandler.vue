<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center">
    <div class="text-center">
      <div class="mb-6">
        <svg v-if="isProcessing" class="animate-spin h-16 w-16 text-white mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>

        <svg v-else-if="hasError" class="h-16 w-16 text-red-400 mx-auto" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
        </svg>

        <svg v-else class="h-16 w-16 text-green-400 mx-auto" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
        </svg>
      </div>

      <h1 v-if="isProcessing" class="text-3xl font-bold text-white mb-2">🎫 Processing SSO Ticket...</h1>
      <h1 v-else-if="hasError" class="text-3xl font-bold text-white mb-2">❌ Ticket Processing Failed</h1>
      <h1 v-else class="text-3xl font-bold text-white mb-2">✅ SSO Login Successful</h1>

      <p v-if="isProcessing" class="text-white text-lg mb-4">
        Please wait while we exchange your ticket for authentication...
      </p>
      <p v-else-if="hasError" class="text-white text-lg mb-4">
        {{ errorMessage }}
      </p>
      <p v-else class="text-white text-lg mb-4">
        You have been successfully authenticated. Redirecting...
      </p>

      <div v-if="ticket" class="bg-white bg-opacity-20 rounded-lg p-4 text-white mb-6">
        <p class="text-sm">Ticket: <code class="bg-black bg-opacity-30 px-2 py-1 rounded">{{ ticket.substring(0, 20) }}...</code></p>
      </div>

      <div v-if="hasError" class="mt-6">
        <button
          @click="retryExchange"
          class="bg-white text-blue-600 font-semibold px-6 py-3 rounded-lg hover:bg-gray-100 transition-colors mr-4"
        >
          🔄 Try Again
        </button>
        <router-link
          to="/"
          class="inline-block bg-transparent border-2 border-white text-white font-semibold px-6 py-3 rounded-lg hover:bg-white hover:text-blue-600 transition-colors"
        >
          🏠 Home
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth/auth.store'
import { ottService } from '@/services/ott.service'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const isProcessing = ref(true)
const hasError = ref(false)
const errorMessage = ref('')
const ticket = ref('')

const exchangeTicket = async () => {
  try {
    isProcessing.value = true
    hasError.value = false
    errorMessage.value = ''

    const ticketParam = route.query.ticket as string

    if (!ticketParam) {
      throw new Error('No ticket found in URL parameters')
    }

    ticket.value = ticketParam
    console.log('🎫 Processing ticket:', ticketParam)

    // ✅ Exchange ticket for JWT (mendapat returnUrl dari backend)
    const exchangeResponse = await ottService.exchangeTicket(ticketParam)

    const loginData = exchangeResponse.user
    const returnUrl = exchangeResponse.returnUrl  // ✅ Get returnUrl dari backend response

    console.log('🔗 Return URL received:', returnUrl)

    // Set auth data (sama seperti ti-fe-2306245680)
    // Token bisa dari loginData.token atau exchangeResponse.token (sama saja)
    authStore.setAuthData({
      user: {
        id: loginData.id,
        username: loginData.username,
        email: loginData.email,
        name: loginData.name,
        roleName: loginData.roleName,
        gender: false,
        saldo: 0,
        createdAt: '',
        updatedAt: ''
      },
      token: loginData.token || exchangeResponse.token
    })

    console.log('✅ SSO authentication successful for:', loginData.username)

    isProcessing.value = false

    // Redirect setelah 1.5 detik
    setTimeout(() => {
      let redirectPath = '/'

      // ✅ Priority 1: Gunakan returnUrl dari backend
      if (returnUrl && isValidUrl(returnUrl)) {
        console.log('📍 Redirecting to returnUrl from backend:', returnUrl)

        try {
          const url = new URL(returnUrl)
          const path = url.pathname + url.search
          console.log('📍 Extracted path:', path)
          router.push(path)
        } catch {
          window.location.href = returnUrl
        }
        return
      }

      // ✅ Priority 2: Check dari route query redirect parameter
      const redirectParam = route.query.redirect as string | undefined
      if (redirectParam) {
        console.log('📍 Redirect from query parameter:', redirectParam)
        router.push(redirectParam)
        return
      }

      // Default redirect
      router.push(redirectPath)
    }, 1500)

  } catch (error: any) {
    console.error('❌ Ticket exchange failed:', error)
    isProcessing.value = false
    hasError.value = true
    errorMessage.value = error.message || 'Failed to process SSO ticket'
  }
}

// ✅ Validate URL
const isValidUrl = (urlString: string): boolean => {
  try {
    const url = new URL(urlString)
    return url.hostname.includes('localhost') ||
           url.hostname.endsWith('.hafizmuh.site') ||
           url.hostname === 'hafizmuh.site'
  } catch {
    return false
  }
}

const retryExchange = () => {
  exchangeTicket()
}

onMounted(() => {
  console.log('🎫 OTT Handler mounted')
  console.log('🔍 Query params:', route.query)
  exchangeTicket()
})
</script>

