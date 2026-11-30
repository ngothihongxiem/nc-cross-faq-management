<script setup lang="ts">
defineProps<{ title: string; lead?: string }>()
</script>

<template>
  <div class="ph">
    <h1 class="ph-title">{{ title }}</h1>
    <p v-if="lead" class="ph-lead">{{ lead }}</p>
    <slot />
  </div>
</template>

<style scoped>
.ph {
  margin-bottom: 20px;
}

.ph-title {
  margin: 0;
  font-size: 28px;
  font-weight: 800;
  line-height: 1.2;
}

.ph-lead {
  margin: 6px 0 0;
  color: var(--muted);
}
</style>
