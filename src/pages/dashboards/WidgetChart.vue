<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import {
  curvePath,
  curvePoint,
  useChartCursor,
  useChartDismiss,
  useChartEntrance,
  useChartSize,
  type ChartPoint,
} from '../../components/chartMotion';
import ChartTooltip from '../../components/ChartTooltip.vue';
import type { ChartData } from './types';
const props = defineProps<{ chart: ChartData; compact?: boolean }>();
const host = ref<HTMLElement>(),
  { width, height } = useChartSize(host);
const mode = computed(() => props.chart.mode),
  series = computed(() => props.chart.series);
const isLine = computed(() => mode.value === 'area' || mode.value === 'spark');
const layeredArea = computed(() => mode.value === 'area' && series.value.length > 1);
const isHorizontal = computed(() => mode.value === 'horizontal'),
  isBubble = computed(() => mode.value === 'bubble');
const count = computed(() =>
  isBubble.value ? series.value.length : Math.max(0, ...series.value.map((s) => s.length)),
);
const palette = ['#3e97ff', '#f1416c', '#50cd89', '#ffc700', '#7239ea', '#50cdcd', '#3f4254'];
const colors = computed(() =>
  props.chart.colors?.length
    ? props.chart.colors
    : ['var(--primary)', 'var(--lime)', '#e8c444', '#f06445', '#8868d5', '#4cbf9a'],
);
const color = (j: number) => colors.value[j % colors.value.length]!;
const fmt = (v: number) =>
  props.chart.unit === '$'
    ? '$' + v.toLocaleString('en-US', { maximumFractionDigits: 0 })
    : v.toLocaleString('en-US', { maximumFractionDigits: 1 }) + (props.chart.unit ?? '');
const label = (i: number) => props.chart.labels[i] || 'Point ' + (i + 1);
const bubbleRadius = (value: number) =>
  Math.max(
    3,
    Math.min(value * 1.5, Math.max(1, width.value - 66) * 0.24, Math.max(1, height.value - 54) * 0.24),
  );
const bounds = computed(() => {
  const data = series.value.flat();
  const axis = props.chart.axis;
  if (isBubble.value) {
    const coordinates = series.value.flatMap((s) => s.slice(0, 2));
    let low = Math.min(axis?.min ?? 0, ...coordinates),
      high = Math.max(axis?.max ?? 700, ...coordinates);
    const span = Math.max(1, high - low);
    // Preserve the data coordinate while leaving room for the whole bubble at either extreme.
    for (const [x = 0, y = 0, z = 0] of series.value) {
      const radius = bubbleRadius(z) + 3;
      const mx = (span * radius) / Math.max(1, width.value - 66 - 2 * radius);
      const my = (span * radius) / Math.max(1, height.value - 54 - 2 * radius);
      low = Math.min(low, x - mx, y - my);
      high = Math.max(high, x + mx, y + my);
    }
    return { min: low, max: Math.max(low + 1, high), steps: Math.max(1, Math.min(12, axis?.intervals ?? 7)) };
  }
  if (axis && axis.max > axis.min && axis.intervals > 0)
    return {
      min: Math.min(axis.min, ...data),
      max: Math.max(axis.max, ...data),
      steps: Math.max(1, Math.min(12, Math.round(axis.intervals))),
    };
  if (props.compact && props.chart.unit === '%') return { min: 0, max: Math.max(100, ...data), steps: 4 };
  const max = Math.max(1, ...data),
    min = Math.min(0, ...data);
  const rough = (max - min) / (isHorizontal.value ? 3 : 4),
    power = 10 ** Math.floor(Math.log10(rough)),
    ratio = rough / power;
  const step = (ratio <= 1 ? 1 : ratio <= 2 ? 2 : ratio <= 2.5 ? 2.5 : ratio <= 5 ? 5 : 10) * power;
  let low = Math.floor(min / step) * step;
  if (isLine.value && data.length) low = Math.max(low, Math.floor(Math.min(...data) / step) * step);
  const high = Math.max(low + step, Math.ceil(max / step) * step);
  return { min: low, max: high, steps: Math.round((high - low) / step) };
});
const left = computed(() =>
  props.compact
    ? 3
    : isHorizontal.value
      ? Math.min(108, Math.max(58, Math.max(0, ...props.chart.labels.map((s) => s.length)) * 6.7 + 9))
      : Math.min(54, Math.max(32, fmt(bounds.value.max).length * 7 + 13)),
);
const right = computed(() =>
  Math.max(left.value + 1, width.value - (props.chart.cumulative ? 41 : props.compact ? 3 : 12)),
);
const top = computed(() => (props.compact ? 5 : 23));
const bottom = computed(() => Math.max(top.value + 1, height.value - (props.compact ? 8 : 31)));
const plotWidth = computed(() => right.value - left.value),
  plotHeight = computed(() => bottom.value - top.value);
