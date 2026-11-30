<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue'
import {
  BusFront,
  Plane,
  SquarePlus,
  Ship,
  Truck,
  ArrowRight,
  ArrowUp,
  BookOpen,
  CalendarDays,
  Clock3,
  Ellipsis,
  CalendarRange,
  Star,
  Trophy,
  Users,
  X,
} from '@lucide/vue'
import { openTemplateDialog } from '../../components/templateDialog'
import WidgetChart from './WidgetChart.vue'
import WidgetActionMenu from '../../components/WidgetActionMenu.vue'
import FeaturedProject from './FeaturedProject.vue'
import ChartRing from '../../components/ChartRing.vue'
import WidgetSchedule from './WidgetSchedule.vue'
import WidgetTable from './WidgetTable.vue'
import WidgetRecords from './WidgetRecords.vue'
import { localRoute, media, type Widget, type Cell } from './types'
const props = defineProps<{ widget: Widget }>()
const w = computed(() => props.widget),
  k = computed(() => w.value.type)
const quickActions = new Set([
  'index-2', 'index-3', 'index-4', 'index-8', 'index-9',
  'marketing-0', 'marketing-2', 'marketing-4', 'marketing-5',
  'social-0', 'social-6', 'social-8', 'social-10', 'bidding-3', 'projects-8', 'online-courses-0',
])
const paymentsMenu = computed(() => ['index-6', 'index-10', 'marketing-1'].includes(w.value.key))
const hasActionMenu = computed(() => paymentsMenu.value || quickActions.has(w.value.key))
const tab = ref(w.value.initial || 0)
const active = computed(() => w.value.tabs?.[tab.value])
const data = computed(() => active.value?.text ?? w.value.text ?? [])
const earningsRing = computed(() => {
  const rows = w.value.rows ?? []
  const weighted = rows.every((row) => Number.isFinite(row.share) && row.share! >= 0)
  const colors = ['var(--primary)', 'var(--lime)', '#e4e6ef', '#8868d5', '#e8c444', 'var(--danger)']
  return rows.map((row, i) => {
    const display = row.text[1] ?? ''
    const amount = display.replace(/,/g, '').match(/(-?\d+(?:\.\d+)?)\s*([kmb])?/i)
    const scales: Record<string, number> = { k: 1e3, m: 1e6, b: 1e9 }
    const multiplier = scales[amount?.[2]?.toLowerCase() ?? ''] ?? 1
    return {
      label: row.text[0] ?? '',
      display,
      value: weighted ? row.share! : Math.max(0, Number(amount?.[1] ?? 0) * multiplier),
      color: row.color ?? colors[i % colors.length]!,
    }
  })
})
const chart = computed(() => active.value?.chart ?? w.value.chart)
const modal = useTemplateRef<HTMLDialogElement>('modal')
const menu = useTemplateRef<HTMLDetailsElement>('menu')
const detail = ref({ title: '', lines: [] as string[] })
const notice = ref('')
const logisticsHint = ref(false)
const key = 'good.dashboard.' + w.value.key
function readRecords(): { label: string; value: string; group?: string }[] {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]')
    return Array.isArray(value)
      ? value.filter((v) => v && typeof v.label === 'string' && typeof v.value === 'string')
      : []
  } catch {
    return []
  }
}
const records = ref(readRecords())
const rows = computed<Cell[]>(() => {
  const original = active.value?.rows ?? w.value.rows ?? []
  if (k.value !== 'fleet') return original
  const additions = records.value
    .filter((record) => record.label === 'Add Vehicle')
    .map((record) => ({ text: [record.value, 'Added locally', 'Registered'], images: [] }))
  return [
    ...original.filter((row) => row.text[0] !== 'Add Vehicle'),
    ...additions,
    ...original.filter((row) => row.text[0] === 'Add Vehicle'),
  ]
})
const lastBid = computed(() => {
  const saved = records.value.find((record) => record.label === 'Place a Bid')?.value
  return saved && (/^[\d.]+$/.test(saved) ? saved + ' ETH' : saved)
})
const completedAction = (label: string) =>
  ['Get Reward', 'Join Event', 'Continue'].includes(label) &&
  records.value.some((record) => record.label === label && record.value === (data.value[0] || w.value.title))
