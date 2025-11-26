<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  status: string
}

const props = defineProps<Props>()

const variantClass = computed(() => {
  switch (props.status?.toUpperCase()) {
    case 'SUCCESS':
      return 'bg-emerald-100 text-emerald-700 border border-emerald-200'
    case 'FAILED':
      return 'bg-rose-100 text-rose-700 border border-rose-200'
    default:
      return 'bg-amber-100 text-amber-700 border border-amber-200'
  }
})
</script>

<template>
  <span
    class="inline-flex items-center px-3 py-1 text-xs font-semibold tracking-wide rounded-full uppercase"
    :class="variantClass"
  >
    {{ status }}
  </span>
</template>

