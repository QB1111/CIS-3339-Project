import { createApp, markRaw } from "vue";
import router from "./router";
import App from "./App.vue";
import "./index.css";
import Toast from "vue-toastification";
import "vue-toastification/dist/index.css";
import { createPinia } from 'pinia'
// F1: Import the Axios API client
import { apiClient } from './api/api'

const app = createApp(App);
const pinia = createPinia();
pinia.use(({ store }) => {
  store.$router = markRaw(router)
});
app.use(pinia)
app.use(router);

// F1: Restore the user's login session from localStorage
import { useLoggedInUserStore } from './store/loggedInUser'
const authStore = useLoggedInUserStore()
const restoreOk = authStore.restoreSession()
// 如果恢复成功，同步恢复axios请求头
if(restoreOk) {
  const savedToken = localStorage.getItem("authToken")
  if(savedToken) {
    apiClient.defaults.headers.common["Authorization"] = `Bearer ${savedToken}`
  }
}

const options = {
  position: 'bottom-right'
};
app.use(Toast, options);
app.mount("#app");

