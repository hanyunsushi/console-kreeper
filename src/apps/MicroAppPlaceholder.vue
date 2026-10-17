<template>
  <section class="console-placeholder" data-design-id="micro-app-placeholder">
    <div class="console-placeholder-kicker">{{ project.label }}</div>
    <div class="console-placeholder-heading-row">
      <h1>{{ page.title }}</h1>
      <span v-if="page.status" class="console-placeholder-status">{{ page.status }}</span>
    </div>
    <p>{{ page.description }}</p>
    <div class="console-placeholder-grid">
      <article class="console-placeholder-card">
        <span class="console-placeholder-card-label">当前路由</span>
        <code>{{ routePath }}</code>
      </article>
      <article class="console-placeholder-card">
        <span class="console-placeholder-card-label">接入模式</span>
        <strong>Host 路由 + 子应用适配器</strong>
      </article>
      <article class="console-placeholder-card">
        <span class="console-placeholder-card-label">视觉边界</span>
        <strong>{{ project.key === 'kreeproxy' ? '保留 Kreeproxy 现有视觉' : '逐步迁移到第一设计系统' }}</strong>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { ConsolePage, ConsoleProject } from '@/contracts/microfrontend'

defineProps<{
  project: ConsoleProject
  page: ConsolePage
  routePath: string
}>()
</script>
