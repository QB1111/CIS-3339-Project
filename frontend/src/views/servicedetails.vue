<!-- This view allows a user to update a specific service's information. -->
<template>
  <main>
    <!--Header-->
    <h1 class="font-bold text-4xl text-red-700 tracking-widest text-center mt-10">
      Service Details
    </h1>
    <div class="px-10 py-20">
      <!-- Loading indicator -->
<div v-if="loading" class="text-center py-6 text-gray-500">
  Loading service details...
</div>

<!-- Error message with retry option -->
<div v-else-if="loadError" class="text-center py-6 text-red-600">
  <p>{{ loadError }}</p>
  <button
    type="button"
    @click="loadServiceDetails"
    class="mt-3 border border-red-700 rounded px-4 py-2"
  >
    Retry
  </button>
</div>
        <!-- grid container -->
<div
  v-if="!loading && !loadError"
  class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10"
>
          <h2 class="text-2xl font-bold">Service Details</h2>
          <!-- Service Name input field -->
          <div class="flex flex-col">
            <label class="block">
              <span class="text-gray-700">Service Name</span>
              <span style="color: #ff0000">*</span>
              <input type="text"
                class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                v-model="service.name" />
            </label>
            <span v-if="v$.service.name.$error" class="text-red-500">
              Service Name is required
            </span>
          </div>

          <!-- Description input field -->
          <div class="flex flex-col">
            <label>
              <span class="text-gray-700">Description:</span>
              <textarea
                class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                v-model="service.description"></textarea>
            </label>
          </div>
        </div>

        <div
          v-if="!loading && !loadError"
          class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10"
        >
          <div></div>
          <!-- form field: update service description -->
          <div class="flex flex-col">
            <label class="block">
              <span class="text-gray-700">Service Status</span>
              <span style="color: #ff0000">*</span>
              <div class="mt-1">
                <label class="inline-flex items-center">
                  <input type="radio" class="form-radio" value="Active" v-model="service.status">
                  <span class="ml-2">Active</span>
                </label>
                <label class="inline-flex items-center ml-6">
                  <input type="radio" class="form-radio" value="Inactive" v-model="service.status">
                  <span class="ml-2">Inactive</span>
                </label>
              </div>
            </label>
          </div>
        </div>

        <!-- grid container -->
        <div
          v-if="!loading && !loadError"
          class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10"
