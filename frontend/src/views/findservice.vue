<!-- This view displays a list of services. The user can search for services, and click on a service to redirect to another component to view that service's information -->
<template>
  <main>
    <div>
      <!--Header-->
      <h1 class="font-bold text-4xl text-red-700 tracking-widest text-center mt-10">
        Find Service
      </h1>
    </div>
    <div class="px-10 pt-20">
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
        <!--Search Service By selection-->
        <h2 class="text-2xl font-bold">Search Service By</h2>
        <!-- Displays Service Name search field -->
        <div class="flex flex-col">
          <select
            class="rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
            v-model="searchBy" aria-label="Search service by">
            <option disabled value="">Select search type</option><option value="Service Name">Service Name</option>
            <option value="Description">Description</option>
          </select>
        </div>
        <!--Input box for searching by Service Name-->
        <div class="flex flex-col" v-if="searchBy === 'Service Name'">
          <label class="block">
            <input type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              v-model="serviceName" v-on:keyup.enter="handleSubmitForm" aria-label="Service name" placeholder="Enter service name" />
          </label>
        </div>
        <!--Input box for searching by Description-->
        <div class="flex flex-col" v-if="searchBy === 'Description'">
          <label class="block">
            <input type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              v-model="serviceDescription" v-on:keyup.enter="handleSubmitForm" aria-label="Service description" placeholder="Enter service description" />
          </label>
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
        <div></div>
        <div></div>
        <!--Clear Search button-->
        <div class="mt-5 grid-cols-2">
          <button class="mr-10 border border-red-700 bg-white text-red-700 rounded" @click="loadData" type="button">
            Clear Search
          </button>
          <!--Search Service button-->
          <button class="bg-red-700 text-white rounded" @click="handleSubmitForm" :disabled="!searchBy" type="button">
            Search Service
          </button>
        </div>
      </div>
    </div>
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

const searchBy = ref('')
const serviceName = ref('')
const serviceDescription = ref('')
const isSearching = ref(false)

const { data, loading, error, execute } = useApi(
  (query = null) => query
    ? searchServices(query)
    : getServices()
)

function loadData() {
  searchBy.value = ''
  serviceName.value = ''
  serviceDescription.value = ''
  isSearching.value = false

  return execute(null)
}

function handleSubmitForm() {
  let query

  if (searchBy.value === 'Service Name') {
    query = {
      searchBy: 'name',
      name: serviceName.value.trim()
    }
  } else if (searchBy.value === 'Description') {
    query = {
      searchBy: 'description',
      description: serviceDescription.value.trim()
    }
  } else {
    return
  }

  isSearching.value = true

  return execute(query)
}

onMounted(() => {
  execute(null)
})
</script>
