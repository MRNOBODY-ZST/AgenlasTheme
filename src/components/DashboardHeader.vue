<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, nextTick, watch } from 'vue'
import { Check, ChevronRight, Package, ShoppingBag, ChartNoAxesCombined, Bell, Settings2, SlidersHorizontal } from '@lucide/vue'
import { brand, homeUrl } from '../brand'
import BrandLogo from './BrandLogo.vue'
import GoodIcon from './GoodIcon.vue'
import HeaderSearchOptions from './HeaderSearchOptions.vue'
import { openTemplateDialog } from './templateDialog'
import type { ShellGlyph } from './shellGlyphs'
import { sections, pageHref, pageList } from '../navigation'
import { useRouter } from 'vue-router'
import { usePreferencesStore, type Theme } from '../stores/preferences'
import { useCommerceStore } from '../stores/commerce'
import type { ProductOrder, StockItem } from '../types/commerce'

type SearchResult =
  | { kind: 'Page'; title: string; detail: string; path: string }
  | { kind: 'Section'; title: string; detail: string; id: string }
  | { kind: 'Order'; title: string; detail: string; row: ProductOrder }
  | { kind: 'Stock'; title: string; detail: string; row: StockItem }
type Popover = 'search' | 'apps' | 'theme' | 'notifications'
const props = defineProps<{ title: string; trail: string[]; headerLogo?: boolean; showProfile?: boolean; subtitle?: string }>()
const router = useRouter()
const emit = defineEmits<{
  nav: []
  chat: []
  jump: [id: string]
  order: [value: ProductOrder]
  stock: [value: StockItem]
}>()
const prefs = usePreferencesStore(),
  commerce = useCommerceStore()
const notificationTrigger = ref<HTMLButtonElement>()
const root = ref<HTMLElement>(),
  searchInput = ref<HTMLInputElement>()
const open = ref<Popover | null>(null),
  query = ref(''),
  index = ref(0)
const base = import.meta.env.BASE_URL
const searchPanel = ref<'main' | 'advanced' | 'preferences'>('main')
watch(open, value => { if (value !== 'search') searchPanel.value = 'main' })
const desktopHover = window.matchMedia('(min-width:992px) and (hover:hover)')
let themeTimer: ReturnType<typeof setTimeout> | undefined
function hoverTheme(e: PointerEvent) {
  clearTimeout(themeTimer)
  if (desktopHover.matches && e.pointerType === 'mouse') open.value = 'theme'
}
function leaveTheme() {
  if (desktopHover.matches) themeTimer = setTimeout(() => { if (open.value==='theme') open.value=null }, 140)
}
const themes: { value: Theme; label: string; icon: ShellGlyph }[] = [
  { value: 'light', label: 'Light', icon: 'night-day' },
  { value: 'dark', label: 'Dark', icon: 'moon' },
  { value: 'system', label: 'System', icon: 'screen' },
]
const shortcuts = [
  { title:'Accounting', detail:'eCommerce', path:'apps/projects/budget', icon:'dollar' },
  { title:'Administration', detail:'Console', path:'apps/projects/settings', icon:'sms' },
  { title:'Projects', detail:'Pending Tasks', path:'apps/projects/list', icon:'abstract-41' },
  { title:'Customers', detail:'Latest cases', path:'apps/projects/users', icon:'briefcase' },
] as const
const tabs = ['Alerts','Updates','Logs'] as const
const notificationTab = ref<typeof tabs[number]>('Updates')
const notifications = ref([
  { title:'Project Alice', subtitle:'Phase 1 development', time:'1 hr', read:false },
  { title:'HR Confidential', subtitle:'Confidential staff documents', time:'2 hrs', read:false },
  { title:'Company HR', subtitle:'Corporate staff profiles', time:'5 hrs', read:false },
  { title:'Project Redux', subtitle:'New frontend admin theme', time:'2 days', read:true },
  { title:'Project Briefing', subtitle:'Product launch status update', time:'21 Jan', read:true },
  { title:'Banner Assets', subtitle:'Collection of banner images', time:'21 Jan', read:true },
  { title:'Icon Assets', subtitle:'Collection of SVG icons', time:'20 March', read:true },
])
const logs = [
  ['200 OK','New order','Just now'], ['500 ERR','New customer','2 hrs'],
  ['200 OK','Payment process','5 hrs'], ['300 WRN','Search query','2 days'],
  ['200 OK','API connection','1 week'], ['200 OK','Database restore','Mar 5'],
  ['300 WRN','System update','May 15'], ['300 WRN','Server OS update','Apr 3'],
  ['300 WRN','API rollback','Jun 30'], ['500 ERR','Refund process','Jul 10'],
  ['500 ERR','Withdrawal process','Sep 10'], ['500 ERR','Mail tasks','Dec 10'],
]
const unread = computed(() => notifications.value.filter((item) => !item.read).length)
const results = computed<SearchResult[]>(() => {
  const term = query.value.trim().toLowerCase()
  const items: SearchResult[] = sections.map((s) => ({
    kind: 'Section',
    title: s.title,
    detail: 'Dashboard',
    id: s.id,
  }))
  if (!term) return [
    { kind:'Page', title:'BoomApp by Keenthemes', detail:'#45789', path:'apps/projects/project' },
    { kind:'Page', title:'Kept API Project Meeting', detail:'#84050', path:'apps/calendar' },
    { kind:'Page', title:'KPI Monitoring App Launch', detail:'#84250', path:'dashboards/marketing' },
    { kind:'Page', title:'Project Reference FAQ', detail:'#67945', path:'pages/faq' },
    { kind:'Page', title:'FitPro App Development', detail:'#84250', path:'apps/projects/list' },
  ]
  for (const p of pageList)
    items.push({ kind: 'Page', title: p.name, detail: p.trail.join(' / '), path: p.path })
  for (const row of commerce.data?.orders ?? [])
    items.push({ kind: 'Order', title: row.id, detail: row.customer, row })
  for (const row of commerce.stockItems) items.push({ kind: 'Stock', title: row.name, detail: row.id, row })
  return items.filter((item) => (item.title + ' ' + item.detail).toLowerCase().includes(term)).slice(0, 12)
})
watch(query, () => {
  index.value = 0
})
watch(
  () => props.title,
  () => {
    open.value = null
    query.value = ''
  }
)
function toggle(which: Popover) {
  open.value = open.value === which ? null : which
}
async function startSearch() {
  open.value = 'search'
  await nextTick()
  searchInput.value?.focus()
}
function choose(item?: SearchResult) {
  if (!item) return
  open.value = null
  query.value = ''
  if (item.kind === 'Page') void router.push({ path: '/', query: { page: item.path } })
  else if (item.kind === 'Section') emit('jump', item.id)
  else if (item.kind === 'Stock') emit('stock', item.row)
  else emit('order', item.row)
}
function step(direction: number) {
  open.value = 'search'
  if (results.value.length)
    index.value = (index.value + direction + results.value.length) % results.value.length
}
function outside(e: PointerEvent) {
  if (!root.value?.contains(e.target as Node)) open.value = null
}
function keyboard(e: KeyboardEvent) {
  if (e.key === 'Escape') open.value = null
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')) {
    e.preventDefault()
    startSearch()
  }
}
function blur(e: FocusEvent) {
  if (e.relatedTarget instanceof Node && !root.value?.contains(e.relatedTarget)) open.value = null
}
onMounted(() => {
  document.addEventListener('pointerdown', outside)
  document.addEventListener('keydown', keyboard)
})
onUnmounted(() => {
  clearTimeout(themeTimer)
  document.removeEventListener('pointerdown', outside)
  document.removeEventListener('keydown', keyboard)
})
</script>

