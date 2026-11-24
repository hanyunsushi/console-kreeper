<template>
  <!-- 侧边栏：桌面/移动共享几何；主区顶栏另按顶栏规范。 -->
  <div class="app-shell" :class="{ mobile: isMobile, 'standalone-chrome': touchStandalone, 'touch-desktop': (isTouchDevice || touchStandalone) && !isMobile, 'has-brand-version': brandVersion !== undefined }">
    <!-- 桌面侧边栏 -->
    <aside v-if="!isMobile" class="app-sider sidebar-surface sidebar-motion-rail" :class="{ 'is-collapsed': sidebarCollapsed }"
      >
      <div class="sidebar-motion-surface"><div class="sidebar-motion-rail-content">
      <!-- 顶栏 / 品牌标识：桌面品牌区保留原材质和滚动/菜单状态。 -->
      <div class="sidebar-brand-region">
      <a :href="brandHome" class="sidebar-brand" :aria-label="brandName + ' 首页'" :class="{ 'is-scrolled': isScrolled, 'is-menu-open': openMenu !== null }" @click="handleBrandClick($event)">
        <!-- Logo -->
        <div class="sidebar-logo"><BrandMark :src="brandIcon" :size="40" /></div>
        <div class="brand-copy">
          <span class="brand-text">{{ brandName }}</span>
          <span class="brand-caption">服务控制台</span>

        </div>
      </a>
      <div v-if="brandVersion !== undefined" class="sidebar-brand-version"><slot name="brand-version"><span aria-label="项目版本">{{ brandVersion || '—' }}</span></slot></div>
      </div>
      <nav id="desktop-sidebar-nav" class="sidebar-menu" :class="{ 'has-project-routes': hasProjectRoutes }" :aria-label="hasProjectRoutes ? (currentProject ? currentProject.label + '项目导航' : '项目导航') : undefined">
        <div class="sidebar-menu-track">
          <!-- 填写框 -->
          <div class="sidebar-filter">
            <input v-model="sidebarQuery" type="search" placeholder="筛选导航" aria-label="筛选导航" autocomplete="off" @keydown.esc="sidebarQuery = ''" />
            <kbd v-if="!sidebarQuery" aria-hidden="true">/</kbd>
        </div>
        <!-- 侧边栏 / 菜单归类级别：收起保留项目披露和原导航入口图标，清空更深子菜单。 -->
        <!-- 提示信息：筛选空状态占据菜单结果区，与有结果的位置一致。 -->
        <div v-if="sidebarQuery.trim() && !menuOptions.length" class="sidebar-search-empty" role="status">无结果</div>
        <KreeperSidebarMenu v-show="!(sidebarQuery.trim() && !menuOptions.length)" :key="hasProjectRoutes ? 'projects' : 'single'" :value="activeKey" :project-key="activeProjectKey" :options="menuOptions" :reveal-matches="!!sidebarQuery.trim()" @project-select="selectProject" :collapsed="sidebarCollapsed" :footer-label-target="sidebarFooterLabelTarget" :expanded-keys="sidebarExpandedKeys" @update:expanded-keys="updateSidebarExpandedKeys" @update:value="handleMenuSelect" />
        </div>
      </nav>
      <!-- 侧边栏折叠按钮：桌面切换完整导航与图标轨道，移动端继续使用抽屉；桌面与移动 Drawer 共用同一 footer 样式。 -->
      <div class="sidebar-footer">
        <button
          class="sidebar-collapse-button"
          type="button"
          :aria-label="sidebarCollapsed ? '展开侧栏' : '收起侧栏'"
          :aria-expanded="!sidebarCollapsed"
          aria-controls="desktop-sidebar-nav"
          :title="sidebarCollapsed ? '展开侧栏' : '收起侧栏'"
          @click="toggleSidebar"
        >
          <span class="sidebar-collapse-mark" aria-hidden="true">
            <SidebarCollapseSymbol :collapsed="sidebarCollapsed" />
          </span>
          <!-- 侧边栏 / 组件绘制动画：React独占文字叶节点，与菜单共享整栏variants和错峰。 -->
          <span ref="sidebarFooterLabelTarget" class="sidebar-footer-label" :aria-hidden="sidebarCollapsed" />
        </button>
      </div>
    </div></div>
    </aside>

    <!-- 侧边栏：手机抽屉沿用竖屏菜单、品牌和底部几何；仅菜单原生滚动且隐藏滚动条。 -->
    <n-drawer v-model:show="drawerShow" placement="left" :width="300" :block-scroll="true"
              class="mobile-sidebar-drawer-root" content-class="mobile-sidebar-drawer">
      <n-drawer-content :native-scrollbar="true" body-content-style="padding:0;">
        <div class="sidebar-surface mobile-sidebar">
          <!-- 顶栏 / 品牌标识：手机与竖屏共用64px玻璃表面和底线。 -->
          <div class="sidebar-brand-region">
      <a :href="brandHome" class="sidebar-brand" :aria-label="brandName + ' 首页'" :class="{ 'is-scrolled': isScrolled, 'is-menu-open': openMenu !== null }" @click="handleBrandClick($event, true)">
            <!-- Logo -->
            <div class="sidebar-logo"><BrandMark :src="brandIcon" :size="40" /></div>
            <div class="brand-copy">
              <span class="brand-text">{{ brandName }}</span>
              <span class="brand-caption">服务控制台</span>

            </div>
          </a>
      <div v-if="brandVersion !== undefined" class="sidebar-brand-version"><slot name="brand-version"><span aria-label="项目版本">{{ brandVersion || '—' }}</span></slot></div>
      </div>
          <nav id="mobile-sidebar-nav" class="sidebar-menu" :class="{ 'has-project-routes': hasProjectRoutes }" :aria-label="hasProjectRoutes ? (currentProject ? currentProject.label + '项目导航' : '项目导航') : undefined">
            <div class="sidebar-menu-track">
              <!-- 填写框 -->
              <div class="sidebar-filter">
                <input v-model="sidebarQuery" type="search" placeholder="筛选导航" aria-label="筛选导航" autocomplete="off" @keydown.esc="sidebarQuery = ''" />
                <kbd v-if="!sidebarQuery" aria-hidden="true">/</kbd>
            </div>
            <!-- 提示信息：手机筛选空状态同样替换菜单结果区。 -->
            <div v-if="sidebarQuery.trim() && !menuOptions.length" class="sidebar-search-empty" role="status">无结果</div>
            <KreeperSidebarMenu v-else :key="hasProjectRoutes ? 'projects' : 'single'" :value="activeKey" :project-key="activeProjectKey" :options="menuOptions" :reveal-matches="!!sidebarQuery.trim()" @project-select="selectProject" :default-expanded-keys="defaultExpandedKeys" @update:value="goAndClose" />
            </div>
          </nav>
          <!-- 侧边栏折叠按钮：移动端沿用同一 footer 几何，收起即关闭 Drawer。 -->
          <div class="sidebar-footer">
            <button
              class="sidebar-collapse-button"
              type="button"
              aria-label="收起侧栏"
              aria-expanded="true"
              aria-controls="mobile-sidebar-nav"
              title="收起侧栏"
              @click="drawerShow = false"
            >
              <span class="sidebar-collapse-mark" aria-hidden="true">
                <SidebarCollapseSymbol :collapsed="false" />
              </span>
              <span>收起侧栏</span>
            </button>
          </div>
        </div>
      </n-drawer-content>
    </n-drawer>

    <!-- 主区 -->
    <div class="app-main">
      <!-- 顶栏：64px普通磨砂表面，不挂载光学折射；品牌、菜单与搜索保留原样。 -->
      <header class="layout-header" :class="{ 'is-scrolled': isScrolled, 'is-menu-open': openMenu !== null, 'without-search': !headerSearch }">
        <div class="header-left">
          <!-- 悬浮菜单按钮 / 卡片SVG：SF菜单默认/展开配对，保留原按钮命中与透明状态。 -->
          <button v-if="isMobile" class="icon-btn app-header-menu-toggle" @click="drawerShow = true" aria-label="菜单">
            <SfIcon name="menu" :filled="drawerShow" :size="22" class="app-header-menu-toggle-icon" />
          </button>
          <span class="header-title">{{ currentTitle }}</span>
        </div>
        <!-- 填写框 -->
        <div v-if="headerSearch && !isMobile" class="header-search" @focusin="searchFocused = true" @focusout="searchFocused = false">
          <SfIcon name="search" :filled="searchFocused || !!searchQuery.trim()" :size="17" class="header-search-icon" />
          <n-auto-complete
            :value="searchQuery"
            @update:value="searchQuery = $event ?? ''"
            :options="searchOptions"
            :show-empty="!!searchQuery.trim()"
            placeholder="搜索功能"
            clear-after-select
            @select="handleSearchSelect"
            @keydown.enter="openFirstSearchResult"
          ><template #empty><span role="status">无结果</span></template></n-auto-complete>
          <kbd>Ctrl K</kbd>
        </div>
        <!-- 顶栏 / 加载反馈：准备期保留整组几何并禁止交互，就绪后一次显示全部项目动作。 -->
        <div class="header-right" :aria-busy="!topbarReady || undefined" :inert="!topbarReady || undefined">
          <!-- 顶栏 / 普通按钮 / 强调按钮 / 加载反馈：子应用提供描述；默认小点阵不改变原按钮宽度。 -->
          <button
            v-for="action in topbarActions"
            :key="action.key"
            type="button"
            class="console-topbar-action dashboard-dropdown-trigger topbar-language-reference-trigger topbar-hover-trigger"
            :class="{ 'console-topbar-action-primary': action.variant === 'primary' }"
            :disabled="action.disabled || action.loading"
            :aria-busy="action.loading || undefined"
            :aria-label="action.label"
            :title="action.label"
            @click="emit('topbarAction', action.key)"
            @pointerdown="pressedAction = action.key" @pointerup="pressedAction = null" @pointerleave="pressedAction = null" @pointercancel="pressedAction = null"
            @keydown.enter="pressedAction = action.key" @keydown.space="pressedAction = action.key" @keyup="pressedAction = null" @blur="pressedAction = null"
          >
            <SfIcon v-if="action.icon" :name="action.icon === 'language' ? 'dictionary' : 'document'" :size="18" :filled="action.loading || pressedAction === action.key" />
            <span class="console-topbar-action-label" :class="{ 'is-loading': action.loading }">{{ action.label }}</span>
            <span v-if="action.loading" class="console-topbar-action-loading dot-matrix-loader" aria-hidden="true" />
          </button>
          <!-- 顶栏：原应用控件保持自己的Vue上下文，整组沿用Host就绪门控。 -->
          <div :key="applicationKey" id="console-application-topbar" class="console-application-topbar" />
          <template v-if="!applicationHeader && isAdmin && adminQuickMenu.length">
            <TopbarHoverMenu :open="openMenu === 'admin'" :options="adminQuickMenu" @open="setMenuOpen('admin', true)" @close="setMenuOpen('admin', false)" @select="handleAdminSelect">
              <template #trigger>
              <!-- 悬浮下拉菜单：管理入口与账户入口共享顶栏控件几何。 -->
              <n-button quaternary size="small" class="dashboard-dropdown-trigger topbar-language-reference-trigger topbar-hover-trigger" :aria-expanded="openMenu === 'admin'" aria-haspopup="menu">管理<span class="topbar-trigger-chevron" :class="{ 'is-open': openMenu === 'admin' }" aria-hidden="true" /></n-button>
              </template>
            </TopbarHoverMenu>
          </template>
          <!-- 悬浮下拉菜单：控制台账户入口采用共享的触发器悬浮几何。 -->
          <TopbarHoverMenu v-if="!applicationHeader && userMenu.length" :open="openMenu === 'account'" :options="userMenu" @open="setMenuOpen('account', true)" @close="setMenuOpen('account', false)" @select="handleUserSelect">
            <template #trigger="{ filled }">
            <n-button quaternary size="small" aria-label="账户菜单" title="账户菜单" class="account-button dashboard-dropdown-trigger topbar-language-reference-trigger topbar-account-trigger topbar-hover-trigger" :aria-expanded="openMenu === 'account'" aria-haspopup="menu">
              <SfIcon name="account" :filled="filled" :size="18" class="topbar-account-icon" />
              <span v-if="!isMobile" class="account-name">{{ username }}</span>
              <span class="topbar-trigger-chevron" :class="{ 'is-open': openMenu === 'account' }" aria-hidden="true" />
            </n-button>
            </template>
          </TopbarHoverMenu>
        </div>
      </header>
      <!-- 展示信息模块：整页内容使用可用宽高与原有留白；统一顶栏和侧栏常驻。 -->
      <main class="layout-content" :class="{ 'layout-content--page': contentLayout === 'page', 'layout-content--application': contentLayout === 'application' }">
        <div ref="routeShell" class="route-page-shell"><slot /></div>
      </main>
      <!-- 品牌标识 / 数字展示：可选主区右下文档流页脚，不遮挡业务；版本只由调用方提供。 -->

    </div>
  </div>
