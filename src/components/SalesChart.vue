<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import type { SalesSeries } from '../types/metrics';
import MetricValue from './MetricValue.vue';
import ChartTooltip from './ChartTooltip.vue';
import { curvePath, useChartCursor, useChartEntrance, useChartSize } from './chartMotion';

const props = defineProps<{
  title: string;
  series: SalesSeries;
  caption: string;
  variant: 'monthly' | 'discounted';
  change?: number;
}>();

const gradientId = 'chart-fill-' + useId();
const menu = ref<HTMLDetailsElement>();
const trigger = ref<HTMLElement>();
const chart = ref<HTMLElement>();
const { width: plotWidth, height: plotHeight } = useChartSize(chart);
const showTable = ref(false);
const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});
const numbers = new Intl.NumberFormat('en-US');
const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit', timeZone: 'UTC' });
const shortDate = (date: string) => dateFormat.format(new Date(date + 'T00:00:00Z'));
const points = computed(() => props.series.points);
const axis = computed(() => {
  let { min, max, intervals } = props.series.axis;
  for (const { value } of points.value) {
    min = Math.min(min, value);
    max = Math.max(max, value);
  }
  return { min, max: Math.max(max, min + 1), intervals: Math.max(1, Math.min(12, Math.round(intervals))) };
});
const ticks = computed(() =>
  Array.from(
    { length: axis.value.intervals + 1 },
    (_, i) => axis.value.max - ((axis.value.max - axis.value.min) * i) / axis.value.intervals,
  ),
);
const axisLabel = (amount: number) =>
  Math.abs(amount) >= 1000
    ? '$' + numbers.format(Math.round(amount / 100) / 10) + 'K'
    : '$' +
      numbers.format(
        (axis.value.max - axis.value.min) / axis.value.intervals < 1 ? amount : Math.floor(amount),
      );
const x = (i: number) =>
  points.value.length < 2 ? plotWidth.value / 2 : (i / (points.value.length - 1)) * plotWidth.value;
const y = (value: number) =>
  ((axis.value.max - value) / (axis.value.max - axis.value.min)) * plotHeight.value;
