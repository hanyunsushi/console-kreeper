<template>
  <RemoteApplication v-if="project" :key="project.key" :project="project" :host-path="route.fullPath" @navigate="navigate" @presentation="(key, value) => emit('presentation', key, value)" @ready="(value, key) => emit('ready', value, key)" @navigation="(key, items) => emit('navigation', key, items)" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useRouter } from 'vue-router'
import RemoteApplication from '@/apps/RemoteApplication.vue'
import { projects } from '@/apps/projects'

const route = useRoute()
const router = useRouter()
const project = computed(() => projects.find(item => item.key === route.params.project))
import type { ConsolePresentation, ConsoleNavigationItem, ProjectKey } from '@/contracts/microfrontend'

const emit = defineEmits<{ presentation: [project: ProjectKey, value: ConsolePresentation]; ready: [value: boolean, project: ProjectKey]; navigation: [project: ProjectKey, items: ConsoleNavigationItem[]] }>()

function navigate(path: string, replace = false) {
  if (!project.value || !path.startsWith(`/${project.value.key}/`)) return
  if (path.startsWith('/')) void (replace ? router.replace(path) : router.push(path))
}
</script>
