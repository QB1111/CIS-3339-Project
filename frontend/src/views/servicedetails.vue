<!-- This view allows a user to update a specific service's information. -->
<template>
  <main>
    <!--Header-->
    <h1 class="font-bold text-4xl text-red-700 tracking-widest text-center mt-10">
      Service Details
    </h1>
    <div class="px-4 sm:px-10 py-8 sm:py-20">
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
              <input :readonly="user.role !== 'editor'" type="text"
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
              <textarea :readonly="user.role !== 'editor'"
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
                  <input :disabled="user.role !== 'editor'" type="radio" class="form-radio" value="Active" v-model="service.status">
                  <span class="ml-2">Active</span>
                </label>
                <label class="inline-flex items-center ml-6">
                  <input :disabled="user.role !== 'editor'" type="radio" class="form-radio" value="Inactive" v-model="service.status">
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
          <div class="flex justify-between mt-10 sm:mr-20">
            <div class="flex justify-between mt-10 sm:mr-6">
              <button @click="submitServiceUpdate" type="button" class="bg-green-700 disabled:opacity-50 text-white rounded"
                :disabled="user.role !== 'editor' || isSubmitting"
              >
                Update Service
              </button>
            </div>
          </div>
          <!--Delete Service button-->
          <div class="flex justify-between mt-20 sm:mr-20">
            <button @click="submitDeleteService" type="button" class="bg-red-700 disabled:opacity-50 text-white rounded"
              :disabled="user.role !== 'editor' || isSubmitting"
            >
              Delete Service
            </button>
          </div>
          <!--Go back button-->
          <div class="flex justify-between mt-20 sm:mr-20">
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
      <div class="flex flex-col min-w-0 col-span-1 sm:col-span-2">
        <p
          v-if="!loading && !loadError && events.length === 0"
          class="text-center py-6 text-gray-500">
          No events associated with this service.
        </p>

        <DataTable
          v-if="!loading && !loadError && events.length > 0"
          :columns="eventColumns"
          :rows="events"
          clickable
          @row-click="row => router.push({ name: 'eventdetails', params: { id: row._id } })"
        />
      </div>
    </div>
    <ConfirmationModal
      ref="deleteModal"
      title="Confirm Delete Service"
      message="Are you sure you want to delete this service?"
      confirm-label="Delete"
    />
  </main>
</template>

<script setup>
import DataTable from '../components/DataTable.vue'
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
import ConfirmationModal from '../components/ConfirmationModal.vue'
import { formatDate } from '../utils/formatDate'
import { getErrorMessage } from '../utils/getErrorMessage'

const route = useRoute()
const router = useRouter()
const user = useLoggedInUserStore()
const toast = useToast()

// was: data()
// variable to store service information
const service = reactive({
  name: null,
  description: null,
  status: null
})
// all events that host the service
const events = ref([])

const eventColumns = [
  { key: 'name', label: 'Event Name' },
  { key: 'date', label: 'Event Date', render: value => formatDate(value) },
  { key: 'address', label: 'Event Address', field: 'address.line1' }
]

// Track the loading and error states for service details
const loading = ref(true)
const loadError = ref(null)
const isSubmitting = ref(false)
const deleteModal = ref(null)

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
  if (isSubmitting.value || loading.value || loadError.value || user.role !== 'editor') return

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
async function submitDeleteService(clickEvent) {
  if (
    isSubmitting.value ||
    loading.value ||
    loadError.value ||
    user.role !== 'editor' ||
    !deleteModal.value
  ) {
    return
  }

  if (events.value.length !== 0) {
    toast.info('Service cannot be deleted because it is being used by events.')
    return
  }

  const serviceId = route.params.id

  let ownsRequest = false

  try {
    const confirmed = await deleteModal.value.confirm(clickEvent?.currentTarget)

    if (
      !confirmed ||
      user.role !== 'editor' ||
      route.params.id !== serviceId ||
      loading.value ||
      loadError.value
    ) {
      return
    }

    if (events.value.length !== 0) {
      toast.info('Service cannot be deleted because it is being used by events.')
      return
    }

    if (isSubmitting.value) return

    ownsRequest = true
    isSubmitting.value = true

    const response = await deleteService(serviceId)

    toast.success(
      typeof response === 'string'
        ? response
        : response?.message || 'Service deleted successfully.'
    )

    await router.push('/findservice')
  } catch (error) {
    toast.error(`Error deleting service: ${getErrorMessage(error)}`)
  } finally {
    if (ownsRequest) isSubmitting.value = false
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
