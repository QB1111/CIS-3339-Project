// Display errors already normalized by the Axios response interceptor.
export function getErrorMessage(error) {
  const message = error?.message

  return typeof message === 'string' && message.trim()
    ? message.trim()
    : 'An unexpected error occurred.'
}
