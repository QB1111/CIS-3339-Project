<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4"
      @click.self="settle(false)"
    >
      <section
        ref="dialogRef"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirmation-modal-title"
        aria-describedby="confirmation-modal-description"
        tabindex="-1"
        class="w-full max-w-md rounded-lg bg-white p-6 shadow-xl"
      >
        <h2
          id="confirmation-modal-title"
          class="text-xl font-bold text-gray-900"
        >
          {{ title }}
        </h2>

        <div
          id="confirmation-modal-description"
          class="mt-4 text-gray-700"
        >
          <slot>{{ message }}</slot>

          <p class="mt-2 text-sm text-gray-500">
            This action cannot be undone.
          </p>
        </div>

        <div class="mt-6 flex flex-wrap justify-end gap-3">
          <button
            ref="cancelRef"
            type="button"
            class="rounded border border-gray-400 px-4 py-2 focus:ring-2 focus:ring-indigo-500"
            @click="settle(false)"
          >
            Cancel
          </button>

          <button
            type="button"
            class="rounded bg-red-700 px-4 py-2 text-white hover:bg-red-800 focus:ring-2 focus:ring-red-500"
            @click="settle(true)"
          >
            {{ confirmLabel }}
          </button>
        </div>
      </section>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, nextTick, onBeforeUnmount } from 'vue'

const props = defineProps({
  title: {
    type: String,
    default: 'Confirm Delete'
  },
  message: {
    type: String,
    default: 'Are you sure you want to delete this record?'
  },
  confirmLabel: {
    type: String,
    default: 'Delete'
  }
})

const isOpen = ref(false)
const dialogRef = ref(null)
const cancelRef = ref(null)

let pendingResolve = null
let previousFocus = null
let previousOverflow = ''

function confirm(trigger = document.activeElement) {
  if (isOpen.value || pendingResolve) {
    return Promise.resolve(false)
  }

  previousFocus = trigger instanceof HTMLElement
    ? trigger
    : document.activeElement
  previousOverflow = document.body.style.overflow

  const result = new Promise((resolve) => {
    pendingResolve = resolve
  })

  isOpen.value = true
  document.body.style.overflow = 'hidden'

  document.addEventListener('keydown', handleKeydown, true)
  document.addEventListener('focusin', handleFocusIn, true)

  nextTick(() => {
    if (isOpen.value) {
      cancelRef.value?.focus()
    }
  })

  return result
}

function settle(confirmed) {
  if (!pendingResolve) return

  const resolve = pendingResolve
  const focusTarget = previousFocus

  pendingResolve = null
  previousFocus = null
  isOpen.value = false

  document.body.style.overflow = previousOverflow
  document.removeEventListener('keydown', handleKeydown, true)
  document.removeEventListener('focusin', handleFocusIn, true)

  resolve(confirmed === true)

  if (!confirmed) {
    nextTick(() => {
      if (
        !isOpen.value &&
        focusTarget?.isConnected &&
        !focusTarget.disabled
      ) {
        focusTarget.focus()
      }
    })
  }
}

function handleFocusIn(event) {
  if (
    isOpen.value &&
    dialogRef.value &&
    !dialogRef.value.contains(event.target)
  ) {
    cancelRef.value?.focus()
  }
}

function handleKeydown(event) {
  if (!isOpen.value) return

  if (event.key === 'Escape') {
    event.preventDefault()
    event.stopPropagation()
    settle(false)
    return
  }

  if (event.key !== 'Tab') return

  const focusable = Array.from(
    dialogRef.value?.querySelectorAll(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    ) || []
  ).filter(element => element.getClientRects().length > 0)

  if (focusable.length === 0) {
    event.preventDefault()
    dialogRef.value?.focus()
    return
  }

  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  const active = document.activeElement

  if (!focusable.includes(active)) {
    event.preventDefault()
    ;(event.shiftKey ? last : first).focus()
    return
  }

  if (event.shiftKey && active === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && active === last) {
    event.preventDefault()
    first.focus()
  }
}

onBeforeUnmount(() => {
  settle(false)
})

defineExpose({ confirm })
</script>