const ticks = computed(() =>
  Array.from(
    { length: bounds.value.steps + 1 },
    (_, i) => bounds.value.min + (i * (bounds.value.max - bounds.value.min)) / bounds.value.steps,
  ),
);
const tinyPercent = computed(() => props.compact && mode.value === 'bars' && props.chart.unit === '%');
const y = (value: number) =>
  tinyPercent.value
    ? bottom.value - (value > 0 ? Math.max(1.5, (value / bounds.value.max) * (height.value - 9) - 9) : 0)
    : bottom.value - ((value - bounds.value.min) / (bounds.value.max - bounds.value.min)) * plotHeight.value;
const x = (i: number) =>
  isLine.value
    ? count.value > 1
      ? left.value + (i / (count.value - 1)) * plotWidth.value
      : (left.value + right.value) / 2
    : left.value + ((i + 0.5) / Math.max(1, count.value)) * plotWidth.value;
const hx = (value: number) =>
  left.value + ((value - bounds.value.min) / (bounds.value.max - bounds.value.min)) * plotWidth.value;
const hy = (i: number) => top.value + ((i + 0.5) / Math.max(1, count.value)) * plotHeight.value;
const ticksLabel = (value: number) => fmt(mode.value === 'diverging' ? Math.trunc(value) : value);
const stepLabels = computed(() =>
  Math.max(1, Math.ceil(count.value / Math.max(2, Math.floor(plotWidth.value / 66)))),
);
const { progress, finish } = useChartEntrance(host, () => props.chart);
const baseY = computed(() => y(Math.max(bounds.value.min, 0)));
const animatedY = (value: number) => baseY.value + (y(value) - baseY.value) * progress.value;
const paths = computed(() =>
  isLine.value
    ? series.value.map((s) => curvePath(s.map((value, i) => ({ x: x(i), y: animatedY(value) }))))
    : [],
);
function at(i: number, j = 0): ChartPoint {
  if (isHorizontal.value) return { x: hx(series.value[0]?.[i] ?? 0), y: hy(i) };
  if (isBubble.value) {
    const s = series.value[i] ?? [];
    return { x: hx(s[0] ?? 0), y: y(s[1] ?? 0) };
  }
  return { x: x(i), y: y(series.value[j]?.[i] ?? bounds.value.min) };
}
const cursor = useChartCursor(
  () => count.value,
  (i) => at(i),
  () => isLine.value,
);
const { index, position, visual, select, clear, keyDown, leave } = cursor;
useChartDismiss(host, cursor.active, clear);
watch(() => props.chart, clear);
const markerPoints = computed(() => {
  if (index.value === null || !isLine.value) return [];
  return series.value.flatMap((s, j) => {
    const v = Math.max(0, Math.min(s.length - 1, visual.value)),
      i = Math.floor(v);
    if (!s.length) return [];
    return [{ ...(i === v ? at(i, j) : curvePoint(at(i, j), at(i + 1, j), v - i)), color: color(j) }];
  });
});
const tipRows = computed(() => {
  const i = index.value;
  if (i === null) return [];
  if (isBubble.value)
    return ['X', 'Y', 'Size'].map((name, j) => ({
      label: name,
      value: fmt(series.value[i]?.[j] ?? 0),
      color: color(i),
    }));
  const rows = series.value.flatMap((s, j) =>
    s[i] !== undefined
      ? [
          {
            label: props.chart.names[j] || 'Series ' + (j + 1),
            value: (props.chart.tooltipPrefix ?? '') + fmt(s[i]) + (props.chart.tooltipSuffix ?? ''),
            color: isHorizontal.value
              ? palette[i % palette.length]!
              : (props.chart.pointColors?.[i] ?? color(j)),
          },
        ]
      : [],
  );
  const point = cumulative.value[i];
  if (point) rows.push({ label: 'Cumulative', value: Math.round(point.percent) + '%', color: 'var(--text)' });
  return rows;
});
const axisLabel = computed(() => (index.value === null ? '' : label(index.value)));
const barColor = (i: number, j: number) => props.chart.pointColors?.[i] ?? color(j);
const cumulative = computed(() => {
  if (!props.chart.cumulative) return [];
  const values = series.value[0] ?? [],
    total = values.reduce((sum, v) => sum + Math.max(0, v), 0);
  let sum = 0;
  return values.map((v, i) => {
    sum += Math.max(0, v);
    const percent = total ? (sum / total) * 100 : 0;
    return { x: x(i), y: bottom.value - (percent / 100) * plotHeight.value * progress.value, percent };
  });
});
const pillX = computed(() => Math.max(32, Math.min(width.value - 32, position.value.x)));
function inspect(e: PointerEvent) {
  if (!host.value || !count.value) return;
  finish();
  const rect = host.value.getBoundingClientRect(),
    px = e.clientX - rect.left,
    py = e.clientY - rect.top;
  if (isBubble.value) {
    let closest = 0,
      distance = Infinity;
    for (let i = 0; i < count.value; i++) {
      const p = at(i),
        d = Math.hypot(px - p.x, py - p.y);
      if (d < distance) {
        closest = i;
        distance = d;
      }
    }
    select(closest);
  } else if (isHorizontal.value) select(Math.floor(((py - top.value) / plotHeight.value) * count.value));
  else
    select(
      isLine.value
        ? Math.round(((px - left.value) / plotWidth.value) * (count.value - 1))
        : Math.floor(((px - left.value) / plotWidth.value) * count.value),
    );
}
function inspectKey(e: KeyboardEvent) {
  finish();
  keyDown(e);
}
const groupWidth = computed(
  () =>
    (plotWidth.value / Math.max(1, count.value)) *
    (props.chart.columnWidth ?? (tinyPercent.value ? 0.55 : mode.value === 'diverging' ? 0.35 : 0.59)),
);
const barWidth = computed(() =>
  mode.value === 'diverging'
    ? groupWidth.value
    : Math.max(2, groupWidth.value / Math.max(1, series.value.length) - (tinyPercent.value ? 9 : 1)),
);
function barX(i: number, j: number) {
  return mode.value === 'diverging'
    ? x(i) - barWidth.value / 2
    : x(i) + (j - (series.value.length - 1) / 2) * (barWidth.value + 1) - barWidth.value / 2;
}
const horizontalHeight = computed(() => Math.min(22, (plotHeight.value / Math.max(1, count.value)) * 0.55));
</script>
<template>
  <div
    ref="host"
    class="rd-chart widget-plot"
    :class="['mode-' + mode, { compact, 'layered-area': layeredArea }]"
    role="slider"
    tabindex="0"
    aria-valuemin="1"
    :aria-valuemax="Math.max(1, count)"
    :aria-valuenow="(index ?? 0) + 1"
    :aria-label="chart.names.join(', ') + ' chart'"
    :aria-valuetext="
      index === null
        ? 'Use arrow keys to inspect values'
        : axisLabel + ', ' + tipRows.map((r) => r.label + ' ' + r.value).join(', ')
    "
    @focus="
      finish();
      select(index ?? 0);
    "
    @blur="clear"
    @keydown="inspectKey"
    @pointermove="inspect"
    @pointerdown="inspect"
    @pointerleave="leave"
    @pointercancel="clear"
  >
    <svg v-if="width && height && count" :viewBox="'0 0 ' + width + ' ' + height" aria-hidden="true">
      <g v-if="!compact">
        <g v-for="(tick, k) in ticks" :key="k">
          <template v-if="isHorizontal">
            <line :x1="hx(tick)" :x2="hx(tick)" :y1="top" :y2="bottom" class="widget-grid" />
            <text :x="hx(tick)" :y="bottom + 20" text-anchor="middle">{{ ticksLabel(tick) }}</text>
          </template>
          <template v-else>
            <line :x1="left" :x2="right" :y1="y(tick)" :y2="y(tick)" class="widget-grid" />
            <text :x="left - 7" :y="y(tick) + 4" text-anchor="end">{{ ticksLabel(tick) }}</text>
          </template>
        </g>
      </g>
      <template v-if="isHorizontal">
        <g v-for="(v, i) in series[0]" :key="i">
          <text :x="left - 7" :y="hy(i) + 4" text-anchor="end">{{ label(i) }}</text>
          <rect
            :x="left"
            :y="hy(i) - horizontalHeight / 2"
            :width="Math.max(0, hx(v) - left) * progress"
            :height="horizontalHeight"
            :fill="palette[i % palette.length]"
            fill-opacity=".85"
            rx="4"
          />
        </g>
      </template>
      <template v-else-if="isBubble">
        <circle
          v-for="(s, i) in series"
          :key="i"
          :cx="at(i).x"
          :cy="at(i).y"
          :r="bubbleRadius(s[2] ?? 0) * progress"
          :fill="color(i)"
          fill-opacity="1"
        />
      </template>
      <template v-else-if="isLine">
        <g v-for="(s, j) in series" :key="j">
          <path
            v-if="mode === 'area' && s.length"
            :d="paths[j] + ' L ' + x(s.length - 1) + ' ' + bottom + ' L ' + x(0) + ' ' + bottom + ' Z'"
            :fill="color(j)"
            :fill-opacity="chart.fillOpacity ?? 0.12"
          />
          <path
            :d="paths[j]"
            fill="none"
            :stroke="chart.stroke ?? color(j)"
            :stroke-width="layeredArea ? 4 : 3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </g>
      </template>
      <template v-else>
        <g v-for="(s, j) in series" :key="j">
          <rect
            v-for="(v, i) in s"
            :key="i"
            :x="barX(i, j)"
            :y="Math.min(baseY, animatedY(v))"
            :width="barWidth"
            :height="Math.abs(baseY - animatedY(v))"
            :fill="barColor(i, j)"
            :fill-opacity="compact ? 0.85 : 1"
            :rx="compact || mode === 'diverging' ? 6 : 3"
          />
        </g>
      </template>
      <g v-if="chart.showValues && !compact">
        <text v-for="(v, i) in series[0]" :key="i" :x="x(i)" :y="animatedY(v) - 9" text-anchor="middle">
          {{ v }}
        </text>
      </g>
      <g v-if="cumulative.length">
        <polyline
          :points="cumulative.map((p) => p.x + ',' + p.y).join(' ')"
          fill="none"
          stroke="var(--text)"
          stroke-width="1.5"
        />
        <circle
          v-for="(p, i) in cumulative"
          :key="i"
          :cx="p.x"
          :cy="p.y"
          r="4"
          fill="var(--primary)"
          stroke="var(--text)"
        />
        <text
          v-for="percent in [0, 25, 50, 75, 100]"
          :key="percent"
          :x="right + 4"
          :y="bottom - (percent / 100) * plotHeight + 4"
        >
          {{ percent }}%
        </text>
      </g>
      <g v-if="!compact && !isHorizontal && !isBubble">
        <template v-for="(text, i) in chart.labels" :key="i">
          <text v-if="i % stepLabels === 0" :x="x(i)" :y="bottom + 20" text-anchor="middle">{{ text }}</text>
        </template>
      </g>
      <g v-if="index !== null">
        <line
          v-if="isHorizontal"
          :x1="left"
          :x2="right"
          :y1="position.y"
          :y2="position.y"
          class="widget-crosshair"
        />
        <line
          v-else-if="!compact"
          :x1="position.x"
          :x2="position.x"
          :y1="top"
          :y2="bottom"
          class="widget-crosshair"
        />
        <circle
          v-for="(p, j) in markerPoints"
          :key="j"
          :cx="p.x"
          :cy="p.y"
          r="6.5"
          :fill="p.color"
          stroke="var(--card)"
          stroke-width="1.5"
        />
        <circle
          v-if="!isLine && !compact"
          :cx="position.x"
          :cy="position.y"
          :r="isBubble ? bubbleRadius(series[index]?.[2] ?? 0) + 2 : 4.5"
          :fill="isBubble ? 'none' : isHorizontal ? palette[index % palette.length] : color(0)"
          :stroke="isBubble ? color(index) : 'var(--card)'"
          stroke-width="1.5"
        />
      </g>
    </svg>
    <p v-if="!count" class="empty-chart">No chart data.</p>
    <template v-if="index !== null && count"
      ><ChartTooltip :label="axisLabel" :rows="tipRows" :point="position" :width="width" :height="height" />
      <span
        v-if="!compact && !isHorizontal && !isBubble"
        class="widget-axis-tip"
        :style="{ left: pillX + 'px', top: bottom + 3 + 'px', '--caret': position.x - pillX + 'px' }"
        >{{ axisLabel }}</span
      >
    </template>
  </div>
