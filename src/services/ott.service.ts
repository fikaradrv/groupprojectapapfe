/**
 * OTT (One Time Ticket) Service for SSO
 */

import type { User } from '@/interfaces/auth.interface'

const SSO_AUTH_BASE_URL = import.meta.env.VITE_SSO_AUTH_URL || 'http://localhost:8083'

export interface OTTExchangeResponse {
  user: User
  token: string
  returnUrl?: string | null
}

export const ottService = {
  /**
   * Exchange OTT ticket for JWT token
   */
  async exchangeTicket(ticket: string): Promise<OTTExchangeResponse> {
    try {
      console.log('🎫 Exchanging OTT ticket:', ticket)

      const response = await fetch(`${SSO_AUTH_BASE_URL}/api/auth/sso/exchange?ticket=${ticket}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Ticket exchange failed')
      }

      console.log('✅ Ticket exchange successful')
      console.log('🔗 Return URL from backend:', data.data.returnUrl)

      return data.data
    } catch (error: any) {
      console.error('❌ Ticket exchange error:', error)
      throw new Error(error.message || 'Failed to exchange ticket')
    }
  },

  /**
   * Redirect to SSO authorize endpoint
   */
  redirectToSSO(returnUrl: string): void {
    const ssoUrl = `${SSO_AUTH_BASE_URL}/api/auth/sso/authorize?returnUrl=${encodeURIComponent(returnUrl)}`
    console.log('🔗 Redirecting to SSO:', ssoUrl)
    window.location.href = ssoUrl
  }
}

