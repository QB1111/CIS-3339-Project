<!-- This component allows a user to update a specific event's information. -->
<template>
  <main>
    <div>
      <!--Header-->
      <h1 class="font-bold text-4xl text-red-700 tracking-widest text-center mt-10">
        Event Details
      </h1>
    </div>
    <div class="px-4 sm:px-10 py-8 sm:py-20">
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
        <h2 class="text-2xl font-bold">Event Details</h2>
        <!-- Event Name input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">Event Name</span>
            <span style="color: #ff0000">*</span>
            <input :readonly="user.role !== 'editor'" type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              v-model="event.name" />
            <span v-if="v$.event.name.$error" class="text-red-500">
              Event Name is required
            </span>
          </label>
        </div>

        <!-- Date input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">Date</span>
            <span style="color: #ff0000">*</span>
            <input :readonly="user.role !== 'editor'" type="date"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              v-model="event.date" />
            <span v-if="v$.event.date.$error" class="text-red-500">
              <span v-if="v$.event.date.required.$invalid">
                Event Date is required
              </span>
              <span v-else-if="!v$.event.date.required.$invalid && v$.event.date.validDate.$invalid">
                Event Date must be a valid date
              </span>
            </span>
          </label>
        </div>

        <div></div>
        <div></div>
        <!-- Description input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">Description</span>
            <textarea :readonly="user.role !== 'editor'"
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              rows="2" v-model="event.description"></textarea>
          </label>
        </div>
      </div>

      <!-- Services Offered at Event checkboxes -->
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10 mt-10">
        <h2 class="text-2xl font-bold">Services Offered at Event</h2>
        <div class="flex flex-col grid-cols-3">
          <div>
            <ul v-if="services.length" class="space-y-2">
              <li v-for="service in services" :key="service._id" :data-service-id="service._id"
                class="rounded-lg border border-gray-300 p-2 hover:bg-gray-100 transition-colors relative">
                <label class="block w-full h-full">
                  <input type="checkbox" :id="service._id" :value="service._id"
                    :checked="event.services.includes(service._id)" v-model="event.services"
                    :disabled="service.status === 'Inactive' || user.role !== 'editor'"
                    class="rounded border-gray-300 disabled:opacity-50 text-indigo-600 shadow-sm focus:border-indigo-300 focus:ring focus:ring-offset-0 focus:ring-indigo-200 focus:ring-opacity-50 mr-2">
                  <span class="font-medium">{{ service.name }}</span>
                </label>
              </li>
            </ul>
            <!--If there are no active services for the user's organization, this will appear instead of list of checkboxes-->
            <p v-else class="text-gray-600">No Active Services Available</p>
          </div>
        </div>
      </div>

      <!-- grid container -->
      <div class="mt-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
        <h2 class="text-2xl font-bold">Address</h2>
        <!-- Address 1 input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">Address Line 1</span>
            <input :readonly="user.role !== 'editor'" type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              placeholder v-model="event.address.line1" />
          </label>
        </div>
        <!-- Address 2 input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">Address Line 2</span>
            <input :readonly="user.role !== 'editor'" type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              placeholder v-model="event.address.line2" />
          </label>
        </div>
        <!-- City input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">City</span>
            <input :readonly="user.role !== 'editor'" type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              placeholder v-model="event.address.city" />
          </label>
        </div>
        <div></div>
        <!-- County input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">County</span>
            <input :readonly="user.role !== 'editor'" type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              placeholder v-model="event.address.county" />
          </label>
        </div>
        <!-- Zip Code input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">Zip Code</span>
            <input :readonly="user.role !== 'editor'" type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              placeholder v-model="event.address.zip" />
          </label>
        </div>
      </div>

      <!-- grid container -->
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
        <div></div>
        <!--Update Event button-->
        <div class="flex justify-between mt-10 sm:mr-20">
          <button @click="submitEventUpdate" type="submit" class="bg-green-700 disabled:opacity-50 text-white rounded"
            :disabled="user.role !== 'editor'">
            Update Event
          </button>
        </div>
        <!--Delete Event button-->
        <div class="flex justify-between mt-10 sm:mr-20">
          <button @click="submitDeleteEvent" type="button" class="bg-red-700  disabled:opacity-50 text-white rounded"
            :disabled="user.role !== 'editor' || isDeleting">
            Delete Event
          </button>
          <!--Go back button-->
        </div>
        <div class="flex justify-between mt-10 sm:mr-20">
          <button type="reset" class="border border-red-700 bg-white text-red-700 rounded" @click="router.back()">
            Go back
          </button>
        </div>
      </div>

      <hr class="mt-10 mb-10" />

      <!-- grid container -->
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
        <div>
          <h2 class="text-2xl font-bold">List of Attendees</h2>
          <h3 class="italic">Click table row to view client details</h3>
        </div>
        <!--Table showing the list of attendees for the selected event-->
        <div class="flex flex-col min-w-0 col-span-1 sm:col-span-2">

          <DataTable
            :columns="clientColumns"
            :rows="clients"
            empty-message="No attendees registered."
            clickable
            @row-click="row => router.push({ name: 'clientdetails', params: { id: row._id } })"
          />
        </div>
      </div>
    </div>
    <ConfirmationModal
      ref="deleteModal"
      title="Confirm Delete Event"
      message="Are you sure you want to delete this event?"
      confirm-label="Delete"
    />
  </main>
