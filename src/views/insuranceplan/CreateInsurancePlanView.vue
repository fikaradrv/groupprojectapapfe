<script setup lang="ts">
import { useRouter } from 'vue-router'
import { onMounted } from 'vue'
import InsurancePlanForm from '@/components/insuranceplan/InsurancePlanForm.vue'
import { useInsurancePlanStore } from '@/stores/insuranceplan/insuranceplan'
import { useAuthStore } from '@/stores/auth/auth.store'
import type { InsurancePlanRequest } from '@/interfaces/insuranceplan.interface'
import { toast } from 'vue-sonner'

const router = useRouter()
const insurancePlanStore = useInsurancePlanStore()
const authStore = useAuthStore()

// RBAC: Check if user can create insurance plans
const canCreate = () => {
  return authStore.isSuperAdmin || authStore.isInsuranceProvider
}

// Check RBAC on mount
onMounted(() => {
  if (!canCreate()) {
    toast.error('You do not have permission to create insurance plans')
    router.push('/insuranceplans')
  }
})

const handleSubmit = async (data: InsurancePlanRequest) => {
  const result = await insurancePlanStore.createInsurancePlan(data)
  if (result) {
    // Setelah sukses, muncul notifikasi "Insurance Plan created successfully" dan redirect ke halaman Detail Insurance Plan
    toast.success('Insurance Plan created successfully')
    router.push(`/insuranceplans/${result.id}`)
  }
}

const handleCancel = () => {
  // Redirect back to InsurancePlanView
  router.push('/insuranceplans')
}
</script>

<template>
  <InsurancePlanForm
    mode="create"
    @submit="handleSubmit"
    @cancel="handleCancel"
  />
</template>