</template>

<script setup lang="ts">
import { h, computed, ref, watch, onMounted, onUnmounted } from 'vue'
import { NDrawer, NDrawerContent, NButton, NAutoComplete } from 'naive-ui'
import type { MenuOption } from 'naive-ui'
import SfIcon from './SfIcon.vue'
import SidebarCollapseSymbol from './SidebarCollapseSymbol.vue'
import BrandMark from './BrandMark.vue'
import TopbarHoverMenu from './TopbarHoverMenu.vue'
import type { TopbarHoverMenuOption } from './TopbarHoverMenu.vue'
import { useMutualHoverMenu } from '../utils/topbar-menu'
import KreeperSidebarMenu from './KreeperSidebarMenu.vue'
import { useTopbarScrollState } from '../utils/topbar-glass'
import { shellVisualViewport } from '../utils/shell-viewport'
import type { TopbarAction } from '../contracts/microfrontend'
import type { SvgSymbolName } from '../utils/svg-symbols'
const sidebarFooterLabelTarget = ref<HTMLElement | null>(null)
// 多项目路由导航：宿主提供项目集合及当前项目，路由/权限继续由宿主处理；单项目不渲染此层。
export interface KreeperShellProject { key: string; label: string; caption?: string; loading?: boolean; icon?: MenuOption['icon']; sidebarSymbol?: SvgSymbolName; sidebarSelectedSymbol?: SvgSymbolName; options?: MenuOption[]; expandedKeys?: Array<string|number> }
const props = withDefaults(defineProps<{
 brandName: string; brandIcon: string; username: string; currentTitle: string; activeKey: string;
 brandHome?: string; brandVersion?: string; brandVersionLabel?: string;
 isAdmin?: boolean; options: MenuOption[]; expandedKeys?: string[]; homeOption?: MenuOption | MenuOption[];
 projects?: KreeperShellProject[]; projectKey?: string;
 contentLayout?: 'page' | 'content' | 'application';
 topbarReady?: boolean;
 applicationHeader?: boolean;
 applicationKey?: string;
 headerSearch?: boolean;
 searchItems?: { label: string; value: string }[]; adminQuickMenu?: TopbarHoverMenuOption[]; userMenu?: TopbarHoverMenuOption[]; topbarActions?: TopbarAction[];
}>(), { brandHome:'/', projects:()=>[], projectKey:'', contentLayout:'content', headerSearch:true, topbarReady:true, isAdmin:false, expandedKeys:()=>['ag-ops','ag-node','ag-sys'], searchItems:()=>[], adminQuickMenu:()=>[], userMenu:()=>[], topbarActions:()=>[] })
const emit = defineEmits<{navigate:[path:string]; accountSelect:[key:string]; collapsed:[value:boolean]; projectSelect:[key:string]; topbarAction:[key:string]}>()
const pressedAction=ref<string | null>(null)
const searchFocused=ref(false)
const mobileViewportQuery='(max-width: 768px)'
const touchDeviceQuery='(pointer: coarse) and (hover: none)'
const matchesMedia=(query:string)=>typeof window!=='undefined'&&window.matchMedia(query).matches
const touchStandalone=typeof document!=='undefined'&&document.documentElement.classList.contains('standalone-web-app')&&
 (navigator.maxTouchPoints>0||(navigator as Navigator & {standalone?:boolean}).standalone===true)
