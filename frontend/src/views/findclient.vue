<!-- This view displays a list of clients. The user can search for clients, and click on a client to redirect to another component to view that client's information -->
<template>
  <main>
    <div>
      <!--Header-->
      <h1 class="font-bold text-4xl text-red-700 tracking-widest text-center mt-10">
        Find Client
      </h1>
    </div>
    <div class="px-10 pt-20">
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
        <!--Search Client By selection-->
        <h2 class="text-2xl font-bold">Search Client By</h2>
        <!-- Displays Client Name search field -->
        <div class="flex flex-col">
          <select
            class="rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
            v-model="searchBy" aria-label="Search client by">
            <option value="Client Name">Client Name</option>
            <option value="Client Number">Client Number</option>
          </select>
        </div>
        <!--Input box for searching by Client First Name-->
        <div class="flex flex-col" v-if="searchBy === 'Client Name'">
          <label class="block">
            <input type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              v-model="firstName" v-on:keyup.enter="handleSubmitForm" aria-label="Client first name" placeholder="Enter first name" />
          </label>
        </div>
        <!--Input box for searching by Client Last Name-->
        <div class="flex flex-col" v-if="searchBy === 'Client Name'">
          <label class="block">
            <input type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              v-model="lastName" v-on:keyup.enter="handleSubmitForm" aria-label="Client last name" placeholder="Enter last name" />
          </label>
        </div>
        <!-- Displays Client Number search field -->
        <div class="flex flex-col" v-if="searchBy === 'Client Number'">
          <input
            class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
            type="text" v-model="phoneNumber" v-on:keyup.enter="handleSubmitForm"
            aria-label="Client phone number" placeholder="Enter Client Phone Number" />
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
          <!--Search Client button-->
          <button class="bg-red-700 text-white rounded" @click="handleSubmitForm" :disabled="!searchBy" type="button">
            Search Client
          </button>
        </div>
      </div>
    </div>
    <hr class="mt-10 mb-10" />
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
      <div class="ml-10">
        <h2 class="text-2xl font-bold">List of Clients</h2>
        <h3 class="italic">Click table row to view client details</h3>
      </div>
      <!-- Table area -->
      <div class="flex flex-col col-span-1 md:col-span-3 min-w-0 px-4">
        <div v-if="loading"
          role="status"
          aria-live="polite"
          class="text-center py-10 text-gray-500">
          Loading clients...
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
          :empty-message="isSearching ? 'No matching clients found.' : 'No clients found.'"
          @row-click="openClient"
        />
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getClients, searchClients } from '@/api/api'
import { useApi } from '@/composables/useApi'
import DataTable from '@/components/DataTable.vue'

const router = useRouter()

const searchBy = ref('')
const firstName = ref('')
const lastName = ref('')
const phoneNumber = ref('')
const isSearching = ref(false)

const columns = [
  {
    key: 'name',
    label: 'Name',
    field: row =>
      [row.firstName, row.lastName]
        .filter(Boolean)
        .join(' ')
  },
  {
    key: 'phone',
    label: 'Phone number',
    field: 'phoneNumber.primary'
  },
  {
    key: 'city',
    label: 'City',
    field: 'address.city'
  }
]

const { data, loading, error, execute } = useApi(
  (query = null) =>
    query ? searchClients(query) : getClients()
)

function openClient(client) {
  router.push({
    name: 'clientdetails',
    params: { id: client._id }
  })
}

function loadData() {
  searchBy.value = ''
  firstName.value = ''
  lastName.value = ''
  phoneNumber.value = ''
  isSearching.value = false

  return execute(null)
}

function handleSubmitForm() {
  let query

  if (searchBy.value === 'Client Name') {
    query = {
      searchBy: 'name',
      firstName: firstName.value.trim(),
      lastName: lastName.value.trim()
    }
  } else if (searchBy.value === 'Client Number') {
    query = {
      searchBy: 'number',
      phoneNumber: phoneNumber.value.trim()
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
