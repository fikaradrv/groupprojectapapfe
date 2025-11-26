<script setup lang="ts">
import { onMounted, ref, computed, h, watch } from 'vue'
import { useRouter } from 'vue-router'
import type { ColumnDef } from '@tanstack/vue-table'

import { useAuthStore } from '@/stores/auth/auth.store'
import { useTopUpStore } from '@/stores/topup/topup.store'
import type { TopUpTransaction } from '@/interfaces/topup.interface'
import VDataTable from '@/components/common/VDataTable.vue'
import TopUpStatusBadge from '@/components/topup/TopUpStatusBadge.vue'
import TopUpNavbar from '@/components/topup/TopUpNavbar.vue'
import VConfirmDialog from '@/components/common/VConfirmDialog.vue'
import VButton from '@/components/common/VButton.vue'

const router = useRouter()
const authStore = useAuthStore()
const topUpStore = useTopUpStore()
const emit = defineEmits<{
  (e: 'update-status', payload: TopUpTransaction): void
}>()

const statusFilter = ref<'ALL' | 'PENDING' | 'SUCCESS' | 'FAILED'>('ALL')
const sortDirection = ref<'asc' | 'desc'>('desc')

const isSuperadmin = computed(() => authStore.isSuperAdmin)
const isCustomer = computed(() => authStore.userRole === 'CUSTOMER')

const chooseStatusDialogOpen = ref(false)
const confirmDialogOpen = ref(false)
const selectedTopUp = ref<TopUpTransaction | null>(null)
const targetStatus = ref<'SUCCESS' | 'FAILED' | null>(null)

const availableStatuses = ['ALL', 'PENDING', 'SUCCESS', 'FAILED']

const sortedTopUps = computed(() => {
  const cloned = [...topUpStore.topups]
  return cloned.sort((a, b) => {
    const dateA = new Date(a.date).getTime()
    const dateB = new Date(b.date).getTime()
    return sortDirection.value === 'asc' ? dateA - dateB : dateB - dateA
  })
})

const columns = computed<ColumnDef<TopUpTransaction>[]>(() => {
  const baseColumns: ColumnDef<TopUpTransaction>[] = [
    {
      accessorKey: 'id',
      header: 'ID',
      cell: ({ getValue }) => {
        const id = getValue<string>()
        return id ? `${id.slice(0, 8)}...` : '-'
      },
    },
    {
      accessorKey: 'amount',
      header: 'Amount',
      cell: ({ getValue }) =>
        new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(
          Number(getValue<number>() || 0)
        ),
    },
    {
      id: 'method',
      header: 'Method',
      cell: ({ row }) => {
        const method = row.original.paymentMethodName || 'Unknown Method'
        const provider = row.original.paymentMethodProvider
        return provider ? `${method} - ${provider}` : method
      },
    },
    {
      accessorKey: 'date',
      header: 'Date',
      cell: ({ getValue }) =>
        new Intl.DateTimeFormat('id-ID', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }).format(new Date(getValue<string>())),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => h(TopUpStatusBadge, { status: row.original.status }),
    },
  ]

  if (isSuperadmin.value) {
    baseColumns.push({
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const isPending = row.original.status?.toUpperCase() === 'PENDING'
        return h(
          'div',
          { class: 'flex items-center gap-2' },
          [
            h(
              'button',
              {
                class: [
                  'px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors',
                  isPending
                    ? 'border-indigo-500 text-indigo-600 hover:bg-indigo-50'
                    : 'border-slate-200 text-slate-400 cursor-not-allowed',
                ],
                disabled: !isPending,
                onClick: () => {
                  if (isPending) {
                    openChooseStatusDialog(row.original)
                  }
                },
              },
              'Update Status',
            ),
            h(
              'button',
              {
                class: [
                  'px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors',
                  'border-rose-500 text-rose-600 hover:bg-rose-50',
                ],
                onClick: () => openDeleteDialog(row.original),
              },
              'Delete',
            ),
          ],
        )
      },
    })
  }

  return baseColumns
})

const isLoading = computed(() => topUpStore.loading)
const hasData = computed(() => sortedTopUps.value.length > 0)

const loadData = async () => {
  const statusParam = statusFilter.value === 'ALL' ? undefined : statusFilter.value
  if (isSuperadmin.value) {
    await topUpStore.fetchAllTopUps(statusParam)
  } else {
    await topUpStore.fetchCustomerTopUps(statusParam)
  }
}

const handleBack = () => {
  router.push('/')
}

const handleCreateTopUp = () => {
  if (!isCustomer.value) return
  router.push('/topups/create')
}

const openChooseStatusDialog = (topup: TopUpTransaction) => {
  selectedTopUp.value = topup
  targetStatus.value = null
  chooseStatusDialogOpen.value = true
}

const chooseStatus = (status: 'SUCCESS' | 'FAILED') => {
  targetStatus.value = status
  chooseStatusDialogOpen.value = false
  confirmDialogOpen.value = true
}

const handleConfirmUpdateStatus = async () => {
  if (!selectedTopUp.value || !targetStatus.value) return

  const result = await topUpStore.updateTopUpStatus({
    transactionId: selectedTopUp.value.id,
    status: targetStatus.value,
  })

  if (result) {
    await loadData()
  }
}

const deleteDialogOpen = ref(false)

