<script setup lang="ts">
import { ROLE_LABELS, SAMPLE_ME } from '~/samples/people'

// Until sign-in exists, the card shows a sample person.
const me = SAMPLE_ME
</script>

<template>
  <section class="uc" aria-label="サインイン中のユーザー">
    <div class="uc-who">
      <span class="uc-avatar" aria-hidden="true">{{ me.name.slice(0, 1) }}</span>
      <div class="uc-names">
        <strong class="uc-name">{{ me.name }}</strong>
        <small class="uc-email">{{ me.email }}</small>
      </div>
    </div>
    <div class="uc-tags">
      <span class="uc-role">{{ ROLE_LABELS[me.role] }}</span>
      <span class="uc-sample">サンプル</span>
    </div>
    <p class="uc-departments">{{ me.departments.join('・') }}</p>
  </section>
</template>

<style scoped>
.uc {
  display: grid;
  gap: 8px;
  padding: 12px;
  border: 1px solid var(--nav-active);
  border-radius: var(--radius);
}

.uc-who {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.uc-avatar {
  display: grid;
  flex: none;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--highlight);
  color: var(--on-highlight);
  font-weight: 800;
}

.uc-names {
  min-width: 0;
}

.uc-name {
  display: block;
  color: var(--nav-active-ink);
  font-size: 13px;
}

.uc-email {
  display: block;
  overflow: hidden;
  color: var(--nav-muted);
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.uc-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.uc-role,
.uc-sample {
  padding: 1px 7px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
}

.uc-role {
  background: var(--nav-active);
  color: var(--nav-active-ink);
}

.uc-sample {
  background: var(--highlight);
  color: var(--on-highlight);
}

.uc-departments {
  margin: 0;
  color: var(--nav-muted);
  font-size: 11px;
  line-height: 1.5;
}
</style>
