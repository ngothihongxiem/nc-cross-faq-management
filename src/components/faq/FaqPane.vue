<script setup lang="ts">
import type { components } from '~~/server/types/backend'
import FaqVersions from '~/components/faq/FaqVersions.vue'
import StateBadge from '~/components/faq/StateBadge.vue'
import { formatDateTime } from '~/utils/faqView'
import { renderMarkdown } from '~/utils/markdown'
import type { WorkspaceLink } from '~/utils/workspace'

defineProps<{ faq: components['schemas']['FaqDetailResponse']; closeTo: WorkspaceLink }>()

const TABS = [
  { key: 'answer', label: '回答' },
  { key: 'history', label: '版の履歴' },
  { key: 'related', label: '関連情報' },
] as const
const tab = ref<(typeof TABS)[number]['key']>('answer')

const heading = ref<HTMLElement | null>(null)
const nuxtApp = useNuxtApp()

onMounted(() => {
  // Opened from the list: focus follows. Not on a page load, where nothing had focus.
  if (!nuxtApp.isHydrating) heading.value?.focus({ preventScroll: true })
  // Narrow screens show the FAQ in the list's place: start at its top.
  if (window.matchMedia('(max-width: 1080px)').matches) window.scrollTo({ top: 0 })
})
</script>

<template>
  <article class="fp">
    <header class="fp-head">
      <div>
        <p class="fp-kicker">選択中のFAQ</p>
        <h2 ref="heading" class="fp-question" tabindex="-1">{{ faq.question }}</h2>
      </div>
      <NuxtLink :to="closeTo" class="fp-button">閉じる</NuxtLink>
    </header>

    <div class="fp-body">
      <div class="fp-meta">
        <span class="fp-id">{{ faq.id }}</span>
        <StateBadge :state="faq.state" />
        <span class="fp-version">v{{ faq.version }}</span>
      </div>
      <dl class="fp-facts">
        <div>
          <dt>部署 / カテゴリ</dt>
          <dd>{{ faq.department.name }} / {{ faq.category }}</dd>
        </div>
        <div>
          <dt>最終更新（JST）</dt>
          <dd>{{ formatDateTime(faq.updated_at) }}</dd>
        </div>
      </dl>

      <div class="fp-tabs" role="group" aria-label="表示する内容">
        <button
          v-for="t in TABS"
          :key="t.key"
          type="button"
          class="fp-button fp-tab"
          :aria-pressed="tab === t.key"
          @click="tab = t.key"
        >
          {{ t.label }}
        </button>
      </div>

      <template v-if="tab === 'answer'">
        <h3 class="fp-label">従業員に表示される回答</h3>
        <!-- Safe: the renderer escapes raw HTML. -->
        <div class="fp-box fp-answer" v-html="renderMarkdown(faq.answer)" />
        <h3 class="fp-label">出典</h3>
        <ul v-if="faq.references.length" class="fp-box fp-list">
          <li v-for="(r, n) in faq.references" :key="n">
            <a v-if="r.url" :href="r.url" target="_blank" rel="noopener noreferrer">{{ r.title }}</a>
            <span v-else>{{ r.title }}</span>
            <span v-if="r.location" class="fp-none">（{{ r.location }}）</span>
          </li>
        </ul>
        <p v-else class="fp-none">なし</p>
      </template>

      <FaqVersions v-else-if="tab === 'history'" :versions="faq.versions" :current="faq.version" />

      <template v-else>
        <h3 class="fp-label">言い回し</h3>
        <ul v-if="faq.phrasings.length" class="fp-box fp-list">
          <li v-for="p in faq.phrasings" :key="p">{{ p }}</li>
        </ul>
        <p v-else class="fp-none">なし</p>
        <h3 class="fp-label">キーワード</h3>
        <ul v-if="faq.keywords.length" class="fp-box fp-list">
          <li v-for="k in faq.keywords" :key="k">{{ k }}</li>
        </ul>
        <p v-else class="fp-none">なし</p>
        <h3 class="fp-label">備考 <span class="fp-none">— 編集者用、従業員には表示されません</span></h3>
        <p v-if="faq.note" class="fp-box">{{ faq.note }}</p>
        <p v-else class="fp-none">なし</p>
      </template>
    </div>
  </article>
</template>

<style scoped>
.fp-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 16px;
  border-bottom: 1px solid var(--line);
  background: var(--soft);
}

.fp-kicker {
  margin: 0 0 4px;
  color: var(--muted);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

/* Questions keep their line breaks. */
.fp-question {
  margin: 0;
  font-size: 19px;
  font-weight: 700;
  line-height: 1.5;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.fp-body {
  padding: 16px;
}

.fp-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.fp-id {
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 700;
}

.fp-version {
  padding: 2px 8px;
  border-radius: 6px;
  background: var(--accent-wash);
  color: var(--accent-ink);
  font-size: 12px;
  font-weight: 700;
}

.fp-facts {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin: 14px 0;
}

.fp-facts div {
  padding: 10px 12px;
  border-radius: var(--radius);
  background: var(--soft);
}

.fp-facts dt {
  margin-bottom: 4px;
  color: var(--muted);
  font-size: 12px;
}

.fp-facts dd {
  margin: 0;
  overflow-wrap: anywhere;
}

.fp-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 14px;
  padding-top: 10px;
  border-top: 1px solid var(--line);
}

.fp-button {
  display: inline-block;
  min-height: 32px;
  padding: 5px 10px;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius);
  background: var(--card);
  color: var(--ink);
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  box-sizing: border-box;
}

.fp-button:hover {
  background: var(--accent-wash);
}

.fp-tab[aria-pressed='true'] {
  border-color: var(--accent);
  background: var(--accent-wash);
  color: var(--accent-ink);
}

.fp-label {
  margin: 14px 0 6px;
  font-size: 14px;
  font-weight: 700;
}

.fp-label:first-of-type {
  margin-top: 0;
}

/* Answers keep their line breaks, as employees see them. */
.fp-box {
  margin: 0;
  padding: 12px 14px;
  border-radius: var(--radius);
  background: var(--soft);
  line-height: 1.8;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.fp-list {
  padding-left: 32px;
  list-style: disc;
  white-space: normal;
}

/* Rendered Markdown: its own paragraphs and line breaks. */
.fp-answer {
  white-space: normal;
}

.fp-answer :deep(p),
.fp-answer :deep(ul),
.fp-answer :deep(ol) {
  margin: 0 0 0.6em;
}

.fp-answer :deep(ul),
.fp-answer :deep(ol) {
  padding-left: 1.5em;
}

.fp-answer :deep(ul) {
  list-style: disc;
}

.fp-answer :deep(ol) {
  list-style: decimal;
}

.fp-answer :deep(> :last-child) {
  margin-bottom: 0;
}

.fp-answer :deep(a) {
  color: var(--accent-ink);
  text-decoration: underline;
}

/* Tailwind's reset makes links look like text. */
.fp-list a {
  color: var(--accent-ink);
  text-decoration: underline;
}

.fp-none {
  margin: 0;
  color: var(--muted);
  font-weight: 400;
}

@media (max-width: 760px) {
  .fp-facts {
    grid-template-columns: 1fr;
  }
}
</style>
