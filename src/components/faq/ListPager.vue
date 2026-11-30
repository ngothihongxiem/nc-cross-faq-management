<script setup lang="ts">
import { pageCount, rangeText } from '~/utils/faqView'

const props = defineProps<{ page: number; total: number; perPage: number }>()
const emit = defineEmits<{ go: [page: number] }>()

const pages = computed(() => pageCount(props.total, props.perPage))
</script>

<template>
  <nav class="lp" aria-label="ページ">
    <span class="lp-range">{{ rangeText(total, page, perPage) }}</span>
    <div class="lp-moves">
      <button type="button" class="lp-button" :disabled="page <= 1" @click="emit('go', page - 1)">前へ</button>
      <span>{{ page }} / {{ pages }}</span>
      <button type="button" class="lp-button" :disabled="page >= pages" @click="emit('go', page + 1)">次へ</button>
    </div>
  </nav>
</template>

<style scoped>
.lp {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 14px;
  border-top: 1px solid var(--line);
  color: var(--muted);
}

.lp-moves {
  display: flex;
  align-items: center;
  gap: 8px;
}

.lp-button {
  min-height: 34px;
  padding: 4px 12px;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius);
  background: var(--card);
  color: var(--ink);
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.lp-button:hover:not(:disabled) {
  background: var(--accent-wash);
}

.lp-button:disabled {
  color: var(--muted);
  cursor: default;
  opacity: 0.6;
}
</style>
