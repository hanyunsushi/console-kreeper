import { createApp } from 'vue'
import { NMessageProvider, NDialogProvider } from 'naive-ui'
import App from './App.vue'
import router from './router'
import './styles/kreeper.css'
import './styles/console.css'

const app = createApp(App)
app.use(router)
app.component('NMessageProvider', NMessageProvider)
app.component('NDialogProvider', NDialogProvider)
app.mount('#app')
