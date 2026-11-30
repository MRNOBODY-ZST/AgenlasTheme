<script setup lang="ts">
import { computed } from 'vue';
import { openTemplateDialog } from './templateDialog';
import type { DashboardMetrics } from '../types/metrics';
import SalesChart from './SalesChart.vue';
import MetricValue from './MetricValue.vue';
import ChartRing from './ChartRing.vue';
import WidgetChart from '../pages/dashboards/WidgetChart.vue';
import type { ChartData } from '../pages/dashboards/types';

const props = defineProps<{ metrics: DashboardMetrics }>();
const numbers = new Intl.NumberFormat('en-US');
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const baseUrl = import.meta.env.BASE_URL;
const roster = computed(() => [
  ...props.metrics.customers.heroes,
  ...props.metrics.customers.additional.map((name) => ({ name, color: 'var(--primary)', avatar: undefined })),
]);
const ring = computed(() => props.metrics.earnings.categories);
const earningsSegments = computed(() =>
  ring.value.map((c) => ({
    label: c.name,
    value: c.share,
    color: c.color,
    display: '$' + numbers.format(c.value),
  })),
);
const dailyChart = computed<ChartData>(() => ({
  mode: 'bars',
  labels: props.metrics.daily.bars.map((b) => b.day),
  series: [props.metrics.daily.bars.map((b) => b.value)],
  names: ['Sales'],
  unit: '%',
}));
</script>

<template>
  <section id="overview" class="overview-grid" aria-label="Commerce overview">
    <article class="panel kpi earnings">
      <header>
        <MetricValue
          :value="numbers.format(metrics.earnings.amount)"
          money
          :change="metrics.earnings.change"
          :favorable="metrics.earnings.change >= 0"
        />
        <h2>Expected Earnings</h2>
      </header>
      <div v-if="ring.length" class="earnings-body">
        <ChartRing
          class="earnings-ring"
          :segments="earningsSegments"
          :size="70"
          :line="11"
          label="Expected earnings by category"
        />
        <dl class="earnings-legend">
          <div v-for="item in ring" :key="item.name">
            <dt><span :style="{ backgroundColor: item.color }"></span>{{ item.name }}</dt>
            <dd>${{ numbers.format(item.value) }}</dd>
          </div>
        </dl>
      </div>
      <p v-else class="no-values">No earnings breakdown for this period.</p>
    </article>

    <article class="panel kpi orders">
      <header>
        <MetricValue
          :value="numbers.format(metrics.orders.total)"
          :change="metrics.orders.change"
          :favorable="metrics.orders.change >= 0"
        />
        <h2>Orders This Month</h2>
      </header>
      <div class="goal">
        <div>
          <strong>{{ numbers.format(metrics.orders.remaining) }} to Goal</strong
          ><span>{{ metrics.orders.progress }}%</span>
        </div>
        <progress
          max="100"
          :value="metrics.orders.progress"
          aria-label="Monthly order goal progress"
        ></progress>
      </div>
    </article>

    <article class="panel kpi daily">
      <header>
        <MetricValue
          :value="numbers.format(metrics.daily.amount)"
          money
          :change="metrics.daily.change"
          :favorable="metrics.daily.change >= 0"
        />
        <h2>Average Daily Sales</h2>
      </header>
      <div v-if="metrics.daily.bars.length" class="bars"><WidgetChart :chart="dailyChart" compact /></div>
      <p v-else class="no-values">No daily sales for this period.</p>
    </article>

    <article class="panel kpi customers">
      <header>
        <MetricValue :value="compact.format(metrics.customers.total).toLowerCase()" />
        <h2>New Customers This Month</h2>
      </header>
      <div class="hero-group">
        <strong>Today’s Heroes</strong>
        <div v-if="roster.length" class="faces">
          <span
            v-for="hero in metrics.customers.heroes"
            :key="hero.name"
            class="face"
            :style="{ background: hero.color }"
            :title="hero.name"
          >
            <img v-if="hero.avatar" :src="baseUrl + hero.avatar" :alt="hero.name" width="35" height="35" />
            <span v-else :aria-label="hero.name">{{ hero.name[0] }}</span>
          </span>
          <button
            v-if="metrics.customers.additional.length"
            class="face more-people"
            type="button"
            @click="openTemplateDialog('view-users')"
            :aria-label="'View ' + roster.length + ' customers'"
          >
            +{{ metrics.customers.additional.length }}
          </button>
        </div>
        <p v-else class="empty-roster">No customers for this period.</p>
      </div>
    </article>
    <SalesChart
      id="monthly-sales"
      class="monthly-sales"
      title="Sales This Months"
      variant="monthly"
      :series="metrics.monthly"
      :caption="'Another $' + numbers.format(metrics.monthly.remaining) + ' to Goal'"
    />
  </section>
</template>

