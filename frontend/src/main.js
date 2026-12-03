import { createApp, markRaw } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import App from './App.vue'
import './index.css'
import Toast from 'vue-toastification'
import 'vue-toastification/dist/index.css'
import { useLoggedInUserStore } from './store/loggedInUser'

const app = createApp(App)
const pinia = createPinia()

pinia.use(({ store }) => {
  store.$router = markRaw(router)
})

app.use(pinia)

app.use(Toast, {
  position: 'bottom-right'
})

const authStore = useLoggedInUserStore(pinia)
authStore.restoreSession()

app.use(router)
app.mount('#app')