function actionText(label: string) {
  if (!completedAction(label)) return label
  return (
    { 'Get Reward': 'Reward claimed', 'Join Event': 'Event joined', Continue: 'Lesson opened' }[label] || label
  )
}
const tableRows = computed(() => {
  const base = active.value?.table ?? w.value.table ?? []
  const cell = (text: string[]): Cell => ({ text, images: [] })
  if (k.value === 'featured-campaigns') {
    const added = records.value.filter((r) => r.label === 'Create Campaign' && r.group === active.value?.label)
    return [...added.map((r) => [cell([r.value]), cell(['In Draft']), cell(['0%'])]), ...base]
  }
  if (k.value !== 'campaigns') return base
  return [
    ...records.value
      .filter((r) => r.label === 'Create Campaign')
      .map((r) => [
        cell([r.value, 'Created locally']),
        cell(['Web']),
        cell(['Reviewing']),
        cell([]),
        cell(['Today']),
        cell(['Pending']),
        cell([]),
      ]),
    ...base,
  ]
})
const contentKind = computed(() =>
  [
    'city',
    'invoice',
    'mobile',
    'shipment-promo',
    'featured',
    'plan',
    'auction',
    'nft',
    'bonus',
    'tasks',
    'projects',
    'heroes',
    'earnings',
    'follower',
    'tonnage',
    'shipments',
    'facebook',
  ].includes(k.value)
)
const tableKind = computed(() =>
  ['auctions', 'orders', 'project-table', 'sellers', 'campaigns', 'featured-campaigns', 'agent'].includes(
    k.value
  )
)
const listKind = computed(() =>
  [
    'highlights',
    'links',
    'networks',
    'recommended',
    'countries',
    'timeline',
    'products',
    'fleet',
    'agenda',
    'history',
  ].includes(k.value)
)
const tileAction = computed(() =>
  w.value.key === 'logistics-6' || w.value.key === 'logistics-7'
    ? 'View All'
    : w.value.key === 'online-courses-6'
      ? 'All Lessons'
      : {
          campaigns: 'Create Campaign',
          agenda: 'Report Center',
          auctions: 'History',
          'project-table': 'History',
          recommended: 'All Courses',
          fleet: 'Review Fleet',
          sellers: 'View Sellers',
          history: 'View All',
        }[k.value]
)
async function show(title: string, lines: string[] = []) {
  detail.value = { title, lines: lines.filter(Boolean) }
  if (menu.value) menu.value.open = false
  await nextTick()
  if (!modal.value?.open) modal.value?.showModal()
}
function recordAction(label: string, value: string) {
  const updated = [{ label, value, group: active.value?.label }, ...records.value]
  try {
    localStorage.setItem(key, JSON.stringify(updated))
    records.value = updated
    notice.value = ''
  } catch {
    notice.value = 'Could not save this change in your browser.'
  }
}
function openAction(dialog: string, label: string) {
  openTemplateDialog(dialog, (values) => {
    if (label === 'Create Campaign' && typeof values.campaign_name === 'string') {
      recordAction(label, values.campaign_name.trim())
    } else if (label === 'Place a Bid' && typeof values.bid_amount === 'string') {
      const amount = Number(values.bid_amount)
      if (!Number.isFinite(amount) || amount <= 0) return
      const coins: Record<string, string> = { '1': 'BTC', '2': 'BNB', '3': 'LINK', '4': 'Coin', '5': 'ETH', '6': 'FIL' }
      const currency = values.currency_type === 'crypto'
        ? coins[String(values.currency_crypto)]
        : String(values.currency_dollar || 'USD')
      recordAction(label, amount + ' ' + currency)
    } else if (['Continue', 'Join Event', 'Get Reward'].includes(label)) {
      recordAction(label, data.value[0] || w.value.title)
    }
  })
}
function perform(label: string, dialog?: string) {
  if (dialog) return openAction(dialog, label)
  if (label === 'Create Campaign' || label === 'Join Event') return openAction('create-campaign', label)
  if (label === 'Continue') return openAction('create-app', label)
  if (label === 'Skip This') {
    tab.value = (tab.value + 1) % (w.value.tabs?.length || 1)
    return
  }
  const path = label === 'History' ? 'apps/ecommerce/catalog/add-product'
    : ['logistics-6', 'logistics-7'].includes(w.value.key) && label === 'View All' ? 'apps/ecommerce/sales/listing' : ''
  if (path) {
    window.location.assign(localRoute(path))
    return
  }
  void show(label === 'View Item' ? w.value.title : label, [
    w.value.title,
    ...(rows.value.length ? rows.value.map((r) => r.text.join(' · ')) : data.value.filter((v) => v !== label)),
    ...tableRows.value.map((r) => r[0]?.text.join(' · ') ?? ''),
  ])
}
function inspectRecord(title: string, lines: string[]) {
  if (k.value === 'agenda') openTemplateDialog('create-project')
  else void show(title, lines)
}
function exportRows() {
  const values = tableRows.value.length
    ? tableRows.value.map((row) => row.map((cell) => cell.text.join(' ')))
    : rows.value.length
      ? rows.value.map((r) => r.text)
      : chart.value
        ? chart.value.series.map((series, i) => [chart.value!.names[i] || 'Series', ...series.map(String)])
        : [data.value]
  const csv = values
    .map((r) => r.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(','))
    .join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = w.value.key + '.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 500)
  if (menu.value) menu.value.open = false
}
const hasRange = computed(() => ['freight', 'learn', 'sellers'].includes(k.value) || w.value.key === 'projects-3')
const dateInput = (value: Date) =>
  [
    value.getFullYear(),
    String(value.getMonth() + 1).padStart(2, '0'),
    String(value.getDate()).padStart(2, '0'),
  ].join('-')