</template>
<style scoped>
.widget-plot {
  --chart-neutral: light-dark(#f6f1e9, var(--soft));
  --chart-accent: var(--primary);
  position: relative;
  width: 100%;
  height: 267px;
  min-width: 0;
  touch-action: pan-y;
  cursor: crosshair;
}
.widget-plot.compact {
  height: 82px;
}
.widget-plot.layered-area {
  height: 250px;
}
.widget-plot.mode-horizontal {
  height: 350px;
}
.widget-plot.mode-diverging {
  height: 300px;
}
.widget-plot > svg {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
}
.widget-plot svg text {
  fill: var(--muted);
  font-family: inherit;
  font-size: 11px;
  font-weight: 500;
}
.widget-grid {
  stroke: var(--border);
  stroke-width: 1;
  stroke-dasharray: 4 4;
}
.widget-crosshair {
  stroke: var(--primary);
  stroke-width: 1;
  stroke-dasharray: 3 3;
}
.widget-axis-tip {
  position: absolute;
  z-index: 3;
  background: var(--page);
  color: var(--text);
  box-shadow: var(--shadow);
  border-radius: 8px;
  padding: 5px 8px;
  font-size: 11px;
  line-height: 16px;
  white-space: nowrap;
  transform: translateX(-50%);
  pointer-events: none;
}
.widget-axis-tip:before {
  content: '';
  position: absolute;
  left: clamp(6px, calc(50% + var(--caret)), calc(100% - 6px));
  top: -5px;
  transform: translateX(-50%);
  border: 5px solid transparent;
  border-top: 0;
  border-bottom-color: var(--page);
}
.empty-chart {
  color: var(--muted);
  text-align: center;
}
</style>
