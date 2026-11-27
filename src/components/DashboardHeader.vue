<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, nextTick, watch } from 'vue'
import { LayoutGrid, Check, ArrowUpRight, Package, ShoppingBag, ChartNoAxesCombined, Bell } from '@lucide/vue'
import { brand, homeUrl } from '../brand'
import BrandLogo from './BrandLogo.vue'
import GoodIcon from './GoodIcon.vue'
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
const props = defineProps<{ title: string; trail: string[]; headerLogo?: boolean; subtitle?: string }>()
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
const root = ref<HTMLElement>(),
  searchInput = ref<HTMLInputElement>()
const open = ref<Popover | null>(null),
  query = ref(''),
  index = ref(0)
const base = import.meta.env.BASE_URL
const themes: { value: Theme; label: string; icon: ShellGlyph }[] = [
  { value: 'light', label: 'Light', icon: 'night-day' },
  { value: 'dark', label: 'Dark', icon: 'moon' },
  { value: 'system', label: 'System', icon: 'screen' },
]
const notifications = ref([
  {
    title: 'Pending orders',
    subtitle: 'Review orders awaiting confirmation',
    id: 'product-orders',
    read: false,
  },
  { title: 'Low stock', subtitle: 'Check the latest stock report', id: 'stock-report', read: false },
  { title: 'Product deliveries', subtitle: 'Review shipment updates', id: 'product-delivery', read: false },
])
const unread = computed(() => notifications.value.filter((item) => !item.read).length)
const results = computed<SearchResult[]>(() => {
  const term = query.value.trim().toLowerCase()
  const items: SearchResult[] = sections.map((s) => ({
    kind: 'Section',
    title: s.title,
    detail: 'Dashboard',
    id: s.id,
  }))
  if (!term) return items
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
function jump(id: string) {
  open.value = null
  emit('jump', id)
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
  document.removeEventListener('pointerdown', outside)
  document.removeEventListener('keydown', keyboard)
})
</script>

<template>
  <header ref="root" class="topbar" @focusout="blur">
    <div class="mobile-brand">
      <button class="plain-icon" aria-label="Open navigation" @click="emit('nav')">
        <GoodIcon name="abstract-14" :size="23" />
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
          ><GoodIcon name="magnifier" :size="18" /><input
            ref="searchInput"
            v-model="query"
            placeholder="Search..."
            aria-label="Search dashboard"
            role="combobox"
            :aria-expanded="open === 'search'"
            aria-controls="dashboard-results"
            :aria-activedescendant="open === 'search' && results.length ? 'result-' + index : undefined"
            @focus="open = 'search'"
            @click="open = 'search'"
            @keydown.down.prevent="step(1)"
            @keydown.up.prevent="step(-1)"
            @keydown.enter.prevent="choose(results[index])"
        /></label>
        <div v-if="open === 'search'" class="flyout search-results">
          <strong class="fly-heading">{{ query.trim() ? 'Search results' : 'Dashboard sections' }}</strong>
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
        </div>
      </div>
      <div class="tool-wrap">
        <button
          class="tool-button apps-button"
          aria-label="Quick links"
          :aria-expanded="open === 'apps'"
          @click="toggle('apps')"
        >
          <GoodIcon name="element-11" :size="23" />
        </button>
        <div v-if="open === 'apps'" class="flyout shortcuts">
          <strong class="fly-heading">Quick links</strong>
          <button v-for="s in sections.slice(2)" :key="s.id" @click="jump(s.id)">
            <LayoutGrid :size="16" /><span>{{ s.title }}</span
            ><ArrowUpRight :size="14" />
          </button>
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
        <GoodIcon name="message-text-2" :size="23" />
      </button>
      <div class="tool-wrap">
        <button
          class="tool-button"
          aria-label="Theme mode"
          :aria-expanded="open === 'theme'"
          @click="toggle('theme')"
        >
          <GoodIcon :name="prefs.dark ? 'moon' : 'night-day'" :size="23" />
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
          :aria-label="'Notifications, ' + unread + ' unread'"
          :aria-expanded="open === 'notifications'"
          @click="toggle('notifications')"
        >
          {{ unread }}
        </button>
        <div v-if="open === 'notifications'" class="flyout notification-menu">
          <div class="fly-title">
            <strong>Notifications</strong
            ><button
              class="text-button"
              :disabled="!unread"
              @click="notifications.forEach((n) => (n.read = true))"
            >
              Mark all read
            </button>
          </div>
          <button
            v-for="n in notifications"
            :key="n.id"
            :class="{ 'already-read': n.read }"
            @click="() => {
              n.read = true
              jump(n.id)
            }"
          >
            <Bell :size="17" /><span
              ><b>{{ n.title }}</b
              ><small>{{ n.subtitle }}</small></span
            ><i v-if="!n.read" class="unread-dot" />
          </button>
        </div>
      </div>
      <a v-if="headerLogo" :href="pageHref('account/overview')" class="header-profile"
        ><img :src="base + 'media/avatars/300-1.jpg'" alt="My profile"
      /></a>
    </div>
  </header>
</template>
