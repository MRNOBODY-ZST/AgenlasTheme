<script setup lang="ts">
import { ref, computed, defineAsyncComponent, onMounted, onUnmounted, nextTick, watch } from 'vue'
import {
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  Boxes,
  History,
  Headphones,
  LayoutPanelLeft,
  MessageSquare,
  Monitor,
  Moon,
  PanelLeftClose,
  Send,
  Sun,
} from '@lucide/vue'
import { brand, homeUrl } from './brand'
import LayoutMenu from './components/LayoutMenu.vue'
import LayoutRail from './components/LayoutRail.vue'
import { LayoutGrid, List } from '@lucide/vue'
import SidebarNav from './components/SidebarNav.vue'
import DashboardHeader from './components/DashboardHeader.vue'
import OverviewCards from './components/OverviewCards.vue'
import CommerceBoard from './components/CommerceBoard.vue'
import ShellDialog from './components/ShellDialog.vue'
import { dismissTemplateDialog, openTemplateDialog, templateDialog } from './components/templateDialog'
import { useDashboardStore } from './stores/dashboard'
import { useCommerceStore } from './stores/commerce'
import { usePreferencesStore, type Theme } from './stores/preferences'
import { support, purchase, pageIndex, pageHref } from './navigation'
import { useRoute, useRouter } from 'vue-router'
import { sectionTitles } from './pages/sections/titles'
import appTitles from './pages/apps/titles.json'
const LandingPage = defineAsyncComponent(() => import('./pages/dashboards/LandingPage.vue'))
const DashboardPage = defineAsyncComponent(() => import('./pages/dashboards/DashboardPage.vue'))
const SectionPage = defineAsyncComponent(() => import('./pages/sections/SectionPage.vue'))
const ConversationPage = defineAsyncComponent(() => import('./pages/apps/ConversationPage.vue'))
const MailboxPage = defineAsyncComponent(() => import('./pages/apps/MailboxPage.vue'))
const AppsPage = defineAsyncComponent(() => import('./pages/apps/AppsPage.vue'))
const HelpPage = defineAsyncComponent(() => import('./pages/HelpPage.vue'))
const route = useRoute(),
  router = useRouter()
const ecommerce = 'dashboards/ecommerce'
const current = computed(() => String(route.query.page || 'landing').replace(/\/+$/, ''))
const appsPageKey = computed(() => {
  const { modal: _modal, ...query } = route.query
  return router.resolve({ path: route.path, query, hash: route.hash }).fullPath
})
const isEcom = computed(() => current.value === ecommerce)
const isLayout = computed(() => current.value.startsWith('layouts/'))
const singleColumn = ref(false),
  sortBy = ref('Latest')
const expandMini = ref(false)
const isCompact = computed(() => prefs.compact || (current.value === 'layouts/mini-sidebar' && !expandMini.value))
function expandSidebar() { prefs.compact = false; expandMini.value = true }
const nonSidebar = computed(() => ['layouts/light-header', 'layouts/dark-header'].includes(current.value))
const hasRail = computed(() => ['layouts/mini-sidebar', 'layouts/overlay'].includes(current.value))
const standalone = computed(() => current.value === 'landing' || current.value.startsWith('authentication/') || current.value.startsWith('help/'))
const pageType = computed(() =>
  current.value.startsWith('apps/')
    ? 'apps'
    : current.value.startsWith('help/')
      ? 'help'
      : isLayout.value || current.value === 'index' || current.value.startsWith('dashboards/')
        ? 'dashboard'
        : 'section'
)
const menuEntry = computed(() => pageIndex.get(current.value))
const titles: Record<string, string> = {
  ...appTitles,
  ...sectionTitles,
  index: 'Dashboard',
  ...Object.fromEntries(
    ['Projects', 'Marketing', 'Social', 'Bidding', 'Online Courses', 'Logistics'].map((n) => [
      'dashboards/' + n.toLowerCase().replace(' ', '-'),
      n + ' Dashboard',
    ])
  ),
  [ecommerce]: 'eCommerce Dashboard',
}
const pageTitle = computed(() =>
  isLayout.value ? 'Dashboard' : titles[current.value] || menuEntry.value?.name || 'Page not found'
)
const trail = computed(() => (menuEntry.value?.trail.length ? menuEntry.value.trail : ['Dashboards']))
watch(pageTitle, (t) => (document.title = current.value === 'landing' ? brand.name : t + ' · ' + brand.name), { immediate: true })

