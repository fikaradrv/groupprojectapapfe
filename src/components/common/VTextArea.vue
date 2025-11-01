<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  modelValue?: string
  label?: string
  placeholder?: string
  rows?: number
  disabled?: boolean
  required?: boolean
  error?: string
  helperText?: string
  maxLength?: number
}

const props = withDefaults(defineProps<Props>(), {
  rows: 4,
  disabled: false,
  required: false
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const inputClasses = computed(() => {
  const base = 'w-full px-4 py-2.5 rounded-lg border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-0 disabled:bg-gray-100 disabled:cursor-not-allowed resize-y'
  const normal = 'border-gray-300 focus:border-blue-500 focus:ring-blue-500 text-gray-900 placeholder-gray-400'
  const error = 'border-red-500 focus:border-red-500 focus:ring-red-500 text-red-900'
  
  return props.error ? `${base} ${error}` : `${base} ${normal}`
})

const currentLength = computed(() => {
  return props.modelValue?.length || 0
})
</script>

<template>
  <div class="w-full">
    <label v-if="label" class="block text-sm font-medium text-gray-700 mb-1.5">
      {{ label }}
      <span v-if="required" class="text-red-500 ml-1">*</span>
    </label>
    <textarea
      :value="modelValue"
      :placeholder="placeholder"
      :rows="rows"
      :disabled="disabled"
      :required="required"
      :maxlength="maxLength"
      :class="inputClasses"
      @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
    ></textarea>
    <div class="flex justify-between items-center mt-1.5">
      <p v-if="error" class="text-sm text-red-600">
        {{ error }}
      </p>
      <p v-else-if="helperText" class="text-sm text-gray-500">
        {{ helperText }}
      </p>
      <span v-else></span>
      <p v-if="maxLength" class="text-xs text-gray-400">
        {{ currentLength }} / {{ maxLength }}
      </p>
    </div>
  </div>
</template>

