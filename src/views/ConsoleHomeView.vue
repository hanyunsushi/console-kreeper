<template>
  <!-- 展示信息模块：Console 自有首页，项目入口不读取或改变子应用身份。 -->
  <section class="console-home" aria-labelledby="console-home-title">
    <h1 id="console-home-title">Kreeper Console</h1>
    <p class="console-home-intro">选择项目，开始使用。</p>
    <div class="console-home-projects">
      <!-- 可跳转展示卡片：页面中的一级浅灰模块，沿用真实项目入口与图标。 -->
      <RouterLink v-for="project in projects" :key="project.key" :to="project.defaultPath" class="console-home-project">
        <!-- 卡片SVG：原项目图标，中性前景，不另造品牌图案。 -->
        <span class="console-home-project-icon" aria-hidden="true"><component :is="project.icon" /></span>
        <h2>{{ project.label }}</h2>
        <p>{{ project.caption }}</p>
        <span class="console-home-project-open">打开项目 <span aria-hidden="true">→</span></span>
      </RouterLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { projects } from '@/apps/projects'
</script>

<style scoped>
/* 展示信息模块：页面白底、透明布局，标题使用既有页面刻度与品牌字体。 */
.console-home { min-width: 0; }
.console-home h1 { margin: 0 0 5px; font: 650 24px/30px var(--ff-heading); }
.console-home-intro { margin: 0 0 20px; color: var(--text-2); font: 400 14px/20px var(--ff-body); }
.console-home-projects { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
/* 可跳转展示卡片 / 悬浮效果：一级250浅灰，悬浮和焦点保持位置与底色，仅加中性阴影。 */
.console-home-project { display: grid; justify-items: start; min-width: 0; padding: 18px; border: 0; border-radius: 18px; background: var(--card); color: var(--text); text-decoration: none; overflow-wrap: anywhere; }
.console-home-project:hover, .console-home-project:focus-visible { background: var(--card); color: var(--text); box-shadow: 0 8px 28px rgba(0,0,0,.08); }
.console-home-project:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.console-home-project:active { background: var(--card); }
.console-home-project h2 { margin: 12px 0 5px; font: 500 20px/24px var(--ff-heading); }
.console-home-project p { margin: 0; color: var(--text-2); font: 400 14px/20px var(--ff-body); }
.console-home-project-open { margin-top: 20px; color: var(--text-2); font: 400 14px/20px var(--ff-body); }
.console-home-project:hover .console-home-project-open, .console-home-project:focus-visible .console-home-project-open { color: var(--accent); }
/* 卡片SVG：中性前景、透明背景，直接使用已有图标渲染函数。 */
.console-home-project-icon { display: grid; place-items: center; width: 24px; height: 24px; color: var(--text-2); font-size: 24px; }
@media (max-width: 768px) { .console-home h1 { font-size: 20px; line-height: 24px; } }
@media (max-width: 640px) { .console-home-projects { grid-template-columns: 1fr; gap: 10px; } .console-home-project { padding: 14px; } }
</style>
