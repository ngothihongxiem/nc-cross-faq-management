<script setup lang="ts">
import { parseListQuery } from '#shared/utils/listQuery'
import FaqPane from '~/components/faq/FaqPane.vue'
import { listLink } from '~/utils/workspace'

const route = useRoute()
const id = computed(() => String(route.params.id))

const { data: faq, error, refresh } = await useFetch(() => `/api/faqs/${encodeURIComponent(id.value)}`)

// An unknown ID is the app's 404 page.
if (error.value?.statusCode === 404) {
  throw createError({ statusCode: 404, statusMessage: 'Not found', fatal: true })
}

useHead({ title: () => id.value })

const closeTo = computed(() => listLink(parseListQuery(route.query)))
</script>

<template>
  <div v-if="error" class="fi-note" role="alert">
    FAQ を読み込めませんでした。
    <button type="button" class="fi-link" @click="refresh()">再読み込み</button>
    <NuxtLink :to="closeTo" class="fi-link">閉じる</NuxtLink>
  </div>
  <FaqPane v-else-if="faq" :key="faq.id" :faq="faq" :close-to="closeTo" />
</template>

<style scoped>
.fi-note {
  margin: 14px;
  padding: 14px;
  border-radius: var(--radius);
  background: var(--danger-wash);
  color: var(--danger);
}

.fi-link {
  margin-left: 8px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--danger);
  font: inherit;
  text-decoration: underline;
  cursor: pointer;
}
</style>
