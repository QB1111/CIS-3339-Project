// Sprint 2 (R2): shared date formatter extracted from home.vue,
// findevents.vue, clientdetails.vue, and servicedetails.vue where
// this exact function was copy-pasted verbatim.
export function formatDate(date) {
  const isoDate = new Date(date)
  const year = isoDate.getUTCFullYear()
  const month = String(isoDate.getUTCMonth() + 1).padStart(2, '0')
  const day = String(isoDate.getUTCDate()).padStart(2, '0')
  return `${month}/${day}/${year}`
}