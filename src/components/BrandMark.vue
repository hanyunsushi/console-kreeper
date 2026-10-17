<template>
  <!-- 品牌标识：共享图像尺寸与圆角，不带业务配置依赖。 --><img class="qz-brand-mark" :src="src" alt="" aria-hidden="true" :width="size" :height="size"></template>
<script setup lang="ts">
withDefaults(defineProps<{ src: string; size?: number }>(), { size: 36 })
</script>
<style scoped>
/* Logo */
.qz-brand-mark {
  display: block;
  flex-shrink: 0;
  object-fit: contain;
  border-radius: 8px !important;
  filter: drop-shadow(0 4px 7px rgba(24, 76, 108, .14));
}
</style>