<template>
  <header ref="root" class="topbar" @focusout="blur">
    <div class="mobile-brand">
      <button class="plain-icon" aria-label="Open navigation" @click="emit('nav')">
        <GoodIcon name="abstract-14" :size="22.75" />
      </button>
      <a :href="homeUrl" :aria-label="brand.name + ' home'">
        <picture><source media="(max-width: 440px)" :srcset="homeUrl + brand.iconPath" /><BrandLogo /></picture>
      </a>
    </div>
    <a v-if="headerLogo" :href="homeUrl" class="stacked-brand" :aria-label="brand.name + ' home'"><BrandLogo /></a>
    <div v-else class="page-title">
      <h1>{{ props.title }}</h1>
      <small v-if="subtitle">{{ subtitle }}</small>
      <div v-else class="breadcrumbs">
        <a :href="homeUrl">Home</a
        ><template v-for="crumb in trail" :key="crumb"><i />{{ crumb }}</template>
      </div>
    </div>
    <div class="top-actions">
      <div class="search-wrap" :class="{ 'search-open': open === 'search' }">
        <button class="tool-button mobile-search" aria-label="Search dashboard" @click="startSearch">
          <GoodIcon name="magnifier" :size="22" />
        </button>
        <label class="search-box"
          ><GoodIcon name="magnifier" :size="17.55" /><input
            ref="searchInput"
            v-model="query"
            placeholder="Search..."
            aria-label="Search dashboard"
            role="combobox"
            :aria-expanded="open === 'search'"
            aria-controls="dashboard-results"
            :aria-activedescendant="open === 'search' && searchPanel === 'main' && results.length ? 'result-' + index : undefined"
            @focus="open = 'search'"
            @click="open = 'search'"
            @keydown.down.prevent="step(1)"
            @keydown.up.prevent="step(-1)"
            @keydown.enter.prevent="choose(results[index])"
        /></label>
        <div v-if="open === 'search'" class="flyout search-results">
          <HeaderSearchOptions v-if="searchPanel !== 'main'" :mode="searchPanel" @back="searchPanel='main'" @done="open=null" />
          <template v-else>
          <div class="search-tools"><strong class="fly-heading">{{ query.trim() ? 'Search results' : 'Recently Searched:' }}</strong>
            <button aria-label="Show search preferences" @click="searchPanel='preferences'"><Settings2 :size="16" /></button>
            <button aria-label="Show more search options" @click="searchPanel='advanced'"><SlidersHorizontal :size="16" /></button>
          </div>
          <div id="dashboard-results" role="listbox" aria-label="Search results">
            <button
              v-for="(item, i) in results"
              :key="item.kind === 'Page' ? item.path : item.kind + item.title + item.detail"
              :id="'result-' + i"
              role="option"
              :aria-selected="index === i"
              :class="{ selected: index === i }"
              @click="choose(item)"
              @mouseenter="index = i"
            >
              <component
                :is="
                  item.kind === 'Order' ? ShoppingBag : item.kind === 'Stock' ? Package : ChartNoAxesCombined
                "
                :size="17"
              />
              <span
                ><b>{{ item.title }}</b
                ><small>{{ item.detail }}</small></span
              >
            </button>
          </div>
          <p v-if="!results.length" class="empty-message">No matching sections, orders or products.</p>
          </template>
        </div>
      </div>
      <div class="tool-wrap">
        <button
          class="tool-button apps-button"
          aria-label="Quick links"
          :aria-expanded="open === 'apps'"
          @click="toggle('apps')"
        >
          <GoodIcon name="element-11" :size="22.75" />
        </button>
        <div v-if="open === 'apps'" class="flyout shortcuts rich-menu">
          <div class="menu-cover"><h2>Quick Links</h2><small>25 pending tasks</small></div>
          <div class="quick-grid">
            <a v-for="s in shortcuts" :key="s.path" :href="pageHref(s.path)" @click="open=null">
              <GoodIcon :name="s.icon" :size="34"/><b>{{s.title}}</b><small>{{s.detail}}</small>
            </a>
          </div>
          <a class="menu-footer-link" :href="pageHref('pages/user-profile/activity')" @click="open=null">View All <ChevronRight :size="14"/></a>
        </div>
      </div>
      <button
        class="tool-button chat-button"
        aria-label="Open chat"
        @click="() => {
          open = null
          emit('chat')
        }"
      >
        <GoodIcon name="message-text-2" :size="22.75" />
      </button>
      <div class="tool-wrap" @pointerenter="hoverTheme" @pointerleave="leaveTheme">
        <button
          class="tool-button"
          aria-label="Theme mode"
          :aria-expanded="open === 'theme'"
          @click="desktopHover.matches ? (open = 'theme') : toggle('theme')"
        >
          <GoodIcon :name="prefs.dark ? 'moon' : 'night-day'" :size="22.75" />
        </button>
        <div v-if="open === 'theme'" class="flyout theme-menu">
          <button
            v-for="theme in themes"
            :key="theme.value"
            :class="{ selected: prefs.theme === theme.value }"
            @click="() => {
              prefs.theme = theme.value
              open = null
            }"
          >
            <GoodIcon :name="theme.icon" :size="18" /><span>{{ theme.label }}</span
            ><Check v-if="prefs.theme === theme.value" :size="15" />
          </button>
        </div>
      </div>
      <div class="tool-wrap">
        <button
          class="tool-button notification-button"
          ref="notificationTrigger"
          :aria-label="'Notifications, ' + unread + ' unread'"
          :aria-expanded="open === 'notifications'"
          @click="toggle('notifications')"
        >
          {{ unread }}
        </button>
        <div v-if="open === 'notifications'" class="flyout notification-menu rich-menu">
          <div class="menu-cover notification-cover"><h2>Notifications <small>24 reports</small></h2>
            <div class="notice-tabs" role="tablist" aria-label="Notification sections">
              <button v-for="tab in tabs" :key="tab" role="tab" :aria-selected="notificationTab===tab" @click="notificationTab=tab">{{tab}}</button>
            </div>
          </div>
          <div v-if="notificationTab==='Alerts'" class="notice-list">
            <a v-for="n in notifications" :key="n.title" href="#" @click.prevent="n.read=true">
              <span class="notice-symbol"><Bell :size="18"/></span><span><b>{{n.title}}</b><small>{{n.subtitle}}</small></span><time>{{n.time}}</time>
            </a>
            <button class="text-button read-all" :disabled="!unread" @click="notifications.forEach(n => n.read=true)">Mark all read</button>
          </div>
          <div v-else-if="notificationTab==='Updates'" class="notice-update">
            <h3>Get Pro Access</h3><p>Outlines keep you honest. They stop you from losing direction.</p>
            <button class="primary-btn" @click="open=null; openTemplateDialog('upgrade-plan', undefined, notificationTrigger)">Upgrade</button>
            <img :src="base+'media/sections/illustrations-sketchy-1-1.webp'" alt="" />
          </div>
          <div v-else class="notice-list"><a v-for="[status,name,time] in logs" :key="name" href="#" @click.prevent><em>{{status}}</em><b>{{name}}</b><time>{{time}}</time></a></div>
          <a v-if="notificationTab!=='Updates'" class="menu-footer-link" :href="pageHref('pages/user-profile/activity')" @click="open=null">View All <ChevronRight :size="14"/></a>
        </div>
      </div>
      <a v-if="showProfile" :href="pageHref('account/overview')" class="header-profile"
        ><img :src="base + 'media/avatars/300-1.jpg'" alt="My profile"
      /></a>
    </div>
  </header>
</template>
<style scoped src="./header-menus.css"></style>
