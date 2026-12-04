
<template>
  <aside class="bg-red-700 text-white p-4 md:w-64 md:shrink-0">
    <div class="flex items-center justify-between gap-3">
      <img
        class="max-w-full w-32 md:w-48"
        src="@/assets/DanPersona.svg"
        alt="Data Platform logo"
      />
      <button
        type="button"
        class="md:hidden border border-white rounded"
        :aria-expanded="expanded"
        aria-controls="main-navigation"
        @click="expanded = !expanded"
      >
        {{ expanded ? 'Close menu' : 'Menu' }}
      </button>
    </div>

    <nav
      id="main-navigation"
      aria-label="Main navigation"
      :class="expanded ? 'block' : 'hidden'"
      class="md:block mt-6"
    >
      <ul class="flex flex-col gap-2">
        <li v-for="item in visibleLinks" :key="item.path">
          <RouterLink
            :to="item.path"
            class="flex items-center gap-2 rounded p-2 hover:bg-red-800 focus:outline focus:outline-2 focus:outline-white"
            active-class="bg-red-800"
            @click="expanded = false"
          >
            <span class="material-icons" aria-hidden="true">{{ item.icon }}</span>
            {{ item.label }}
          </RouterLink>
        </li>
        <li v-if="user.isLoggedIn">
          <button
            type="button"
            class="flex items-center gap-2 rounded p-2 hover:bg-red-800 focus:outline focus:outline-2 focus:outline-white"
            @click="logout"
          >
            <span class="material-icons" aria-hidden="true">logout</span>
            Logout
          </button>
        </li>
      </ul>
    </nav>
  </aside>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useLoggedInUserStore } from '../store/loggedInUser'

const user = useLoggedInUserStore()
const expanded = ref(false)

const links = [
  { path: '/', label: 'Dashboard', icon: 'dashboard', access: 'all' },
  { path: '/login', label: 'Login', icon: 'login', access: 'guest' },
  { path: '/clientform', label: 'Client Intake Form', icon: 'people', access: 'editor' },
  { path: '/eventform', label: 'Create Event', icon: 'event', access: 'editor' },
  { path: '/serviceform', label: 'Create Service', icon: 'volunteer_activism', access: 'editor' },
  { path: '/findclient', label: 'Find Client', icon: 'search', access: 'authenticated' },
  { path: '/findevents', label: 'Find Event', icon: 'search', access: 'authenticated' },
  { path: '/findservice', label: 'Find Service', icon: 'search', access: 'authenticated' }
]

const visibleLinks = computed(() => links.filter(item => {
  if (item.access === 'all') return true
  if (item.access === 'guest') return !user.isLoggedIn
  if (item.access === 'editor') return user.isLoggedIn && user.role === 'editor'
  return user.isLoggedIn
}))

async function logout() {
  expanded.value = false
  await user.logout()
}
</script>
