<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue'
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookOpen,
  CalendarDays,
  ChevronRight,
  Clock3,
  Ellipsis,
  ExternalLink,
  LayoutGrid,
  Star,
  Trophy,
  Users,
  X,
} from '@lucide/vue'
import WidgetChart from './WidgetChart.vue'
import ChartRing from '../../components/ChartRing.vue'
import WidgetSchedule from './WidgetSchedule.vue'
import WidgetTable from './WidgetTable.vue'
import { localRoute, media, type Widget, type Cell } from './types'
const props = defineProps<{ widget: Widget }>()
const w = computed(() => props.widget),
  k = computed(() => w.value.type)
const tab = ref(w.value.initial || 0)
const active = computed(() => w.value.tabs?.[tab.value])
const data = computed(() => active.value?.text ?? w.value.text ?? [])
const earningsRing = computed(() => {
  const rows = w.value.rows ?? []
  const weighted = rows.every(row => Number.isFinite(row.share) && row.share! >= 0)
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
const formType = ref(''),
  entry = ref<string | number>(''),
  issue = ref('')
const key = 'good.dashboard.' + w.value.key
function readRecords(): { label: string; value: string }[] {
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
const lastBid = computed(() => records.value.find((record) => record.label === 'Place a Bid')?.value)
const completedAction = (label: string) =>
  ['Get Reward', 'Join Event', 'Continue'].includes(label) &&
  records.value.some((record) => record.label === label && record.value === (data.value[0] || w.value.title))
function actionText(label: string) {
  if (!completedAction(label)) return label
  return (
    { 'Get Reward': 'Reward claimed', 'Join Event': 'Event joined', Continue: 'Lesson opened' }[label] ||
    label
  )
}
const tableRows = computed(() => {
  const base = active.value?.table ?? w.value.table ?? []
  if (k.value !== 'campaigns') return base
  const cell = (text: string[]): Cell => ({ text, images: [] })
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
const tileAction = computed(
  () =>
    ({
      campaigns: 'Create Campaign',
      agenda: 'Report Center',
      auctions: 'History',
      'project-table': 'History',
      recommended: 'All Courses',
      fleet: 'Review Fleet',
      sellers: 'View Sellers',
      history: 'View All',
    })[k.value]
)
async function show(title: string, lines: string[] = []) {
  formType.value = ''
  detail.value = { title, lines: lines.filter(Boolean) }
  if (menu.value) menu.value.open = false
  await nextTick()
  if (!modal.value?.open) modal.value?.showModal()
}
function edit(label: string) {
  entry.value = ''
  issue.value = ''
  formType.value = label
  detail.value = { title: label, lines: [] }
  if (menu.value) menu.value.open = false
  if (!modal.value?.open) modal.value?.showModal()
}
function perform(label: string, path?: string) {
  if (path) {
    window.location.assign(localRoute(path))
    return
  }
  if (['Create App', 'Create Campaign', 'Add Vehicle', 'Start Now', 'Place a Bid'].includes(label)) {
    edit(label)
    return
  }
  if (label === 'Skip This') {
    tab.value = (tab.value + 1) % (w.value.tabs?.length || 1)
    return
  }
  if (label === 'Join Event' || label === 'Continue' || label === 'Get Reward') {
    saveAction(label, data.value[0] || w.value.title, true)
    return
  }
  if (label === 'Upgrade Plan') {
    edit(label)
    return
  }
  void show(label === 'View Item' ? w.value.title : label, [
    w.value.title,
    ...(rows.value.length
      ? rows.value.map((r) => r.text.join(' · '))
      : (active.value?.text ?? w.value.text ?? []).filter((v) => v !== label)),
    ...(tableRows.value.length ? tableRows.value.map((r) => r[0]?.text.join(' · ') ?? '') : []),
  ])
}
function saveAction(label: string, value: string | number, immediate = false) {
  const clean = String(value).trim()
  if (!clean) {
    issue.value = 'Enter a value to continue.'
    return
  }
  if (label === 'Place a Bid') {
    const previous = Number.parseFloat(
      lastBid.value ?? (k.value === 'auction' ? data.value[7] : undefined) ?? '0'
    )
    if (!Number.isFinite(Number(clean)) || Number(clean) <= previous) {
      issue.value = 'Enter a bid greater than ' + previous + ' ETH.'
      return
    }
  }
  const updated = [{ label, value: clean }, ...records.value]
  try {
    localStorage.setItem(key, JSON.stringify(updated))
  } catch {
    issue.value = 'Could not save this change in your browser.'
    return
  }
  records.value = updated
  void show(
    immediate
      ? { 'Join Event': 'Event joined', Continue: 'Lesson opened', 'Get Reward': 'Reward claimed' }[label] ||
          label
      : label + ' saved',
    [clean, 'Saved in this browser.']
  )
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
function rowTitle(r: Cell) {
  return k.value === 'recommended' ? r.text[1] : k.value === 'agenda' ? r.text[2] : r.text[0]
}
function rowSub(r: Cell) {
  if (k.value === 'agenda') return r.text.slice(3, -1).join(' ')
  if (k.value === 'history') return r.text.slice(3).join(' · ')
  if (k.value === 'recommended') return r.text[2]
  if (k.value === 'timeline') return r.text.slice(1).join(' ')
  return r.text.length >= 3 ? r.text.slice(1, -1).join(' · ') : r.text[1]
}
const promptLabel = computed(
  () =>
    ({
      'Place a Bid': 'Bid amount (ETH)',
      'Start Now': 'Shipment reference',
      'Create App': 'App name',
      'Create Campaign': 'Campaign name',
      'Add Vehicle': 'Vehicle name',
      'Upgrade Plan': 'Plan name',
    })[formType.value] || 'Name'
)
</script>

<template>
  <section class="rd-card" :class="'rd-' + k" :aria-label="w.title">
    <template v-if="['city', 'invoice', 'mobile', 'shipment-promo', 'bonus', 'plan'].includes(k)">
      <div
        class="rd-promotion"
        :style="k === 'city' && w.images?.[0] ? { backgroundImage: 'url(' + media(w.images[0]) + ')' } : {}"
      >
        <small v-if="k === 'plan'">{{ data[0] }}</small>
        <h2>{{ w.title }}</h2>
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
              @click="perform(a.label)"
            >
              {{ actionText(a.label) }}
            </button></template
          >
        </div>
      </div>
    </template>
    <template v-else-if="['auction', 'nft', 'featured'].includes(k)">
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
          <h2>{{ w.title }}</h2>
          <template v-if="k === 'auction'"
            ><div class="rd-art-creds">
              <span>Creator <strong>Robert Fox</strong></span
              ><span>Instant Price <strong>4.2 ETH</strong></span>
            </div>
            <div class="rd-art-stats">
              <span
                >Last Bid <b>{{ lastBid ? lastBid + ' ETH' : data[7] }}</b></span
              ><span>Ending in <b>06h 52m 47s</b></span>
            </div></template
          >
          <template v-else-if="k === 'featured'"
            ><span class="rd-badge">In Process</span>
            <div class="rd-art-creds">
              <span>Manager <strong>Robert Fox</strong></span
              ><span>Budget <strong>$64.800</strong></span>
            </div>
            <p>{{ data[7] }}</p></template
          >
          <template v-else
            ><p>
              {{ data[1] }} <b>{{ lastBid ? lastBid + ' ETH' : data[2] }}</b>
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
                @click="perform(a.label)"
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
        ['projects', 'heroes', 'earnings', 'follower', 'tonnage', 'shipments', 'facebook', 'tasks'].includes(
          k
        )
      "
    >
      <div class="rd-metric">
        <img v-if="k === 'follower' && w.images?.[0]" class="rd-brand" alt="" :src="media(w.images[0])" />
        <template v-if="k === 'tasks'"
          ><div
            class="rd-task-banner"
            :style="{ backgroundImage: 'url(' + media(w.images?.[0] || '') + ')' }"
          >
            <h2>My Tasks</h2>
            <p>You have 4 tasks to complete</p>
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
            {{ w.value }} <small v-if="k === 'earnings' && w.key !== 'logistics-2'">↗ 2.2%</small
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
            ><button
              @click="() => {
                show('Today’s Heroes', [
                  'Michael Eberon',
                  'Melody Macy',
                  'Barry Walter',
                  '42 more professionals',
                ])
              }"
            >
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
            {{ w.value }}
            <small v-if="k === 'agent' || k === 'order-value'"
              >↗ {{ k === 'agent' ? '9.2%' : '2.2%' }}</small
            >
          </h2>
          <h2 v-else-if="k !== 'campaigns'">{{ w.title }}</h2>
          <p v-if="w.subtitle || w.value">{{ w.value ? w.title : w.subtitle }}</p>
        </div>
        <div v-if="k === 'campaigns'" class="rd-tabs campaign-tabs">
          <button v-for="(g, i) in w.tabs" :key="i" :aria-pressed="tab === i" @click="tab = i">
            {{ g.label }}
          </button>
        </div>
        <button
          v-if="tileAction"
          class="rd-button"
          :class="{ primary: k === 'campaigns' }"
          @click="perform(tileAction)"
        >
          {{ tileAction }}
        </button>
        <details v-else ref="menu" class="rd-menu">
          <summary class="rd-icon" :aria-label="w.title + ' actions'"><Ellipsis :size="15" /></summary>
          <div>
            <button
              @click="show(w.title, [w.subtitle || '', ...rows.map((r) => r.text.join(' · ')), ...data])"
            >
              View details</button
            ><button @click="exportRows()">Download CSV</button>
          </div>
        </details>
      </header>
      <div
        v-if="w.tabs?.length && k !== 'campaigns'"
        class="rd-tabs"
        :class="{
          'rd-picture-tabs': k === 'featured-campaigns',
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
          <img v-if="g.images?.[0]" :src="media(g.images[0])" width="28" height="28" alt="" />{{ g.label }}
        </button>
      </div>
      <div v-if="k === 'performance'" class="rd-perform-number">
        <b>${{ data[1] }}</b> <span class="rd-badge">{{ data[2] }}</span
        ><small>{{ data[3] }}</small>
      </div>
      <WidgetChart v-if="chart" :chart="chart" />
      <div v-if="k === 'instagram'" class="rd-chart-legend"><span>Gained</span><span :style="{ '--legend-color': chart?.colors?.[1] }">Lost</span></div>
      <div v-if="k === 'performance'" class="rd-chart-legend">
        <span v-for="name in chart?.names" :key="name">{{ name }}</span>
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
      <div v-if="listKind" class="rd-record-list">
        <button
          v-for="(r, i) in rows"
          :key="i"
          class="rd-record"
          @click="() => {
            k === 'fleet' && r.text[0] === 'Add Vehicle'
              ? edit('Add Vehicle')
              : show(rowTitle(r) || w.title, r.text)
          }"
        >
          <img v-if="r.images[0]" :src="media(r.images[0])" alt="" loading="lazy" />
          <span v-else-if="k === 'recommended'" class="rd-initial">{{ r.text[0] }}</span>
          <span v-else-if="k === 'agenda'" class="rd-clock"
            >{{ r.text[0] }} <small>{{ r.text[1] }}</small></span
          >
          <div>
            <strong>{{ rowTitle(r) }}</strong
            ><small v-if="!['links', 'highlights'].includes(k)">{{ rowSub(r) }}</small>
          </div>
          <b v-if="k === 'highlights'" class="rd-last">{{ r.text.slice(1).join(' ') }}</b>
          <b v-else-if="['countries', 'networks', 'fleet', 'history'].includes(k)" class="rd-last">{{
            k === 'history' ? r.text[2] : r.text[r.text.length - 1]
          }}</b>
          <component
            v-else-if="k === 'links' || k === 'agenda' || k === 'recommended'"
            :is="k === 'links' ? ExternalLink : ChevronRight"
            class="rd-last"
            :size="15"
          />
        </button>
      </div>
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
      <template v-if="k === 'social-stats'"
        ><div class="rd-stat-big">{{ data[0] }}</div>
        <p>{{ data[1] }} {{ data[2] }}</p>
        <div class="rd-stat-dates" v-for="(d, i) in data.slice(3)" :key="d">
          <span>{{ d }}</span
          ><i :style="{ width: 53 + i * 13 + '%' }" /></div
      ></template>
    </template>
    <dialog ref="modal" class="rd-dialog" @click.self="modal?.close()">
      <article>
        <header>
          <h2>{{ detail.title }}</h2>
          <button class="rd-icon" aria-label="Close dialog" @click="modal?.close()"><X :size="16" /></button>
        </header>
        <form v-if="formType" @submit.prevent="saveAction(formType, entry)">
          <label
            >{{ promptLabel
            }}<input
              v-model="entry"
              required
              :type="formType === 'Place a Bid' ? 'number' : 'text'"
              :step="formType === 'Place a Bid' ? 'any' : undefined"
              maxlength="100"
          /></label>
          <p v-if="issue" role="alert">{{ issue }}</p>
          <button class="rd-button primary">Save locally</button>
        </form>
        <div v-else>
          <p v-for="(item, i) in detail.lines" :key="i">{{ item }}</p>
          <button class="rd-button" @click="modal?.close()">Close</button>
        </div>
      </article>
    </dialog>
  </section>
</template>