const searchQuery=ref(''), sidebarQuery=ref(''), sidebarCollapsed=ref(false), isMobile=ref(matchesMedia(mobileViewportQuery)), isTouchDevice=ref(matchesMedia(touchDeviceQuery)), drawerShow=ref(false)
// 侧边栏 / 组件绘制动画：每个实际导航实例独立生命周期，Drawer销毁即释放，二级BranchedMenu不接入。
const routeShell=ref<HTMLElement|null>(null)
defineExpose({ routeShell })
const hasProjectRoutes=computed(()=>props.projects.length > 1)
const currentProject=computed(()=>hasProjectRoutes.value ? props.projects.find(project=>project.key===props.projectKey) : undefined)
const activeProjectKey=computed(()=>currentProject.value?.key ?? '')
const projectItemKey=(key:string)=>'project:'+key
const isProjectItemKey=(key:string|number)=>props.projects.some(project=>key===projectItemKey(project.key))
const defaultExpandedKeys=computed(()=>hasProjectRoutes.value
 ? [...(activeProjectKey.value?[projectItemKey(activeProjectKey.value)]:[]),...props.projects.flatMap(project=>(project.expandedKeys??[]).map(key=>projectItemKey(project.key)+'/'+String(key)))]
 : props.expandedKeys)
const sidebarExpandedKeys=ref<Array<string|number>>([...defaultExpandedKeys.value])
const { isScrolled }=useTopbarScrollState()
const { openMenu, setMenuOpen, closeMenu }=useMutualHoverMenu<'admin'|'account'>()
function filterMenuOptions(options:MenuOption[], query:string):MenuOption[]{
 if(!query)return options
 return options.flatMap(option=>{
  const label=String((option as MenuOption & {sidebarLabel?:string}).sidebarLabel || (typeof option.label==='string'?option.label:'')).toLowerCase()
  const children=option.children?filterMenuOptions(option.children,query):[]
  if(!label.includes(query)&&!children.length)return []
  return !option.children||label.includes(query)?[option]:[{...option,children}]
 })
}
// 侧边栏 / 菜单归类级别：分组文字和折叠圆点共用标签，不提供新导航动作。
function decorateOptions(options:MenuOption[], owner?:string):MenuOption[]{
 return options.map(option=>{
  const text=String(option.sidebarLabel || (typeof option.label==='string'?option.label:option.key || ''))
  return {...option,
   ...(owner?{key:projectItemKey(owner)+'/'+String(option.key),sidebarRouteKey:option.sidebarRouteKey??option.key,sidebarProjectOwner:owner}:{}),
   ...(option.children?{children:decorateOptions(option.children,owner)}:{}),
   ...(option.type==='group'?{label:()=>h('span',{class:'menu-group-label',title:text},[h('i',{class:'menu-group-dot','aria-hidden':'true'}),h('span',{class:'menu-group-text'},text)]),sidebarLabel:text}:{})}
 })
}
// 多项目路由导航：每个最高层包含自己的分组；key按项目隔离，叶子仍发送原路由key。
const decoratedMenuOptions=computed(()=>{
 const options=hasProjectRoutes.value?props.projects.map(project=>({
  key:projectItemKey(project.key),label:project.label,sidebarLabel:project.label,sidebarProject:true,
  sidebarProjectKey:project.key,sidebarProjectOwner:project.key,sidebarCaption:project.caption,sidebarProjectLoading:project.loading,icon:project.icon,sidebarSymbol:project.sidebarSymbol,sidebarSelectedSymbol:project.sidebarSelectedSymbol,
  children:decorateOptions(project.options??(project.key===activeProjectKey.value?props.options:[]),project.key)
 })):decorateOptions(props.options)
 // 侧边栏：宿主入口按传入顺序位于项目树前，沿用普通叶子筛选与交互。
 const homeOptions=props.homeOption?(Array.isArray(props.homeOption)?props.homeOption:[props.homeOption]):[]
 return [...homeOptions,...options]
})
const menuOptions=computed(()=>filterMenuOptions(decoratedMenuOptions.value,sidebarQuery.value.trim().toLowerCase()))
const searchOptions=computed(()=>{
 const query=searchQuery.value.trim().toLowerCase()
 return query?props.searchItems.filter(item=>item.label.toLowerCase().includes(query)||item.value.toLowerCase().includes(query)).slice(0,8):[]
})

function navigate(path:string){emit('navigate',path)}
// 品牌标识：普通点击沿用navigate事件，修饰键/新标签页保留原生链接；手机导航后收回Drawer。
function handleBrandClick(event:MouseEvent, closeDrawer=false){
 if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
 event.preventDefault();if(closeDrawer)drawerShow.value=false;navigate(props.brandHome)
}