<style scoped>
.overview-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-template-rows: repeat(2, minmax(230px, 1fr));
  gap: var(--gap);
  grid-template-areas: 'earnings daily sales sales' 'orders customers sales sales';
}
.kpi {
  display: flex;
  flex-direction: column;
  min-width: 0;
  container-type: inline-size;
}
.earnings {
  grid-area: earnings;
}
.orders {
  grid-area: orders;
}
.daily {
  grid-area: daily;
}
.customers {
  grid-area: customers;
}
.monthly-sales {
  grid-area: sales;
}
.kpi header {
  padding: 22px 29px 0;
}
.kpi h2 {
  margin: 4px 0 0;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.5;
  color: var(--muted);
}
.earnings-body {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 16px;
  padding: 14px 29px 11px;
  min-width: 0;
}
.earnings-legend {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  gap: 10px;
  margin: 0;
}
.earnings-legend div,
.goal > div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 5px;
}
.earnings-legend dt,
.earnings-legend dd {
  display: flex;
  align-items: center;
  color: var(--muted);
  margin: 0;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.4;
}
.earnings-legend dd {
  font-weight: 600;
  color: color-mix(in srgb, var(--text) 55%, var(--muted));
  font-variant-numeric: tabular-nums;
}
.earnings-legend dt span {
  width: 8px;
  height: 6px;
  border-radius: 4px;
  margin-right: 9px;
}
.goal,
.hero-group {
  margin-top: auto;
  padding: 16px 29px 26px;
  color: var(--text);
  font-size: 14px;
  line-height: 1.4;
}
.goal strong,
.hero-group strong {
  font-weight: 600;
}
.goal > div > span {
  font-weight: 600;
  color: var(--muted);
}
.goal progress {
  display: block;
  appearance: none;
  width: 100%;
  height: 8px;
  margin-top: 8px;
  overflow: hidden;
  border: 0;
  border-radius: 5px;
  background: color-mix(in srgb, var(--lime) 17%, var(--page));
}
.goal progress::-webkit-progress-bar {
  background: color-mix(in srgb, var(--lime) 17%, var(--page));
}
.goal progress::-webkit-progress-value {
  background: var(--lime);
  border-radius: 5px;
}
.goal progress::-moz-progress-bar {
  background: var(--lime);
  border-radius: 5px;
}
.bars {
  margin: auto 14.75px 0;
  height: 80px;
}
.bars :deep(.widget-plot.compact) {
  height: 80px;
}
.no-values {
  color: var(--muted);
  margin: auto 29px 24px;
  font-size: 13px;
}
.empty-roster {
  color: var(--muted);
  margin: 8px 0 0;
  font-size: 13px;
}
.hero-group {
  padding-right: 10px;
}
.faces {
  display: flex;
  align-items: center;
  margin-top: 8px;
  padding-left: 0;
}
.face {
  display: grid;
  place-items: center;
  flex: none;
  width: 35px;
  height: 35px;
  overflow: hidden;
  border-radius: 50%;
  background: var(--soft);
  color: white;
  font-size: 13px;
  font-weight: 600;
}
.faces .face + .face {
  margin-left: -10px;
}
.face img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.faces .face:hover {
  position: relative;
  z-index: 1;
}
.more-people {
  color: var(--muted);
  background: var(--soft);
  border: 0;
  font-size: 11px;
  cursor: pointer;
}
.more-people:hover {
  color: var(--text);
}
@media (min-width: 1400px) {
  .hero-group {
    display: flex;
    flex-direction: column;
    justify-content: end;
    min-height: 139px;
  }
}
@container (max-width: 271px) {
  .kpi header {
    padding-right: 12px;
  }
  .earnings-body {
    gap: 12px;
    padding-right: 10px;
  }
  .earnings-legend dt,
  .earnings-legend dd {
    font-size: 13px;
  }
  .earnings-legend dt span {
    margin-right: 6px;
  }
}
@container (max-width: 220px) {
  .earnings-body {
    padding-left: 18px;
    gap: 8px;
  }
  .earnings-ring {
    max-width: 54px;
    max-height: 54px;
  }
  .kpi header,
  .goal,
  .hero-group {
    padding-left: 18px;
    padding-right: 10px;
  }
}
@media (min-width: 1400px) and (max-width: 1510px) {
  .overview-grid { grid-template-rows: repeat(2, minmax(241px, 1fr)); }
}
@media (max-width: 1399px) {
  .overview-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: repeat(2, minmax(230px, auto)) auto;
    grid-template-areas: 'earnings daily' 'orders customers' 'sales sales';
  }
}
@media (min-width: 768px) and (max-width: 1199px) {
  .overview-grid {
    grid-template-rows: repeat(2, minmax(206px, auto)) auto;
  }
}
@media (max-width: 767px) {
  .overview-grid {
    --gap: 15px;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto;
    grid-template-areas: 'earnings' 'orders' 'daily' 'customers' 'sales';
  }
  .kpi header {
    padding: 21px 26px 0;
  }
  .kpi h2 {
    font-size: 13px;
  }
  .earnings {
    min-height: 179px;
  }
  .orders {
    min-height: 146px;
    margin-bottom: 15px;
  }
  .daily {
    min-height: 184px;
  }
  .customers {
    min-height: 188px;
    margin-bottom: 15px;
  }
  .earnings-body {
    padding: 9px 26px 12px;
  }
  .earnings-legend {
    gap: 7px;
  }
  .earnings-legend dt,
  .earnings-legend dd {
    font-size: 13px;
  }
  .goal,
  .hero-group {
    padding: 10px 26px 23px;
    font-size: 13px;
  }
}
</style>
