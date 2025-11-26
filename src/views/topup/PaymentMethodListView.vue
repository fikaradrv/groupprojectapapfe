<script setup lang="ts">
import { computed, h, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import type { ColumnDef } from '@tanstack/vue-table'

import { useAuthStore } from '@/stores/auth/auth.store'
import { usePaymentMethodStore } from '@/stores/topup/payment-method.store'
import type { PaymentMethod } from '@/interfaces/payment-method.interface'

import VDataTable from '@/components/common/VDataTable.vue'
import PaymentMethodNavbar from '@/components/topup/PaymentMethodNavbar.vue'
import VSelect from '@/components/common/VSelect.vue'
import VConfirmDialog from '@/components/common/VConfirmDialog.vue'

const router = useRouter()
const authStore = useAuthStore()
const paymentMethodStore = usePaymentMethodStore()

const statusFilter = ref<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL')
const sortKey = ref<'methodName' | 'provider'>('methodName')
const sortDirection = ref<'asc' | 'desc'>('asc')

const confirmStatusDialogOpen = ref(false)
const confirmDeleteDialogOpen = ref(false)
const selectedMethod = ref<PaymentMethod | null>(null)
const targetStatus = ref<'ACTIVE' | 'INACTIVE'>('ACTIVE')

const isSuperadmin = computed(() => authStore.userRole === 'SUPERADMIN')

const availableStatuses = ['ALL', 'ACTIVE', 'INACTIVE'] as const

const statusOptions = computed(() =>
  availableStatuses.map((status) => ({
    label: status === 'ALL' ? 'All Status' : status,
    value: status,
  })),
)

const sortKeyOptions = computed(() => [
  { label: 'Method Name', value: 'methodName' },
  { label: 'Provider', value: 'provider' },
])

const sortedMethods = computed(() => {
  const list = [...paymentMethodStore.methods]
  return list.sort((a, b) => {
    const key = sortKey.value
    const aVal = (a[key] || '').toString().toLowerCase()
    const bVal = (b[key] || '').toString().toLowerCase()
    if (aVal === bVal) return 0
    if (sortDirection.value === 'asc') {
      return aVal < bVal ? -1 : 1
    }
    return aVal > bVal ? -1 : 1
  })
})

const columns = computed<ColumnDef<PaymentMethod>[]>(() => [
  {
    accessorKey: 'id',
    header: 'ID',
    cell: ({ getValue }) => {
      const id = getValue<string>()
      return id ? `${id.slice(0, 8)}...` : '-'
    },
  },
  {
    accessorKey: 'methodName',
    header: () =>
      h(
        'button',
        {
          class:
            'inline-flex items-center gap-1 text-left text-sm font-semibold text-slate-700 hover:text-slate-900',
          onClick: () => toggleSort('methodName'),
        },
        [
          'Method Name',
          h('span', { class: 'text-xs text-slate-400' }, sortKey.value === 'methodName' ? (sortDirection.value === 'asc' ? '▲' : '▼') : '⇅'),
        ],
      ),
    cell: ({ getValue }) => getValue<string>() || '-',
  },
  {
    accessorKey: 'provider',
    header: () =>
      h(
        'button',
        {
          class:
            'inline-flex items-center gap-1 text-left text-sm font-semibold text-slate-700 hover:text-slate-900',
          onClick: () => toggleSort('provider'),
        },
        [
          'Provider',
          h('span', { class: 'text-xs text-slate-400' }, sortKey.value === 'provider' ? (sortDirection.value === 'asc' ? '▲' : '▼') : '⇅'),
        ],
      ),
    cell: ({ getValue }) => getValue<string>() || '-',
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ getValue }) => {
      const status = (getValue<string>() || '').toUpperCase()
      const base =
        'inline-flex items-center px-3 py-1 text-xs font-semibold tracking-wide rounded-full uppercase'
      const variant =
        status === 'ACTIVE'
          ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
          : 'bg-rose-100 text-rose-700 border border-rose-200'
      return h(
        'span',
        {
          class: `${base} ${variant}`,
        },
        status || '-',
      )
    },
  },
  {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => {
      const status = (row.original.status || '').toUpperCase()
      const disabled = !isSuperadmin.value
      return h(
        'div',
        { class: 'flex items-center gap-2' },
        [
          h(
            'button',
            {
              type: 'button',
              disabled,
              class:
                'px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors ' +
                (disabled
                  ? 'border-slate-200 text-slate-300 cursor-not-allowed'
                  : 'border-indigo-500 text-indigo-600 hover:bg-indigo-50'),
              onClick: () => openStatusDialog(row.original),
            },
            'Update Status',
          ),
          h(
            'button',
            {
              type: 'button',
              disabled,
              class:
                'px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors ' +
                (disabled
                  ? 'border-slate-200 text-slate-300 cursor-not-allowed'
                  : 'border-rose-500 text-rose-600 hover:bg-rose-50'),
              onClick: () => openDeleteDialog(row.original),
            },
            'Delete',
          ),
        ],
      )
    },
  },
])