// 多项目路由导航：只发出切换请求，不把项目key当页内导航；当前项目不重复触发。
function selectProject(key:string){
 if(key===activeProjectKey.value)return
 closeMenu();emit('projectSelect',key)
}
watch(activeProjectKey,()=>{
 searchQuery.value='';closeMenu()
 if(!hasProjectRoutes.value)sidebarExpandedKeys.value=sidebarCollapsed.value?[]:[...props.expandedKeys]
})
// 侧边栏：只补入新发布的原站默认展开项，不覆盖用户已关闭的现有分组。
watch(defaultExpandedKeys,(next,previous)=>{
 if(!hasProjectRoutes.value||sidebarCollapsed.value)return
 sidebarExpandedKeys.value=[...new Set([...sidebarExpandedKeys.value,...next.filter(key=>!previous.includes(key))])]
})
watch(hasProjectRoutes,()=>{sidebarQuery.value='';sidebarExpandedKeys.value=sidebarCollapsed.value?[]:[...defaultExpandedKeys.value]})
function handleMenuSelect(key:string){navigate(key)}
function goAndClose(key:string){drawerShow.value=false;navigate(key)}
function handleSearchSelect(key:string){searchQuery.value='';navigate(key)}
function openFirstSearchResult(){const item=searchOptions.value[0];if(item)handleSearchSelect(item.value)}
function handleAdminSelect(key:string){closeMenu();navigate(key)}
function handleUserSelect(key:string){closeMenu();emit('accountSelect',key)}
// 侧边栏 / 多项目路由导航：整栏收起保留项目披露，只清空原导航的子菜单与隐藏筛选。
function toggleSidebar(){
 sidebarCollapsed.value=!sidebarCollapsed.value
 if(sidebarCollapsed.value){sidebarExpandedKeys.value=sidebarExpandedKeys.value.filter(isProjectItemKey);sidebarQuery.value=''}
 emit('collapsed',sidebarCollapsed.value)
}
function updateSidebarExpandedKeys(keys:Array<string|number>){
 if(sidebarCollapsed.value&&keys.some(key=>!isProjectItemKey(key))){sidebarCollapsed.value=false;emit('collapsed',false)}
 sidebarExpandedKeys.value=keys
}
// 顶栏 / 侧边栏：宽屏保留常驻侧栏；standalone 的固定边界跟踪可视视口，而不是正文滚动。
let mobileViewportMedia:MediaQueryList|null=null
let touchDeviceMedia:MediaQueryList|null=null
let standaloneViewport:VisualViewport|null=null
let viewportModeFrame=0
let lastViewportWidth=0
const visualTop='--shell-visual-top', visualHeight='--shell-visual-height', visualBottomGap='--shell-visual-bottom-gap'
function clearStandaloneViewport(root:HTMLElement){
 for(const key of [visualTop,visualHeight,visualBottomGap])root.style.removeProperty(key)
}
function syncStandaloneViewport(){
 if(!standaloneViewport)return
 const root=document.documentElement
 const layoutWidth=root.clientWidth
 const geometry=shellVisualViewport(standaloneViewport,layoutWidth,root.clientHeight)
 // During rotation don't hold the last orientation's pixels if WebKit hasn't sent a new sample.
 if(!geometry&&layoutWidth!==lastViewportWidth)clearStandaloneViewport(root)
 lastViewportWidth=layoutWidth
 if(!geometry)return
 for(const [key,value] of [[visualTop,geometry.top],[visualHeight,geometry.height],[visualBottomGap,geometry.bottomGap]] as const){
  const px=value+'px'
  if(root.style.getPropertyValue(key)!==px)root.style.setProperty(key,px)
 }
}
function checkViewportMode(){
 const nextMobile=mobileViewportMedia?.matches ?? false
 const nextTouchDevice=touchDeviceMedia?.matches ?? false
 if(isMobile.value!==nextMobile)isMobile.value=nextMobile
 if(isTouchDevice.value!==nextTouchDevice)isTouchDevice.value=nextTouchDevice
 if(!nextMobile)drawerShow.value=false
 syncStandaloneViewport()
}
function scheduleViewportMode(){
 if(viewportModeFrame)return
 viewportModeFrame=window.requestAnimationFrame(()=>{viewportModeFrame=0;checkViewportMode()})
}
function onViewportModeChange(){scheduleViewportMode()}
function focusSearch(event:KeyboardEvent){if(props.headerSearch&&(event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){event.preventDefault();document.querySelector<HTMLInputElement>('.header-search input')?.focus()}}
function focusSidebarFilter(event:KeyboardEvent){if(event.key!=='/')return;const active=document.activeElement as HTMLElement|null;if(active&&(active.tagName==='INPUT'||active.tagName==='TEXTAREA'||active.isContentEditable))return;event.preventDefault();document.querySelector<HTMLInputElement>('.sidebar-filter input')?.focus()}
onMounted(()=>{
 mobileViewportMedia=window.matchMedia(mobileViewportQuery)
 touchDeviceMedia=window.matchMedia(touchDeviceQuery)
 standaloneViewport=touchStandalone?window.visualViewport:null
 checkViewportMode()
 mobileViewportMedia.addEventListener?.('change',onViewportModeChange)
 touchDeviceMedia.addEventListener?.('change',onViewportModeChange)
 window.addEventListener('resize',scheduleViewportMode)
 window.addEventListener('orientationchange',scheduleViewportMode)
 window.addEventListener('pageshow',scheduleViewportMode)
 standaloneViewport?.addEventListener('resize',scheduleViewportMode)
 standaloneViewport?.addEventListener('scroll',scheduleViewportMode)
 window.addEventListener('keydown',focusSearch)
 window.addEventListener('keydown',focusSidebarFilter)
})
onUnmounted(()=>{
 mobileViewportMedia?.removeEventListener?.('change',onViewportModeChange)
 touchDeviceMedia?.removeEventListener?.('change',onViewportModeChange)
 window.removeEventListener('resize',scheduleViewportMode)
 window.removeEventListener('orientationchange',scheduleViewportMode)
 window.removeEventListener('pageshow',scheduleViewportMode)
 if(standaloneViewport){
  standaloneViewport.removeEventListener('resize',scheduleViewportMode)
  standaloneViewport.removeEventListener('scroll',scheduleViewportMode)
  clearStandaloneViewport(document.documentElement)
 }
 if(viewportModeFrame)window.cancelAnimationFrame(viewportModeFrame)
 window.removeEventListener('keydown',focusSearch)
 window.removeEventListener('keydown',focusSidebarFilter)
 mobileViewportMedia=null
 touchDeviceMedia=null
 standaloneViewport=null
 viewportModeFrame=0
})
</script>
<style src="../styles/sidebar-motion.css"></style>
<style scoped>
/* 品牌标识：品牌链接保留原40px Logo、64px玻璃几何与键盘焦点。 */
.sidebar-brand { color: var(--text); text-decoration: none; }
.sidebar-brand:hover { color: var(--text); }
.sidebar-brand:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; }
/* 品牌标识 / 数字展示：当前应用真实版本位于品牌区右下角，不占正文页脚。 */
.sidebar-brand-region { position: relative; flex:0 0 auto; }
.sidebar-brand-version { position: absolute; right: 10px; bottom: 3px; max-width: 140px; color: var(--text-3); font: 400 10px/12px var(--ff-body); z-index:2; }
.app-sider.is-collapsed .sidebar-brand-version { display: none; }

