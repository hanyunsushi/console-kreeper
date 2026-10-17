<template>
  <MicroAppPlaceholder :project="project" :page="page" :route-path="route.fullPath" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import MicroAppPlaceholder from '@/apps/MicroAppPlaceholder.vue'
import { pageFor, pageKeyFromRoute, projectFor } from '@/apps/projects'

const route = useRoute()
const project = computed(() => projectFor(String(route.params.project)))
const page = computed(() => pageFor(project.value, pageKeyFromRoute(String(route.params.pathMatch || 'dashboard'))))
</script>
