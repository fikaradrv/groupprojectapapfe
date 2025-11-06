<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'

interface Point { label: string; count: number }

const props = withDefaults(defineProps<{
  // New API like the example: labels + data
  labels?: string[]
  data?: number[] // legacy name
  series?: number[] // preferred
  // Back-compat with previous API
  points?: Point[]
  yLabel?: string
}>(), {
  labels: undefined,
  data: undefined,
  series: undefined,
  points: undefined,
  yLabel: 'Insurance Plans Ordered'
})

const derivedLabels = computed(() => {
  if (props.labels && props.labels.length) return props.labels
  return (props.points || []).map(p => p.label)
})

const derivedData = computed(() => {
  if (props.series && props.series.length) return props.series
  if (props.data && props.data.length) return props.data
  return (props.points || []).map(p => p.count)
})

const maxY = computed(() => {
  const m = Math.max(0, ...derivedData.value)
  if (m === 0) return 5
  if (m <= 5) return 5
  if (m <= 10) return 10
  return Math.ceil(m / 10) * 10
})

const ticksY = computed(() => {
  const top = maxY.value
  let step = Math.ceil(top / 5)
  if (step <= 1) step = 1
  else if (step <= 2) step = 2
  else if (step <= 5) step = 5
  else step = Math.ceil(step / 5) * 5

  const arr: number[] = []
  for (let v = 0; v <= top; v += step) arr.push(v)
  if (arr[arr.length - 1] !== top) arr.push(top)
  return arr
})

// Responsive sizing
const containerRef = ref<HTMLElement | null>(null)
const svgWidth = ref(800)
const svgHeight = ref(360)
const marginLeft = 60
const marginRight = 20
const marginTop = 20
const marginBottom = 40

const innerWidth = computed(() => Math.max(320, svgWidth.value - marginLeft - marginRight))
const innerHeight = computed(() => Math.max(200, svgHeight.value - marginTop - marginBottom))

let ro: ResizeObserver | null = null
onMounted(() => {
  const measure = () => {
    if (containerRef.value) {
      const w = containerRef.value.clientWidth
      svgWidth.value = Math.max(500, w)
    }
  }
  // Initial measure with delay to ensure DOM is ready
  setTimeout(measure, 0)
  ro = new ResizeObserver(measure)
  if (containerRef.value) ro.observe(containerRef.value)
})
onBeforeUnmount(() => {
  if (ro && containerRef.value) ro.unobserve(containerRef.value)
  ro = null
})

const pathD = computed(() => {
  const n = derivedData.value.length
  if (n === 0) return ''
  const stepX = innerWidth.value / Math.max(1, n - 1)
  const scaleY = (v: number) => innerHeight.value - (v / maxY.value) * innerHeight.value
  const path = derivedData.value
    .map((v, i) => {
      const x = i * stepX
      const y = scaleY(v)
      return `${i === 0 ? 'M' : 'L'} ${x},${y}`
    })
    .join(' ')
  return path
})
</script>

<template>
  <div class="w-full" ref="containerRef">
    <svg :width="svgWidth" :height="svgHeight" class="bg-white border rounded-lg">
      <g :transform="`translate(${marginLeft},${marginTop})`">
        <rect x="0" y="0" :width="innerWidth" :height="innerHeight" fill="white" stroke="#e5e7eb" />

        <!-- Y ticks + grid -->
        <g v-for="(v, i) in ticksY" :key="i">
          <text :x="-10" :y="innerHeight - (v / maxY) * innerHeight + 4" text-anchor="end" font-size="11" fill="#6b7280">{{ v }}</text>
          <line :x1="0" :x2="innerWidth" :y1="innerHeight - (v / maxY) * innerHeight" :y2="innerHeight - (v / maxY) * innerHeight" stroke="#f3f4f6" />
        </g>

        <!-- X labels -->
        <g>
          <template v-for="(lbl, i) in derivedLabels" :key="i">
            <text :x="i * (innerWidth / Math.max(1, derivedLabels.length - 1))" :y="innerHeight + 20" text-anchor="middle" font-size="11" fill="#6b7280">{{ lbl }}</text>
          </template>
        </g>

        <!-- Line -->
        <path v-if="derivedData.length > 0 && pathD && pathD.length > 0" :d="pathD" fill="none" stroke="#3b82f6" stroke-width="2" />

        <!-- Dots -->
        <template v-for="(v, i) in derivedData" :key="i">
          <circle :cx="i * (innerWidth / Math.max(1, derivedData.length - 1))" :cy="innerHeight - (v / maxY) * innerHeight" r="3" fill="#3b82f6" />
        </template>
      </g>
    </svg>
  </div>
  <div class="text-sm text-gray-500 mt-2">{{ yLabel }}</div>
  </template>


