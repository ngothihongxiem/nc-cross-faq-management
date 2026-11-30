<script setup lang="ts">
import PageHeading from '~/components/common/PageHeading.vue'
import SampleNotice from '~/components/common/SampleNotice.vue'
import { ROLE_LABELS, ROLE_RIGHTS, type Role, SAMPLE_PEOPLE } from '~/samples/people'

useHead({ title: 'ユーザー管理' })

const roles = Object.keys(ROLE_LABELS) as Role[]
</script>

<template>
  <div>
    <div class="us-head">
      <PageHeading title="ユーザー管理" lead="FAQ を管理する人と、その役割・部門。" />
      <button type="button" class="us-add" disabled>＋ ユーザーを追加（準備中）</button>
    </div>
    <SampleNotice />

    <section class="us-card">
      <div class="us-wrap">
        <table class="us-table">
          <thead>
            <tr>
              <th>ユーザー</th>
              <th>役割</th>
              <th>部門</th>
              <th>状態</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in SAMPLE_PEOPLE" :key="p.email">
              <td>
                <strong>{{ p.name }}</strong>
                <small class="us-muted">{{ p.email }}</small>
              </td>
              <td><span class="us-role">{{ ROLE_LABELS[p.role] }}</span></td>
              <td>
                <span v-for="d in p.departments" :key="d" class="us-department">{{ d }}</span>
              </td>
              <td>
                <span class="us-state" :class="{ 'us-state--off': !p.active }">{{ p.active ? '有効' : '無効' }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="us-card us-rights">
      <h2 class="us-title">役割でできること</h2>
      <dl class="us-rights-list">
        <div v-for="r in roles" :key="r">
          <dt><span class="us-role">{{ ROLE_LABELS[r] }}</span></dt>
          <dd>{{ ROLE_RIGHTS[r] }}</dd>
        </div>
      </dl>
    </section>
  </div>
</template>

<style scoped>
.us-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.us-add {
  min-height: 36px;
  padding: 6px 14px;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius);
  background: var(--card);
  color: var(--muted);
  font: inherit;
  font-weight: 700;
}

.us-card {
  margin-bottom: 16px;
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: var(--card);
}

.us-wrap {
  overflow-x: auto;
}

.us-table {
  width: 100%;
  min-width: 560px;
  border-collapse: collapse;
  font-size: 14px;
}

.us-table th,
.us-table td {
  padding: 11px 12px;
  border-bottom: 1px solid var(--line);
  text-align: left;
  vertical-align: middle;
}

.us-table th {
  background: var(--soft);
  color: var(--muted);
  font-size: 12px;
  font-weight: 700;
}

.us-table tbody tr:last-child td {
  border-bottom: 0;
}

.us-table small {
  display: block;
}

.us-role,
.us-state,
.us-department {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.us-role {
  background: var(--accent-wash);
  color: var(--accent-ink);
}

.us-department {
  margin: 2px 4px 2px 0;
  background: var(--soft);
  color: var(--ink);
  font-weight: 400;
}

.us-state {
  background: var(--accent-wash);
  color: var(--accent-ink);
}

.us-state--off {
  background: var(--soft);
  color: var(--muted);
}

.us-muted {
  color: var(--muted);
}

.us-rights {
  padding: 18px;
}

.us-title {
  margin: 0 0 12px;
  font-size: 17px;
  font-weight: 700;
}

.us-rights-list {
  display: grid;
  gap: 10px;
  margin: 0;
}

.us-rights-list div {
  display: grid;
  grid-template-columns: 9em 1fr;
  gap: 10px;
  align-items: baseline;
}

.us-rights-list dd {
  margin: 0;
}

@media (max-width: 760px) {
  .us-rights-list div {
    grid-template-columns: 1fr;
    gap: 4px;
  }
}
</style>
