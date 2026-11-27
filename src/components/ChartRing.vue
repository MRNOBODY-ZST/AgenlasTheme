<script setup lang="ts">
import { computed, ref } from 'vue';
import { useChartCursor, useChartDismiss } from './chartMotion';
const props = withDefaults(
  defineProps<{
    segments: { label: string; value: number; color: string; display?: string }[];
    size: number;
    line: number;
    rotation?: number;
    label?: string;
  }>(),
  { rotation: 55, label: 'Distribution' },
);
const host = ref<HTMLElement>(),
  center = computed(() => props.size / 2);
const parts = computed(() => {
  const rows = props.segments.filter((s) => s.value > 0),
    sum = rows.reduce((total, s) => total + s.value, 0);
  return rows.map((s) => ({ ...s, share: (s.value / sum) * 100 }));
});
const layers = computed(() => {
  let remainder = 100 - (parts.value.at(-1)?.share ?? 0);
  return parts.value.slice(0, -1).map((s, index) => {
    const extent = remainder;
    remainder -= s.share;
    return { extent, color: s.color, index };
  });
});
const cursor = useChartCursor(
  () => parts.value.length,
  () => ({ x: 0, y: 0 }),
);
useChartDismiss(host, cursor.active, cursor.clear);
const selected = computed(() => (cursor.index.value === null ? undefined : parts.value[cursor.index.value]));
const valueText = computed(
  () => selected.value?.display ?? (selected.value ? Math.round(selected.value.share * 10) / 10 + '%' : ''),
);
</script>
<template>
  <div
    ref="host"
    class="chart-ring"
    :style="{ width: size + 'px', height: size + 'px' }"
    role="slider"
    tabindex="0"
    aria-valuemin="1"
    :aria-valuemax="Math.max(1, parts.length)"
    :aria-valuenow="(cursor.index.value ?? 0) + 1"
    :aria-label="label"
    :aria-valuetext="
      selected
        ? selected.label + ', ' + valueText
        : parts.map((s) => s.label + ' ' + (s.display ?? Math.round(s.share) + '%')).join(', ')
    "
    @focus="cursor.select(cursor.index.value ?? 0)"
    @blur="cursor.clear"
    @keydown="cursor.keyDown"
    @pointerleave="cursor.leave"
    @pointercancel="cursor.clear"
  >
    <svg :viewBox="'0 0 ' + size + ' ' + size" aria-hidden="true">
      <g
        fill="none"
        :stroke-width="line"
        stroke-linecap="round"
        :transform="'rotate(' + rotation + ' ' + center + ' ' + center + ')'"
      >
        <circle
          :cx="center"
          :cy="center"
          :r="(size - line) / 2"
          :stroke="parts.at(-1)?.color ?? 'var(--border)'"
          @pointermove="cursor.select(parts.length - 1)"
          @pointerdown="cursor.select(parts.length - 1)"
        />
        <circle
          v-for="arc in layers"
          :key="arc.index"
          class="colored-arc"
          :cx="center"
          :cy="center"
          :r="(size - line) / 2"
          :stroke="arc.color"
          pathLength="100"
          :style="{ '--sweep': arc.extent + ' 101' }"
          @pointermove="cursor.select(arc.index)"
          @pointerdown="cursor.select(arc.index)"
        />
      </g>
    </svg>
    <div v-if="selected" class="ring-tip" aria-hidden="true">
      <i :style="{ background: selected.color }"></i>{{ selected.label }} <b>{{ valueText }}</b>
    </div>
  </div>
</template>
<style scoped>
.chart-ring {
  position: relative;
  display: block;
  flex: none;
  max-width: 100%;
  aspect-ratio: 1;
  touch-action: pan-y;
}
.chart-ring svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.chart-ring circle {
  pointer-events: visibleStroke;
}
.colored-arc {
  stroke-dasharray: var(--sweep);
}
.ring-tip {
  position: absolute;
  z-index: 5;
  left: 50%;
  bottom: calc(100% + 5px);
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
  background: var(--page);
  border-radius: 8px;
  box-shadow: var(--shadow);
  color: var(--text);
  font-size: 12px;
  line-height: 17px;
  padding: 7px 10px;
  pointer-events: none;
}
.ring-tip i {
  display: block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
@media (prefers-reduced-motion: no-preference) {
  .colored-arc {
    animation: ring-in 0.65s cubic-bezier(0.22, 0.8, 0.35, 1) both;
  }
  .ring-tip {
    animation: tip-in 0.12s ease-out;
  }
}
@keyframes ring-in {
  from {
    stroke-dasharray: 0 101;
  }
  to {
    stroke-dasharray: var(--sweep);
  }
}
@keyframes tip-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
</style>
