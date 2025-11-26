const SSO_AUTH_BASE_URL = import.meta.env.VITE_SSO_AUTH_URL || 'http://localhost:8083'

export const authService = {
  async logoutFromSSO(): Promise<void> {
    try {
      const response = await fetch(`${SSO_AUTH_BASE_URL}/api/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include'
      })

      if (!response.ok) {
        const body = await response.json().catch(() => null)
        throw new Error(body?.message || 'Failed to logout from SSO')
      }

      console.log('✅ Logged out from SSO service')
    } catch (error) {
      console.error('❌ Logout SSO error:', error)
      throw error
    }
  },

  redirectToSSOLogin(returnUrl: string) {
    const loginUrl = `${SSO_AUTH_BASE_URL}/api/auth/sso/authorize?returnUrl=${encodeURIComponent(returnUrl)}`
    window.location.href = loginUrl
  }
}

