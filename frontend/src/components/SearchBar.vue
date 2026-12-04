<template>
  <form
    class="w-full px-4 sm:px-10 pt-8 md:pt-20"
    @submit.prevent="submitSearch"
  >
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <h2 class="text-2xl font-bold">
        {{ title }}
      </h2>

      <label class="flex flex-col gap-2">
        <span class="text-sm font-medium">Search By</span>

        <select
          v-model="searchBy"
          class="w-full rounded-md border-gray-300 shadow-sm focus:border-red-700 focus:ring-red-700"
          @change="resetFields"
        >
          <option disabled value="">Select search type</option>

          <option
            v-for="option in options"
            :key="option.value"
            :value="option.value"
          >
            {{ option.label }}
          </option>
        </select>
      </label>

      <label
        v-for="field in activeFields"
        :key="field.key"
        class="flex flex-col gap-2 min-w-0"
      >
        <span class="text-sm font-medium">
          {{ field.label }}
        </span>

        <input
          v-model="values[field.key]"
          :type="field.type || 'text'"
          :placeholder="field.placeholder || ''"
          :required="Boolean(field.required)"
          class="w-full rounded-md border-gray-300 shadow-sm focus:border-red-700 focus:ring-red-700"
        />
      </label>
    </div>

    <div class="flex flex-wrap justify-end gap-4 mt-6">
      <button
        type="button"
        class="border border-red-700 bg-white text-red-700 rounded px-4 py-2"
        @click="clearSearch"
      >
        Clear Search
      </button>

      <button
        type="submit"
        :disabled="!canSearch"
        class="bg-red-700 text-white rounded px-4 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {{ buttonLabel }}
      </button>
    </div>
  </form>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  title: {
    type: String,
    default: 'Search By'
  },
  buttonLabel: {
    type: String,
    default: 'Search'
  },
  options: {
    type: Array,
    required: true
  }
})

const emit = defineEmits(['search', 'clear'])

const searchBy = ref('')
const values = ref({})

const activeOption = computed(() =>
  props.options.find(
    option => option.value === searchBy.value
  )
)

const activeFields = computed(() =>
  activeOption.value?.fields || []
)

const canSearch = computed(() => {
  if (!activeOption.value) return false

  return activeFields.value.every(field =>
    !field.required ||
    String(values.value[field.key] ?? '').trim()
  )
})

function resetFields() {
  values.value = {}
}

function submitSearch() {
  if (!canSearch.value) return

  const query = {
    searchBy: searchBy.value
  }

  for (const field of activeFields.value) {
    query[field.key] =
      String(values.value[field.key] ?? '').trim()
  }

  emit('search', query)
}

function clearSearch() {
  searchBy.value = ''
  resetFields()
  emit('clear')
}
</script>
