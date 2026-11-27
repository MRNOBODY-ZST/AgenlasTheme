<script setup lang="ts">
import type { DashboardMetrics } from '../types/metrics'
import SalesChart from './SalesChart.vue'

defineProps<{ metrics: DashboardMetrics }>()
</script>

<template>
  <SalesChart id="discounted-sales" title="Discounted Product Sales" variant="discounted"
    :series="metrics.discounted" :change="metrics.discounted.change" caption="Total Discounted Sales This Month" />
</template>