type Panel = 'layout' | 'project' | 'profile' | 'chat' | 'help'
const base = import.meta.env.BASE_URL
const metrics = useDashboardStore(),
  commerce = useCommerceStore(),
  prefs = usePreferencesStore()
const board = ref<InstanceType<typeof CommerceBoard>>()
const mobileOpen = ref(false),
  panel = ref<Exclude<Panel, 'project'> | null>(null)
const showTop = ref(false),
  chatDraft = ref(''),
  chatBody = ref<HTMLElement>()
const messages = ref<{ from: string; text: string }[]>([
  { from: 'Melody Macy', text: 'Hi Paul! The latest order and stock reports are ready to review.' },
])
const panelNames = {
  layout: 'Layout settings',
  profile: 'User profile',
  chat: 'Messages',
  help: 'Learn & Get Inspired',
}
const options: { name: Theme; icon: typeof Sun }[] = [
  { name: 'light', icon: Sun },
  { name: 'dark', icon: Moon },
  { name: 'system', icon: Monitor },
]
const failure = computed(() => [metrics.error, commerce.error].filter(Boolean).join(' '))
const ready = computed(() => !!metrics.metrics && !!commerce.data)
function load() {
  return Promise.all([metrics.load(), commerce.load()])
}
function open(name: Panel) {
  const navTrigger = mobileOpen.value ? document.querySelector<HTMLButtonElement>('[aria-label="Open navigation"]') : null
  mobileOpen.value = false
  if (name === 'project') {
    panel.value = null
    openTemplateDialog('create-project', undefined, navTrigger)
  } else {
    panel.value = name
  }
}
async function jump(id: string, update = true) {
  if (!isEcom.value) {
    await router.push({ path: '/', query: { page: ecommerce }, hash: '#' + id })
    await nextTick()
  }
  mobileOpen.value = false
  if (id === 'overview') window.scrollTo({ top: 0, behavior: 'instant' })
  else document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' })
  if (update && location.hash !== '#' + id)
    void router.push({ path: '/', query: route.query, hash: '#' + id })
}
function restoreScroll() {
  if (!isEcom.value) return
  const id = location.hash.slice(1)
  if (id && document.getElementById(id)) jump(id, false)
  else if (!id) window.scrollTo({ top: 0, behavior: 'instant' })
}
async function sendMessage() {
  const value = chatDraft.value.trim()
  if (!value) return
  messages.value.push({ from: 'You', text: value })
  chatDraft.value = ''
  await nextTick()
  chatBody.value?.scrollTo({ top: chatBody.value.scrollHeight })
}
async function showSearchDetail(type: 'order' | 'stock', row: unknown) {
  if (!isEcom.value) await router.push({ path: '/', query: { page: ecommerce } })
  await nextTick()
  if (type === 'order') board.value?.openOrder(row as import('./types/commerce').ProductOrder)
  else board.value?.openStock(row as import('./types/commerce').StockItem)
}
function applyDashboardSort() {
  const labels: Record<string, string> = {
    'In Progress': 'Pending',
    Done: 'Completed',
    Latest: 'All Campaigns',
  }
  const trigger = Array.from(document.querySelectorAll<HTMLButtonElement>('.rd-dashboard button')).find((b) =>
    b.textContent?.trim().startsWith(labels[sortBy.value])
  )
  trigger?.click()
}
function windowScrollTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
function trackScroll() {
  showTop.value = window.scrollY > 420
}
watch(mobileOpen, (open) => {
  document.body.classList.toggle('navigation-open', open)
})
watch(current, () => {
  expandMini.value = false
  mobileOpen.value = false
  panel.value = null
  templateDialog.value = undefined
})
watch(
  () => route.hash,
  async () => {
    await nextTick()
    if (route.hash) restoreScroll()
  }
)
watch(current, async () => {
  if (standalone.value) return
  await Promise.all([
    isEcom.value && !metrics.metrics ? metrics.load() : undefined,
    !commerce.data ? commerce.load() : undefined,
  ])
  await nextTick()
  if (ready.value && location.hash) restoreScroll()
}, { immediate: true })
onMounted(() => {
  window.addEventListener('scroll', trackScroll, { passive: true })
  window.addEventListener('hashchange', restoreScroll)
})
onUnmounted(() => {
  window.removeEventListener('scroll', trackScroll)
  window.removeEventListener('hashchange', restoreScroll)
  document.body.classList.remove('navigation-open')
})
</script>