const { progress, finish } = useChartEntrance(chart, () => props.series);
const shape = computed(() =>
  points.value.map((p, i) => ({
    x: x(i),
    y: plotHeight.value + (y(p.value) - plotHeight.value) * progress.value,
  })),
);
const path = computed(() => curvePath(shape.value));
const area = computed(
  () =>
    path.value +
    ' L ' +
    x(points.value.length - 1) +
    ' ' +
    plotHeight.value +
    ' L ' +
    x(0) +
    ' ' +
    plotHeight.value +
    ' Z',
);
const cursor = useChartCursor(
  () => points.value.length,
  (i) => ({ x: x(i), y: y(points.value[i]!.value) }),
  true,
);
const { index: activeIndex, position, select, clear, leave: leaveChart, keyDown } = cursor;
const pillX = computed(() => Math.max(29, Math.min(plotWidth.value - 29, position.value.x)));
watch(() => props.series, clear);
const labelIndices = computed(() => {
  const count = points.value.length;
  if (count <= 5) return points.value.map((_, i) => i);
  const step = Math.max(2, Math.floor(count / 6));
  return points.value.map((_, i) => i).filter((i) => i > 0 && i < count - 1 && i % step === 0);
});
const activePoint = computed(() => (activeIndex.value == null ? undefined : points.value[activeIndex.value]));
const tooltipValue = computed(() => {
  const amount = activePoint.value?.value ?? 0;
  return props.variant === 'monthly' && Math.abs(amount) >= 1000
    ? '$' + numbers.format(amount / 1000) + 'K'
    : currency.format(amount);
});
function inspectAt(event: PointerEvent) {
  if (!chart.value || !points.value.length) return;
  const bounds = chart.value.getBoundingClientRect();
  if (!bounds.width) return;
  finish();
  select(((event.clientX - bounds.left) / bounds.width) * (points.value.length - 1));
}
function focusChart() {
  finish();
  select(activeIndex.value ?? 0);
}
function move(event: KeyboardEvent) {
  finish();
  keyDown(event);
}
function closeMenu() {
  if (menu.value) menu.value.open = false;
}
function dismissMenu(event: PointerEvent) {
  if (!menu.value?.contains(event.target as Node)) closeMenu();
  if (!chart.value?.contains(event.target as Node)) clear();
}
function toggleView() {
  showTable.value = !showTable.value;
  clear();
  closeMenu();
  nextTick(() => trigger.value?.focus());
}
function exportCsv() {
  // Dates use the API's ISO date format. Values are numeric USD.
  const rows = points.value.map((point) => [point.date, point.value].join(','));
  const url = URL.createObjectURL(
    new Blob([['Date,Sales (USD)', ...rows].join('\r\n')], { type: 'text/csv;charset=utf-8' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = props.variant + '-sales.csv';
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  closeMenu();
  trigger.value?.focus();
}
onMounted(() => document.addEventListener('pointerdown', dismissMenu));
onBeforeUnmount(() => document.removeEventListener('pointerdown', dismissMenu));
</script>

<template>
  <article class="panel sales-card" :class="variant">
    <header class="sales-heading">
      <div>
        <h2>{{ title }}</h2>
        <p>Users from all channels</p>
      </div>
      <details
        ref="menu"
        class="chart-menu"
        @keydown.esc.prevent="
          closeMenu();
          trigger?.focus();
        "
      >
        <summary ref="trigger" role="button" :aria-label="title + ' options'">
          <svg viewBox="0 0 24 24" width="25" height="25" aria-hidden="true">
            <rect x="2" y="2" width="20" height="20" rx="6" fill="currentColor" opacity=".32" />
            <g fill="currentColor">
              <circle cx="7.3" cy="12" r="1.25" />
              <circle cx="12" cy="12" r="1.25" />
              <circle cx="16.7" cy="12" r="1.25" />
            </g>
          </svg>
        </summary>
        <div class="menu-items">
          <button type="button" @click="toggleView">{{ showTable ? 'View chart' : 'View data' }}</button>
          <button type="button" @click="exportCsv">Download CSV</button>
        </div>
      </details>
    </header>
    <div class="sales-summary">
      <MetricValue :value="numbers.format(series.amount)" money :change="change" favorable />
      <p>{{ caption }}</p>
    </div>
    <div v-if="!points.length" class="empty-plot">No sales data for this period.</div>
    <div v-else-if="showTable" class="chart-data">
      <table>
        <caption>
          {{
            title
          }}
          by date
        </caption>
        <thead>
          <tr>
            <th>Date</th>
            <th>Sales (USD)</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="point in points" :key="point.date">
            <td>{{ shortDate(point.date) }}</td>
            <td>{{ currency.format(point.value) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-else class="chart-frame">
      <div
        class="plot"
        ref="chart"
        role="slider"
        tabindex="0"
        aria-orientation="horizontal"
        :aria-label="title + ' by date'"
        aria-valuemin="1"
        :aria-valuemax="points.length"
        :aria-valuenow="(activeIndex ?? 0) + 1"
        :aria-valuetext="
          shortDate((activePoint ?? points[0]!).date) +
          ', ' +
          currency.format((activePoint ?? points[0]!).value)
        "
        @pointermove="inspectAt"
        @pointerdown="inspectAt"
        @pointerleave="leaveChart"
        @pointercancel="clear"
        @focus="focusChart"
        @blur="clear"
        @keydown="move"
      >
        <div
          v-for="(tick, i) in ticks"
          :key="i"
          class="grid-line"
          :style="{ top: (i / axis.intervals) * 100 + '%' }"
        >
          <span>{{ axisLabel(tick) }}</span>
        </div>
        <svg
          class="plot-shape"
          v-if="plotWidth && plotHeight"
          :viewBox="'0 0 ' + plotWidth + ' ' + plotHeight"
          aria-hidden="true"
        >
          <defs>
            <linearGradient :id="gradientId" x1="0" x2="0" y1="0" y2="1" gradientUnits="objectBoundingBox">
              <stop offset="0%" stop-color="currentColor" stop-opacity=".16" />
              <stop offset="80%" stop-color="currentColor" stop-opacity="0" />
            </linearGradient>
          </defs>
          <line
            v-for="(_, i) in ticks"
            :key="i"
            x1="0"
            :x2="plotWidth"
            :y1="(i / axis.intervals) * plotHeight"
            :y2="(i / axis.intervals) * plotHeight"
            stroke="var(--chart-grid)"
            stroke-width="1"
            stroke-dasharray="4 4"
            vector-effect="non-scaling-stroke"
          />
          <g class="curve">
            <path :d="area" :fill="'url(#' + gradientId + ')'" />
            <path
              :d="path"
              fill="none"
              stroke="currentColor"
              stroke-width="3"
              stroke-linejoin="round"
              vector-effect="non-scaling-stroke"
            />
          </g>
          <line
            v-if="activePoint && activeIndex !== null"
            :x1="position.x"
            :x2="position.x"
            y1="0"
            :y2="plotHeight"
            stroke="currentColor"
            stroke-width="1"
            stroke-dasharray="3 3"
            vector-effect="non-scaling-stroke"
          />
        </svg>
        <span
          v-if="points.length === 1 && !activePoint"
          class="point"
          :style="{ left: '50%', top: y(points[0]!.value) + 'px' }"
        ></span>
        <span
          v-for="i in labelIndices"
          :key="i"
          class="date-label"
          :class="{ 'first-date': i === 0 }"
          :style="{ left: x(i) + 'px' }"
          >{{ shortDate(points[i]!.date) }}</span
        >
        <template v-if="activePoint && activeIndex !== null">
          <span class="point" :style="{ left: position.x + 'px', top: position.y + 'px' }"></span>
          <ChartTooltip
            class="point-tip"
            :label="shortDate(activePoint.date)"
            :value="tooltipValue"
            :point="position"
            :width="plotWidth"
            :height="plotHeight"
          />
          <span
            class="axis-tip"
            aria-hidden="true"
            :style="{ left: pillX + 'px', '--caret': position.x - pillX + 'px' }"
            >{{ shortDate(activePoint.date) }}</span
          >
        </template>
      </div>
    </div>
  </article>
</template>

<style scoped>
.sales-card {
  --chart-accent: var(--lime);
  --chart-grid: #eaeaea;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 494px;
  color: var(--text);
}
[data-theme='dark'] .sales-card {
  --chart-grid: var(--border);
}
.sales-card.discounted {
  --chart-accent: var(--primary);
}
.sales-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 87px;
  padding: 16px 29px;
  column-gap: 8px;
}
.sales-card h2 {
  margin: 0;
  color: var(--text);
  font-size: 16.6px;
  font-weight: 600;
  line-height: 1.3;
}
.sales-card p {
  margin: 2px 0 0;
  color: var(--muted);
  font-size: 14px;
  font-weight: 500;
  line-height: 1.5;
}
.sales-summary {
  padding: 25px 29px 0;
}
.sales-summary p {
  margin-top: 5px;
}
.chart-menu {
  position: relative;
}
.chart-menu summary {
  display: grid;
  width: 41px;
  height: 41px;
  place-items: center;
  color: var(--muted);
  border-radius: 8px;
  cursor: pointer;
  list-style: none;
}
.chart-menu summary::-webkit-details-marker {
  display: none;
}
.chart-menu summary:hover,
.chart-menu[open] summary {
  color: var(--primary);
  background: var(--soft);
}
.menu-items {
  position: absolute;
  z-index: 5;
  right: 0;
  top: calc(100% + 3px);
  min-width: 158px;
  padding: 7px;
  border-radius: 8px;
  background: var(--page);
  border: 1px solid var(--border);
  box-shadow: 0 8px 24px rgb(40 32 20 / 10%);
}
.menu-items button {
  width: 100%;
  padding: 9px 11px;
  text-align: left;
  color: var(--text);
  border: none;
  background: transparent;
  font: inherit;
  font-weight: 500;
  border-radius: 5px;
  cursor: pointer;
}
.menu-items button:hover,
.menu-items button:focus-visible {
  background: var(--soft);
}
.chart-frame {
  position: relative;
  height: 300px;
  flex: 0 0 300px;
  margin: auto 0 3px;
  padding: 30px 30px 48px 81px;
}
.discounted .chart-frame {
  padding-left: 70px;
}
.plot {
  position: relative;
  height: 100%;
  cursor: crosshair;
  color: var(--chart-accent);
  touch-action: pan-y;
}
.plot-shape {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.grid-line {
  position: absolute;
  left: 0;
  right: 0;
}
.grid-line span {
  position: absolute;
  top: 0;
  right: calc(100% + 10px);
  transform: translateY(-50%);
}
.date-label,
.grid-line span {
  color: var(--muted);
  font-size: 12px;
  line-height: 16px;
  white-space: nowrap;
}
.date-label {
  position: absolute;
  top: calc(100% + 4px);
  transform: translateX(-100%);
}
.date-label.first-date {
  transform: none;
}
.point {
  position: absolute;
  width: 15px;
  height: 15px;
  background: currentColor;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
}
.axis-tip {
  position: absolute;
  z-index: 3;
  top: calc(100% + 2px);
  padding: 9px 10px;
  transform: translateX(-50%);
  border-radius: 12.35px;
  background: var(--page);
  color: var(--text);
  box-shadow: 0 0 50px rgb(82 63 105 / 15%);
  font-size: 12px;
  line-height: 18px;
  white-space: nowrap;
  pointer-events: none;
}
.axis-tip::before {
  content: '';
  position: absolute;
  left: clamp(6px, calc(50% + var(--caret)), calc(100% - 6px));
  top: -6px;
  transform: translateX(-50%);
  border-left: 6px solid transparent;
  border-right: 6px solid transparent;
  border-bottom: 6px solid var(--page);
}
.chart-data,
.empty-plot {
  margin: auto 29px 24px;
}
.chart-data {
  height: 260px;
  overflow: auto;
}
.chart-data table {
  width: 100%;
  border-collapse: collapse;
  color: var(--text);
  font-size: 13px;
  text-align: left;
}
.chart-data caption {
  text-align: left;
  font-weight: 600;
  margin: 8px 0;
}
.chart-data :is(th, td) {
  border-bottom: 1px dashed var(--border);
  padding: 6px 0;
}
.chart-data :is(th, td):last-child {
  text-align: right;
}
.empty-plot {
  padding: 64px 0;
  color: var(--muted);
}
@media (max-width: 767px) {
  .sales-card {
    min-height: 472px;
  }
  .sales-heading {
    padding: 16px 26px;
    min-height: 83px;
  }
  .sales-summary {
    padding: 20px 26px 0;
  }
  .chart-frame {
    padding-left: 65px;
    padding-right: 19px;
  }
  .discounted .chart-frame {
    padding-left: 58px;
  }
  .sales-card p {
    font-size: 13px;
  }
  .date-label,
  .grid-line span {
    font-size: 11px;
  }
}
@media (max-width: 410px) {
  .date-label:nth-of-type(even) {
    visibility: hidden;
  }
}
</style>
