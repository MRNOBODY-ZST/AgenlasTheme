<script setup lang="ts">
import { computed, ref } from 'vue';
import { tooltipPosition, useChartSize, type ChartPoint } from './chartMotion';
const props = defineProps<{
  label: string;
  value?: string;
  seriesName?: string;
  rows?: { label: string; value: string; color: string }[];
  point?: ChartPoint;
  width?: number;
  height?: number;
}>();
const box = ref<HTMLElement>();
const size = useChartSize(box);
const placement = computed(() =>
  props.point
    ? tooltipPosition(
        props.point,
        { width: props.width ?? 0, height: props.height ?? 0 },
        { width: size.width.value || 115, height: size.height.value || 69 },
      )
    : undefined,
);
</script>

<template>
  <div ref="box" class="chart-tip" :style="placement" aria-hidden="true">
    <div class="chart-tip-date">{{ label }}</div>
    <div v-for="row in rows" :key="row.label" class="chart-tip-row">
      <i :style="{ background: row.color }"></i><span>{{ row.label }}:</span><b>{{ row.value }}</b>
    </div>
    <div v-if="!rows" class="chart-tip-row">
      <i aria-hidden="true"></i><span>{{ seriesName ?? 'Sales' }}:</span><b>{{ value }}</b>
    </div>
  </div>
</template>

<style scoped>
.chart-tip {
  position: absolute;
  z-index: 4;
  overflow: hidden;
  width: max-content;
  min-width: 114px;
  max-width: 100%;
  border-radius: 12.35px;
  background: var(--page);
  color: var(--text);
  box-shadow: 0 0 50px rgb(82 63 105 / 15%);
  font-size: 12px;
  line-height: 18px;
  white-space: nowrap;
  pointer-events: none;
}
.chart-tip-date {
  padding: 6.5px 13px;
  border-bottom: 1px solid var(--sidebar);
  font-weight: 500;
}
.chart-tip-row {
  display: flex;
  align-items: center;
  min-height: 33px;
  margin-top: 4px;
  padding: 0 10px 4px;
}
.chart-tip-row i {
  width: 11px;
  height: 11px;
  margin: 0 7px 0 2px;
  border-radius: 50%;
  background: var(--chart-accent);
}
.chart-tip-row b {
  margin-left: 5px;
  font-weight: 600;
}
@media (prefers-reduced-motion: no-preference) {
  .chart-tip {
    animation: chart-tip-in 0.14s ease-out both;
  }
}
@keyframes chart-tip-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
</style>
