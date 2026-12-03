<!-- This view displays a list of events. The user can search for events, and click on an event to redirect to another component to view that event's information -->
<template>
  <main>
    <div>
      <!--Header-->
      <h1 class="font-bold text-4xl text-red-700 tracking-widest text-center mt-10">
        Find Event
      </h1>
    </div>
    <div class="px-10 pt-20">
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
        <!--Search Event By selection-->
        <h2 class="text-2xl font-bold">Search Event By</h2>
        <!-- Displays Event Name search field -->
        <div class="flex flex-col">
          <select
            class="rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
            v-model="searchBy" aria-label="Search event by">
            <option value="Event Name">Event Name</option>
            <option value="Event Date">Event Date</option>
          </select>
        </div>
        <!--Input box for searching by Event Name-->
        <div class="flex flex-col" v-if="searchBy === 'Event Name'">
          <label class="block">
            <input type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              v-model="eventName" v-on:keyup.enter="handleSubmitForm" aria-label="Event name" placeholder="Enter event name" />
          </label>
        </div>
        <!--Input box for searching by Event Date-->
        <div class="flex flex-col" v-if="searchBy === 'Event Date'">
          <label class="block">
            <input type="date"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              v-model="eventDate" aria-label="Event date" v-on:keyup.enter="handleSubmitForm" />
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
          <!--Search Event button-->
          <button class="bg-red-700 text-white rounded" @click="handleSubmitForm" :disabled="!searchBy || (searchBy === 'Event Date' && !eventDate)" type="button">
            Search Event
          </button>
        </div>
      </div>
    </div>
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

const searchBy = ref('')
const eventName = ref('')
const eventDate = ref('')
const isSearching = ref(false)

const { data, loading, error, execute } = useApi(
  (query = null) => query
    ? searchEvents(query)
    : getEvents()
)

function loadData() {
  searchBy.value = ''
  eventName.value = ''
  eventDate.value = ''
  isSearching.value = false

  return execute(null)
}

function handleSubmitForm() {
  let query

  if (searchBy.value === 'Event Name') {
    query = {
      searchBy: 'name',
      name: eventName.value.trim()
    }
  } else if (searchBy.value === 'Event Date') {
    if (!eventDate.value) {
      return
    }

    query = {
      searchBy: 'date',
      eventDate: eventDate.value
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
