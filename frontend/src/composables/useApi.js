import { ref } from 'vue'

export function useApi(apiCall) {
  const data = ref(null)
  const loading = ref(false)
  const error = ref(null)

  let requestId = 0
  let lastArgs = []

  async function execute(...args) {
    if (args.length > 0) {
      lastArgs = args
    }

    const currentRequest = ++requestId

    loading.value = true
    error.value = null
    data.value = null

    try {
      const result = await apiCall(...lastArgs)

      if (currentRequest === requestId) {
        data.value = result
        return result
      }
    } catch (err) {
      if (currentRequest === requestId) {
        error.value =
          typeof err?.message === 'string' && err.message.trim()
            ? err.message
            : 'Unable to complete the request.'
      }
    } finally {
      if (currentRequest === requestId) {
        loading.value = false
      }
    }
  }

  return {
    data,
    loading,
    error,
    execute
  }
}
