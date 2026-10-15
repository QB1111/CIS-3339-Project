// Sprint2 R3: reusable useApi composable
// Purpose: encapsulate repeating loading / error / data state for api calls
// Signature: const { data, loading, error, execute } = useApi(apiCallbackFn)
import { ref } from 'vue'

export function useApi(apiCallback) {
  // reactive state
  const data = ref(null)
  const loading = ref(false)
  const error = ref(null)

  // execute function triggers api request
  async function execute() {
    loading.value = true
    error.value = null
    try {
      // run the passed‑in api call function
      const result = await apiCallback()
      data.value = result
    } catch (err) {
      // store human‑readable error string
      if (err?.message) {
        error.value = err.message
      } else {
        error.value = "Unknown error occurred"
      }
    } finally {
      loading.value = false
    }
  }

  return {
    data,
    loading,
    error,
    execute
  }
}