function toggleSort(key: 'methodName' | 'provider') {
  if (sortKey.value === key) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortKey.value = key
    sortDirection.value = 'asc'
  }
}

async function loadData() {
  await paymentMethodStore.fetchAll(statusFilter.value)
}

function handleRefresh() {
  loadData()
}

function handleBack() {
  router.push('/')
}

function goToCreate() {
  router.push('/payment-methods/create')
}

function openStatusDialog(method: PaymentMethod) {
  if (!isSuperadmin.value) return
  selectedMethod.value = method
  targetStatus.value = method.status?.toUpperCase() === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
  confirmStatusDialogOpen.value = true
}

async function handleConfirmUpdate() {
  if (!selectedMethod.value) return

  await paymentMethodStore.updatePaymentMethodStatus({
    paymentMethodId: selectedMethod.value.id,
    status: targetStatus.value,
  })
}

function openDeleteDialog(method: PaymentMethod) {
  if (!isSuperadmin.value) return
  selectedMethod.value = method
  confirmDeleteDialogOpen.value = true
}

async function handleConfirmDelete() {
  if (!selectedMethod.value) return

  await paymentMethodStore.deletePaymentMethod(selectedMethod.value.id)
}

onMounted(async () => {
  await loadData()
})

watch(
  () => statusFilter.value,
  async () => {
    await loadData()
  },
)
</script>

<template>
  <div class="min-h-screen bg-slate-950">
    <PaymentMethodNavbar
      :is-superadmin="isSuperadmin"
      @refresh="handleRefresh"
      @back="handleBack"
    />

    <main class="max-w-7xl mx-auto px-6 py-8 space-y-6">
      <section
        v-if="!isSuperadmin"
        class="mt-10 rounded-2xl border border-rose-200 bg-rose-50 px-6 py-4 text-sm text-rose-700"
      >
        Halaman ini hanya dapat diakses oleh akun dengan role <span class="font-semibold">SUPERADMIN</span>.
      </section>

      <section v-else class="space-y-4">
        <div class="space-y-3">
          <div
            class="flex flex-col gap-3 justify-between lg:flex-row lg:items-center"
          >
            <div class="space-y-1">
              <h2 class="text-lg font-semibold text-slate-100">
                Daftar Payment Methods
              </h2>
              <p class="text-sm text-slate-400">
                Data dapat di-filter berdasarkan status dan di-sort berdasarkan nama metode maupun provider.
              </p>
            </div>

            <div v-if="isSuperadmin" class="flex items-center gap-3">
              <button
                type="button"
                class="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md bg-emerald-500 text-white hover:bg-emerald-600 transition-colors"
                @click="goToCreate"
              >
                + Create Payment Method
              </button>
            </div>
          </div>

          <div class="flex flex-col gap-3 w-full md:flex-row md:items-end md:justify-end">
            <div class="w-full md:w-40 lg:w-48">
              <VSelect
                v-model="statusFilter"
                label="Filter Status"
                :options="statusOptions"
              />
            </div>
            <div class="w-full md:w-40 lg:w-48">
              <VSelect
                v-model="sortKey"
                label="Urut berdasarkan"
                :options="sortKeyOptions"
              />
            </div>
            <div class="flex items-center gap-2">
              <button
                type="button"
                class="px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors"
                :class="
                  sortDirection === 'asc'
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-600'
                    : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                "
                @click="sortDirection = 'asc'"
              >
                Asc
              </button>
              <button
                type="button"
                class="px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors"
                :class="
                  sortDirection === 'desc'
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-600'
                    : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                "
                @click="sortDirection = 'desc'"
              >
                Desc
              </button>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm">
          <VDataTable
            :data="sortedMethods"
            :columns="columns"
            :loading="paymentMethodStore.loading"
            :page-size="10"
          />
        </div>
      </section>
    </main>

    <VConfirmDialog
      v-model="confirmStatusDialogOpen"
      v-if="selectedMethod"
      icon-type="warning"
      confirm-text="Update Status"
      cancel-text="Batal"
      confirm-variant="primary"
      :title="`Ubah Status Payment Method`"
      :message="`Status dari payment method '${selectedMethod.methodName} - ${selectedMethod.provider}' akan diubah menjadi '${targetStatus}'.`"
      @confirm="handleConfirmUpdate"
    />

    <VConfirmDialog
      v-model="confirmDeleteDialogOpen"
      v-if="selectedMethod"
      icon-type="delete"
      confirm-text="Hapus"
      cancel-text="Batal"
      confirm-variant="danger"
      :title="`Hapus Payment Method`"
      :message="`Payment method '${selectedMethod.methodName} - ${selectedMethod.provider}' akan dihapus. Aksi ini tidak dapat dibatalkan.`"
      @confirm="handleConfirmDelete"
    />
  </div>
</template>