/* 侧边栏 */
.app-shell { display: flex; min-height: var(--app-viewport-block-size); padding-inline: var(--shell-safe-left) var(--shell-safe-right); background: var(--bg); }
.sidebar-surface {
  --sidebar-bg: var(--bg);
  --sidebar-fg: oklch(21% 0 0);
  --sidebar-card: var(--bg);
  --sidebar-muted: oklch(55.6% 0 0);
  --sidebar-hover: #f0f0f0;
  --sidebar-selected: #f0f0f0;
  --sidebar-border: oklch(92% 0 0);
  --sidebar-brand: oklch(68.7% .208 38.8);
  --sidebar-ring: oklch(14.5% 0 0 / .35);
  --sidebar-content-gap: 20px;
  --sidebar-inline-inset: 16px;
  background: var(--sidebar-bg);
  color: var(--sidebar-fg);
  display: flex; flex-direction: column; container-type: inline-size;
}
.app-sider {
  /* QingZhou desktop rail: 16.5rem; the mobile drawer remains 300px. */
  box-sizing: border-box; width: 16.5rem; min-width: 16.5rem; max-width: 16.5rem; flex: 0 0 16.5rem; flex-shrink: 0; overflow: hidden;
  /* 侧边栏分界线：沿用折叠区顶部的中性边线。 */
  border-right: 1px solid var(--sidebar-border);
  position: sticky; top: 0; height: var(--app-viewport-block-size);
  transition: width .22s ease, min-width .22s ease, max-width .22s ease, flex-basis .22s ease;
}
.app-sider.is-collapsed { width: 72px; min-width: 72px; max-width: 72px; flex-basis: 72px; }
/* 顶栏 / 侧边栏：正文保持原生滚动；standalone 共用独立于正文的可视坐标，栏宽不变。 */
.app-shell.touch-desktop { --touch-rail-width: 16.5rem; }
.app-shell.touch-desktop .app-sider { position: fixed; inset-block: var(--shell-visual-top, 0px) 0; inset-inline-start: var(--shell-safe-left); height: var(--shell-visual-height, auto); z-index: 120; inline-size: var(--touch-rail-width); min-inline-size: var(--touch-rail-width); max-inline-size: var(--touch-rail-width); }
.app-shell.touch-desktop .app-sider.is-collapsed { inline-size: 72px; width: 72px; min-inline-size: 72px; max-inline-size: 72px; }
.app-shell.touch-desktop .app-main { margin-inline-start: var(--touch-rail-width); transition: margin-inline-start .22s ease; }
.app-shell.touch-desktop .app-sider.is-collapsed ~ .app-main { margin-inline-start: 72px; }
:is(.app-shell.touch-desktop, .app-shell.mobile.standalone-chrome) .app-main { padding-block-start: calc(var(--app-header-total-height) + var(--shell-visual-top, 0px)); }
:is(.app-shell.touch-desktop, .app-shell.mobile.standalone-chrome) .layout-header { position: fixed; inset-block-start: var(--shell-visual-top, 0px); inset-inline-end: calc(var(--shell-safe-right) + var(--shell-page-gutter)); width: auto; }
.app-shell.touch-desktop .layout-header { inset-inline-start: calc(var(--shell-safe-left) + var(--touch-rail-width)); }
.app-shell.touch-desktop .app-sider.is-collapsed ~ .app-main .layout-header { inset-inline-start: calc(var(--shell-safe-left) + 72px); }
.app-shell.mobile.standalone-chrome .layout-header { inset-inline-start: var(--shell-safe-left); width: auto; }
.app-shell.touch-desktop .sidebar-footer { inline-size: 100%; max-inline-size: 100%; }
.mobile-sidebar {
  width: 100%; height: 100%; min-height: 100%;
}
.sidebar-brand {
  display: flex; align-items: center; gap: 10px;
  min-height: 64px; padding: 10px 16px;
  cursor: pointer;
}
/* 顶栏 / 品牌标识：桌面、竖屏与手机共享64px高度、玻璃材质和底线。 */
.app-sider .sidebar-brand,
.mobile-sidebar .sidebar-brand {
  box-sizing: border-box; flex: 0 0 var(--app-header-total-height);
  height: var(--app-header-total-height); min-height: var(--app-header-total-height);
  padding: var(--shell-safe-top) 16px 0;
  border-bottom: 1px solid var(--topbar-divider);
  background: var(--topbar-surface);
  backdrop-filter: var(--topbar-backdrop-filter);
  -webkit-backdrop-filter: var(--topbar-backdrop-filter);
  transition: background-color .24s cubic-bezier(.4, 0, .6, 1), border-color .24s cubic-bezier(.4, 0, .6, 1);
}
.sidebar-logo {
  width: 40px; height: 40px; display: grid; place-items: center;
  flex-shrink: 0;
}
.brand-copy { min-width: 0; display: flex; flex-direction: column; line-height: 20px; }
.brand-text { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-family: var(--ff-heading); font-size: 16px; line-height: 20px; font-weight: 500; letter-spacing: 0; }
.brand-caption { margin-top: 2px; color: var(--text-3); font-size: 12px; line-height: 16px; font-weight: 400; letter-spacing: 0; }
.app-sider.is-collapsed .sidebar-brand { justify-content: center; gap: 0; padding-inline: 15px; }
.app-sider.is-collapsed .brand-copy { width: 0; max-width: 0; overflow: hidden; opacity: 0; pointer-events: none; }
.sidebar-filter { position: relative; flex: 0 0 auto; margin: 20px 0; }
/* 填写框 */
.sidebar-filter input {
  width: 100%; height: 34px; padding: 6px 36px 6px 12px;
  border: 1px solid var(--sidebar-border); border-radius: 8px;
  background: var(--sidebar-card); color: var(--sidebar-fg);
  font: 400 14px/20px var(--ff); outline: none;
  transition: color .25s var(--ease-standard), background-color .25s var(--ease-standard), border-color .25s var(--ease-standard), box-shadow .25s var(--ease-standard);
}
.sidebar-filter input::before, .sidebar-filter input::after { transition: inherit; }
/* 筛选框不显示浏览器原生的搜索清除叉号，清空仍由 Esc 和输入编辑完成。 */
.sidebar-filter input[type="search"]::-webkit-search-cancel-button,
.sidebar-filter input[type="search"]::-webkit-search-decoration {
  -webkit-appearance: none;
  appearance: none;
  display: none;
}
.sidebar-filter input::placeholder { color: var(--sidebar-muted); }
.sidebar-filter input:focus-visible { border-color: var(--accent); background: var(--sidebar-card); outline: 0; box-shadow: inset 0 0 0 1px var(--accent); }
.sidebar-filter kbd {
  position: absolute; top: 50%; right: 8px; display: inline-flex; align-items: center; justify-content: center;
  min-width: 20px; height: 20px; transform: translateY(-50%);
  padding: 0 4px; border: 1px solid var(--sidebar-border); border-radius: 8px;
  background: oklch(98.5% 0 0); color: var(--sidebar-muted);
  font: 600 11px/1 var(--ff-mono); pointer-events: none;
}
.sidebar-menu {
  overflow-anchor: none;
  box-sizing: border-box; flex: 1 1 auto; min-height: 0; width: 100%; min-width: 0; max-width: 100%; overflow-x: hidden; overflow-y: auto; scrollbar-gutter: stable; contain: inline-size; padding-block-end: var(--sidebar-content-gap);
  scrollbar-width: auto; scrollbar-color: auto;
}
/* 侧边栏：按实际分界线量净距。外栏内容宽(100cqi)减去导航可用宽(100%)就是原生槽宽。 */
.sidebar-menu-track { padding-inline: var(--sidebar-inline-inset); }
@supports (width: 1cqi) {
  .sidebar-menu-track {
    --sidebar-native-gutter: max(0px, calc(100cqi - 100%));
    padding-inline-start: max(var(--sidebar-inline-inset), var(--sidebar-native-gutter));
    padding-inline-end: max(0px, calc(var(--sidebar-inline-inset) - var(--sidebar-native-gutter)));
  }
}
/* 侧边栏：Drawer 只滚菜单，不显示原生滚动条。 */
.mobile-sidebar .sidebar-menu { scrollbar-gutter: auto; scrollbar-width: none; }
.mobile-sidebar .sidebar-menu::-webkit-scrollbar { display: none; }
/* 侧边栏：折叠轨道对称预留原生滚动槽，40px菜单面与品牌/底部按钮共用中心线。 */
.app-sider.is-collapsed .sidebar-menu { padding: 8px 0 var(--sidebar-content-gap); scrollbar-gutter: stable both-edges; }
.app-sider.is-collapsed .sidebar-menu-track { padding-inline: 0; }
.app-sider.is-collapsed :deep(.n-menu) { width: 40px !important; max-width: 100% !important; margin-inline: auto; }
.app-sider.is-collapsed .sidebar-filter { display: none; }
.sidebar-menu::-webkit-scrollbar { width: auto; height: auto; }
.sidebar-menu::-webkit-scrollbar-track { background: revert; }
.sidebar-menu::-webkit-scrollbar-thumb { background: revert; border: revert; background-clip: revert; border-radius: revert; }

