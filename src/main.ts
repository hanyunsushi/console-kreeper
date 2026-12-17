import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { prepareBrandFonts } from './utils/brand-fonts'
import './styles/kreeper.css'
import './styles/console.css'
import './styles/application-topbar.css'

// 顶栏 / 侧边栏：iOS 旧版 standalone Web App 没有 display-mode 媒体查询，补一个只读布局标记。
const standaloneMedia = window.matchMedia('(display-mode: standalone)')
const isStandaloneWebApp = standaloneMedia.matches || (window.navigator as Navigator & { standalone?: boolean }).standalone === true
if (isStandaloneWebApp) document.documentElement.classList.add('standalone-web-app')

void prepareBrandFonts()

const app = createApp(App)
app.use(router)
void router.isReady().then(() => app.mount('#app'))
