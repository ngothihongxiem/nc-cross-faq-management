<script setup lang="ts">
import type { components } from '~~/server/types/backend'
import { comparePair, formatDateTime } from '~/utils/faqView'

const props = defineProps<{ versions: components['schemas']['FaqVersionItem'][]; current: number }>()

const chosen = ref<number | null>(null)
const pair = computed(() => (chosen.value === null ? null : comparePair(props.versions, props.current, chosen.value)))
</script>

<template>
  <div class="fv">
    <details v-for="v in versions" :key="v.version" class="fv-version" :open="v.version === current">
      <summary>
        v{{ v.version }} · {{ formatDateTime(v.created_at) }}<span v-if="v.version === current"> · 最新</span>
      </summary>
      <p class="fv-text"><strong>質問</strong>　{{ v.question }}</p>
      <p class="fv-text fv-answer">{{ v.answer }}</p>
      <p v-if="v.note" class="fv-text fv-muted">備考　{{ v.note }}</p>
      <button v-if="v.version !== current && chosen !== v.version" type="button" class="fv-button" @click="chosen = v.version">
        最新版と比較
      </button>

      <section v-if="pair && chosen === v.version" class="fv-compare" aria-label="回答の比較">
        <div class="fv-compare-head">
          <h3 class="fv-compare-title">回答の比較</h3>
          <button type="button" class="fv-button" @click="chosen = null">閉じる</button>
        </div>
        <div class="fv-sides">
          <div v-for="side in [pair.older, pair.latest]" :key="side.version" class="fv-side">
            <p class="fv-side-label">
              v{{ side.version }} · {{ side.version === current ? '最新' : formatDateTime(side.created_at) }}
            </p>
            <p class="fv-text"><strong>質問</strong>　{{ side.question }}</p>
            <p class="fv-text fv-answer">{{ side.answer }}</p>
          </div>
        </div>
      </section>
    </details>
  </div>
</template>

<style scoped>
.fv-version {
  padding: 10px 0;
  border-top: 1px solid var(--line);
}

.fv-version:first-child {
  border-top: 0;
  padding-top: 0;
}

.fv-version summary {
  font-weight: 700;
  cursor: pointer;
}

.fv-text {
  margin: 8px 0 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.fv-answer {
  padding: 10px 12px;
  border-radius: var(--radius);
  background: var(--soft);
  line-height: 1.8;
}

.fv-muted {
  color: var(--muted);
}

.fv-button {
  min-height: 32px;
  margin-top: 10px;
  padding: 5px 10px;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius);
  background: var(--card);
  color: var(--ink);
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.fv-button:hover {
  background: var(--accent-wash);
}

.fv-compare {
  margin-top: 12px;
  padding: 12px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
}

.fv-compare-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.fv-compare-head .fv-button {
  margin-top: 0;
}

.fv-compare-title {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
}

.fv-sides {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.fv-side {
  min-width: 0;
}

.fv-side-label {
  margin: 10px 0 0;
  color: var(--muted);
  font-size: 12px;
  font-weight: 700;
}

@media (max-width: 760px) {
  .fv-sides {
    grid-template-columns: 1fr;
  }
}
</style>