.app-main { flex: 1; min-width: 0; display: flex; flex-direction: column; min-height: var(--app-viewport-block-size); background: var(--bg); }
/* 顶栏：仅模糊实际背景，不叠加白色渐变；64px几何与分界线保持。 */
.layout-header {
  --topbar-surface: transparent;
  /* Dashboard chrome is nested beside the sidebar; keep it inside .app-main.
     A viewport width here hides the right-side account controls whenever the
     document has a scrollbar or Naive UI temporarily locks the page. */
  width: 100%; max-width: 100%;
  /* 顶栏：操作列按真实内容占宽，搜索列可收缩，避免按钮侵入输入框。 */
  height: var(--app-header-total-height); min-height: var(--app-header-total-height); display: grid; grid-template-columns: minmax(120px, 1fr) minmax(0, 400px) max-content;
  align-items: center; gap: 16px; padding: var(--shell-safe-top) 24px 0;
  background: var(--topbar-surface);
  /* 顶栏分界线：与页面一级布局使用同一中性边线。 */
  border-bottom: 1px solid var(--topbar-divider);
  backdrop-filter: var(--topbar-backdrop-filter);
  -webkit-backdrop-filter: var(--topbar-backdrop-filter);
  /* The menu panel must sit above the fixed page scrollbar stacking context. */
  position: sticky; top: 0; z-index: 130;
  transition: background-color .24s cubic-bezier(.4, 0, .6, 1), border-color .24s cubic-bezier(.4, 0, .6, 1);
}
.layout-header.is-scrolled,
.app-sider .sidebar-brand.is-scrolled,
.mobile-sidebar .sidebar-brand.is-scrolled {
  background: var(--topbar-surface);
  backdrop-filter: var(--topbar-backdrop-filter);
  -webkit-backdrop-filter: var(--topbar-backdrop-filter);
}
.layout-header.is-menu-open,
.app-sider .sidebar-brand.is-menu-open,
.mobile-sidebar .sidebar-brand.is-menu-open {
  background: var(--topbar-surface);
  backdrop-filter: var(--topbar-backdrop-filter);
  -webkit-backdrop-filter: var(--topbar-backdrop-filter);
}
@supports (backdrop-filter: initial) {
  .layout-header, .app-sider .sidebar-brand, .mobile-sidebar .sidebar-brand { background: var(--topbar-surface); }
}
.header-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
/* 顶栏：使用宿主中性前景。 */
.header-title { font-weight: 650; font-size: 16px; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
/* 填写框 */
.header-search { position: relative; width: min(100%, 400px); min-width: 0; justify-self: center; }
.header-search-icon { position: absolute; left: 13px; top: 50%; z-index: 2; transform: translateY(-50%); color: var(--text-2); pointer-events: none; }
.header-search :deep(.n-input) { height: 36px; border-radius: var(--r) !important; box-shadow: none; transition: color .25s var(--ease-standard), background-color .25s var(--ease-standard), border-color .25s var(--ease-standard), box-shadow .25s var(--ease-standard) !important; }
.header-search :deep(.n-input.n-input--focus) { background: var(--card) !important; box-shadow: none !important; }
.header-search :deep(.n-input-wrapper) { padding-left: 39px !important; padding-right: 68px !important; }
.header-search :deep(.n-input__input-el) { padding: 0 !important; }
.header-search kbd {
  position: absolute; right: 10px; top: 50%; transform: translateY(-50%); pointer-events: none;
  padding: 1px 6px; border: 1px solid var(--border); border-bottom-color: var(--border-strong);
  border-radius: var(--r); background: var(--bg-subtle); color: var(--text-3); font: 10px/16px var(--ff);
}
.header-right { display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-shrink: 0; }
/* 顶栏：空挂载点不占间距；真实控件只占自己的内容宽度。 */
.console-application-topbar { display: contents; }
/* 顶栏：只去掉 OpenStock 嵌入挂载根的整块白底；保留原生按钮和菜单反馈。 */
#console-application-topbar > :deep(.openstock-topbar-actions) {
  background: transparent;
}
/* 顶栏 / 加载反馈：隐藏整组内容而非移除占位，避免逐个按钮挤动搜索与标题。 */
.header-right[aria-busy="true"] { visibility: hidden; pointer-events: none; }
.account-button { color: var(--text-2) !important; }
.account-button:hover { color: var(--text) !important; }
/* 账户头像图标：保留独立的方形底，不参与触发器背景切换。 */
.account-button .user-avatar { border-radius: 8px !important; }
.user-avatar {
  width: 27px; height: 27px; flex: 0 0 27px; box-sizing: border-box; display: inline-grid; place-items: center; border-radius: 8px !important;
  background: var(--bg-soft);
  color: var(--text-2); border: 1px solid var(--border);
  box-shadow: none;
}
.user-avatar svg { width: 16px; height: 16px; display: block; }
.app-shell.mobile .account-button { width: 34px; padding: 3px !important; }
/* 悬浮下拉菜单：窄屏账户只显示头像，箭头不占用图标按钮空间。 */
.app-shell.mobile .account-button :deep(.topbar-trigger-chevron) { display: none; }
.icon-btn {
  display: inline-flex; align-items: center; justify-content: center;
  width: 42px; height: 42px; flex: 0 0 42px; padding: 10px;
  border: 0; border-radius: 8px; background: transparent;
  color: var(--text-3); cursor: pointer;
  transition: color .16s ease, background-color .16s ease, box-shadow .16s ease, transform .12s ease;
}
.app-header-menu-toggle { border-color: transparent; background: transparent; box-shadow: none; }
.app-header-menu-toggle:hover { border-color: transparent; background: transparent; box-shadow: none; color: var(--text); }
.app-header-menu-toggle:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; background: transparent; box-shadow: none; }
.app-header-menu-toggle-icon { color: var(--text-2); display: block; width: 22px; height: 22px; flex: 0 0 22px; }