</template>

<script setup>
import DataTable from '../components/DataTable.vue'
// Sprint 2 migration: Options API -> Composition API (<script setup>)
// - setup() returning useVuelidate() + store -> top-level calls
// - data() -> reactive() for event; ref() for arrays and hoverId
// - validations() -> standalone `rules` object (validDate kept as custom rule)
// - mounted() -> onMounted(); methods -> plain functions
// - this.$route.params.id -> route.params.id; this.$router -> useRouter()
import { reactive, ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import useVuelidate from '@vuelidate/core'
import { required } from '@vuelidate/validators'
import { useLoggedInUserStore } from '../store/loggedInUser'
import { getEventById, getEventAttendees, getServices, updateEvent, deleteEvent } from '../api/api'
import { useToast } from 'vue-toastification'
import ConfirmationModal from '../components/ConfirmationModal.vue'
import { getErrorMessage } from '../utils/getErrorMessage'

const route = useRoute()
const router = useRouter()
const user = useLoggedInUserStore()
const toast = useToast()
const deleteModal = ref(null)
const isDeleting = ref(false)

// was: data()
// variable to hold clients for selected event
const clients = ref([])

const clientColumns = [
  { key: 'name', label: 'Name', field: row => [row.firstName, row.lastName].filter(Boolean).join(' ') },
  { key: 'city', label: 'City', field: 'address.city' },
  { key: 'phone', label: 'Phone Number', field: 'phoneNumber.primary' }
]
// variable to hold services for selected event
const services = ref([])
// variable to hold event information
const event = reactive({
  name: null,
  description: null,
  date: null,
  address: {
    line1: null,
    line2: null,
    city: null,
    county: null,
    zip: null
  },
  attendees: [],
  services: []
})

// was: validations()
const validDate = (value) => {
  const date = new Date(value)
  return !isNaN(date)
}

const rules = {
  event: {
    name: { required },
    date: {
      required,
      validDate
    }
  }
}

// was: setup() { const v$ = useVuelidate(); return { v$, user } }
const v$ = useVuelidate(rules, { event })

// was: methods.submitEventUpdate()
async function submitEventUpdate() {
  // Trigger validation
  const result = await v$.value.$validate()
  if (!result) {
    // Form is invalid, do not proceed
    return
  }

  try {
    const response = await updateEvent(route.params.id, event)
    toast.success(response)
    router.push('/findevents')
  } catch (error) {
    toast.error(getErrorMessage(error))
  }
}

// was: methods.submitDeleteEvent()
async function submitDeleteEvent(clickEvent) {
  if (user.role !== 'editor' || isDeleting.value || !deleteModal.value) {
    return
  }

  if (event.attendees.length !== 0) {
    toast.info('Event can not be deleted since it has attendees.')
    return
  }

  const eventId = route.params.id

  let ownsRequest = false

  try {
    const confirmed = await deleteModal.value.confirm(clickEvent?.currentTarget)

    if (!confirmed || user.role !== 'editor' || route.params.id !== eventId) {
      return
    }

    if (event.attendees.length !== 0) {
      toast.info('Event can not be deleted since it has attendees.')
      return
    }

    if (isDeleting.value) return

    ownsRequest = true
    isDeleting.value = true

    const response = await deleteEvent(eventId)

    toast.success(
      typeof response === 'string'
        ? response
        : response?.message || 'Event deleted successfully.'
    )

    await router.push('/findevents')
  } catch (error) {
    toast.error(getErrorMessage(error))
  } finally {
    if (ownsRequest) isDeleting.value = false
  }
}
// was: mounted()
onMounted(async () => {
  // when component is mounted, data is loaded
  try {
    const [eventResponse, clientsResponse, servicesResponse] = await Promise.all([
      getEventById(route.params.id),
      getEventAttendees(route.params.id),
      getServices()
    ])

    // normalize date for the <input type="date"> field
    eventResponse.date = new Date(eventResponse.date).toISOString().substring(0, 10)

    Object.assign(event, eventResponse)
    clients.value = clientsResponse
    services.value = servicesResponse
  } catch (error) {
    toast.error(getErrorMessage(error))
  }
})
</script>
