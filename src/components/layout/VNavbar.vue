<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router'

const route = useRoute()

const getLinkClass = (path: string) => 
  route.path === path 
    ? 'text-blue-500 font-medium' 
    : 'text-gray-700 hover:text-blue-500 transition-colors duration-200'
</script>

<template>
  <header class="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200">
    <div class="flex items-center justify-between w-full max-w-7xl mx-auto px-6 py-4">
      <RouterLink to="/" class="text-2xl font-bold text-orange-500 hover:text-orange-600 transition-colors duration-200">
        Insurance
      </RouterLink>
      <nav class="flex items-center gap-6">
        <RouterLink to="/insuranceplans" :class="getLinkClass('/insuranceplans')" @click.prevent>
          Insurance Plan
        </RouterLink>
        <RouterLink to="/policies" :class="getLinkClass('/policies')" @click.prevent>
          Policy
        </RouterLink>
        <RouterLink to="/claims" :class="getLinkClass('/claims')" @click.prevent>
          Claim
        </RouterLink>
        <RouterLink to="/statistics" :class="getLinkClass('/statistics')" @click.prevent>
          Statistics
        </RouterLink>
      </nav>
    </div>
  </header>
</template>