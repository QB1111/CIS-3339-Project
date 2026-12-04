<!-- This view allows a user to view/update a specific client's information. -->
<template>
  <main>
    <!--Header-->
    <h1 class="font-bold text-4xl text-red-700 tracking-widest text-center mt-10">
      Client Details
    </h1>
    <div class="px-4 sm:px-10 py-8 sm:py-20">
      <!-- grid container -->
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
        <h2 class="text-2xl font-bold">Personal Details</h2>
        <!-- First Name input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">First Name</span>
            <span style="color: #ff0000">*</span>
            <input :readonly="user.role !== 'editor'" type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              placeholder v-model="client.firstName" />
          </label>
          <!-- Validation error messages -->
          <span v-if="v$.client.firstName.$error" class="text-red-500">
            First Name is required
          </span>
        </div>

        <!-- Middle name input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">Middle Name</span>
            <input :readonly="user.role !== 'editor'" type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              placeholder v-model="client.middleName" />
          </label>
        </div>

        <!-- Last Name input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">Last Name</span>
            <span style="color: #ff0000">*</span>
            <input :readonly="user.role !== 'editor'" type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              placeholder v-model="client.lastName" />
          </label>
          <!-- Validation error messages -->
          <span v-if="v$.client.lastName.$error" class="text-red-500">
            Last Name is required
          </span>
        </div>
        <div></div>
        <!-- Email input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">Email</span>
            <input :readonly="user.role !== 'editor'" type="email"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              v-model="client.email" />
          </label>
          <!-- Validation error messages -->
          <span v-if="v$.client.email.$error" class="text-red-500">
            Valid Email is required
          </span>
        </div>
        <!-- Phone number input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">Phone Number</span>
            <span style="color: #ff0000">*</span>
            <input :readonly="user.role !== 'editor'" type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              pattern="^[0-9]{3}[0-9]{3}[0-9]{4}$" v-model="client.phoneNumber.primary" />
          </label>
          <!-- Validation error messages -->
          <span v-if="v$.client.phoneNumber.primary.$error" class="text-red-500">
            <span v-if="v$.client.phoneNumber.primary.required.$invalid">Phone Number is required</span>
            <span
              v-else-if="!v$.client.phoneNumber.primary.required.$invalid && v$.client.phoneNumber.primary.numeric.$invalid">
              Phone Number must contain only digits
            </span>
            <span
              v-else-if="!v$.client.phoneNumber.primary.required.$invalid && !v$.client.phoneNumber.primary.numeric.$invalid && (v$.client.phoneNumber.primary.minLength.$invalid || v$.client.phoneNumber.primary.maxLength.$invalid)">
              Phone Number must be exactly 10 digits
            </span>
          </span>
        </div>
        <!-- Alternative phone number input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">Alternative Phone Number</span>
            <input :readonly="user.role !== 'editor'" type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              pattern="[0-9]{3}[0-9]{3}[0-9]{4}" v-model="client.phoneNumber.alternate" />
          </label>
        </div>
      </div>

      <!-- grid container -->
      <div class="mt-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
        <h2 class="text-2xl font-bold">Address Details</h2>
        <!-- Address 1 input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">Address Line 1</span>
            <input :readonly="user.role !== 'editor'" type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              v-model="client.address.line1" />
          </label>
        </div>
        <!-- Address 2 input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">Address Line 2</span>
            <input :readonly="user.role !== 'editor'" type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              v-model="client.address.line2" />
          </label>
        </div>
        <!-- City input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">City</span>
            <span style="color: #ff0000">*</span>
            <input :readonly="user.role !== 'editor'" type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              v-model="client.address.city" />
          </label>
          <!-- Validation error messages -->
          <span v-if="v$.client.address.city.$error" class="text-red-500">
            City is required
          </span>
        </div>
        <div></div>
        <!-- County input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">County</span>
            <input :readonly="user.role !== 'editor'" type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              v-model="client.address.county" />
          </label>
        </div>
        <!-- Zip code input field -->
        <div class="flex flex-col">
          <label class="block">
            <span class="text-gray-700">Zip Code</span>
            <input :readonly="user.role !== 'editor'" type="text"
              class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              v-model="client.address.zip" />
          </label>
        </div>
        <div></div>
      </div>

      <!-- grid container -->
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
        <div class="flex justify-between mt-10 sm:mr-20"></div>
        <!--Update Client submit button-->
        <div class="flex justify-between mt-10 sm:mr-20">
          <button @click="submitUpdateClient" type="submit" class="bg-green-700 disabled:opacity-50 text-white rounded"
            :disabled="user.role !== 'editor'">
            Update Client
          </button>
        </div>
        <!--Delete Client button-->
        <div class="flex justify-between mt-10 sm:mr-20">
          <button @click="submitDeleteClient" type="button" class="bg-red-700 disabled:opacity-50 text-white rounded"
            :disabled="user.role !== 'editor' || isDeleting">
            Delete Client
          </button>
        </div>
        <!--Go back button-->
        <div class="flex justify-between mt-10 sm:mr-20">
          <button type="reset" class="border border-red-700 bg-white text-red-700 rounded" @click="router.back()">
            Go back
          </button>
        </div>
      </div>
    </div>

    <hr class="mt-10 mb-10" />

    <!-- Client Event Information -->
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10 mr-10">
      <div class="ml-10">
        <h2 class="text-2xl font-bold">Events for Client</h2>
        <h3 class="italic">Click table row to view event details</h3>
      </div>
      <div class="flex flex-col min-w-0 col-span-1 sm:col-span-2">

        <DataTable
          :columns="eventColumns"
          :rows="clientEvents"
          empty-message="No registered events."
          clickable
          @row-click="row => router.push({ name: 'eventdetails', params: { id: row._id } })"
        >
          <template #cell-actions="{ row }">
            <button
              v-if="user.role === 'editor'"
              type="button"
              class="text-red-700 border border-red-700 rounded"
              :aria-label="'Remove client from ' + row.name"
              @click.stop="removeClientFromEvent(client._id, row._id)"
            >
              Remove
            </button>
          </template>
        </DataTable>
      </div>

      <div class="flex flex-col">
        <!--MultiSelect to add client to events-->
        <VueMultiselect v-event-selector-aria id="client-event-select"
          class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 cursor-pointer"
          :disabled="user.role !== 'editor'" v-model="eventsSelected" :options="eventsFiltered" :custom-label="nameWithDate" :multiple="true"
          :close-on-select="true" placeholder="Select Events to be added" label="date" track-by="name" />
        <div class="flex justify-between">
          <!--button to add client to events-->
          <button @click="addClientToEvent" type="submit" class="mt-5 bg-red-700 disabled:opacity-50 text-white rounded"
            :disabled="eventsSelected.length === 0 || user.role !== 'editor'">
            Add Client to Selected Events
          </button>
        </div>
      </div>

    </div>
    <ConfirmationModal
      ref="deleteModal"
      title="Confirm Delete Client"
      message="Are you sure you want to delete this client?"
      confirm-label="Delete"
    />
  </main>
