<script setup lang="ts">
const props = defineProps<{
  isSuperadmin: boolean
}>()

const emit = defineEmits<{
  refresh: []
  back: []
  'create-topup': []
}>()
</script>

<template>
  <header class="bg-slate-950 border-b border-slate-800 shadow-lg">
    <div class="max-w-7xl mx-auto px-6 py-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div class="space-y-2">
        <p class="text-xs uppercase tracking-[0.4em] text-slate-500">TravelAPAP • Wallet</p>
        <div class="flex items-center gap-3">
          <h1 class="text-3xl font-semibold text-white">
            {{ props.isSuperadmin ? 'Top-Up Control Center' : 'My Top-Up Activity' }}
          </h1>
          <span
            class="text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide border"
            :class="
              props.isSuperadmin
                ? 'bg-indigo-100 text-indigo-700 border-indigo-200'
                : 'bg-emerald-100 text-emerald-700 border-emerald-200'
            "
          >
            {{ props.isSuperadmin ? 'Superadmin' : 'Customer' }}
          </span>
        </div>
        <p class="text-slate-400 text-sm max-w-3xl">
          {{
            props.isSuperadmin
              ? 'Monitor & audit every top-up transaction in real-time, complete with status control.'
              : 'Stay on top of your wallet activity and monitor each top-up request immediately.'
          }}
        </p>
      </div>

      <div class="flex flex-wrap gap-3">
        <button
          @click="emit('refresh')"
          class="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md border border-slate-700 text-slate-200 hover:bg-slate-800 transition-colors"
        >
          Refresh
        </button>
        <button
          v-if="!props.isSuperadmin"
          @click="emit('create-topup')"
          class="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md bg-emerald-500 text-white hover:bg-emerald-600 transition-colors"
        >
          Top Up
        </button>
        <button
          @click="emit('back')"
          class="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md bg-pink-500 text-white hover:bg-pink-600 transition-colors"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  </header>
</template>

