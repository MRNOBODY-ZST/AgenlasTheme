<script setup lang="ts">
import { computed } from 'vue'
import { ChevronLeft, ChevronRight } from '@lucide/vue'

const props = defineProps<{ page: number; pages: number }>()
const emit = defineEmits<{ change: [page: number] }>()
const numbers = computed(() => {
  const count = Math.min(5, props.pages)
  const start = Math.max(1, Math.min(props.page - 2, props.pages - count + 1))
  return Array.from({ length: count }, (_, index) => start + index)
})
</script>
<template>
  <nav class="app-page-buttons" aria-label="Pagination">
    <button aria-label="Previous page" :disabled="page <= 1" @click="emit('change', page - 1)"><ChevronLeft :size="14" /></button>
    <button v-for="number in numbers" :key="number" :aria-label="'Page ' + number"
      :aria-current="page === number ? 'page' : undefined" @click="emit('change', number)">{{ number }}</button>
    <button aria-label="Next page" :disabled="page >= pages" @click="emit('change', page + 1)"><ChevronRight :size="14" /></button>
  </nav>
</template>
