<script setup lang="ts">
import type { NuxtError } from '#app'
import { errorText } from '~/utils/errorPage'
import { pageTitle } from '~/utils/pageTitle'

const props = defineProps<{ error: NuxtError }>()

const text = computed(() => errorText(props.error.statusCode))

// Rendered in place of app.vue, so it sets the title template itself.
useHead({ title: () => text.value.title, titleTemplate: (title) => pageTitle(title) })

function backToFaqs() {
  clearError({ redirect: '/faqs' })
}
</script>

<template>
  <NuxtLayout>
    <div class="ep">
      <p class="ep-code">{{ error.statusCode }}</p>
      <h1 class="ep-title">{{ text.title }}</h1>
      <p class="ep-lead">{{ text.lead }}</p>
      <button type="button" class="ep-back" @click="backToFaqs">FAQ へ戻る</button>
    </div>
  </NuxtLayout>
</template>

<style scoped>
.ep {
  padding: 24px 0;
}

.ep-code {
  margin: 0;
  color: var(--muted);
  font-size: 14px;
}

.ep-title {
  margin: 4px 0 8px;
  font-size: 28px;
  font-weight: 800;
}

.ep-lead {
  margin: 0 0 24px;
  color: var(--muted);
}

.ep-back {
  padding: 8px 16px;
  border: 0;
  border-radius: var(--radius);
  background: var(--button);
  color: var(--on-button);
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.ep-back:hover {
  background: var(--button-hover);
}
</style>
