<script setup lang="ts">
import { useRouter } from 'vue-router'
import PolicyForm from '@/components/policy/PolicyForm.vue'
import { usePolicyStore } from '@/stores/policy/policy'
import type { PolicyRequest } from '@/interfaces/policy.interface'

const router = useRouter()
const policyStore = usePolicyStore()

// Handle form submit
const handleSubmit = async (formData: PolicyRequest) => {
  const result = await policyStore.createPolicy(formData)
  if (result) {
    // Redirect to detail page
    router.push(`/policies/${result.id}`)
  }
}

// Handle cancel
const handleCancel = () => {
  router.push('/policies')
}
</script>

<template>
  <PolicyForm
    mode="create"
    @submit="handleSubmit"
    @cancel="handleCancel"
  />
</template>
