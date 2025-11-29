<script setup lang="ts">
import { computed, ref, onMounted, h, watch } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import type { ColumnDef } from '@tanstack/vue-table'
import VDataTable from '@/components/common/VDataTable.vue'
import VInput from '@/components/common/VInput.vue'
import VButton from '@/components/common/VButton.vue'
import VDropdown from '@/components/common/VDropdown.vue'
import { useClaimStore } from '@/stores/claim/claim'
import { useInsurancePlanStore } from '@/stores/insuranceplan/insuranceplan'
import { useAuthStore } from '@/stores/auth/auth.store'
import type { Claim } from '@/interfaces/claim.interface'
import type { InsurancePlan } from '@/interfaces/insuranceplan.interface'

const router = useRouter()
const claimStore = useClaimStore()
const insurancePlanStore = useInsurancePlanStore()
const authStore = useAuthStore()

// RBAC: Check if user can view claims (Superadmin and Insurance Provider)
const canViewClaims = computed(() => {
  return authStore.isSuperAdmin || authStore.isInsuranceProvider
})

const searchQuery = ref('')
const filterStatus = ref<string | number>('')
const filterInsurancePlanId = ref<string | number>('')

// Format status
const formatStatus = (status: string) => {
  const statusLabels: Record<string, string> = {
    'WAITING_FOR_REVIEW': 'Waiting For Review',
    'ACCEPTED': 'Accepted',
    'REJECTED': 'Rejected'
  }
  return statusLabels[status] || status.replace(/_/g, ' ')
}

// Get status badge class
const getStatusBadgeClass = (status: string) => {
  const statusLower = status.toLowerCase()
  if (statusLower === 'waiting_for_review' || statusLower === 'waiting for review') {
    return 'bg-blue-100 text-blue-700'
  } else if (statusLower === 'accepted') {
    return 'bg-green-100 text-green-700'
  } else if (statusLower === 'rejected') {
    return 'bg-red-100 text-red-700'
  }
  return 'bg-gray-100 text-gray-800'
}

// Calculate days since claimed
const calculateDaysSinceClaimed = (createdAt: string, status: string) => {
  if (status !== 'WAITING_FOR_REVIEW') {
    return '-'
  }
  if (!createdAt) return '0 days'
  const claimDate = new Date(createdAt)
  const today = new Date()
  const diffTime = Math.abs(today.getTime() - claimDate.getTime())
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
  return `${diffDays} days`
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

const handleProcess = (claimId: string) => {
  // Redirect to process claim page
  router.push(`/claims/${claimId}/process`)
}

// Status filter options
const statusOptions = computed(() => [
  { label: 'All Statuses', value: '' },
  { label: 'Waiting For Review', value: 'WAITING_FOR_REVIEW' },
  { label: 'Accepted', value: 'ACCEPTED' },
  { label: 'Rejected', value: 'REJECTED' }
])

// Insurance Plan filter options
const insurancePlanOptions = computed(() => {
  const options = [{ label: 'All Insurance Plans', value: '' }]
  
  // Get unique insurance plans from claims
  const uniquePlans = new Map<string, InsurancePlan>()
  
  claimStore.claims.forEach(claim => {
    if (claim.insurancePlanId && claim.insurancePlanName) {
      if (!uniquePlans.has(claim.insurancePlanId)) {
        uniquePlans.set(claim.insurancePlanId, {
          id: claim.insurancePlanId,
          planName: claim.insurancePlanName
        } as InsurancePlan)
      }
    }
  })
  
  // Add from insurance plan store if available
  insurancePlanStore.insurancePlans.forEach(plan => {
    if (!uniquePlans.has(plan.id)) {
      uniquePlans.set(plan.id, plan)
    }
  })
  
  // Convert to options with format "ID - Plan Name"
  uniquePlans.forEach((plan) => {
    options.push({
      label: `${plan.id} - ${plan.planName}`,
      value: plan.id
    })
  })
  
  return options
})

// Define columns
const columns = computed<ColumnDef<Claim>[]>(() => [
  {
    accessorKey: 'id',
    header: createSortableHeader('CLAIM ID'),
  },
  {
    accessorKey: 'orderedPlanId',
    header: createSortableHeader('ORDERED PLAN ID'),
  },
  {
    accessorKey: 'insurancePlanName',
    header: createSortableHeader('INSURANCE PLAN'),
    cell: ({ row }: any) => row.original.insurancePlanName || '-',
  },
  {
    id: 'daysSinceClaimed',
    header: createSortableHeader('DAYS SINCE CLAIMED'),
    cell: ({ row }: any) => {
      const claim = row.original
      return calculateDaysSinceClaimed(claim.createdAt, claim.status)
    },
  },
  {
    accessorKey: 'status',
    header: createSortableHeader('STATUS'),
    cell: ({ row }: any) => {
      const status = row.original.status
      return h('span', {
        class: [
          'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium',
          getStatusBadgeClass(status)
        ]
      }, formatStatus(status))
    },
  },
  {
    id: 'process',
    header: createSortableHeader('PROCESS'),
    cell: ({ row }: any) => {
      const claim = row.original
      // Only show Process button if status is WAITING_FOR_REVIEW
      if (claim.status === 'WAITING_FOR_REVIEW') {
        return h(VButton, {
          variant: 'primary',
          size: 'sm',
          class: 'bg-blue-600 hover:bg-blue-700 text-white',
          onClick: () => handleProcess(claim.id)
        }, () => 'Process')
      }
      return h('span', { class: 'text-gray-400' }, '-')
    },
  },
])

// Filtered data based on search (frontend search only)
const filteredData = computed(() => {
  let data = claimStore.claims
  
  // Apply frontend search filter
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase()
    data = data.filter(claim => 
      claim.id.toLowerCase().includes(query) ||
      claim.orderedPlanId.toLowerCase().includes(query) ||
      (claim.insurancePlanName?.toLowerCase().includes(query) || false) ||
      formatStatus(claim.status).toLowerCase().includes(query)
    )
  }
  
  return data
})