<template>
  <LandingPage v-if="current === 'landing'" />
  <HelpPage v-else-if="pageType === 'help' && menuEntry" :path="current" />
  <SectionPage v-else-if="standalone && pageType !== 'help'" :key="current" :path="current" />
  <div
    v-else
    class="app-shell"
    :class="[
      {
        'is-compact': isCompact,
        'header-layout': nonSidebar,
        'row-widgets': nonSidebar && singleColumn,
      },
      isLayout ? current.split('/')[1] : '',
    ]"
  >
    <a class="skip-nav" href="#dashboard-content">Skip to dashboard</a>
    <LayoutRail v-if="hasRail" />
    <SidebarNav
      :compact="isCompact"
      @expand="expandSidebar"
      :current="current"
      :mobile-open="mobileOpen"
      @close="mobileOpen = false"
      @open="open"
      @jump="jump"
    />
    <div class="workspace" :inert="mobileOpen">
      <div class="content-width">
        <DashboardHeader
          :header-logo="nonSidebar"
          :show-profile="nonSidebar || hasRail"
          :subtitle="
            isLayout
              ? current === 'layouts/overlay'
                ? 'Create a store with #YDR-124-346 code'
                : 'You’ve got 24 New Sales'
              : undefined
          "
          :title="isLayout ? 'Dashbaord' : pageTitle"
          :trail="trail"
          @nav="mobileOpen = true"
          @chat="open('chat')"
          @jump="jump"
          @order="showSearchDetail('order', $event)"
          @stock="showSearchDetail('stock', $event)"
        />
        <LayoutMenu v-if="nonSidebar" />
        <main id="dashboard-content" tabindex="-1" :aria-busy="metrics.loading || commerce.loading">
          <div class="mobile-title">
            <h1>{{ pageTitle }}</h1>
            <div class="breadcrumbs">
              <a :href="homeUrl">Home</a
              ><template v-for="crumb in trail" :key="crumb"><i />{{ crumb }}</template>
            </div>
          </div>
          <div v-if="nonSidebar" class="layout-page-tools">
            <div>
              <h1>Dashbaord</h1>
              <span>You’ve got 24 New Sales</span>
            </div>
            <label
              >Sort By:
              <select v-model="sortBy" @change="applyDashboardSort">
                <option>Latest</option>
                <option>In Progress</option>
                <option>Done</option>
              </select></label
            ><button
              aria-label="Enable grid view"
              :aria-pressed="!singleColumn"
              @click="singleColumn = false"
            >
              <LayoutGrid :size="16" /></button
            ><button aria-label="Enable row view" :aria-pressed="singleColumn" @click="singleColumn = true">
              <List :size="16" />
            </button>
          </div>
          <section v-if="!menuEntry" class="panel load-state">
            <h2>Page not found</h2>
            <a :href="pageHref(ecommerce)">Return to eCommerce Dashboard</a>
          </section>
          <DashboardPage
            v-else-if="!isEcom && pageType === 'dashboard'"
            :key="current"
            :path="isLayout ? 'index' : current"
          />
          <ConversationPage v-else-if="current.startsWith('apps/chat/')" :path="current" />
          <MailboxPage v-else-if="current.startsWith('apps/inbox/')" :path="current" />
          <AppsPage v-else-if="pageType === 'apps'" :key="appsPageKey" :path="current" />
          <SectionPage v-else-if="!isEcom" :key="current" :path="current" />
          <div v-else-if="failure" class="panel load-state" role="alert">
            <h2>Dashboard unavailable</h2>
            <p>{{ failure }}</p>
            <button class="primary-btn" @click="load">Try again</button>
          </div>
          <template v-else-if="metrics.metrics && commerce.data">
            <OverviewCards :metrics="metrics.metrics" />
            <CommerceBoard ref="board" :metrics="metrics.metrics" />
          </template>
          <div v-else class="loading-grid" aria-label="Loading dashboard">
            <div v-for="n in 4" :key="n" class="panel skeleton"><i /><i /></div>
          </div>
        </main>
      </div>
      <div class="edge-tools">
        <button @click="open('help')">Help</button
        ><a :href="purchase" target="_blank" rel="noopener noreferrer">Buy now</a>
      </div>
      <button
        v-show="showTop"
        class="scroll-top"
        title="Back to top"
        aria-label="Back to top"
        @click="windowScrollTop"
      >
        <ArrowUp :size="17" />
      </button>
    </div>
    <SectionPage
      v-if="templateDialog"
      :key="templateDialog.name"
      path=""
      :dialog-name="templateDialog.name"
      @submitted="templateDialog?.onSubmit?.($event)"
      @dismiss="dismissTemplateDialog"
    />
    <ShellDialog
      v-if="panel"
      :key="panel"
      :title="panelNames[panel]"
      :class="{ 'help-drawer': panel === 'help' }"
      :drawer="panel === 'help' || panel === 'chat'"
      @close="panel = null"
    >
      <div v-if="panel === 'layout'" class="layout-settings">
        <strong>Appearance</strong>
        <div class="theme-choices">
          <button
            v-for="t in options"
            :key="t.name"
            :class="{ chosen: prefs.theme === t.name }"
            :aria-pressed="prefs.theme === t.name"
            @click="prefs.theme = t.name"
          >
            <component :is="t.icon" :size="20" />{{ t.name }}
          </button>
        </div>
        <label class="compact-choice"
          ><PanelLeftClose :size="20" /><span>Minimized sidebar</span
          ><input type="checkbox" v-model="prefs.compact"
        /></label>
      </div>
      <div v-else-if="panel === 'profile'" class="profile-details">
        <img :src="base + 'media/avatars/300-1.jpg'" alt="Paul Melone" />
        <h3>Paul Melone</h3>
        <p>Python Dev</p>
        <div>
          <span>Current project</span><strong>{{ prefs.project || 'Select Project' }}</strong>
        </div>
        <div>
          <span>Appearance</span><strong>{{ prefs.theme }}</strong>
        </div>
      </div>
      <template v-else-if="panel === 'help'">
        <div class="help-intro">
          <Headphones :size="26" />
          <h3>Support at <a :href="support">devs.keenthemes.com</a></h3>
          <p>Join our developers community to find answer to your question and help others.</p>
          <div class="help-actions"><a href="https://keenthemes.com/licensing">FAQs</a><a :href="support" class="primary-btn">Get Support</a></div>
        </div>
        <a class="help-link" :href="pageHref('help/documentation')"
          ><BookOpen /><span><strong>Documentation</strong><small>Guides, examples and the downloadable template manual.</small></span
          ><ArrowUpRight :size="17"
        /></a>
        <a class="help-link" :href="pageHref('help/components')"
          ><Boxes /><span
            ><strong>Plugins &amp; Components</strong><small>Browse the Good component reference</small></span
          ><ArrowUpRight :size="17"
        /></a>
        <a class="help-link" :href="pageHref('layout-builder')">
          <LayoutPanelLeft /><span
            ><strong>Layout Builder</strong><small>Build your layout and preview it.</small></span
          ><ArrowUpRight :size="17" />
        </a>
        <a class="help-link" :href="pageHref('help/changelog')"><History /><span><strong>What's New ?</strong><small>Latest features and improvements.</small></span><ArrowUpRight :size="17" /></a>
      </template>
      <div v-else-if="panel === 'chat'" class="conversation">
        <div class="conversation-person">
          <img :src="base + 'media/avatars/300-2.jpg'" alt="" />
          <div><strong>Melody Macy</strong><small>Demo conversation</small></div>
          <MessageSquare :size="18" />
        </div>
        <div ref="chatBody" class="message-list" role="log" aria-live="polite">
          <div v-for="(m, i) in messages" :key="i" :class="{ 'own-message': m.from === 'You' }">
            <small>{{ m.from }}</small>
            <p>{{ m.text }}</p>
          </div>
        </div>
        <form @submit.prevent="sendMessage">
          <label class="sr-only" for="compose">Message</label
          ><input id="compose" v-model="chatDraft" maxlength="2000" placeholder="Type a message..." /><button
            class="primary-btn"
            aria-label="Send message"
            :disabled="!chatDraft.trim()"
          >
            <Send :size="17" />
          </button>
        </form>
      </div>
    </ShellDialog>
  </div>
</template>
