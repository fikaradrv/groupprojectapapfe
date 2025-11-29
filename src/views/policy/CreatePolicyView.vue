<script setup lang="ts">
import { useRouter } from 'vue-router'
  import { onMounted } from 'vue'
import { toast } from 'vue-sonner'
import PolicyForm from '@/components/policy/PolicyForm.vue'
import { usePolicyStore } from '@/stores/policy/policy'
import { useAuthStore } from '@/stores/auth/auth.store'
import type { PolicyRequest } from '@/interfaces/policy.interface'

const router = useRouter()
const policyStore = usePolicyStore()
const authStore = useAuthStore()

// RBAC: Check if user can create policies (Customer and Superadmin)
const canCreate = () => {
  return authStore.isSuperAdmin || authStore.isCustomer
}

// Check RBAC on mount
onMounted(() => {
  if (!canCreate()) {
    toast.error('You do not have permission to create policies')
    router.push('/policies')
  }
})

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