</template>

<script setup>
import DataTable from '../components/DataTable.vue'
// Sprint 2 migration: Options API -> Composition API (<script setup>)
// - setup() returning useVuelidate() + store -> top-level calls
// - data() -> ref() for arrays; reactive() for the client object
// - validations() -> standalone `rules` object
// - mounted() -> onMounted(); methods -> plain functions
// - this.$route.params.id -> route.params.id; this.$router -> useRouter()
// - formatDate (R2) imported from ../utils/formatDate
import { reactive, ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import useVuelidate from '@vuelidate/core'
import { required, email, numeric, minLength, maxLength } from '@vuelidate/validators'
import VueMultiselect from 'vue-multiselect'
import { useLoggedInUserStore } from '../store/loggedInUser'
import {
  getClientById,
  getClientEvents,
  getNonClientEvents,
  registerAttendee,
  deregisterAttendee,
  updateClient,
  deleteClientbyId
} from '../api/api'
import { useToast } from 'vue-toastification'
import ConfirmationModal from '../components/ConfirmationModal.vue'
import { getErrorMessage } from '../utils/getErrorMessage'
import { formatDate } from '../utils/formatDate'

const route = useRoute()
const router = useRouter()
const user = useLoggedInUserStore()
const toast = useToast()
const deleteModal = ref(null)
const isDeleting = ref(false)

// was: data()
// events that the client is not registered in - to be shown in the multiselect

// Keep ARIA references synchronized with the conditional listbox.
const selectorObservers = new WeakMap()

const vEventSelectorAria = {
  mounted(el) {
    const sync = () => {
      const input = el.querySelector('.multiselect__input')
      if (!input) return

      const listbox = el.querySelector('[role="listbox"]')

      if (listbox && listbox.id) {
        if (input.getAttribute('aria-controls') !== listbox.id) {
          input.setAttribute('aria-controls', listbox.id)
        }
      } else {
        input.removeAttribute('aria-controls')
      }
    }

    const observer = new MutationObserver(sync)

    observer.observe(el, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['aria-controls', 'id']
    })

    selectorObservers.set(el, observer)
    sync()
  },

  beforeUnmount(el) {
    selectorObservers.get(el)?.disconnect()
    selectorObservers.delete(el)
  }
}

