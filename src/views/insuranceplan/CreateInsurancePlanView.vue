<script setup lang="ts">
import { useRouter } from 'vue-router'
import InsurancePlanForm from '@/components/insuranceplan/InsurancePlanForm.vue'
import { useInsurancePlanStore } from '@/stores/insuranceplan/insuranceplan'
import type { InsurancePlanRequest } from '@/interfaces/insuranceplan.interface'

const router = useRouter()
const insurancePlanStore = useInsurancePlanStore()

const handleSubmit = async (data: InsurancePlanRequest) => {
  const result = await insurancePlanStore.createInsurancePlan(data)
  if (result) {
    // Redirect back to InsurancePlanView after successful create
    router.push('/insuranceplans')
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

