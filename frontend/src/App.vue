
<template>
  <div class="min-h-screen flex flex-col md:flex-row">
    <Sidebar />
    <div class="flex-1 min-w-0">
      <header class="bg-red-700 text-white px-4 sm:px-8 py-6 text-right">
        <h1 class="text-xl sm:text-3xl">{{ orgName }}</h1>
      </header>
      <div id="page-content" class="min-w-0">
        <RouterView :key="$route.path" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import Sidebar from './components/Sidebar.vue'
import { getOrgName } from './api/api'
import { getErrorMessage } from './utils/getErrorMessage'
import { useToast } from 'vue-toastification'

const toast = useToast()
const orgName = ref('Data Platform')

onMounted(async () => {
  try {
    orgName.value = await getOrgName()
  } catch (error) {
    toast.error(getErrorMessage(error))
  }
})
</script>
