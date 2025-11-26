import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { useAuthStore } from './stores/auth/auth.store'

const app = createApp(App)

const pinia = createPinia()
app.use(pinia)
app.use(router)

// Initialize auth on app start (sama seperti ti-fe-2306245680)
router.isReady().then(() => {
  const authStore = useAuthStore()
  authStore.initializeAuth()
})

app.mount('#app')
