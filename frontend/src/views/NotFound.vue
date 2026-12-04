
<template>
  <main class="px-4 py-20 text-center">
    <h1 class="text-4xl font-bold text-red-700">404</h1>
    <h2 class="text-2xl font-semibold mt-4">Page not found</h2>
    <p class="mt-4 text-gray-600">The requested page does not exist.</p>
    <RouterLink
      to="/"
      class="inline-block mt-6 bg-red-700 text-white rounded px-4 py-3"
    >
      Return to Dashboard
    </RouterLink>
  </main>
</template>

<script setup>
import { RouterLink } from 'vue-router'
</script>