const end = new Date(),
  start = new Date(end)
start.setDate(start.getDate() - 29)
const rangeFrom = ref(dateInput(start)),
  rangeTo = ref(dateInput(end))
const displayDate = (value: string) =>
  value
    ? new Date(value + 'T00:00:00').toLocaleDateString(undefined, {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : 'Select date'
const toolbarTabs = computed(() =>
  ['agent', 'schedule', 'performance', 'course', 'event'].includes(k.value)
)
const labelParts = (text: string) => text.split(' ')
</script>

<template>
  <section class="rd-card" :class="'rd-' + k" :data-widget="w.key" :aria-label="w.title">
    <template v-if="['city', 'invoice', 'mobile', 'shipment-promo', 'bonus', 'plan'].includes(k)">
      <div
        class="rd-promotion"
        :style="k === 'city' && w.images?.[0] ? { backgroundImage: 'url(' + media(w.images[0]) + ')' } : {}"
      >
        <small v-if="k === 'plan'">{{ data[0] }}</small>
        <h2 v-if="k === 'mobile'">Have you tried new<br /><b>Mobile Application ?</b></h2>
        <h2 v-else-if="k === 'invoice'">Have your tried new<br /><b>Invoice Manager?</b></h2>
        <h2 v-else-if="k === 'bonus'">{{ data[0] }} <a :href="localRoute('pages/user-profile/overview')">{{ data[1] }}</a> {{ data[2] }}</h2>
        <h2 v-else>{{ w.title }}</h2>
        <p v-if="k === 'bonus'">{{ data[3] }}</p>
        <p v-if="k === 'plan'">{{ data[2] }}</p>
        <div v-if="k === 'plan'" class="rd-plan-features">
          <span>Projects <b>Up to 500</b></span
          ><span>Tasks <b>Unlimited</b></span>
        </div>
        <img v-if="k !== 'city' && w.images?.[0]" :src="media(w.images[0])" alt="" loading="lazy" />
        <div class="rd-actions">
          <template v-for="(a, i) in w.actions" :key="a.label"
            ><a v-if="a.path" :href="localRoute(a.path)" class="rd-button" :class="{ primary: i === 0 }">{{
              a.label
            }}</a
            ><button
              v-else
              class="rd-button"
              :class="{ primary: i === 0 }"
              :disabled="completedAction(a.label)"
              @click="perform(a.label, a.dialog)"
            >
              {{ actionText(a.label) }}
            </button></template
          >
        </div>
      </div>
    </template>
    <FeaturedProject v-else-if="k === 'featured'" :widget="w" :data="data" />
    <template v-else-if="['auction','nft'].includes(k)">
      <div class="rd-art-block">
        <button
          v-if="w.images?.[0]"
          class="rd-art"
          :style="{ backgroundImage: 'url(' + media(w.images[0]) + ')' }"
          :aria-label="'View ' + w.title"
          @click="show(w.title, data)"
        ></button>
        <div class="rd-art-info">
          <small v-if="k !== 'nft'">{{ data[0] }}</small>
          <h2><a v-if="k === 'auction'" :href="localRoute('apps/projects/users')">{{ w.title }}</a><template v-else>{{ w.title }}</template></h2>
          <template v-if="k === 'auction'"
            ><div class="rd-art-creds">
              <span>Creator <strong><a :href="localRoute('apps/projects/users')">Robert Fox</a></strong></span
              ><span>Instant Price <strong>4.2 ETH</strong></span>
            </div>
            <div class="rd-art-stats">
              <span
                >Last Bid <b>{{ lastBid || data[7] }}</b
                ><small v-if="!lastBid">{{ data[8] }}</small></span
              ><span>Ending in <b>06h 52m 47s</b></span>
            </div></template
          >
          <template v-else
            ><p>
              {{ lastBid ? 'Last Bid:' : data[1] }} <b>{{ lastBid || data[2] }}</b>
            </p></template
          >
          <div class="rd-actions">
            <template v-for="(a, i) in w.actions" :key="a.label"
              ><a v-if="a.path" class="rd-button" :class="{ primary: i === 0 }" :href="localRoute(a.path)">{{
                a.label
              }}</a
              ><button
                v-else
                class="rd-button"
                :class="{ primary: i === 0 }"
                :disabled="completedAction(a.label)"
                @click="perform(a.label, a.dialog)"
              >
                {{ actionText(a.label) }}
              </button></template
            >
          </div>
        </div>
      </div>
    </template>
    <template
      v-else-if="
        ['projects', 'heroes', 'earnings', 'follower', 'tonnage', 'shipments', 'facebook', 'tasks'].includes(k)
      "
    >
      <div class="rd-metric">
        <img v-if="k === 'follower' && w.images?.[0]" class="rd-brand" alt="" :src="media(w.images[0])" />
        <template v-if="k === 'tasks'"
          ><div class="rd-task-banner" :style="{ backgroundImage: 'url(' + media(w.images?.[0] || '') + ')' }">
            <h2>My Tasks</h2>
            <p>You have <a :href="localRoute('pages/user-profile/projects')">4 tasks</a> to complete</p>
            <WidgetActionMenu :label="w.title + ' actions'" report @report="exportRows" />
          </div>
          <div class="rd-task-grid">
            <button
              v-for="(label, i) in ['Courses', 'Certificates', 'Avg. Score', 'Hours Learned']"
              :key="label"
              @click="show(label, [data[4 + i * 2] || ''])"
            >
              <component :is="[BookOpen, Trophy, Star, Clock3][i]" :size="20" /><b>{{ data[4 + i * 2] }}</b
              ><small>{{ label }}</small>
            </button>
          </div></template
        >
        <template v-else-if="k === 'facebook'"
          ><div class="rd-facebook-title">
            <b>f</b><span>Facebook Campaign <small>Active</small></span>
            <WidgetActionMenu :label="w.title + ' actions'" report @report="exportRows" />
          </div>
          <div class="rd-facebook-values">
            <span
              ><b>{{ data[2] }}</b> New Followers</span
            ><span
              ><b>{{ data[4] }}</b> Followers Goal</span
            >
          </div>
          <WidgetChart v-if="chart" :chart="chart" compact
        /></template>
        <template v-else
          ><div class="rd-metric-number">
            <em v-if="w.value?.startsWith('$')">$</em>{{ w.value?.replace(/^\$/, '') }}
            <small v-if="k === 'earnings' && w.key !== 'logistics-2'">↗ 2.2%</small
            ><em v-if="k === 'tonnage'">Tons</em>
          </div>
          <h2 class="rd-metric-label">{{ w.title }}</h2>
          <div v-if="k === 'projects'" class="rd-progress">
            <span>43 Pending <b>72%</b></span
            ><i><b style="width: 72%" /></i>
          </div>
          <div v-if="k === 'earnings'" class="rd-distribution">
            <ChartRing
              :segments="earningsRing"
              :size="w.key === 'index-0' ? 125 : w.key === 'logistics-2' ? 78 : 70"
              :line="w.key === 'index-0' ? 18 : 11"
              :label="w.title"
            />
            <div>
              <p v-for="(r, i) in rows" :key="i">
                <i :style="{ background: earningsRing[i]?.color }" />{{ r.text[0] }}
                <strong>{{ r.text[1] }}</strong>
              </p>
            </div>
          </div>
          <div v-if="k === 'heroes'" class="rd-heroes">
            <b>Today’s Heroes</b
            ><button aria-label="Browse users" @click="openTemplateDialog('view-users')">
              <span>A</span><img v-if="w.images?.[0]" :src="media(w.images[0])" alt="" /><span>S</span
              ><img v-if="w.images?.[1]" :src="media(w.images[1])" alt="" /><span>P</span
              ><img v-if="w.images?.[2]" :src="media(w.images[2])" alt="" /><span>+42</span>
            </button>
          </div>
          <span v-if="k === 'follower'" class="rd-badge"><ArrowUp :size="12" />{{ w.change }}</span>
          <WidgetChart v-if="chart" :chart="chart" compact />
        </template>
      </div>
    </template>
    <template v-else-if="!contentKind">
      <header class="rd-widget-head">
        <div>
          <h2 v-if="w.value" class="rd-metric-number">
            <em v-if="w.value?.startsWith('$')">$</em>{{ w.value?.replace(/^\$/, '') }}
            <small v-if="k === 'agent' || k === 'order-value'">↗ {{ k === 'agent' ? '9.2%' : '2.2%' }}</small>
          </h2>
          <h2 v-else-if="k !== 'campaigns'">{{ w.title }}</h2>
          <p v-if="w.subtitle || w.value">{{ w.value ? w.title : w.subtitle }}</p>
        </div>
        <div v-if="k === 'campaigns'" class="rd-tabs campaign-tabs">
          <button v-for="(g, i) in w.tabs" :key="i" :aria-pressed="tab === i" @click="tab = i">
            {{ g.label }}
          </button>
        </div>
        <div
          v-if="toolbarTabs && w.tabs?.length"
          class="rd-tabs rd-toolbar-tabs"
          :class="{ 'rd-dots': ['course', 'event', 'social-stats'].includes(k) }"
        >
          <button
            v-for="(option, i) in w.tabs"
            :key="i"
            :aria-label="option.label"
            :aria-pressed="tab === i"
            @click="tab = i"
          >
            {{ option.label }}
          </button>
        </div>
        <details v-else-if="hasRange" class="rd-range" :class="{ 'compact-range': w.key === 'projects-3' }">
          <summary :aria-label="'Date range: ' + displayDate(rangeFrom) + ' – ' + displayDate(rangeTo)">
            <CalendarRange :size="14" /><span v-if="w.key !== 'projects-3'">{{ displayDate(rangeFrom) }} – {{ displayDate(rangeTo) }}</span>
          </summary>
          <div>
            <label>From<input type="date" v-model="rangeFrom" :max="rangeTo" /></label
            ><label>To<input type="date" v-model="rangeTo" :min="rangeFrom" /></label>
          </div>
        </details>
        <span v-else-if="w.key === 'logistics-5' || w.key === 'logistics-9'" class="rd-logistics-hint"
          @pointerenter="logisticsHint = true" @pointerleave="logisticsHint = false">
          <button type="button" class="rd-button" :aria-describedby="logisticsHint ? w.key + '-tip' : undefined"
            @focus="logisticsHint = true" @blur="logisticsHint = false" @click="logisticsHint = true"
            @keydown.esc="logisticsHint = false">{{ tileAction }}</button>
          <span v-if="logisticsHint" :id="w.key + '-tip'" role="tooltip">Logistics App is coming soon</span>
        </span>
        <button
          v-else-if="tileAction"
          class="rd-button"
          :class="{ danger: k === 'campaigns' }"
          @click="perform(tileAction)"
        >
          {{ tileAction }}
        </button>
        <WidgetActionMenu v-else-if="hasActionMenu" :label="w.title + ' actions'" :payments="paymentsMenu" :report="!paymentsMenu" @report="exportRows" />
        <details v-else ref="menu" class="rd-menu">
          <summary class="rd-icon" :aria-label="w.title + ' actions'"><Ellipsis :size="15" /></summary>
          <div>
            <button @click="show(w.title, [w.subtitle || '', ...rows.map((r) => r.text.join(' · ')), ...data])">
              View details</button
            ><button @click="exportRows()">Download CSV</button>
          </div>
        </details>
        <WidgetActionMenu v-if="k === 'agent'" :label="w.title + ' actions'" report @report="exportRows" />
      </header>
      <div
        v-if="w.tabs?.length && k !== 'campaigns' && k !== 'social-stats' && !toolbarTabs"
        class="rd-tabs"
        :class="{
          'rd-picture-tabs': k === 'featured-campaigns' || k === 'freight',
          'rd-agenda-tabs': k === 'agenda',
          'rd-dots': ['course', 'event', 'social-stats'].includes(k),
        }"
      >
        <button
          v-for="(g, i) in w.tabs"
          :key="i"
          :aria-pressed="tab === i"
          :aria-label="g.label"
          @click="tab = i"
        >
          <img v-if="g.images?.[0]" :src="media(g.images[0])" width="28" height="28" alt="" /><component
            v-else-if="k === 'freight'"
            :is="[Ship, Truck, Plane, BusFront][i]"
            :size="27"
          /><template v-if="k === 'agenda'"
            ><small>{{ labelParts(g.label)[0] }}</small
            ><b>{{ labelParts(g.label)[1] }}</b></template
          ><template v-else>{{ g.label }}</template>
        </button>
        <button
          v-if="k === 'featured-campaigns'"
          class="rd-add-campaign"
          aria-label="Create featured campaign"
          @click="perform('Create Campaign')"
        >
          <SquarePlus :size="27" />
        </button>
      </div>
      <div v-if="k === 'performance'" class="rd-perform-number">
        <b>${{ data[1] }}</b> <span class="rd-badge">{{ data[2] }}</span
        ><small>{{ data[3] }}</small>
      </div>
      <WidgetChart v-if="chart && k !== 'networks'" :chart="chart" />
      <div v-if="k === 'instagram'" class="rd-chart-legend">
        <span>Gained</span><span :style="{ '--legend-color': chart?.colors?.[1] }">Lost</span>
      </div>
      <div v-if="k === 'performance' && chart" class="rd-performance-legend">
        <div v-for="(name, i) in chart.names.slice(0, 3)" :key="name">
          <span v-for="j in [i, i + 3]" :key="j" :style="{ '--series-color': chart.colors?.[j] }">{{ chart.names[j] }}</span>
        </div>
      </div>
      <WidgetTable
        v-if="tableKind"
        :rows="tableRows"
        :headings="active?.headers ?? w.headers ?? []"
        :kind="k"
        :phase="tab"
        @select="show"
      />
      <WidgetSchedule v-if="k === 'schedule'" :period="tab" @select="show" />
      <WidgetRecords v-if="listKind" :kind="k" :rows="rows" @select="inspectRecord" />
      <WidgetChart v-if="chart && k === 'networks'" :chart="chart" compact />
      <template v-if="k === 'course' || k === 'event'"
        ><div class="rd-course-content">
          <div class="rd-course-icon">
            <component :is="k === 'event' ? CalendarDays : BookOpen" :size="32" />
          </div>
          <div>
            <h3>{{ data[0] }}</h3>
            <p>{{ data.slice(1, 3).join(' · ') }}</p>
            <p>{{ data.slice(3, 5).join(' · ') }}</p>
          </div>
        </div>
        <div class="rd-actions">
          <button
            v-for="(a, i) in data.slice(5)"
            :key="a"
            class="rd-button"
            :class="{ primary: i === 1 }"
            :disabled="completedAction(a)"
            @click="perform(a)"
          >
            {{ actionText(a) }}
          </button>
        </div></template
      >
      <div v-if="k === 'social-stats'" class="rd-stat-list">
        <div v-for="(row, i) in active?.rows" :key="i" class="rd-stat-item">
          <div>
            <strong class="rd-stat-big">{{ row.text[0] }}</strong
            ><small>{{ row.text[1] }} {{ row.text[2] }}</small>
          </div>
          <div class="rd-stat-range">
            <div>
              <span>{{ row.text[3] }}</span> · <span>{{ row.text[4] }}</span> · <span>{{ row.text[5] }}</span>
            </div>
            <i><b :style="{ width: (row.share || 0) + '%', background: row.color }"></b></i>
          </div>
        </div>
      </div>
      <div v-if="k === 'social-stats'" class="rd-tabs rd-dots stats-pagination">
        <button v-for="(slide, i) in w.tabs" :key="slide.label" :aria-label="slide.label" :aria-pressed="tab === i" @click="tab = i">{{ slide.label }}</button>
      </div>
    </template>
    <p v-if="notice" role="status">{{ notice }}</p>
    <dialog ref="modal" class="rd-dialog" :aria-label="detail.title" @click.self="modal?.close()">
      <article>
        <header>
          <h2>{{ detail.title }}</h2>
          <button class="rd-icon" aria-label="Close dialog" @click="modal?.close()"><X :size="16" /></button>
        </header>
        <div>
          <p v-for="(item, i) in detail.lines" :key="i">{{ item }}</p>
          <button class="rd-button" @click="modal?.close()">Close</button>
        </div>
      </article>
    </dialog>
  </section>
</template>
