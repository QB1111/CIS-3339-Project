// Sprint 2 (F4): shared helper that turns any thrown value into a readable string.
// Used so toast.error() never shows "[object Object]".
export function getErrorMessage(error) {
  const message =
    error?.response?.data?.message ||
    error?.message ||
    (typeof error === 'string' ? error : null)

  return typeof message === 'string'
    ? message
    : 'An unexpected error occurred.'
}
