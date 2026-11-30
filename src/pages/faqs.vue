<script setup lang="ts">
import { type ListQuery, PER_PAGE, parseListQuery, toRouteQuery } from '#shared/utils/listQuery'
import FaqFilters from '~/components/faq/FaqFilters.vue'
import { useListQuery } from '~/composables/listQuery'
import FaqTable from '~/components/faq/FaqTable.vue'
import ListPager from '~/components/faq/ListPager.vue'
import { listScrollStep, withinWorkspace } from '~/utils/workspace'

// The list stays while an FAQ opens beside it (faqs/[id].vue) or nothing is open (faqs/index.vue).
definePageMeta({ scrollToTop: (to, from) => !withinWorkspace(to.path, from.path) })

const route = useRoute()
const query = computed(() => parseListQuery(route.query))
const openId = computed(() => idOf(route.params))
const pane = ref<HTMLElement | null>(null)
const filtered = computed(() => Boolean(query.value.q || query.value.department || query.value.category || query.value.state))

const { data, status, error, refresh } = await useFetch('/api/faqs', {
  query: useListQuery(() => query.value),
})
const { data: departments, refresh: refreshDepartments } = await useFetch('/api/departments', {
  default: () => [],
})

// Below 1080 px an open FAQ takes the list's place (see the styles).
const narrow = () => window.matchMedia('(max-width: 1080px)').matches
let listScroll = 0

onBeforeRouteUpdate((to, from) => {
  const step = listScrollStep(idOf(from.params), idOf(to.params))
  if (step === 'save' && narrow()) listScroll = window.scrollY
})

watch(
  openId,
  (now, before) => {
    // A newly opened FAQ starts at its question.
    pane.value?.scrollTo({ top: 0 })
    if (listScrollStep(before, now) === 'restore' && narrow()) window.scrollTo({ top: listScroll })
  },
  { flush: 'post' },
)

function idOf(params: Record<string, unknown>): string | undefined {
  return typeof params.id === 'string' ? params.id : undefined
}

// Both: the department filter fails with the list when the backend is down.
function retry() {
  return Promise.all([refresh(), refreshDepartments()])
}

// The path stays: an open FAQ stays open while the list changes.
function search(next: Omit<ListQuery, 'page'>) {
  navigateTo({ path: route.path, query: toRouteQuery({ ...next, page: 1 }) })
}

async function go(page: number) {
  await navigateTo({ path: route.path, query: toRouteQuery({ ...query.value, page }) })
  // Paging happens at the bottom of the list: start the next page at its top.
  window.scrollTo({ top: 0 })
}
</script>

<template>
  <div class="ws" :class="{ 'ws--open': openId }">
    <section class="ws-banner">
      <p class="ws-label">ナレッジベース</p>
      <h1 class="ws-title">FAQ 管理</h1>
      <p class="ws-lead">質問を探して、回答とその出典を確認します。</p>
    </section>

    <div class="ws-catalog">
      <section class="ws-card ws-list" aria-labelledby="ws-list-title">
        <h2 id="ws-list-title" class="ws-list-title">FAQ 一覧</h2>
        <FaqFilters :query="query" :departments="departments" @search="search" />

        <div v-if="error" class="ws-note ws-note--error" role="alert">
          FAQ を読み込めませんでした。
          <button type="button" class="ws-link" @click="retry()">再読み込み</button>
        </div>
        <p v-else-if="status === 'pending' && !data" class="ws-note">読み込み中…</p>
        <template v-else-if="data">
          <FaqTable v-if="data.items.length" :items="data.items" :query="query" :selected-id="openId" />
          <p v-else-if="data.total > 0" class="ws-note">
            このページに FAQ はありません。
            <button type="button" class="ws-link" @click="go(1)">最初のページへ</button>
          </p>
          <p v-else class="ws-note">
            該当する FAQ はありません。
            <NuxtLink v-if="filtered" :to="{ path: route.path }" class="ws-link">条件をクリア</NuxtLink>
          </p>
          <ListPager v-if="data.total > 0" :page="query.page" :total="data.total" :per-page="PER_PAGE" @go="go" />
        </template>
      </section>

      <section ref="pane" class="ws-card ws-pane" aria-label="選択中のFAQ">
        <NuxtPage />
      </section>
    </div>
  </div>
</template>

<style scoped>
.ws-banner {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  margin-bottom: 18px;
  padding: 22px 24px;
  border-radius: var(--radius-card);
  background: var(--banner);
  color: var(--banner-ink);
}

/* Fine lime rings fading in from the left. The mask uses only alpha. */
.ws-banner::after {
  content: "";
  position: absolute;
  inset: 0 0 0 50%;
  z-index: -1;
  pointer-events: none;
  background: repeating-radial-gradient(
    ellipse at 90% -30%,
    transparent 0 21px,
    color-mix(in srgb, var(--highlight) 19%, transparent) 22px 23px,
    transparent 24px 36px
  );
  mask-image: linear-gradient(90deg, transparent, black);
}

.ws-label {
  margin: 0 0 4px;
  color: var(--highlight);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.ws-title {
  margin: 0;
  font-size: clamp(28px, 4vw, 44px);
  font-weight: 800;
  line-height: 1.15;
}

.ws-lead {
  margin: 8px 0 0;
  color: var(--banner-muted);
}

.ws-catalog {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(320px, 1fr);
  gap: 16px;
  align-items: start;
}

.ws-card {
  min-width: 0;
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background: var(--card);
}

.ws-list-title {
  margin: 0;
  padding: 14px 15px 12px;
  font-size: 17px;
  font-weight: 700;
}

/* The open FAQ stays in view while the list scrolls. */
.ws-pane {
  position: sticky;
  top: var(--gutter);
  max-height: calc(100vh - 2 * var(--gutter));
  overflow-y: auto;
}

.ws-note {
  margin: 14px;
  padding: 14px;
  border-radius: var(--radius);
  background: var(--soft);
  color: var(--muted);
}

.ws-note--error {
  background: var(--danger-wash);
  color: var(--danger);
}

.ws-link {
  margin-left: 8px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--accent-ink);
  font: inherit;
  text-decoration: underline;
  cursor: pointer;
}

.ws-note--error .ws-link {
  color: var(--danger);
}

/* Narrow screens: one column; an open FAQ takes the list's place, and no empty pane is shown. */
@media (max-width: 1080px) {
  .ws-catalog {
    grid-template-columns: minmax(0, 1fr);
  }

  .ws-pane {
    position: static;
    max-height: none;
    overflow: visible;
  }

  .ws--open .ws-list,
  .ws:not(.ws--open) .ws-pane {
    display: none;
  }
}
</style>
