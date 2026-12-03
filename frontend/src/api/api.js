import axios from 'axios'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_ROOT_API,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
})

export function setAuthHeader(token) {
  apiClient.defaults.headers.common.Authorization = `Bearer ${token}`
}

export function removeAuthHeader() {
  delete apiClient.defaults.headers.common.Authorization
}

export function logoutUser() {
  localStorage.removeItem('authToken')
  removeAuthHeader()
}

function normalizeApiError(error) {
  if (!error.response) {
    if (error.code === 'ECONNABORTED') {
      return 'The request timed out. Please try again.'
    }

    return 'Unable to reach the server'
  }

  const status = error.response.status
  const body = error.response.data

  if (status >= 500) {
    return 'Server error. Please try again later.'
  }

  const message =
    typeof body === 'string'
      ? body
      : body?.error || body?.message

  if (
    typeof message === 'string' &&
    message.trim() &&
    message.length <= 250 &&
    !message.includes('<html') &&
    !message.includes('[object Object]')
  ) {
    return message.trim()
  }

  const fallback = {
    400: 'Invalid request',
    401: 'Authentication required',
    403: 'Permission denied',
    404: 'Record not found',
    409: 'Record already exists',
    429: 'Too many requests. Please try again later.'
  }

  return fallback[status] || 'Unable to complete the request'
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const message = normalizeApiError(error)

    if (error.response?.status === 401) {
      logoutUser()

      const { useLoggedInUserStore } =
        await import('../store/loggedInUser')

      const store = useLoggedInUserStore()

      store.clearSession()

      if (store.$router.currentRoute.value.path !== '/login') {
        await store.$router.replace('/login')
      }
    }

    return Promise.reject(new Error(message))
  }
)

const get = async (url, config) =>
  (await apiClient.get(url, config)).data

const post = async (url, body) =>
  (await apiClient.post(url, body)).data

const put = async (url, body, config) =>
  (await apiClient.put(url, body, config)).data

const remove = async (url) =>
  (await apiClient.delete(url)).data

// Authentication

export async function loginUser(username, password) {
  const result = await post('/users/login', {
    username,
    password
  })

  const token = result.token

  localStorage.setItem('authToken', token)
  setAuthHeader(token)

  return token
}

// Organization

export const getOrgName = () =>
  get('/org')

// Events

export const getEvents = () =>
  get('/events/')

export const getEventById = (id) =>
  get(`/events/id/${id}`)

export function searchEvents(query) {
  const params = {
    searchBy: query.searchBy
  }

  if (query.searchBy === 'name') {
    params.name = query.name || ''
  } else if (query.searchBy === 'date') {
    params.eventDate = query.eventDate || ''
  }

  return get('/events/search', { params })
}

export const getClientEvents = (id) =>
  get(`/events/client/${id}`)

export const getNonClientEvents = (id) =>
  get(`/events/client/${id}/not-registered`)

export const getEventAttendees = (id) =>
  get(`/events/attendees/${id}`)

export const getEventsByServiceId = (id) =>
  get(`/events/service/${id}`)

export const createEvent = (eventData) =>
  post('/events/', eventData)

export const updateEvent = (id, eventData) =>
  put(`/events/update/${id}`, eventData)

export const registerAttendee = (eventId, clientId) =>
  put('/events/register', {}, {
    params: {
      event: eventId,
      client: clientId
    }
  })

export const deregisterAttendee = (eventId, clientId) =>
  put('/events/deregister', {}, {
    params: {
      event: eventId,
      client: clientId
    }
  })

export const deleteEvent = (id) =>
  remove(`/events/${id}`)

export const getAttendance = () =>
  get('/events/attendance')

// Clients

export const getClients = () =>
  get('/clients')

export const getClientById = (id) =>
  get(`/clients/id/${id}`)

export function searchClients(query) {
  const params = {
    searchBy: query.searchBy
  }

  if (query.searchBy === 'name') {
    params.firstName = query.firstName || ''
    params.lastName = query.lastName || ''
  } else if (query.searchBy === 'number') {
    params.phoneNumber = query.phoneNumber || ''
  }

  return get('/clients/search', { params })
}

export const createClient = (newClient) =>
  post('/clients', newClient)

export const updateClient = (id, updatedClient) =>
  put(`/clients/update/${id}`, updatedClient)

export const deleteClientbyId = (id) =>
  remove(`/clients/${id}`)

export const getClientsByZipCode = () =>
  get('/clients/byzip')

// Services

export const getServices = () =>
  get('/services/')

export const getServiceById = (id) =>
  get(`/services/id/${id}`)

export function searchServices(query) {
  const params = {
    searchBy: query.searchBy
  }

  if (query.searchBy === 'name') {
    params.name = query.name || ''
  } else if (query.searchBy === 'description') {
    params.description = query.description || ''
  }

  return get('/services/search', { params })
}

export const createService = (newService) =>
  post('/services', newService)

export const updateService = (id, updatedService) =>
  put(`/services/update/${id}`, updatedService)

export const deleteService = (id) =>
  remove(`/services/${id}`)

export { apiClient }