const eventsFiltered = ref([])
// events that user selects from multiselect list
const eventsSelected = ref([])
// variable to hold the events that the selected client is associated with
const clientEvents = ref([])

const eventColumns = [
  { key: 'name', label: 'Event Name' },
  { key: 'date', label: 'Date', render: value => formatDate(value) },
  { key: 'actions', label: 'Actions', sortable: false }
]
// variable to hold client information
const client = reactive({
  firstName: null,
  middleName: null,
  lastName: null,
  email: null,
  phoneNumber: {
    primary: null,
    alternate: null
  },
  address: {
    line1: null,
    line2: null,
    city: null,
    county: null,
    zip: null
  }
})

// was: validations()
const rules = {
  client: {
    firstName: { required },
    lastName: { required },
    email: { required, email },
    phoneNumber: {
      primary: {
        required,
        numeric,
        minLength: minLength(10),
        maxLength: maxLength(10)
      }
    },
    address: {
      city: { required }
    }
  }
}

// was: setup() { const v$ = useVuelidate(); return { v$, user } }
const v$ = useVuelidate(rules, { client })

// was: methods.formatDate() (now imported)
// was: methods.nameWithDate()
function nameWithDate({ name, date }) {
  return `${name} (${formatDate(date)})`
}

// was: methods.removeClientFromEvent()
async function removeClientFromEvent(clientId, eventId) {
  if (user.role !== 'editor') return
  try {
    const response = await deregisterAttendee(eventId, clientId)
    toast.success(response?.message || 'Client removed from event.')
  } catch (error) {
    toast.error(getErrorMessage(error))
  }
  // update events for which client is registered, and events for which client is not registered
  try {
    clientEvents.value = await getClientEvents(route.params.id)
    eventsFiltered.value = await getNonClientEvents(route.params.id)
  } catch (error) {
    toast.error(getErrorMessage(error))
  }
}

// was: methods.addClientToEvent()
async function addClientToEvent() {
  if (user.role !== 'editor') return
  try {
    const clientId = client._id
    const events = eventsSelected.value.map((event) => event._id)
    const promises = []

    for (const eventId of events) {
      promises.push(registerAttendee(eventId, clientId))
    }

    Promise.all(promises)
      .then(async () => {
        try {
          clientEvents.value = await getClientEvents(route.params.id)
          eventsFiltered.value = await getNonClientEvents(route.params.id)
          eventsSelected.value = []
        } catch (error) {
          toast.error(getErrorMessage(error))
        }
      })
      .catch((error) => {
        toast.error(getErrorMessage(error))
      })
  } catch (error) {
    toast.error(getErrorMessage(error))
  }
}

// was: methods.submitUpdateClient()
async function submitUpdateClient() {
  // Trigger validation
  const result = await v$.value.$validate()
  if (!result) {
    // Form is invalid, do not proceed
    return
  }

  try {
    const response = await updateClient(route.params.id, client)
    toast.success(response)
    router.push('/findclient')
  } catch (error) {
    toast.error(getErrorMessage(error))
  }
}

// was: methods.submitDeleteClient()
async function submitDeleteClient(clickEvent) {
  if (user.role !== 'editor' || isDeleting.value || !deleteModal.value) {
    return
  }

  const clientId = route.params.id

  let ownsRequest = false

  try {
    const confirmed = await deleteModal.value.confirm(clickEvent?.currentTarget)

    if (!confirmed || user.role !== 'editor' || route.params.id !== clientId) {
      return
    }

    if (isDeleting.value) return

    ownsRequest = true
    isDeleting.value = true

    const response = await deleteClientbyId(clientId)

    toast.success(
      typeof response === 'string'
        ? response
        : response?.message || 'Client deleted successfully.'
    )

    await router.push('/findclient')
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
    const [clientResponse, clientEventsResponse, nonClientEventsResponse] = await Promise.all([
      getClientById(route.params.id),
      getClientEvents(route.params.id),
      getNonClientEvents(route.params.id)
    ])

    Object.assign(client, clientResponse)
    clientEvents.value = clientEventsResponse
    eventsFiltered.value = nonClientEventsResponse
  } catch (error) {
    toast.error(getErrorMessage(error))
  }
})
</script>

<!--Style for multiselect-->
<style src="vue-multiselect/dist/vue-multiselect.css"></style>

<style scoped>

/* Sprint 3 multiselect accessibility */
:deep(.multiselect__placeholder) {
  color: #595959;
}

.remove-btn-wrapper {
  display: inline-block;
  position: relative;
}

.remove-btn:hover {
  color: black;
}
</style>
