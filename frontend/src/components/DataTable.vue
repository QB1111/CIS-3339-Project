<template>
  <div class="w-full">
    <div class="overflow-x-auto rounded shadow-md">
      <table class="w-full text-left">
        <thead class="bg-gray-50">
          <tr>
            <th
              v-for="column in columns"
              :key="column.key"
              scope="col"
              :aria-sort="getAriaSort(column)"
              class="p-3 font-semibold"
            >
              <button
                v-if="column.sortable !== false"
                type="button"
                class="inline-flex items-center gap-2 text-left hover:text-red-700 focus:outline focus:outline-2 focus:outline-red-700"
                @click="toggleSort(column.key)"
              >
                {{ column.label }}
                <span aria-hidden="true">
                  {{ getSortIndicator(column.key) }}
                </span>
              </button>
              <span v-else>{{ column.label }}</span>
            </th>
          </tr>
        </thead>

        <tbody class="divide-y divide-gray-200">
          <tr v-if="!visibleRows.length">
            <td
              :colspan="columns.length"
              class="p-8 text-center text-gray-500"
            >
              {{ emptyMessage }}
            </td>
          </tr>

          <tr
            v-for="(row, index) in visibleRows"
            :key="row[rowKey] ?? index"
            :tabindex="clickable ? 0 : undefined"
            :class="clickable
              ? 'cursor-pointer hover:bg-gray-100 focus:outline focus:outline-2 focus:outline-red-700'
              : ''"
            @click="activateRow(row)"
            @keydown.enter.self.prevent="activateRow(row)"
          >
            <td
              v-for="column in columns"
              :key="column.key"
              class="p-3"
            >
              <slot
                :name="'cell-' + column.key"
                :row="row"
                :value="getValue(row, column)"
              >
                {{ displayValue(row, column) }}
              </slot>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div
      class="flex flex-wrap items-center justify-between gap-3 mt-4"
    >
      <p
        role="status"
        aria-live="polite"
        class="text-sm text-gray-600"
      >
        Showing {{ startRecord }}-{{ endRecord }}
        of {{ rows.length }}
      </p>

      <nav
        aria-label="Table pagination"
        class="flex items-center gap-3"
      >
        <button
          type="button"
          :disabled="page <= 1"
          class="border rounded px-3 py-2 disabled:opacity-40 disabled:cursor-not-allowed"
          @click="page--"
        >
          Previous
        </button>

        <span class="text-sm">
          Page {{ page }} of {{ totalPages }}
        </span>

        <button
          type="button"
          :disabled="page >= totalPages"
          class="border rounded px-3 py-2 disabled:opacity-40 disabled:cursor-not-allowed"
          @click="page++"
        >
          Next
        </button>
      </nav>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  columns: {
    type: Array,
    required: true
  },
  rows: {
    type: Array,
    default: () => []
  },
  rowKey: {
    type: String,
    default: '_id'
  },
  clickable: {
    type: Boolean,
    default: false
  },
  emptyMessage: {
    type: String,
    default: 'No results found.'
  }
})

const emit = defineEmits(['row-click'])

const pageSize = 10
const page = ref(1)
const sortKey = ref('')
const sortDirection = ref('')

function getValue(row, column) {
  const field = column.field || column.key

  if (typeof field === 'function') {
    return field(row)
  }

  return String(field)
    .split('.')
    .reduce((value, key) => value?.[key], row)
}

function displayValue(row, column) {
  const value = getValue(row, column)

  if (typeof column.render === 'function') {
    return column.render(value, row)
  }

  return value ?? '-'
}

function toggleSort(key) {
  if (sortKey.value !== key) {
    sortKey.value = key
    sortDirection.value = 'asc'
  } else if (sortDirection.value === 'asc') {
    sortDirection.value = 'desc'
  } else {
    sortKey.value = ''
    sortDirection.value = ''
  }

  page.value = 1
}

function getSortIndicator(key) {
  if (sortKey.value !== key) return '↕'
  return sortDirection.value === 'asc' ? '↑' : '↓'
}

function getAriaSort(column) {
  if (column.sortable === false) return undefined
  if (sortKey.value !== column.key) return 'none'

  return sortDirection.value === 'asc'
    ? 'ascending'
    : 'descending'
}

function compareValues(a, b) {
  if (a == null && b == null) return 0
  if (a == null) return 1
  if (b == null) return -1

  if (typeof a === 'number' && typeof b === 'number') {
    return a - b
  }

  return String(a).localeCompare(
    String(b),
    undefined,
    {
      numeric: true,
      sensitivity: 'base'
    }
  )
}

const sortedRows = computed(() => {
  const result = [...props.rows]

  if (!sortKey.value || !sortDirection.value) {
    return result
  }

  const column = props.columns.find(
    item => item.key === sortKey.value
  )

  if (!column) return result

  const direction = sortDirection.value === 'asc'
    ? 1
    : -1

  return result.sort((a, b) =>
    direction * compareValues(
      getValue(a, column),
      getValue(b, column)
    )
  )
})

const totalPages = computed(() =>
  Math.max(1, Math.ceil(props.rows.length / pageSize))
)

const visibleRows = computed(() => {
  const start = (page.value - 1) * pageSize

  return sortedRows.value.slice(
    start,
    start + pageSize
  )
})

const startRecord = computed(() =>
  props.rows.length
    ? (page.value - 1) * pageSize + 1
    : 0
)

const endRecord = computed(() =>
  Math.min(page.value * pageSize, props.rows.length)
)

function activateRow(row) {
  if (props.clickable) {
    emit('row-click', row)
  }
}

watch(
  () => props.rows,
  () => {
    page.value = 1
  }
)

watch(totalPages, value => {
  if (page.value > value) {
    page.value = value
  }
})
</script>
