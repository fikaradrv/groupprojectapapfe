<script setup lang="ts">
import { computed, ref, onMounted, watch, h } from 'vue'
import { useRouter } from 'vue-router'
import { useVueTable, getCoreRowModel, getPaginationRowModel, getFilteredRowModel, getSortedRowModel } from '@tanstack/vue-table'
import type { ColumnDef } from '@tanstack/vue-table'
import VDataTable from '@/components/common/VDataTable.vue'
import VInput from '@/components/common/VInput.vue'
import VButton from '@/components/common/VButton.vue'
import { useInsurancePlanStore } from '@/stores/insuranceplan/insuranceplan'
import { useAuthStore } from '@/stores/auth/auth.store'
import type { InsurancePlan } from '@/interfaces/insuranceplan.interface'
import { ServiceEnum } from '@/interfaces/insuranceplan.interface'

const router = useRouter()

const insurancePlanStore = useInsurancePlanStore()
const authStore = useAuthStore()

// RBAC: Check if user can create/edit insurance plans
const canCreateOrEdit = computed(() => {
  return authStore.isSuperAdmin || authStore.isInsuranceProvider
})  

const searchQuery = ref('')
let searchTimeout: ReturnType<typeof setTimeout> | null = null

// Format currency Rupiah
const formatRupiah = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

// Format services
const formatServices = (services: ServiceEnum[]) => {
  return services.map(s => {
    const labels: Record<ServiceEnum, string> = {
      [ServiceEnum.FLIGHT]: 'Flight',
      [ServiceEnum.ACCOMMODATION]: 'Accommodation',
      [ServiceEnum.RENTALS]: 'Rentals',
      [ServiceEnum.TOUR_PACKAGE]: 'Tour Package'
    }
    return labels[s] || s
  }).join(', ')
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
  router.push(`/insuranceplans/${id}`)
}

const handleEdit = (id: string) => {
  router.push(`/insuranceplans/update/${id}`)
}

// Define columns
const columns = computed<ColumnDef<InsurancePlan>[]>(() => [
  {
    accessorKey: 'id',
    header: createSortableHeader('ID'),
  },
  {
    accessorKey: 'providerId',
    header: createSortableHeader('PROVIDER ID'),
  },
  {
    accessorKey: 'planName',
    header: createSortableHeader('PLAN NAME'),
  },
  {
    accessorKey: 'price',
    header: createSortableHeader('PRICE'),
    cell: ({ row }: any) => formatRupiah(row.original.price),
  },
  {
    accessorKey: 'coverage',
    header: createSortableHeader('COVERAGE'),
    cell: ({ row }: any) => formatRupiah(row.original.coverage),
  },
  {
    accessorKey: 'applicableService',
    header: 'APPLICABLE SERVICES',
    cell: ({ row }: any) => formatServices(row.original.applicableService),
  },
  {
    accessorKey: 'expiredByDays',
    header: 'DURATION',
    cell: ({ row }: any) => `${row.original.expiredByDays} days`,
  },
  {
    id: 'actions',
    header: 'ACTIONS',
    cell: ({ row }: any) => {
      const buttons: any[] = [
        h(VButton, {
          variant: 'outline',
          size: 'sm',
          class: 'bg-green-500 hover:bg-green-600 text-white border-green-500',
          onClick: () => handleView(row.original.id)
        }, () => 'View')
      ]
      
      // Only show Edit button if user has permission
      if (canCreateOrEdit.value) {
        buttons.push(
          h(VButton, {
            variant: 'outline',
            size: 'sm',
            class: 'bg-blue-400 hover:bg-blue-500 text-white border-blue-400',
            onClick: () => handleEdit(row.original.id)
          }, () => 'Edit')
        )
      }
      
      return h('div', { class: 'flex items-center gap-2' }, buttons)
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
    insurancePlanStore.fetchAllInsurancePlans(searchTerm)
  }, 500) // Debounce 500ms
})

// Use store data directly (no client-side filtering)
const filteredData = computed(() => insurancePlanStore.insurancePlans)

// Reference to VDataTable component
const dataTableRef = ref<any>(null)

// Get table instance from VDataTable
const table = computed(() => dataTableRef.value?.table)

onMounted(async () => {
  await insurancePlanStore.fetchAllInsurancePlans()
})
</script>

<template>
  <div class="min-h-screen bg-gray-50 pt-24 pb-12 px-6">
    <div class="max-w-7xl mx-auto">
      <!-- Header -->
      <div class="mb-6 flex items-center justify-between">
        <h1 class="text-2xl font-bold text-gray-900">Insurance Plans</h1>
        <VButton
          v-if="canCreateOrEdit"
          variant="primary"
          size="md"
          @click="router.push('/insuranceplans/create')"
        >
          + Add New Plans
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
