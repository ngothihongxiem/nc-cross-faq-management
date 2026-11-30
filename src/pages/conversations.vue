<script setup lang="ts">
import PageHeading from '~/components/common/PageHeading.vue'
import SampleNotice from '~/components/common/SampleNotice.vue'
import { ROUTE_LABELS, type Route, SAMPLE_TURNS, type TurnFilter, filterTurns } from '~/samples/conversations'
import { formatDateTime } from '~/utils/faqView'

useHead({ title: '会話ログ' })

const route = ref<Route | ''>('')
const rating = ref<TurnFilter['rating'] | ''>('')
const openId = ref<string | null>(null)

const turns = computed(() =>
  filterTurns(SAMPLE_TURNS, { route: route.value || undefined, rating: rating.value || undefined }),
)

const RATINGS = { up: '👍', down: '👎' } as const

function toggle(id: string) {
  openId.value = openId.value === id ? null : id
}
</script>

<template>
  <div>
    <PageHeading title="会話ログ" lead="質問ごとに、回答ルート・使われた FAQ・評価を確認します。" />
    <SampleNotice />

    <section class="cl-card">
      <div class="cl-filters">
        <select v-model="route" class="cl-select" aria-label="回答ルート">
          <option value="">すべてのルート</option>
          <option v-for="(label, key) in ROUTE_LABELS" :key="key" :value="key">{{ label }}</option>
        </select>
        <select v-model="rating" class="cl-select" aria-label="評価">
          <option value="">すべての評価</option>
          <option value="up">👍 高評価</option>
          <option value="down">👎 低評価</option>
          <option value="none">未評価</option>
        </select>
      </div>

      <div class="cl-wrap">
        <table class="cl-table">
          <thead>
            <tr>
              <th>日時</th>
              <th>質問</th>
              <th>ルート</th>
              <th>使われた FAQ</th>
              <th>評価</th>
              <th>応答時間</th>
            </tr>
          </thead>
          <tbody>
            <template v-for="t in turns" :key="t.id">
              <tr :class="{ 'cl-open': openId === t.id }">
                <td class="cl-nowrap cl-muted">{{ formatDateTime(t.at) }}</td>
                <td>
                  <button type="button" class="cl-question" :aria-expanded="openId === t.id" @click="toggle(t.id)">
                    {{ t.question }}
                  </button>
                </td>
                <td><span class="cl-route" :class="`cl-route--${t.route}`">{{ ROUTE_LABELS[t.route] }}</span></td>
                <td class="cl-mono">{{ t.faq ?? '—' }}</td>
                <td>{{ t.rating ? RATINGS[t.rating] : '—' }}</td>
                <td class="cl-nowrap">{{ t.ms.toLocaleString('ja-JP') }} ms</td>
              </tr>
              <tr v-if="openId === t.id" class="cl-detail">
                <td colspan="6">
                  <dl class="cl-facts">
                    <div><dt>検索クエリ</dt><dd>{{ t.query }}</dd></div>
                    <div>
                      <dt>候補</dt>
                      <dd>
                        <span v-if="!t.candidates.length">なし</span>
                        <span v-for="c in t.candidates" :key="c.faq" class="cl-candidate">{{ c.faq }} · {{ c.score.toFixed(2) }}</span>
                      </dd>
                    </div>
                    <div><dt>回答</dt><dd>{{ t.answer }}</dd></div>
                  </dl>
                  <button type="button" class="cl-button" disabled>この質問から FAQ を作成（準備中）</button>
                  <small class="cl-muted">社内文書から下書きを作ります。質問した人は管理者とモデレーターだけに表示されます。</small>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>
      <p v-if="!turns.length" class="cl-empty">該当する会話はありません。</p>
    </section>
  </div>
</template>

<style scoped>
.cl-card {
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: var(--card);
}

.cl-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 14px;
  border-bottom: 1px solid var(--line);
}

.cl-select {
  min-height: 36px;
  padding: 6px 10px;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius);
  background: var(--card);
  color: var(--ink);
  font: inherit;
}

.cl-wrap {
  overflow-x: auto;
}

.cl-table {
  width: 100%;
  min-width: 720px;
  border-collapse: collapse;
  font-size: 14px;
}

.cl-table th,
.cl-table td {
  padding: 11px 10px;
  border-bottom: 1px solid var(--line);
  text-align: left;
  vertical-align: middle;
}

.cl-table th {
  background: var(--soft);
  color: var(--muted);
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.cl-question {
  padding: 0;
  border: 0;
  background: none;
  color: var(--accent-ink);
  font: inherit;
  font-weight: 700;
  text-align: left;
  cursor: pointer;
}

.cl-question:hover {
  text-decoration: underline;
}

.cl-open td {
  background: var(--accent-wash);
}

.cl-route {
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.cl-route--faq {
  background: var(--accent-wash);
  color: var(--accent-ink);
}

.cl-route--clarify,
.cl-route--chat {
  background: var(--soft);
  color: var(--muted);
}

.cl-route--declined {
  background: var(--warn-wash);
  color: var(--warn);
}

.cl-detail td {
  background: var(--soft);
}

.cl-facts {
  display: grid;
  gap: 8px;
  margin: 0 0 12px;
}

.cl-facts div {
  display: grid;
  grid-template-columns: 7em 1fr;
  gap: 8px;
}

.cl-facts dt {
  color: var(--muted);
  font-size: 13px;
}

.cl-facts dd {
  margin: 0;
  overflow-wrap: anywhere;
}

.cl-candidate {
  display: inline-block;
  margin-right: 12px;
  font-family: var(--font-mono);
  font-size: 13px;
}

.cl-button {
  min-height: 34px;
  margin-right: 10px;
  padding: 5px 12px;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius);
  background: var(--card);
  color: var(--muted);
  font: inherit;
  font-weight: 700;
}

.cl-mono {
  font-family: var(--font-mono);
  font-size: 13px;
}

.cl-nowrap {
  white-space: nowrap;
}

.cl-muted {
  color: var(--muted);
}

.cl-empty {
  margin: 0;
  padding: 24px;
  color: var(--muted);
  text-align: center;
}
</style>
