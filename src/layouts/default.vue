<script setup lang="ts">
import AppSidebar from '~/components/layout/AppSidebar.vue'
</script>

<template>
  <div class="shell">
    <AppSidebar />
    <main class="shell-main">
      <div class="shell-inner">
        <slot />
      </div>
    </main>
  </div>
</template>

<style scoped>
.shell {
  display: grid;
  grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
  min-height: 100vh;
}

.shell-main {
  min-width: 0;
  padding: var(--gutter);
}

.shell-inner {
  max-width: 1680px;
  margin: 0 auto;
}

@media (max-width: 760px) {
  .shell {
    display: block;
  }
}
</style>