.layout-content { flex: 1; min-height: calc(var(--app-viewport-block-size) - var(--app-header-total-height)); padding: 22px 28px 40px; max-width: 1360px; margin: 0 auto; width: 100%; box-sizing: border-box; }
.route-page-shell { animation: none; }

/* 移动端 */
.app-shell.mobile .layout-header { display: flex; justify-content: space-between; width: 100%; max-width: 100%; padding: var(--shell-safe-top) 12px 0; }
.app-shell.mobile .layout-content { padding: 14px 12px; }

/* 展示信息模块：登录/首页等自带页面布局，宿主只提供正文视口，不叠加控制台内距或限宽。 */
.layout-content.layout-content--page {
  padding: 0;
  max-width: none;
  margin: 0;
  min-width: 0;
  container: console-page / inline-size;
  --console-page-height: calc(var(--app-viewport-block-size) - var(--app-header-total-height));
}
.app-shell.mobile .layout-content.layout-content--page { padding: 0; }
/* 展示信息模块：应用自有正文负责留白，青舟默认内距/宽度上限不强加给其他项目。 */
.layout-content.layout-content--application { padding: 0; max-width: none; margin: 0; }
.app-shell.mobile .layout-content.layout-content--application { padding: 0; }

/* 分组标签样式 */
:deep(.menu-group-label) {
  font-size: 13px; font-weight: 600; color: var(--sidebar-muted);
  letter-spacing: 0; text-transform: uppercase; opacity: 1;
}
:deep(.n-menu-item-group-title) {
  margin-top: 12px; padding: 0 12px 4px !important;
  font-size: 11px; font-weight: 500; letter-spacing: .05em;
  text-transform: uppercase; color: var(--sidebar-muted) !important; opacity: 1;
}
:deep(.n-menu) { width: 100%; min-width: 0; max-width: 100%; overflow: hidden; contain: inline-size; background: transparent !important; color: var(--sidebar-fg); font-size: 13px; }
:deep(.n-menu-item) { width: 100%; min-width: 0; max-width: 100%; height: 32px !important; margin: 0 0 2px; overflow: hidden; }
:deep(.n-menu-item-content) {
  box-sizing: border-box; display: grid; grid-template-columns: 24px minmax(0,1fr) 16px; width: 100%; min-width: 0; max-width: 100%; min-height: 32px !important; height: 32px !important; margin: 0; padding: 6px 12px !important;
  position: relative; z-index: 0; overflow: hidden;
  border-radius: 8px !important; color: var(--sidebar-muted); font-size: 13px; font-weight: 500; line-height: 20px;
  transition: color .15s ease, background-color .15s ease, outline-color .15s ease !important;
}
:deep(.n-menu-item-content::before) {
  left: 0 !important; right: 0 !important; top: 0 !important; bottom: 0 !important; border-radius: 8px !important; background: transparent !important;
}
:deep(.n-menu-item-content:hover), :deep(.n-menu-item-content--selected) { background: transparent !important; }
:deep(.n-menu-item-content:hover::before) { background: var(--sidebar-hover) !important; }
:deep(.n-menu-item-content--selected::before), :deep(.n-menu-item-content--child-active::before) { background: var(--sidebar-selected) !important; }
:deep(.n-menu-item-content:hover .n-menu-item-content-header),
:deep(.n-menu-item-content--selected .n-menu-item-content-header),
:deep(.n-menu-item-content--child-active .n-menu-item-content-header) {
  color: var(--sidebar-fg) !important;
}
:deep(.n-menu-item-content--selected .n-menu-item-content-header),
:deep(.n-menu-item-content--child-active .n-menu-item-content-header) { font-weight: 600; }
:deep(.n-menu-item-content:focus-visible) { outline: 2px solid var(--sidebar-ring); outline-offset: -2px; }
:deep(.n-menu-item-content--selected::after) { display: none; }
:deep(.n-menu-item-content-header),
:deep(.n-menu-item-content__icon),
:deep(.n-menu-item-content__arrow) { position: relative; z-index: 2; }
:deep(.n-menu-item-content .n-menu-item-content__icon) { width: 16px !important; height: 16px !important; margin-right: 8px !important; color: var(--sidebar-muted); font-size: 16px !important; }
:deep(.n-menu-item-content--selected .n-menu-item-content__icon),
:deep(.n-menu-item-content--child-active .n-menu-item-content__icon) { color: var(--accent) !important; }
:deep(.n-menu-item-content--selected .n-menu-item-content__icon .n-icon),
:deep(.n-menu-item-content--child-active .n-menu-item-content__icon .n-icon) { color: var(--accent) !important; }
:deep(.n-menu-item-content--selected .n-menu-item-content__icon .n-icon svg),
:deep(.n-menu-item-content--child-active .n-menu-item-content__icon .n-icon svg) { color: var(--accent) !important; }
:deep(.n-menu-item-content-header) { min-width: 0; max-width: 100%; overflow: hidden; overflow-wrap: anywhere; white-space: normal; text-overflow: ellipsis; }
:deep(.n-menu-item-content__arrow) {
  display: inline-flex; align-items: center; justify-content: center; align-self: center; justify-self: center; width: 16px; height: 20px; margin: 0; color: var(--sidebar-muted); opacity: .5; transform: rotate(-90deg) !important; transform-origin: center;
  transition: transform .25s cubic-bezier(.87, 0, .13, 1), color .25s cubic-bezier(.87, 0, .13, 1) !important;
}
/* 侧边栏：单列优先于全局三列网格，SVG水平/垂直居中，隐藏文字不占列。 */
.app-sider.is-collapsed :deep(.n-menu-item-content) { grid-template-columns: minmax(0, 1fr) !important; place-items: center; padding: 6px 0 !important; }
.app-sider.is-collapsed :deep(.n-menu-item-content-header) {
  position: absolute !important; width: 1px !important; height: 1px !important; padding: 0 !important; margin: -1px !important;
  overflow: hidden !important; clip: rect(0, 0, 0, 0) !important; white-space: nowrap !important; border: 0 !important;
}
.app-sider.is-collapsed :deep(.n-menu-item-content__arrow) { display: none !important; }
/* 侧边栏 / 菜单归类级别：折叠分组以4px圆点居中占位。 */
:deep(.menu-group-dot) { display: none; }
.app-sider.is-collapsed :deep(.n-menu-item-group-title) { display: flex; align-items: center; justify-content: center; height: 16px; min-height: 16px; margin: 6px 0 2px !important; padding: 0 !important; overflow: hidden; opacity: 1; }
.app-sider.is-collapsed :deep(.menu-group-label) { display: flex; align-items: center; justify-content: center; }
.app-sider.is-collapsed :deep(.menu-group-text) { display: none; }
.app-sider.is-collapsed :deep(.menu-group-dot) { display: block; width: 4px; height: 4px; border-radius: 50% !important; background: var(--sidebar-muted); }
.app-sider.is-collapsed :deep(.n-menu-item-content .n-menu-item-content__icon) { margin: 0 !important; }
/* 侧边栏 / 菜单归类级别：立即隐藏收回中的子树，不把二、三级 SVG 留在图标轨道。 */
.app-sider.is-collapsed :deep(.n-submenu-children) { display: none !important; }
:deep(.n-submenu[aria-expanded="false"] > .n-menu-item > .n-menu-item-content .n-menu-item-content__arrow) { transform: rotate(-90deg) !important; }
:deep(.n-submenu[aria-expanded="true"] > .n-menu-item > .n-menu-item-content .n-menu-item-content__arrow) { transform: rotate(0deg) !important; }
/* 侧边栏：原12px底距已是安全余量的一部分；按较大值预留，并只在容不下32px按钮和8px顶距时增高。 */
.sidebar-footer {
  --footer-clearance: max(12px, var(--shell-safe-bottom));
  --footer-block-size: max(64px, calc(41px + var(--footer-clearance)));
  flex: 0 0 var(--footer-block-size);
  box-sizing: border-box;
  block-size: var(--footer-block-size);
  padding-block: calc(var(--footer-block-size) - var(--footer-clearance) - 33px) var(--footer-clearance);
  padding-inline: var(--sidebar-inline-inset);
  border-top: 1px solid var(--sidebar-border);
}
.app-sider.is-collapsed .sidebar-footer { padding-inline: 8px; }
.sidebar-collapse-button {
  position: relative; display: flex; align-items: center; justify-content: flex-start; gap: 8px; width: 100%; min-width: 0; height: 32px; padding: 0 12px;
  border: 0; border-radius: 8px; background: transparent; color: var(--sidebar-muted); font: 500 13px/20px var(--ff); text-align: left; cursor: pointer;
  transition: color .15s ease, background-color .15s ease, outline-color .15s ease;
}
.sidebar-collapse-button:hover { background: var(--sidebar-hover); color: var(--sidebar-fg); }
.sidebar-collapse-button:focus-visible { outline: 2px solid var(--sidebar-ring); outline-offset: -2px; }
.sidebar-collapse-mark { display: inline-flex; align-items: center; flex: 0 0 18px; width: 18px; height: 20px; }
.sidebar-collapse-mark :deep(.n-icon + .n-icon) { margin-left: -8px; }
/* 侧边栏 / 组件绘制动画：固定单行标签不参与折叠居中布局，移动/透明度由原Motion控制。 */
.sidebar-footer-label { position: absolute; inset-inline-start: 38px; white-space: nowrap; pointer-events: none; }
.sidebar-footer-label :deep(.sidebar-footer-motion-label) { display: block; }
.app-sider.is-collapsed .sidebar-collapse-button { justify-content: center; padding: 0; }
:deep(.n-drawer) {
  border-right: 0;
  border-radius: 0 !important;
  box-shadow: none !important;
}
:deep(.n-drawer-content) {
  background: var(--bg);
  border-radius: 0 !important;
}

