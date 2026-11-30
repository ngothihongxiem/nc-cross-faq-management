<script setup lang="ts">
import PageHeading from '~/components/common/PageHeading.vue'
import SampleNotice from '~/components/common/SampleNotice.vue'
import { SAMPLE_DAYS, SAMPLE_DISLIKED, SAMPLE_UNANSWERED, barHeights, dailyTotals, periodStats } from '~/samples/dashboard'

useHead({ title: 'ダッシュボード' })

const period = ref<7 | 30>(7)
const days = computed(() => dailyTotals(SAMPLE_DAYS.slice(-period.value)))
const stats = computed(() => periodStats(SAMPLE_DAYS, period.value))
const heights = computed(() => barHeights(days.value.map((d) => d.total)))
const dayText = (d: { date: string; total: number }) => `${d.date} ${d.total.toLocaleString('ja-JP')}件`

const percent = (n: number) => `${n.toFixed(1)}%`

const kpis = computed(() => [
  { label: 'FAQ回答率', value: percent(stats.value.faqShare), hint: '全質問のうち FAQ で回答' },
  { label: '質問数', value: stats.value.questions.toLocaleString('ja-JP'), hint: '期間の合計' },
  { label: '高評価率', value: percent(stats.value.upRate), hint: '評価のあった回答のうち 👍' },
  { label: '平均応答時間', value: `${(stats.value.avgMs / 1000).toFixed(1)} 秒`, hint: 'すべての回答ルート' },
])
</script>

<template>
  <div class="db">
    <div class="db-head">
      <PageHeading title="ダッシュボード" lead="FAQ の利用状況と、対応が必要な項目。" />
      <select v-model.number="period" class="db-period" aria-label="集計期間">
        <option :value="7">直近7日</option>
        <option :value="30">直近30日</option>
      </select>
    </div>
    <SampleNotice />

    <div class="db-kpis">
      <section v-for="k in kpis" :key="k.label" class="db-card db-kpi">
        <h2 class="db-kpi-label">{{ k.label }}</h2>
        <p class="db-kpi-value">{{ k.value }}</p>
        <p class="db-hint">{{ k.hint }}</p>
      </section>
    </div>

    <div class="db-split">
      <section class="db-card db-panel">
        <h2 class="db-title">質問数の推移</h2>
        <div class="db-chart" role="img" :aria-label="`日別の質問数: ${days.map(dayText).join('、')}`">
          <div v-for="(h, i) in heights" :key="days[i]!.date" class="db-bar-slot" :title="dayText(days[i]!)">
            <span class="db-bar" :style="{ height: `${h}%` }" />
          </div>
        </div>
        <div class="db-dates" aria-hidden="true">
          <span v-for="(d, i) in days" :key="d.date">{{ period === 7 || i % 5 === 0 ? d.date : '' }}</span>
        </div>
      </section>

      <section class="db-card db-panel">
        <h2 class="db-title">回答ルートの内訳</h2>
        <div class="db-stack" aria-hidden="true">
          <span v-for="r in stats.routes" :key="r.key" :class="`db-route--${r.key}`" :style="{ flex: r.share }" />
        </div>
        <dl class="db-legend">
          <div v-for="r in stats.routes" :key="r.key">
            <dt><i class="db-dot" :class="`db-route--${r.key}`" />{{ r.label }}</dt>
            <dd>{{ percent(r.share) }}</dd>
          </div>
        </dl>
      </section>
    </div>

    <div class="db-split">
      <section class="db-card db-panel">
        <h2 class="db-title">回答できなかった質問</h2>
        <ol class="db-list">
          <li v-for="q in SAMPLE_UNANSWERED" :key="q.question">
            <span>{{ q.question }}</span><strong>{{ q.count }} 件</strong>
          </li>
        </ol>
      </section>
      <section class="db-card db-panel">
        <h2 class="db-title">👎の多い FAQ</h2>
        <ol class="db-list">
          <li v-for="f in SAMPLE_DISLIKED" :key="f.faq">
            <span>{{ f.question }}<small class="db-hint">{{ f.faq }}</small></span><strong>👎 {{ f.down }}</strong>
          </li>
        </ol>
      </section>
    </div>
  </div>
</template>

<style scoped>
.db-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.db-period {
  min-height: 36px;
  padding: 6px 10px;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius);
  background: var(--card);
  color: var(--ink);
  font: inherit;
}

.db-card {
  min-width: 0;
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: var(--card);
}

.db-kpis {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}

.db-kpi {
  padding: 16px;
}

.db-kpi-label {
  margin: 0;
  color: var(--muted);
  font-size: 13px;
  font-weight: 700;
}

.db-kpi-value {
  margin: 6px 0 2px;
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.db-hint {
  display: block;
  margin: 0;
  color: var(--muted);
  font-size: 12px;
}

.db-split {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
  gap: 16px;
  margin-bottom: 16px;
}

.db-panel {
  padding: 18px;
}

.db-title {
  margin: 0 0 14px;
  font-size: 17px;
  font-weight: 700;
}

.db-chart {
  display: flex;
  align-items: flex-end;
  gap: 3px;
  height: 160px;
  border-bottom: 1px solid var(--line);
}

.db-bar-slot {
  display: flex;
  flex: 1;
  align-items: flex-end;
  height: 100%;
}

.db-bar {
  width: 100%;
  min-height: 2px;
  border-radius: 4px 4px 0 0;
  background: var(--accent);
}

.db-dates {
  display: flex;
  gap: 3px;
  margin-top: 4px;
  color: var(--muted);
  font-size: 11px;
}

.db-dates span {
  flex: 1;
  overflow: visible;
  white-space: nowrap;
}

.db-stack {
  display: flex;
  gap: 3px;
  height: 14px;
  margin-bottom: 14px;
  overflow: hidden;
  border-radius: 6px;
}

.db-legend {
  display: grid;
  gap: 8px;
  margin: 0;
}

.db-legend div {
  display: flex;
  justify-content: space-between;
}

.db-legend dd {
  margin: 0;
  font-weight: 700;
}

.db-dot {
  display: inline-block;
  width: 9px;
  height: 9px;
  margin-right: 8px;
  border-radius: 50%;
}

.db-route--faq {
  background: var(--accent);
}

.db-route--clarify {
  background: var(--warn);
}

.db-route--declined {
  background: var(--danger);
}

.db-route--chat {
  background: var(--muted);
}

.db-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.db-list li {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0;
  border-top: 1px solid var(--line);
}

.db-list li:first-child {
  border-top: 0;
  padding-top: 0;
}

.db-list strong {
  white-space: nowrap;
}

@media (max-width: 1080px) {
  .db-split {
    grid-template-columns: minmax(0, 1fr);
  }

  .db-kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
