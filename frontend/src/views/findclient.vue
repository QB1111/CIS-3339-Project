<!-- This view displays a list of clients. The user can search for clients, and click on a client to redirect to another component to view that client's information -->
<template>
  <main>
    <div>
      <!--Header-->
      <h1 class="font-bold text-4xl text-red-700 tracking-widest text-center mt-10">
        Find Client
      </h1>
    </div>
    <SearchBar
      title="Search Client By"
      button-label="Search Client"
      :options="searchOptions"
      @search="handleSubmitForm"
      @clear="loadData"
    />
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
import SearchBar from '@/components/SearchBar.vue'

const router = useRouter()

const searchOptions = [
  {
    value: 'name',
    label: 'Client Name',
    fields: [
      {
        key: 'firstName',
        label: 'First Name',
        placeholder: 'Enter first name'
      },
      {
        key: 'lastName',
        label: 'Last Name',
        placeholder: 'Enter last name'
      }
    ]
  },
  {
    value: 'number',
    label: 'Client Number',
    fields: [
      {
        key: 'phoneNumber',
        label: 'Phone Number',
        type: 'tel',
        placeholder: 'Enter Client Phone Number'
      }
    ]
  }
]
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
