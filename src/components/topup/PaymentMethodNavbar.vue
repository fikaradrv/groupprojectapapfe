<script setup lang="ts">
const props = defineProps<{
  isSuperadmin: boolean
}>()

const emit = defineEmits<{
  refresh: []
  back: []
}>()
</script>

<template>
  <header class="bg-slate-950 border-b border-slate-800 shadow-lg">
    <div
      class="max-w-7xl mx-auto px-6 py-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
    >
      <div class="space-y-2">
        <p class="text-xs uppercase tracking-[0.4em] text-slate-500">TravelAPAP • Wallet</p>
        <div class="flex items-center gap-3">
          <h1 class="text-3xl font-semibold text-white">
            Payment Methods
          </h1>
          <span
            v-if="props.isSuperadmin"
            class="text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide border bg-indigo-100 text-indigo-700 border-indigo-200"
          >
            Superadmin
          </span>
        </div>
        <p class="text-slate-400 text-sm max-w-3xl">
          Kelola daftar kanal pembayaran yang dapat digunakan customer untuk melakukan top up saldo.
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
          @click="emit('back')"
          class="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md bg-pink-500 text-white hover:bg-pink-600 transition-colors"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  </header>
</template>


