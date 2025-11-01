<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import VButton from './VButton.vue'

interface Props {
  modelValue?: string[]
  label?: string
  placeholder?: string
  disabled?: boolean
  required?: boolean
  error?: string
  helperText?: string
  maxItems?: number
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Type and press Enter to add...',
  disabled: false,
  required: false
})

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
}>()

const inputValue = ref('')
const items = ref<string[]>(props.modelValue || [])

const addItem = () => {
  const trimmedValue = inputValue.value.trim()
  if (trimmedValue && !items.value.includes(trimmedValue)) {
    if (!props.maxItems || items.value.length < props.maxItems) {
      items.value.push(trimmedValue)
      inputValue.value = ''
      emit('update:modelValue', [...items.value])
    }
  }
}

const removeItem = (index: number) => {
  items.value.splice(index, 1)
  emit('update:modelValue', [...items.value])
}

const handleKeyPress = (event: KeyboardEvent) => {
  if (event.key === 'Enter') {
    event.preventDefault()
    addItem()
  }
}

watch(() => props.modelValue, (newValue) => {
  if (newValue) {
    items.value = [...newValue]
  } else {
    items.value = []
  }
}, { deep: true })

const inputClasses = computed(() => {
  const base = 'w-full px-4 py-2.5 rounded-lg border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-0 disabled:bg-gray-100 disabled:cursor-not-allowed'
  const normal = 'border-gray-300 focus:border-blue-500 focus:ring-blue-500 text-gray-900 placeholder-gray-400'
  const error = 'border-red-500 focus:border-red-500 focus:ring-red-500 text-red-900'
  
  return props.error ? `${base} ${error}` : `${base} ${normal}`
})
</script>

<template>
  <div class="w-full">
    <label v-if="label" class="block text-sm font-medium text-gray-700 mb-1.5">
      {{ label }}
      <span v-if="required" class="text-red-500 ml-1">*</span>
    </label>
    
    <!-- Input Field -->
    <div class="flex gap-2 mb-2">
      <input
        v-model="inputValue"
        type="text"
        :placeholder="placeholder"
        :disabled="disabled || (maxItems ? items.length >= maxItems : false)"
        :class="inputClasses"
        @keypress="handleKeyPress"
      />
      <VButton
        variant="primary"
        size="md"
        :disabled="disabled || !inputValue.trim() || (maxItems ? items.length >= maxItems : false)"
        @click="addItem"
      >
        Add
      </VButton>
    </div>
    
    <!-- Items List -->
    <div v-if="items.length > 0" class="flex flex-wrap gap-2">
      <div
        v-for="(item, index) in items"
        :key="index"
        class="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg border border-blue-200"
      >
        <span class="text-sm">{{ item }}</span>
        <button
          type="button"
          :disabled="disabled"
          class="text-blue-500 hover:text-blue-700 focus:outline-none transition-colors"
          @click="removeItem(index)"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
    
    <!-- Max Items Warning -->
    <p v-if="maxItems && items.length >= maxItems" class="mt-1.5 text-sm text-amber-600">
      Maximum {{ maxItems }} items allowed
    </p>
    
    <!-- Error/Helper Text -->
    <p v-if="error" class="mt-1.5 text-sm text-red-600">
      {{ error }}
    </p>
    <p v-else-if="helperText" class="mt-1.5 text-sm text-gray-500">
      {{ helperText }}
    </p>
  </div>
</template>

