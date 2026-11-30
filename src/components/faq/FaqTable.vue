<script setup lang="ts">
import type { FaqState, ListQuery } from '#shared/utils/listQuery'
import StateBadge from '~/components/faq/StateBadge.vue'
import { formatDate } from '~/utils/faqView'
import { faqLink } from '~/utils/workspace'

export interface FaqRow {
  id: string
  department: { code: string; name: string }
  category: string
  question: string
  state: FaqState
  version: number
  updated_at: string
}

defineProps<{ items: FaqRow[]; query: ListQuery; selectedId?: string }>()
</script>

<template>
  <div class="ft-wrap">
    <table class="ft">
      <thead>
        <tr>
          <th>質問・ID</th>
          <th>部署 / カテゴリ</th>
          <th>状態</th>
          <th>版</th>
          <th>最終更新</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in items" :key="item.id" :class="{ 'ft-selected': item.id === selectedId }">
          <td class="ft-question">
            <NuxtLink :to="faqLink(item.id, query)" :aria-current="item.id === selectedId ? 'true' : undefined">
              {{ item.question }}
            </NuxtLink>
            <small class="ft-id">{{ item.id }}</small>
          </td>
          <td class="ft-department">
            {{ item.department.name }}
            <small>{{ item.category }}</small>
          </td>
          <td><StateBadge :state="item.state" /></td>
          <td class="ft-nowrap">v{{ item.version }}</td>
          <td class="ft-nowrap ft-muted">{{ formatDate(item.updated_at) }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.ft-wrap {
  overflow-x: auto;
}

.ft {
  width: 100%;
  min-width: 560px;
  border-collapse: collapse;
  font-size: 14px;
}

.ft th,
.ft td {
  padding: 11px 10px;
  border-bottom: 1px solid var(--line);
  text-align: left;
  vertical-align: middle;
}

.ft th {
  background: var(--soft);
  color: var(--muted);
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.ft tbody tr:last-child td {
  border-bottom: 0;
}

.ft td small {
  display: block;
  margin-top: 2px;
  color: var(--muted);
  font-size: 12px;
}

.ft-question {
  min-width: 240px;
}

.ft-question a {
  color: var(--accent-ink);
  font-weight: 700;
  text-decoration: none;
  overflow-wrap: anywhere;
}

.ft-question a:hover {
  text-decoration: underline;
}

.ft td .ft-id {
  font-family: var(--font-mono);
}

.ft-department {
  min-width: 120px;
}

.ft-selected td {
  background: var(--accent-wash);
}

.ft-selected td:first-child {
  box-shadow: inset 3px 0 var(--accent);
}

.ft-nowrap {
  white-space: nowrap;
}

.ft-muted {
  color: var(--muted);
}
</style>
