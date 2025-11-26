import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import { useAuthStore } from '@/stores/auth/auth.store'
import { ottService } from '@/services/ott.service'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/auth/ott',
      name: 'ott-handler',
      component: () => import('../views/auth/OTTHandler.vue'),
      meta: { requiresAuth: false }
    },
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { requiresAuth: true }
    },
    {
      path: '/insuranceplans',
      name: 'insuranceplans',
      component: () => import('../views/insuranceplan/InsurancePlanView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/topups',
      name: 'topups',
      component: () => import('../views/topup/TopUpListView.vue'),
      meta: { requiresAuth: true, hideNavbar: true }
    },
    {
      path: '/topups/create',
      name: 'topups-create',
      component: () => import('../views/topup/TopUpCreateView.vue'),
      meta: { requiresAuth: true, hideNavbar: true }
    },
    {
      path: '/payment-methods',
      name: 'payment-methods',
      component: () => import('../views/topup/PaymentMethodListView.vue'),
      meta: { requiresAuth: true, hideNavbar: true }
    },
    {
      path: '/payment-methods/create',
      name: 'payment-methods-create',
      component: () => import('../views/topup/PaymentMethodCreateView.vue'),
      meta: { requiresAuth: true, hideNavbar: true }
    },
    {
      path: '/insuranceplans/create',
      name: 'create-insuranceplan',
      component: () => import('../views/insuranceplan/CreateInsurancePlanView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/insuranceplans/:id',
      name: 'detail-insuranceplan',
      component: () => import('../views/insuranceplan/DetailInsurancePlanView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/insuranceplans/update/:id',
      name: 'update-insuranceplan',
      component: () => import('../views/insuranceplan/UpdateInsurancePlanView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/policies',
      name: 'policies',
      component: () => import('../views/policy/PolicyView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/policies/create',
      name: 'create-policy',
      component: () => import('../views/policy/CreatePolicyView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/policies/:id',
      name: 'detail-policy',
      component: () => import('@/views/policy/DetailPolicyView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/orderedplans/:id',
      name: 'detail-orderedplan',
      component: () => import('../views/orderedplan/DetailOrderedPlanView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/claims',
      name: 'claims',
      component: () => import('../views/claim/ClaimView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/claims/create',
      name: 'create-claim',
      component: () => import('../views/claim/CreateClaimView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/claims/:id/process',
      name: 'process-claim',
      component: () => import('../views/claim/ProcessClaimView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/statistics',
      name: 'statistics',
      component: () => import('../views/statistics/StatisticsView.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/about',
      name: 'about',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/AboutView.vue'),
    },
  ],
})

// Router guard untuk cek authentication
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()

  // Handle ticket in query (redirect to OTT handler first)
  const ticket = to.query.ticket as string | undefined
  if (ticket && to.name !== 'ott-handler') {
    const { ticket: _ticket, ...restQuery } = to.query
    const params = new URLSearchParams()
    Object.entries(restQuery).forEach(([key, value]) => {
      if (value === undefined || value === null) return
      if (Array.isArray(value)) {
        value.forEach((val) => params.append(key, String(val)))
      } else {
        params.append(key, String(value))
      }
    })
    const redirectPath = to.path + (params.toString() ? `?${params.toString()}` : '')
    return next({
      name: 'ott-handler',
      query: {
        ticket,
        redirect: redirectPath || '/'
      }
    })
  }

  // Initialize auth dari localStorage dulu
  if (!authStore.isAuthenticated && localStorage.getItem('token')) {
    await authStore.initializeAuth()
  }
  
  // Check if route requires authentication
  if (to.meta.requiresAuth) {
    if (!authStore.isAuthenticated) {
      // Redirect to SSO with return URL
      const returnUrl = window.location.origin + to.fullPath
      ottService.redirectToSSO(returnUrl)
      return
    }
  }
  
  next()
})

export default router
