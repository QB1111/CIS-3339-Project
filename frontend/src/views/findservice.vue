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
            v-model="searchBy">
            <option value="Service Name">Service Name</option>
            <option value="Service Type">Service Type</option>
          </select>
        </div>
        <!--Input box for searching by Service Name-->
        <div class="flex flex-col" v-if="searchBy === 'Service Name'">
          <label class="block">
            <input type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              v-model="serviceName" v-on:keyup.enter="handleSubmitForm" placeholder="Enter service name" />
          </label>
        </div>
        <!--Input box for searching by Service Type-->
        <div class="flex flex-col" v-if="searchBy === 'Service Type'">
          <label class="block">
            <input type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              v-model="serviceType" v-on:keyup.enter="handleSubmitForm" placeholder="Enter service type" />
          </label>
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
        <div></div>
        <div></div>
        <!--Clear Search button-->
        <div class="mt-5 grid-cols-2">
          <button class="mr-10 border border-red-700 bg-white text-red-700 rounded" @click="loadData" type="submit">
            Clear Search
          </button>
          <!--Search Service button-->
          <button class="bg-red-700 text-white rounded" @click="handleSubmitForm" type="submit">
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
      <div class="flex flex-col col-span-2">
        <!-- R3 ADD: Loading state -->
        <div v-if="loading" class="text-center py-10 text-gray-500">
          Loading services...
        </div>
        <!-- R3 ADD: Error state, add retry button calls execute() -->
        <div v-else-if="error" class="text-center py-10 text-red-600">
          {{ error }}
          <br />
          <button @click="execute" class="mt-2 border border-red-700 px-2 py-1 rounded">
            Retry
          </button>
        </div>
        <!-- R3 ADD: Empty result -->
        <div v-else-if="!data || data.length === 0" class="text-center py-10 text-gray-500">
          No services / no search results found.
        </div>
        <table v-else class="min-w-full shadow-md rounded">
          <thead class="bg-gray-50 text-xl">
            <tr>
              <th class="p-4 text-left">Service Name</th>
              <th class="p-4 text-left">Service Type</th>
              <th class="p-4 text-left">Price</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-300">
            <tr @click="$router.push({ name: 'servicedetails', params: { id: service._id } })" v-for="service in data"
              :key="service._id" class="cursor-pointer" :class="{ 'hoverRow': hoverId === service._id }"
              @mouseenter="hoverId = service._id" @mouseleave="hoverId = null">
              <td class="p-2 text-left">
                {{ service.name }}
              </td>
              <td class="p-2 text-left">
                {{ service.type }}
              </td>
              <td class="p-2 text-left">{{ service.price }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </main>
</template>

<script setup>
// Sprint2 R3: refactor view to use shared useApi composable
// Removed manual try/catch for api calls; loading/error/data managed by useApi
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getServices, searchServices } from '@/api/api'
import { useApi } from '@/composables/useApi'
const router = useRouter()
// search filter reactive state
const searchBy = ref('')
const serviceName = ref('')
const serviceType = ref('')
const hoverId = ref(null)

// R3 useApi: extract callback to mutable variable, switch between load all / search
let apiCallback = () => getServices()
const { data, loading, error, execute } = useApi(() => apiCallback())

// clear filters & reload all services (Clear Search button)
function loadData() {
  searchBy.value = ''
  serviceName.value = ''
  serviceType.value = ''
  apiCallback = () => getServices()
  execute()
}

// trigger search (Search button / enter key)
async function handleSubmitForm() {
  let query
  if (searchBy.value === 'Service Name') {
    query = {
      searchBy: 'name',
      name: serviceName.value
    }
  } else if (searchBy.value === 'Service Type') {
    query = {
      searchBy: 'type',
      type: serviceType.value
    }
  } else {
    return
  }
  // switch api function to search, reuse same loading/error/data
  apiCallback = () => searchServices(query)
  await execute()
}

// initial load on component mount
onMounted(() => {
  execute()
})
</script>
