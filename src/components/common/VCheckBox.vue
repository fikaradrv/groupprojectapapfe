<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  modelValue?: boolean
  label?: string
  disabled?: boolean
  required?: boolean
  error?: string
  helperText?: string
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  required: false
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const checkboxClasses = computed(() => {
  const base = 'w-4 h-4 rounded border-gray-300 text-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-offset-0 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200'
  const error = 'border-red-500 focus:ring-red-500'
  
  return props.error ? `${base} ${error}` : base
})
</script>

<template>
  <div class="w-full">
    <label class="flex items-start gap-2 cursor-pointer" :class="{ 'cursor-not-allowed opacity-50': disabled }">
      <input
        type="checkbox"
        :checked="modelValue"
        :disabled="disabled"
        :required="required"
        :class="checkboxClasses"
        @change="emit('update:modelValue', ($event.target as HTMLInputElement).checked)"
        class="mt-0.5"
      />
      <div class="flex-1">
        <span v-if="label" class="text-sm font-medium text-gray-700">
          {{ label }}
          <span v-if="required" class="text-red-500 ml-1">*</span>
        </span>
        <p v-if="error" class="mt-1 text-sm text-red-600">
          {{ error }}
        </p>
        <p v-else-if="helperText" class="mt-1 text-sm text-gray-500">
          {{ helperText }}
        </p>
      </div>
    </label>
  </div>
</template>