>
          <div></div>
          <!-- Update Service button -->
          <div class="flex justify-between mt-10 mr-20">
            <div class="flex justify-between mt-10 mr-25">
              <button @click="submitServiceUpdate" type="button" class="bg-green-700 disabled:opacity-50 text-white rounded"
                :disabled="user.role === 'viewer' || isSubmitting"
              >
                Update Service
              </button>
            </div>
          </div>
          <!--Delete Service button-->
          <div class="flex justify-between mt-20 mr-20">
            <button @click="submitDeleteService" type="button" class="bg-red-700 disabled:opacity-50 text-white rounded"
              :disabled="user.role === 'viewer' || isSubmitting"
            >
              Delete Service
            </button>
          </div>
          <!--Go back button-->
          <div class="flex justify-between mt-20 mr-20">
            <button type="button" class="border border-red-700 bg-white text-red-700 rounded" @click="router.back()">
              Go back
            </button>
          </div>
        </div>
    </div>

    <hr class="mt-10 mb-10" />
    <!-- Display Found Data -->
    <div
      v-if="!loading && !loadError"
      class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10"
    >
      <!--List of Events table-->
      <div class="ml-10">
        <h2 class="text-2xl font-bold">List of Events</h2>
        <h3 class="italic">Click table row to view event details</h3>
      </div>
      <div class="flex flex-col col-span-2">
        <p
          v-if="!loading && !loadError && events.length === 0"
          class="text-center py-6 text-gray-500">
          No events associated with this service.
        </p>
        <table
          v-if="!loading && !loadError && events.length > 0"
          class="min-w-full shadow-md rounded"
      >
          <thead class="bg-gray-50 text-xl">
            <tr>
              <th class="p-4 text-left">Event Name</th>
              <th class="p-4 text-left">Event Date</th>
              <th class="p-4 text-left">Event Address</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-300">
            <tr @click="$router.push({name: 'eventdetails', params: { id: event._id } })" 
            v-for="event in events" :key="event._id" class="cursor-pointer"
              :class="{ 'hoverRow': hoverId === event._id }" @mouseenter="hoverId = event._id"
              @mouseleave="hoverId = null">
              <td class="p-2 text-left">{{ event.name }}</td>
              <td class="p-2 text-left">{{ formatDate(event.date) }}</td>
              <td class="p-2 text-left">{{ event.address.line1 }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </main>
</template>

<script setup>
// Sprint 2 migration: Options API -> Composition API (<script setup>)
// - setup() returning useVuelidate() + store -> top-level calls
// - data() -> reactive() for service; ref() for events array and hoverId
// - validations() -> standalone `rules` object
// - mounted() -> onMounted(); methods -> plain functions
// - this.$route.params.id -> route.params.id; this.$router -> useRouter()
// - formatDate (R2) imported from ../utils/formatDate
// - template's this.$router.back() -> router.back()
import { reactive, ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import useVuelidate from '@vuelidate/core'
import { required } from '@vuelidate/validators'
import { useLoggedInUserStore } from '../store/loggedInUser'
import { getServiceById, getEventsByServiceId, updateService, deleteService } from '../api/api'
import { useToast } from 'vue-toastification'
import { formatDate } from '../utils/formatDate'

const route = useRoute()
const router = useRouter()
const user = useLoggedInUserStore()
const toast = useToast()

// Extract a readable error message from an API error
function getErrorMessage(error) {
  const message =
    error?.response?.data?.message ||
    error?.message ||
    (typeof error === 'string' ? error : null)

  return typeof message === 'string'
    ? message
    : 'An unexpected error occurred.'
}

// was: data()
// variable to store service information
const service = reactive({
  name: null,
  description: null,
  status: null
})
// all events that host the service
const events = ref([])
// variable stores the ID of the row that the mouse is currently hovering over
const hoverId = ref(null)

// Track the loading and error states for service details
const loading = ref(true)
const loadError = ref(null)
const isSubmitting = ref(false)

// was: validations()
const rules = {
  service: {
    name: { required }
  }
}

// was: setup() { const v$ = useVuelidate(); return { v$, user } }
const v$ = useVuelidate(rules, { service })

// was: methods.submitServiceUpdate()
async function submitServiceUpdate() {
  if (isSubmitting.value || loading.value || loadError.value || user.role === 'viewer') return

  const result = await v$.value.$validate()
  if (!result) return

  isSubmitting.value = true

  try {
    const response = await updateService(route.params.id, service)
    toast.success(
      typeof response === 'string'
        ? response
        : response?.message || 'Service updated successfully.'
    )
    await router.push('/findservice')
  } catch (error) {
    toast.error(`Error updating service: ${getErrorMessage(error)}`)
  } finally {
    isSubmitting.value = false
  }
}

// was: methods.submitDeleteService()
async function submitDeleteService() {
  if (isSubmitting.value || loading.value || loadError.value || user.role === 'viewer') return

  if (events.value.length !== 0) {
    toast.info('Service cannot be deleted because it is being used by events.')
    return
  }

  isSubmitting.value = true

  try {
    const response = await deleteService(route.params.id)
    toast.success(
      typeof response === 'string'
        ? response
        : response?.message || 'Service deleted successfully.'
    )
    await router.push('/findservice')
  } catch (error) {
    toast.error(`Error deleting service: ${getErrorMessage(error)}`)
  } finally {
    isSubmitting.value = false
  }
}

// Load service details and associated events
async function loadServiceDetails() {
  loading.value = true
  loadError.value = null

  try {
    const [serviceResponse, eventsResponse] = await Promise.all([
      getServiceById(route.params.id),
      getEventsByServiceId(route.params.id)
    ])

    Object.assign(service, serviceResponse)
    events.value = eventsResponse
  } catch (error) {
    loadError.value = getErrorMessage(error)
    toast.error(`Error loading service details: ${loadError.value}`)
  } finally {
    loading.value = false
  }
}

// Load data when the component opens
onMounted(loadServiceDetails)
</script>