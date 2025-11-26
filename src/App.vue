<script setup lang="ts">
import { RouterView, useRoute } from 'vue-router'
import { Toaster } from 'vue-sonner'
import VNavbar from './components/layout/VNavbar.vue'

const route = useRoute()
</script>

<template>
  <Toaster position="top-center" richColors />
  <VNavbar v-if="!route.meta.hideNavbar" />
  <RouterView />
</template>
