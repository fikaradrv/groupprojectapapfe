<script setup lang="ts">
import { onMounted, computed, ref } from 'vue'
import VCard from '@/components/common/VCard.vue'
import { useInsurancePlanStore } from '@/stores/insuranceplan/insuranceplan'
import { usePolicyStore } from '@/stores/policy/policy'
import { useClaimStore } from '@/stores/claim/claim'

const insurancePlanStore = useInsurancePlanStore()
const policyStore = usePolicyStore()
const claimStore = useClaimStore()

// Computed untuk count insurance plan
const insurancePlanCount = computed(() => insurancePlanStore.count)

// State untuk policy count
const policyCount = ref(0)
const claimCount = ref(0)

onMounted(async () => {
  // Fetch counts (user is already authenticated because route requires auth)
  try {
    await insurancePlanStore.fetchInsurancePlanCount()
    policyCount.value = await policyStore.fetchPolicyCount()
    claimCount.value = await claimStore.fetchClaimCount()
  } catch (error) {
    console.warn('Failed to fetch counts:', error)
    // Set default values if fetch fails
    // insurancePlanCount is computed from store, so it will be 0 if store.count is 0
    policyCount.value = 0
    claimCount.value = 0
  }
})
</script>

<template>
  <div class="min-h-screen bg-white">
    <!-- Main Content with padding for fixed navbar -->
    <main class="pt-24 pb-12 px-6">
      <div class="max-w-7xl mx-auto">
        <!-- Welcome Section -->
        <section class="text-center mb-12">
          <h1 class="text-4xl font-bold mb-2">
            <span class="text-gray-900">Welcome to </span>
            <span class="text-blue-500">Insurance</span>
          </h1>
          <p class="text-lg text-gray-600 mt-2">
            Your comprehensive travel insurance management platform
          </p>
        </section>

        <!-- Platform Statistics Section -->
        <section>
          <h2 class="text-2xl font-bold text-gray-900 text-center mb-8">
            Platform Statistics
          </h2>
          
          <!-- Statistics Cards Grid -->
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <!-- Insurance Plans Card -->
            <VCard
              title="Insurance Plans"
              :value="insurancePlanCount"
              description="Active insurance plans available"
              icon-color="blue"
            >
              <template #icon>
                <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </template>
            </VCard>

            <!-- Policy Card -->
            <VCard
              title="Policy"
              :value="policyCount"
              description="Active policies registered"
              icon-color="orange"
            >
              <template #icon>
                <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </template>
            </VCard>

            <!-- Claim Card -->
            <VCard
              title="Claim"
              :value="claimCount"
              description="Total claims submitted"
              icon-color="red"
            >
              <template #icon>
                <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </template>
            </VCard>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>

<style scoped>
</style>
