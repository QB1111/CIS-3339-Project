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

            <DataTable
              :columns="attendanceColumns"
              :rows="recentEvents"
              clickable
              @row-click="row => editEvent(row._id)"
            />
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

            <DataTable
              :columns="zipColumns"
              :rows="zips"
            />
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
import DataTable from '../components/DataTable.vue'
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AttendanceChart from '../components/barChart.vue'
import ZipChart from '../components/donutZipChart.vue'
import { getAttendance, getClientsByZipCode } from '../api/api'
import { formatDate } from '@/utils/formatDate'
import { useApi } from '@/composables/useApi'

const router = useRouter()

const attendanceColumns = [
  { key: 'name', label: 'Event Name' },
  { key: 'date', label: 'Event Date', render: value => formatDate(value) },
  { key: 'attendees', label: 'Number of Attendees', field: row => row.attendees?.length ?? 0 }
]

const zipColumns = [
  { key: '_id', label: 'Zip Number' },
  { key: 'count', label: 'Client Count' }
]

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
