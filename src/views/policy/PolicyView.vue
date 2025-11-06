<script setup lang="ts">
import { computed, ref, onMounted, watch, h } from 'vue'
import { useRouter } from 'vue-router'
import type { ColumnDef } from '@tanstack/vue-table'
import VDataTable from '@/components/common/VDataTable.vue'
import VInput from '@/components/common/VInput.vue'
import VButton from '@/components/common/VButton.vue'
import { usePolicyStore } from '@/stores/policy/policy'
import type { Policy } from '@/interfaces/policy.interface'
import { ServiceEnum } from '@/interfaces/insuranceplan.interface'

const router = useRouter()
const policyStore = usePolicyStore()
const searchQuery = ref('')
let searchTimeout: ReturnType<typeof setTimeout> | null = null

// Format currency Rupiah dengan format khusus (Rp X.XXX.XXX,XX)
const formatRupiah = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

// Format service
const formatService = (service: ServiceEnum) => {
  const labels: Record<ServiceEnum, string> = {
    [ServiceEnum.FLIGHT]: 'Flight',
    [ServiceEnum.ACCOMMODATION]: 'Accommodation',
    [ServiceEnum.RENTALS]: 'Rentals',
    [ServiceEnum.TOUR_PACKAGE]: 'Tour Package'
  }
  return labels[service] || service
}

// Format status badge
const formatStatus = (status: string) => {
  const statusLabels: Record<string, string> = {
    'CREATED': 'Created',
    'PAID': 'Paid',
    'PARTIALLY_CLAIMED': 'Partially Claimed',
    'FULLY_CLAIMED': 'Fully Claimed',
    'EXPIRED': 'Expired'
  }
  return statusLabels[status] || status
}

// Helper untuk membuat sortable header
const createSortableHeader = (label: string) => {
  return ({ column }: any) => {
    return h('div', {
      class: 'flex items-center gap-2 cursor-pointer',
      onClick: () => column.toggleSorting(column.getIsSorted() === 'asc')
    }, [
      h('span', label),
      h('svg', {
        class: 'w-4 h-4',
        fill: 'none',
        stroke: 'currentColor',
        viewBox: '0 0 24 24'
      }, [
        h('path', {
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          'stroke-width': '2',
          d: 'M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4'
        })
      ])
    ])
  }
}

const handleView = (id: string) => {
  router.push(`/policies/${id}`)
}

// Define columns
const columns = computed<ColumnDef<Policy>[]>(() => [
  {
    accessorKey: 'id',
    header: createSortableHeader('ID'),
  },
  {
    accessorKey: 'userId',
    header: createSortableHeader('USER ID'),
  },
  {
    accessorKey: 'service',
    header: createSortableHeader('SERVICE'),
    cell: ({ row }: any) => formatService(row.original.service),
  },
  {
    accessorKey: 'planAmount',
    header: createSortableHeader('PLAN AMOUNT'),
  },
  {
    accessorKey: 'totalCoverage',
    header: createSortableHeader('COVERAGE AMOUNT'),
    cell: ({ row }: any) => formatRupiah(row.original.totalCoverage),
  },
  {
    accessorKey: 'status',
    header: 'STATUS',
    cell: ({ row }: any) => {
      const status = row.original.status
      const isPaid = status === 'PAID'
      return h('span', {
        class: [
          'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium',
          isPaid 
            ? 'bg-green-400 text-white' 
            : 'bg-gray-100 text-gray-800'
        ]
      }, formatStatus(status))
    },
  },
  {
    id: 'actions',
    header: 'ACTIONS',
    cell: ({ row }: any) => {
      return h(VButton, {
        variant: 'outline',
        size: 'sm',
        class: 'bg-green-500 hover:bg-green-600 text-white border-green-500',
        onClick: () => handleView(row.original.id)
      }, () => 'View')
    },
  },
])

// Watch search query and fetch from backend
watch(searchQuery, (newValue) => {
  if (searchTimeout) {
    clearTimeout(searchTimeout)
  }
  searchTimeout = setTimeout(() => {
    const searchTerm = newValue.trim() || undefined
    policyStore.fetchAllPolicies(searchTerm)
  }, 500) // Debounce 500ms
})