const openDeleteDialog = (topup: TopUpTransaction) => {
  selectedTopUp.value = topup
  deleteDialogOpen.value = true
}

const handleConfirmDelete = async () => {
  if (!selectedTopUp.value) return

  const ok = await topUpStore.deleteTopUp(selectedTopUp.value.id)
  if (ok) {
    await loadData()
  }
}

watch(
  () => [authStore.userRole, statusFilter.value],
  async () => {
    if (!authStore.userRole) {
      return
    }
    await loadData()
  },
  { immediate: true }
)
</script>

<template>
  <div class="min-h-screen bg-slate-900 text-slate-100">
    <TopUpNavbar
      :is-superadmin="isSuperadmin"
      @refresh="loadData"
      @back="handleBack"
      @create-topup="handleCreateTopUp"
    />
    <main class="max-w-7xl mx-auto px-6 py-10 space-y-6">
      <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div class="flex flex-wrap items-center gap-3">
          <label class="text-sm font-medium text-slate-300">Status</label>
          <select
            v-model="statusFilter"
            class="px-3 py-2 text-sm bg-slate-800 border border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
          >
            <option v-for="status in availableStatuses" :key="status" :value="status">
              {{ status }}
            </option>
          </select>

          <div class="flex items-center gap-2">
            <span class="text-sm font-medium text-slate-300">Sort by Date</span>
            <div class="inline-flex rounded-md border border-slate-700 overflow-hidden">
              <button
                type="button"
                @click="sortDirection = 'asc'"
                :class="[
                  'px-3 py-1.5 text-sm transition-colors',
                  sortDirection === 'asc' ? 'bg-pink-500 text-white' : 'text-slate-300',
                ]"
              >
                Asc
              </button>
              <button
                type="button"
                @click="sortDirection = 'desc'"
                :class="[
                  'px-3 py-1.5 text-sm transition-colors border-l border-slate-700',
                  sortDirection === 'desc' ? 'bg-pink-500 text-white' : 'text-slate-300',
                ]"
              >
                Desc
              </button>
            </div>
          </div>
        </div>

        <div class="text-sm text-slate-400">
          Showing
          <span class="font-semibold text-slate-100">{{ sortedTopUps.length }}</span>
          transactions
        </div>
      </div>

      <section class="bg-white rounded-xl shadow-lg p-6">
        <div v-if="isLoading" class="text-center py-16 text-slate-500">Loading data...</div>
        <div v-else-if="!hasData" class="text-center py-16 text-slate-500">
          No top-up transactions found for the selected criteria.
        </div>
        <div v-else>
          <VDataTable :data="sortedTopUps" :columns="columns" :show-entries-per-page="true" />
        </div>
      </section>
    </main>

    <!-- Dialog pilih status (SUCCESS / FAILED) -->
    <div
      v-if="chooseStatusDialogOpen && selectedTopUp"
      class="fixed inset-0 z-40 flex items-center justify-center backdrop-brightness-75 p-4"
    >
      <div class="bg-white rounded-lg shadow-xl max-w-md w-full p-6 space-y-4">
        <h3 class="text-xl font-bold text-gray-900">
          Update Top Up Status
        </h3>
        <p class="text-sm text-gray-600">
          Pilih status baru untuk transaksi top up sebesar
          <span class="font-semibold">
            {{
              new Intl.NumberFormat('id-ID', {
                style: 'currency',
                currency: 'IDR',
                maximumFractionDigits: 0,
              }).format(selectedTopUp.amount)
            }}
          </span>.
        </p>

        <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-center sm:gap-3">
          <VButton
            variant="primary"
            size="sm"
            @click="chooseStatus('SUCCESS')"
          >
            Mark as Success
          </VButton>
          <VButton
            variant="danger"
            size="sm"
            @click="chooseStatus('FAILED')"
          >
            Mark as Failed
          </VButton>
        </div>

        <div class="flex justify-end pt-2">
          <VButton
            variant="ghost"
            size="sm"
            @click="chooseStatusDialogOpen = false"
          >
            Batal
          </VButton>
        </div>
      </div>
    </div>

    <VConfirmDialog
      v-if="selectedTopUp"
      v-model="confirmDialogOpen"
      icon-type="warning"
      confirm-text="Ya, ubah status"
      cancel-text="Batal"
      confirm-variant="primary"
      :title="`Ubah Status Top Up`"
      :message="`Status transaksi top up sebesar ` +
        new Intl.NumberFormat('id-ID', {
          style: 'currency',
          currency: 'IDR',
          maximumFractionDigits: 0,
        }).format(selectedTopUp.amount) +
        ` akan diubah menjadi '` +
        targetStatus +
        `'.`"
      @confirm="handleConfirmUpdateStatus"
    />

    <VConfirmDialog
      v-if="selectedTopUp"
      v-model="deleteDialogOpen"
      icon-type="delete"
      confirm-text="Ya, hapus"
      cancel-text="Batal"
      confirm-variant="danger"
      title="Hapus Top Up Transaction"
      :message="`Top up transaction sebesar ` +
        new Intl.NumberFormat('id-ID', {
          style: 'currency',
          currency: 'IDR',
          maximumFractionDigits: 0,
        }).format(selectedTopUp.amount) +
        ` akan dihapus. Aksi ini tidak dapat dibatalkan.`"
      @confirm="handleConfirmDelete"
    />
  </div>
</template>

