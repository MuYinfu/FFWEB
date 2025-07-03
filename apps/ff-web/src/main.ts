import { createApp } from 'vue'
import '@/styles/index.scss'
import App from './App.vue'
import { setupStore } from "@ai/store";
import router from "@/router";
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import { authPlugin } from '@/plugins'

const app = createApp(App)

app.use(router)
setupStore(app)
app.use(ElementPlus)
app.use(authPlugin)

app.mount('#app')
