import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/insuranceplans',
      name: 'insuranceplans',
      component: () => import('../views/insuranceplan/InsurancePlanView.vue'),
    },
    {
      path: '/insuranceplans/create',
      name: 'create-insuranceplan',
      component: () => import('../views/insuranceplan/CreateInsurancePlanView.vue'),
    },
    {
      path: '/insuranceplans/:id',
      name: 'detail-insuranceplan',
      component: () => import('../views/insuranceplan/DetailInsurancePlanView.vue'),
    },
    {
      path: '/insuranceplans/update/:id',
      name: 'update-insuranceplan',
      component: () => import('../views/insuranceplan/UpdateInsurancePlanView.vue'),
    },
    {
      path: '/policies',
      name: 'policies',
      component: () => import('../views/policy/PolicyView.vue'),
    },
    {
      path: '/policies/create',
      name: 'create-policy',
      component: () => import('../views/policy/CreatePolicyView.vue'),
    },
    {
      path: '/policies/:id',
      name: 'detail-policy',
      component: () => import('@/views/policy/DetailPolicyView.vue'),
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

export default router
