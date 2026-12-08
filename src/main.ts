import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import '@styles/global.css'
import '@styles/admin.css'
import { initTheme } from '@utils/theme'
import { USE_MOCK } from '@api/_service'
import App from './App.vue'
import router from './router'

initTheme()

const app = createApp(App)

app.use(ElementPlus, {
  locale: zhCn,
})

app.provide('globalConfig', {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL,
  ssoBaseUrl: import.meta.env.VITE_SSO_BASE_URL,
  useMock: USE_MOCK,
})

app.use(createPinia())
app.use(router)
app.mount('#app')