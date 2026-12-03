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
            v-model="searchBy">
            <option value="Event Name">Event Name</option>
            <option value="Event Date">Event Date</option>
          </select>
        </div>
        <!--Input box for searching by Event Name-->
        <div class="flex flex-col" v-if="searchBy === 'Event Name'">
          <label class="block">
            <input type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              v-model="eventName" v-on:keyup.enter="handleSubmitForm" placeholder="Enter event name" />
          </label>
        </div>
        <!--Input box for searching by Event Date-->
        <div class="flex flex-col" v-if="searchBy === 'Event Date'">
          <label class="block">
            <input type="date"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              v-model="eventDate" v-on:keyup.enter="handleSubmitForm" />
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
          <!--Search Event button-->
          <button class="bg-red-700 text-white rounded" @click="handleSubmitForm" type="submit">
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
      <div class="flex flex-col col-span-2">
        <!-- R3 ADD: Loading state -->
        <div v-if="loading" class="text-center py-10 text-gray-500">
          Loading events...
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
          No events / no search results found.
        </div>
        <table v-else class="min-w-full shadow-md rounded">
          <thead class="bg-gray-50 text-xl">
            <tr>
              <th class="p-4 text-left">Event Name</th>
              <th class="p-4 text-left">Event Date</th>
              <th class="p-4 text-left">Location</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-300">
            <tr @click="$router.push({ name: 'eventdetails', params: { id: event._id } })" v-for="event in data"
              :key="event._id" class="cursor-pointer" :class="{ 'hoverRow': hoverId === event._id }"
              @mouseenter="hoverId = event._id" @mouseleave="hoverId = null">
              <td class="p-2 text-left">
                {{ event.name }}
              </td>
              <td class="p-2 text-left">
                {{ event.date ? event.date.slice(0, 10) : '' }}
              </td>
              <td class="p-2 text-left">{{ event.address?.city || event.address?.line1 || '' }}</td>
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
import { getEvents, searchEvents } from '@/api/api'
import { useApi } from '@/composables/useApi'
const router = useRouter()
// search filter reactive state
const searchBy = ref('')
const eventName = ref('')
const eventDate = ref('')
const hoverId = ref(null)

// R3 useApi: extract callback to mutable variable, switch between load all / search
let apiCallback = () => getEvents()
const { data, loading, error, execute } = useApi(() => apiCallback())

// clear filters & reload all events (Clear Search button)
function loadData() {
  searchBy.value = ''
  eventName.value = ''
  eventDate.value = ''
  apiCallback = () => getEvents()
  execute()
}

// trigger search (Search button / enter key)
async function handleSubmitForm() {
  let query
  if (searchBy.value === 'Event Name') {
    query = {
      searchBy: 'name',
      name: eventName.value
    }
  } else if (searchBy.value === 'Event Date') {
    query = {
      searchBy: 'date',
      eventDate: eventDate.value
    }
  } else {
    return
  }
  // switch api function to search, reuse same loading/error/data
  apiCallback = () => searchEvents(query)
  await execute()
}

// initial load on component mount
onMounted(() => {
  execute()
})
</script>
