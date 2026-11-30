<script setup lang="ts">
import type { FaqState } from '#shared/utils/listQuery'
import { stateLabel } from '~/utils/faqView'

defineProps<{ state: FaqState }>()
</script>

<template>
  <span class="sb" :class="`sb--${state}`">{{ stateLabel(state) }}</span>
</template>

<style scoped>
.sb {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.sb--published {
  background: var(--accent-wash);
  color: var(--accent-ink);
}

.sb--draft {
  background: var(--warn-wash);
  color: var(--warn);
}

.sb--retired {
  background: var(--danger-wash);
  color: var(--danger);
}
</style>
