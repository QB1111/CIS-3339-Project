<!-- This view displays a list of events. The user can search for events, and click on an event to redirect to another component to view that event's information -->
<template>
  <main>
    <div>
      <!--Header-->
      <h1 class="font-bold text-4xl text-red-700 tracking-widest text-center mt-10">
        Find Event
      </h1>
    </div>
    <SearchBar
      title="Search Event By"
      button-label="Search Event"
      :options="searchOptions"
      @search="handleSubmitForm"
      @clear="loadData"
    />
    <hr class="mt-10 mb-10" />
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
      <div class="ml-10">
        <h2 class="text-2xl font-bold">List of Events</h2>
        <h3 class="italic">Click table row to view event details</h3>
      </div>
      <!-- Table area -->
      <div class="flex flex-col col-span-1 md:col-span-3 min-w-0 px-4">
        <div v-if="loading"
          role="status"
          aria-live="polite"
          class="text-center py-10 text-gray-500">
          Loading events...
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
          :empty-message="isSearching ? 'No matching events found.' : 'No events found.'"
          @row-click="openEvent"
        />
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getEvents, searchEvents } from '@/api/api'
import { useApi } from '@/composables/useApi'
import { useRouter } from 'vue-router'
import DataTable from '@/components/DataTable.vue'
import SearchBar from '@/components/SearchBar.vue'

const router = useRouter()

const columns = [
  {
    key: 'name',
    label: 'Event Name',
    field: 'name'
  },
  {
    key: 'date',
    label: 'Event Date',
    field: 'date',
    render: value => value ? String(value).slice(0, 10) : '-'
  },
  {
    key: 'location',
    label: 'Location',
    field: row =>
      row.address?.city || row.address?.line1 || '-'
  }
]

function openEvent(event) {
  router.push({
    name: 'eventdetails',
    params: { id: event._id }
  })
}

const searchOptions = [
  {
    value: 'name',
    label: 'Event Name',
    fields: [
      {
        key: 'name',
        label: 'Event Name',
        placeholder: 'Enter event name'
      }
    ]
  },
  {
    value: 'date',
    label: 'Event Date',
    fields: [
      {
        key: 'eventDate',
        label: 'Event Date',
        type: 'date',
        required: true
      }
    ]
  }
]
const isSearching = ref(false)

const { data, loading, error, execute } = useApi(
  (query = null) => query
    ? searchEvents(query)
    : getEvents()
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
