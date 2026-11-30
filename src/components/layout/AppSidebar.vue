<script setup lang="ts">
import AppUserCard from '~/components/layout/AppUserCard.vue'
import { NAV_SECTIONS, isActive } from '~/utils/navigation'
import { APP_BRAND } from '~/utils/pageTitle'

const route = useRoute()
</script>

<template>
  <aside class="as">
    <NuxtLink to="/faqs" class="as-brand">
      <span class="as-mark" aria-hidden="true"><i /><i /><i /><i /></span>
      <span>
        <strong class="as-name">{{ APP_BRAND.name }}</strong>
        <small class="as-role">{{ APP_BRAND.role }}</small>
      </span>
    </NuxtLink>
    <nav class="as-nav" aria-label="メニュー">
      <div v-for="section in NAV_SECTIONS" :key="section.label" class="as-section">
        <p class="as-label">{{ section.label }}</p>
        <NuxtLink
          v-for="item in section.items"
          :key="item.to"
          :to="item.to"
          class="as-item"
          :class="{ 'as-item--active': isActive(item.to, route.path) }"
          :aria-current="isActive(item.to, route.path) ? 'page' : undefined"
        >
          <svg class="as-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path v-if="item.icon === 'faq'" d="M6 3h9l3 3v15H6zM9 9h6M9 13h6M9 17h4" />
            <path v-else-if="item.icon === 'conversations'" d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5" />
            <path v-else-if="item.icon === 'dashboard'" d="M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z" />
            <template v-else>
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
            </template>
          </svg>
          <span class="as-text">{{ item.label }}</span>
          <span v-if="item.sample" class="as-sample">サンプル</span>
        </NuxtLink>
      </div>
    </nav>
    <AppUserCard class="as-user" />
  </aside>
</template>

<style scoped>
.as {
  position: sticky;
  top: 0;
  display: flex;
  flex-direction: column;
  gap: 26px;
  height: 100vh;
  padding: 24px 13px;
  overflow-x: hidden;
  overflow-y: auto;
  background: var(--nav);
  color: var(--nav-ink);
  box-sizing: border-box;
}

.as-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 5px;
  color: var(--nav-active-ink);
  text-decoration: none;
}

.as-mark {
  display: grid;
  flex: none;
  grid-template-columns: repeat(2, 6px);
  grid-template-rows: repeat(2, 6px);
  gap: 3px;
  place-content: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: var(--highlight);
  color: var(--on-highlight);
}

.as-mark i {
  width: 6px;
  height: 6px;
  border-radius: 1px;
  background: currentColor;
}

.as-mark i:nth-child(2) {
  background: var(--accent);
  transform: translate(2px, -2px);
}

.as-name {
  display: block;
  font-size: 15px;
  line-height: 1.3;
}

.as-role {
  color: var(--nav-muted);
  font-size: 12px;
}

.as-nav {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 22px;
}

.as-section {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 4px;
}

.as-label {
  margin: 0 0 4px;
  padding: 0 11px;
  color: var(--nav-muted);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.as-item {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
  white-space: nowrap;
  padding: 10px 9px;
  border-radius: var(--radius);
  color: inherit;
  font-weight: 600;
  text-decoration: none;
}

.as-item:hover {
  background: var(--nav-active);
  color: var(--nav-active-ink);
}

.as-item--active,
.as-item--active:hover {
  background: var(--nav-active);
  box-shadow: inset 3px 0 var(--highlight);
  color: var(--nav-active-ink);
}

/* The menu is dark: the ring is lime here. */
.as a:focus-visible {
  outline-color: var(--highlight);
}

/* A wider font may not fit: the label shortens, never the menu. */
.as-text {
  overflow: hidden;
  text-overflow: ellipsis;
}

.as-sample {
  flex: none;
  margin-left: auto;
  padding: 0 5px;
  border: 1px solid var(--nav-muted);
  border-radius: 6px;
  color: var(--nav-muted);
  font-size: 10px;
  font-weight: 700;
}

.as-item--active .as-sample {
  border-color: var(--highlight);
  color: var(--highlight);
}

.as-user {
  margin-top: auto;
}

.as-icon {
  flex: none;
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* Narrow screens: the menu becomes a bar across the top. */
@media (max-width: 760px) {
  .as {
    position: static;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 16px;
    height: auto;
    padding: 10px var(--gutter);
  }

  .as-nav,
  .as-section {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }

  .as-label,
  .as-sample,
  .as-user {
    display: none;
  }

  .as-item {
    padding: 8px 10px;
  }
}
</style>
