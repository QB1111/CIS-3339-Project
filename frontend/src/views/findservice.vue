<!-- This view displays a list of services. The user can search for services, and click on a service to redirect to another component to view that service's information -->
<template>
  <main>
    <div>
      <!--Header-->
      <h1 class="font-bold text-4xl text-red-700 tracking-widest text-center mt-10">
        Find Service
      </h1>
    </div>
    <SearchBar
      title="Search Service By"
      button-label="Search Service"
      :options="searchOptions"
      @search="handleSubmitForm"
      @clear="loadData"
    />
    <hr class="mt-10 mb-10" />
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
      <div class="ml-10">
        <h2 class="text-2xl font-bold">List of Services</h2>
        <h3 class="italic">Click table row to view service details</h3>
      </div>
      <!-- Table area -->
      <div class="flex flex-col col-span-1 md:col-span-3 min-w-0 px-4">
        <div v-if="loading"
          role="status"
          aria-live="polite"
          class="text-center py-10 text-gray-500">
          Loading services...
        </div>

        <div v-else-if="error"
          role="alert"
          class="text-center py-10 text-red-700">
          <p>{{ error }}</p>
          <button
            type="button"
            @click="execute()"
            class="mt-4 border border-red-700 px-4 py-2 rounded">
            Retry
          </button>
        </div>

        <DataTable
          v-else-if="data"
          :columns="columns"
          :rows="data"
          :clickable="true"
          :empty-message="isSearching ? 'No matching services found.' : 'No services found.'"
          @row-click="openService"
        />
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getServices, searchServices } from '@/api/api'
import { useApi } from '@/composables/useApi'
import { useRouter } from 'vue-router'
import DataTable from '@/components/DataTable.vue'
import SearchBar from '@/components/SearchBar.vue'

const router = useRouter()

const columns = [
  {
    key: 'name',
    label: 'Service Name',
    field: 'name'
  },
  {
    key: 'description',
    label: 'Description',
    field: 'description',
    render: value => value || '-'
  },
  {
    key: 'status',
    label: 'Status',
    field: 'status',
    render: value => value || '-'
  }
]

function openService(service) {
  router.push({
    name: 'servicedetails',
    params: { id: service._id }
  })
}

const searchOptions = [
  {
    value: 'name',
    label: 'Service Name',
    fields: [
      {
        key: 'name',
        label: 'Service Name',
        placeholder: 'Enter service name'
      }
    ]
  },
  {
    value: 'description',
    label: 'Description',
    fields: [
      {
        key: 'description',
        label: 'Service Description',
        placeholder: 'Enter service description'
      }
    ]
  }
]
const isSearching = ref(false)

const { data, loading, error, execute } = useApi(
  (query = null) => query
    ? searchServices(query)
    : getServices()
)

function loadData() {
  isSearching.value = false
  return execute(null)
}

function handleSubmitForm(query) {
  isSearching.value = true
  return execute(query)
}
onMounted(() => {
  execute(null)
})
</script>
