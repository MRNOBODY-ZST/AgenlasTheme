<script setup lang="ts">
import ChartRing from '../../components/ChartRing.vue'
import WidgetChart from '../dashboards/WidgetChart.vue'
import type { ChartData } from '../dashboards/types'

defineProps<{ name?: string; chart?: ChartData }>()

const dailySales: ChartData = {
  mode: 'bars',
  labels: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  names: ['Sales'],
  series: [[30, 75, 62, 54, 75, 90, 62]],
  unit: '%',
}
const projectStatus = [
  { label: 'Active', value: 30, color: '#00a3ff' },
  { label: 'Completed', value: 45, color: '#50cd89' },
  { label: 'Yet to start', value: 25, color: '#e4e6ef' },
]
</script>

<template>
  <WidgetChart v-if="chart" class="project-history" :chart="chart" />
  <WidgetChart v-else-if="name === 'kt_card_widget_6_chart'" class="project-sales" :chart="dailySales" compact />
  <ChartRing
    v-else
    class="project-ring"
    :class="{ overlay: name === 'project_overview_chart' }"
    :segments="projectStatus"
    :size="name === 'project_overview_chart' ? 175 : 100"
    :line="name === 'project_overview_chart' ? 22 : 14"
    :rotation="-90"
    label="Project status"
  />
</template>

<style scoped>
.project-sales { width: 100%; min-width: 0; }
.project-history.widget-plot { width: 100%; min-width: 0; height: 300px; }
.project-ring { flex: none; }
.project-ring.overlay { position: absolute; inset: 0; margin: auto; }
</style>