/* 侧边栏：移动 Drawer 被 Teleport 到 body，使用全局类保持与桌面侧边栏一致。 */
:global(.mobile-sidebar-drawer-root) {
  height: var(--shell-visual-height, auto) !important;
  max-height: none !important;
  top: var(--shell-visual-top, 0px) !important;
  bottom: 0 !important;
  width: calc(300px + var(--shell-safe-left)) !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}
:global(.mobile-sidebar-drawer) {
  width: calc(300px + var(--shell-safe-left)) !important;
  height: 100% !important;
  overflow: hidden !important;
  border-right: 0;
  border-radius: 0 !important;
  background: var(--bg);
}
:global(.mobile-sidebar-drawer .n-drawer-content) {
  height: 100% !important;
  background: var(--bg);
  border-radius: 0 !important;
}
/* 侧边栏：抽屉包装不建立第二个滚动区，滚动由sidebar-menu承接。 */
:global(.mobile-sidebar-drawer-root .n-drawer-body) { overflow: hidden !important; }
:global(.mobile-sidebar-drawer .n-drawer-body-content-wrapper) {
  height: 100% !important;
  overflow: hidden !important;
  padding: 0 !important;
}
:global(.mobile-sidebar-drawer .mobile-sidebar) {
  width: 100% !important;
  height: 100% !important;
  padding-inline-start: var(--shell-safe-left);
}
@media (max-width: 1080px) {
  .layout-header { grid-template-columns: minmax(120px, 1fr) minmax(0, 360px) max-content; gap: 12px; }
}
/* 提示信息：空状态位于正常菜单轨道，不绘制浮层。 */
.sidebar-search-empty { padding: 12px; color: var(--sidebar-muted); text-align: center; font: 400 13px/20px var(--ff-body); }
/* 侧边栏：Teleport抽屉与滚动包装保持直角，不改变菜单行的8px圆角。 */
:global(.mobile-sidebar-drawer-root .n-drawer-body),
:global(.mobile-sidebar-drawer-root .n-drawer-body-content-wrapper),
:global(.mobile-sidebar-drawer-root .sidebar-surface),
:global(.mobile-sidebar-drawer .n-drawer-body-content-wrapper) { border-radius: 0 !important; }
</style>

<style scoped>
/* 顶栏：应用没有搜索功能时不生成搜索控件、快捷键或中间占位。 */
.layout-header.without-search { grid-template-columns: minmax(0,1fr) auto; }
</style>

<style scoped>
@media (pointer:coarse) { .sidebar-brand-version { bottom:0; right:4px; } }

/* 顶栏：无背景滤镜支持时保留可读后备面。 */
@supports not ((backdrop-filter: blur(22px)) or (-webkit-backdrop-filter: blur(22px))) {
  .layout-header { --topbar-surface: var(--topbar-scrim-background-fallback); }
}
</style>