// Use store data directly (no client-side filtering)
const filteredData = computed(() => policyStore.policies)

// Reference to VDataTable component
const dataTableRef = ref<any>(null)

// Get table instance from VDataTable
const table = computed(() => dataTableRef.value?.table)

onMounted(async () => {
  await policyStore.fetchAllPolicies()
})
</script>

<template>
  <div class="min-h-screen bg-gray-50 pt-24 pb-12 px-6">
    <div class="max-w-7xl mx-auto">
      <!-- Header -->
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-gray-900 mb-2">Policies</h1>
        <p class="text-gray-600 mb-4">Manage and monitor all Policy that have been made by Travelers.</p>
        <VButton
          variant="primary"
          size="md"
          class="bg-blue-600 hover:bg-blue-700 text-white"
          @click="router.push('/policies/create')"
        >
          + Create New Policy
        </VButton>
      </div>

      <!-- Search and Entries per Page -->
      <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
        <!-- Entries per Page -->
        <div class="flex items-center gap-2">
          <label class="text-sm text-gray-700">Tampilkan</label>
          <select
            :value="table?.getState().pagination.pageSize"
            @change="table?.setPageSize(Number(($event.target as HTMLSelectElement).value))"
            class="border border-gray-300 rounded-md px-3 py-2 pr-8 text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
          >
            <option v-for="size in [5, 10, 20, 50]" :key="size" :value="size">
              {{ size }}
            </option>
          </select>
          <span class="text-sm text-gray-700">data per halaman</span>
        </div>

        <!-- Search -->
        <div class="flex items-center gap-2">
          <label class="text-sm text-gray-700">Cari:</label>
          <VInput
            v-model="searchQuery"
            type="text"
            placeholder="Search..."
            class="w-64"
          />
        </div>
      </div>

      <!-- Data Table -->
      <VDataTable
        ref="dataTableRef"
        :data="filteredData"
        :columns="columns"
        :page-size="10"
        :show-entries-per-page="false"
        :show-pagination="false"
      />

      <!-- Custom Pagination (Indonesian) -->
      <div v-if="table" class="mt-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 px-4 py-4 bg-white rounded-lg shadow-sm border border-gray-200">
        <div class="text-sm text-gray-600">
          Menampilkan {{ table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1 }} sampai 
          {{ Math.min((table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize, table.getFilteredRowModel().rows.length) }} 
          dari {{ table.getFilteredRowModel().rows.length }} data
        </div>

        <div class="flex items-center gap-2">
          <VButton
            variant="outline"
            size="sm"
            :disabled="!table.getCanPreviousPage()"
            @click="table.setPageIndex(0)"
          >
            Pertama
          </VButton>
          <VButton
            variant="outline"
            size="sm"
            :disabled="!table.getCanPreviousPage()"
            @click="table.previousPage()"
          >
            Sebelumnya
          </VButton>
          
          <div class="flex items-center gap-1">
            <button
              v-for="pageIndex in table.getPageCount()"
              :key="pageIndex"
              @click="table.setPageIndex(pageIndex - 1)"
              :class="[
                'px-3 py-1.5 text-sm rounded-md transition-colors',
                table.getState().pagination.pageIndex === pageIndex - 1
                  ? 'bg-gray-200 text-gray-900 font-medium'
                  : 'text-gray-600 hover:bg-gray-100'
              ]"
            >
              {{ pageIndex }}
            </button>
          </div>

          <VButton
            variant="outline"
            size="sm"
            :disabled="!table.getCanNextPage()"
            @click="table.nextPage()"
          >
            Selanjutnya
          </VButton>
          <VButton
            variant="outline"
            size="sm"
            :disabled="!table.getCanNextPage()"
            @click="table.setPageIndex(table.getPageCount() - 1)"
          >
            Terakhir
          </VButton>
        </div>
      </div>
    </div>
  </div>
</template>

