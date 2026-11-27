<script setup lang="ts">
import DashboardWidget from './DashboardWidget.vue'
import type { Layout, Widget } from './types'
defineProps<{ items: Layout[]; cards: Record<string, Widget> }>()
function spans(span: Record<string, number>) {
  return Object.fromEntries(Object.entries(span).map(([key, value]) => ['--cols-' + key, value]))
}
</script>
<template>
  <template v-for="(item, i) in items" :key="item.card ?? i">
    <DashboardWidget v-if="item.card && cards[item.card]" :widget="cards[item.card]!" />
    <div v-else-if="item.row" class="rd-grid"><DashboardLayout :items="item.row" :cards="cards" /></div>
    <div v-else-if="item.children" class="rd-column" :style="spans(item.span || {})">
      <DashboardLayout :items="item.children" :cards="cards" />
    </div>
  </template>
</template>