// Reference to VDataTable component
const dataTableRef = ref<any>(null)

// Get table instance from VDataTable
const table = computed(() => dataTableRef.value?.table)

// Watch filters and fetch claims from backend (without toast to avoid spam)
watch([filterStatus, filterInsurancePlanId], async ([status, insurancePlanId]) => {
  const statusValue = status === '' ? undefined : String(status)
  const insurancePlanIdValue = insurancePlanId === '' ? undefined : String(insurancePlanId)
  await claimStore.fetchAllClaims(statusValue, insurancePlanIdValue, false)
}, { immediate: false })

onMounted(async () => {
  // Fetch insurance plans first for filter dropdown
  await insurancePlanStore.fetchAllInsurancePlans()
  // Fetch all claims (with toast on initial load)
  await claimStore.fetchAllClaims(undefined, undefined, true)
})
</script>

<template>
  <div class="min-h-screen bg-gray-50 pt-24 pb-12 px-6">
    <div class="max-w-7xl mx-auto">
      <!-- Header -->
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-gray-900 mb-2">Claims</h1>
        <p class="text-gray-600 mb-4">View and manage all claims submitted by users.</p>
      </div>

      <!-- Filters Section -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <h2 class="text-lg font-bold text-gray-900 mb-4">Filters</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- Filter by Status -->
          <VDropdown
            v-model="filterStatus"
            label="Filter by Status"
            placeholder="All Statuses"
            :options="statusOptions"
          />
          
          <!-- Filter by Insurance Plan -->
          <VDropdown
            v-model="filterInsurancePlanId"
            label="Filter by Insurance Plan"
            placeholder="All Insurance Plans"
            :options="insurancePlanOptions"
          />
        </div>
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

      <!-- Loading State -->
      <div v-if="claimStore.loading" class="text-center text-gray-600 py-12">
        Loading claims...
      </div>

      <!-- Error State -->
      <div v-else-if="claimStore.error" class="text-center text-red-600 py-12">
        Error: {{ claimStore.error }}
      </div>

      <!-- Data Table -->
      <div v-else>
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
  </div>
</template>

