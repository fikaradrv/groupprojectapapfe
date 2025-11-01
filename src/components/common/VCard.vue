<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  title?: string
  value?: string | number
  description?: string
  icon?: string
  iconColor?: 'blue' | 'orange' | 'green' | 'red' | 'purple' | 'yellow'
  variant?: 'default' | 'outline'
}

const props = withDefaults(defineProps<Props>(), {
  iconColor: 'blue',
  variant: 'default'
})

const iconColorClasses = {
  blue: 'text-blue-500',
  orange: 'text-orange-500',
  green: 'text-green-500',
  red: 'text-red-500',
  purple: 'text-purple-500',
  yellow: 'text-yellow-500'
}

const cardClasses = computed(() => {
  const base = 'bg-white rounded-lg p-6 transition-all duration-200 hover:shadow-lg'
  const defaultVariant = 'shadow-sm border border-gray-100'
  const outlineVariant = 'border-2 border-gray-200'
  
  return props.variant === 'outline' 
    ? `${base} ${outlineVariant}` 
    : `${base} ${defaultVariant}`
})
</script>

<template>
  <div :class="cardClasses">
    <div class="flex items-start justify-between mb-4">
      <div class="flex-1">
        <h3 v-if="title" class="text-sm font-semibold text-gray-800 mb-2">
          {{ title }}
        </h3>
        <div v-if="value !== undefined" class="text-4xl font-bold text-blue-500 mb-2">
          {{ value }}
        </div>
        <p v-if="description" class="text-sm text-gray-600">
          {{ description }}
        </p>
      </div>
      <div v-if="icon || $slots.icon" :class="['text-4xl', iconColorClasses[iconColor]]">
        <slot name="icon">
          <span v-if="icon">{{ icon }}</span>
        </slot>
      </div>
    </div>
    
    <!-- Additional content slot -->
    <slot />
  </div>
</template>

