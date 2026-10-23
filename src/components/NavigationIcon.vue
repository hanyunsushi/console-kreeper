<script setup lang="ts">
// 侧边栏 / 卡片SVG：用户提供的原始路径；尺寸由现有图标槽负责，颜色继承导航状态。
import shield from '@/assets/navigation/shield.svg?raw'
import home from '@/assets/navigation/home.svg?raw'
import ai from '@/assets/navigation/ai.svg?raw'
import marketing from '@/assets/navigation/marketing.svg?raw'
import authentik from '@/assets/navigation/authentik.svg?raw'
const props = defineProps<{ name: 'shield' | 'home' | 'ai' | 'marketing' | 'authentik' }>()
// 品牌标识：Authentik保留官方橙色作为高亮色，常态仍继承中性导航色。
const artwork = { shield, home, ai, marketing, authentik }
</script>
<template><span class="console-navigation-icon" :class="{ 'is-authentik': name === 'authentik' }" v-html="artwork[props.name]" /></template>
<style scoped>
/* 侧边栏 / 卡片SVG：保持正方形槽位与原viewBox比例，不使用图片隔断currentColor。 */
.console-navigation-icon { display: contents; color: inherit; }
.console-navigation-icon :deep(svg) { display: block; width: 1em; height: 1em; fill: currentColor; }
/* 品牌标识 / 悬浮效果：用户指定Authentik高亮恢复官方#fd4b2d，侧栏和首页共用。 */
.console-navigation-icon.is-authentik :deep(svg) { color: var(--project-icon-color, inherit); }
</style>
