import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './styles/kreeper.css'
import './styles/console.css'
import './styles/topbar-hover.css'

const app = createApp(App)
app.use(router)
void router.isReady().then(() => app.mount('#app'))
