<template>
  <main>
    <h1 class="font-bold text-4xl text-red-700 tracking-widest text-center mt-10">
      Dashboard
    </h1>

    <div class="max-w-5xl mx-auto px-4 pb-10">

      <section class="mt-10">
        <h2 class="font-bold text-3xl text-red-700 text-center mb-6">
          Events Attendance
        </h2>

        <div v-if="loading"
          role="status"
          aria-live="polite"
          class="text-center py-10 text-gray-500">
          Loading attendance data...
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

        <div v-else-if="data && !recentEvents.length"
          role="status"
          class="text-center py-10 text-gray-500">
          No events found.
        </div>

        <div v-else-if="recentEvents.length">
          <div class="overflow-x-auto">
            <table class="min-w-full shadow-md rounded">
              <thead class="bg-gray-50 text-xl">
                <tr>
                  <th scope="col" class="p-4 text-left">Event Name</th>
                  <th scope="col" class="p-4 text-left">Event Date</th>
                  <th scope="col" class="p-4 text-left">Number of Attendees</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-300">
                <tr
                  v-for="event in recentEvents"
                  :key="event._id"
                  tabindex="0"
                  @click="editEvent(event._id)"
                  @keydown.enter="editEvent(event._id)"
                  class="cursor-pointer hover:bg-gray-100 focus:outline focus:outline-2 focus:outline-red-700">
                  <td class="p-2 text-left">{{ event.name }}</td>
                  <td class="p-2 text-left">{{ formatDate(event.date) }}</td>
                  <td class="p-2 text-left">{{ event.attendees?.length ?? 0 }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <AttendanceChart
            :label="labels"
            :chart-data="chartData"
          />
        </div>
      </section>

      <section class="mt-12">
        <h2 class="font-bold text-3xl text-red-700 text-center mb-6">
          Clients by Zip Code
        </h2>

        <div v-if="zipLoading"
          role="status"
          aria-live="polite"
          class="text-center py-10 text-gray-500">
          Loading client data...
        </div>

        <div v-else-if="zipError"
          role="alert"
          class="text-center py-10 text-red-700">
          <p>{{ zipError }}</p>
          <button
            type="button"
            @click="executeZip()"
            class="mt-4 border border-red-700 px-4 py-2 rounded">
            Retry
          </button>
        </div>

        <div v-else-if="zipData && !zips.length"
          role="status"
          class="text-center py-10 text-gray-500">
          No clients found.
        </div>

        <div v-else-if="zips.length">
          <div class="overflow-x-auto">
            <table class="min-w-full shadow-md rounded">
              <thead class="bg-gray-50 text-xl">
                <tr>
                  <th scope="col" class="p-4 text-left">Zip Number</th>
                  <th scope="col" class="p-4 text-left">Client Count</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-300">
                <tr v-for="zip in zips" :key="zip._id">
                  <td class="p-2 text-left">{{ zip._id }}</td>
                  <td class="p-2 text-left">{{ zip.count }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="flex justify-center mt-10">
            <ZipChart
              :label="zipLabels"
              :chart-data="zipChartData"
            />
          </div>
        </div>
      </section>

    </div>
  </main>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AttendanceChart from '../components/barChart.vue'
import ZipChart from '../components/donutZipChart.vue'
import { getAttendance, getClientsByZipCode } from '../api/api'
import { formatDate } from '@/utils/formatDate'
import { useApi } from '@/composables/useApi'

const router = useRouter()

const { data, loading, error, execute } = useApi(getAttendance)

const {
  data: zipData,
  loading: zipLoading,
  error: zipError,
  execute: executeZip
} = useApi(getClientsByZipCode)

const recentEvents = computed(() =>
  Array.isArray(data.value) ? data.value : []
)

const zips = computed(() =>
  Array.isArray(zipData.value) ? zipData.value : []
)

const labels = computed(() =>
  recentEvents.value.map(
    item => `${item.name} (${formatDate(item.date)})`
  )
)

const chartData = computed(() =>
  recentEvents.value.map(
    item => item.attendees?.length ?? 0
  )
)

const zipLabels = computed(() =>
  zips.value.map(item => item._id)
)

const zipChartData = computed(() =>
  zips.value.map(item => item.count)
)

function editEvent(id) {
  router.push({
    name: 'eventdetails',
    params: { id }
  })
}

onMounted(() => {
  execute()
  executeZip()
})
</script>
