<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import {
  ArrowUpRight,
  Blocks,
  BookOpen,
  ChartLine,
  ChevronDown,
  Code2,
  Columns3,
  Download,
  FileCode2,
  FileText,
  Layers3,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  X,
} from '@lucide/vue'
import BrandLogo from '../components/BrandLogo.vue'
import { guideUrl, pageHref } from '../navigation'
import { homeUrl } from '../brand'
import { usePreferencesStore } from '../stores/preferences'
import { useRoute } from 'vue-router'

const props = defineProps<{ path: string }>()
const prefs = usePreferencesStore()
const route = useRoute()
const overview = 'help/documentation'
const components = 'help/components'
const changelog = 'help/changelog'
const utilitySections = [
  {
    id: 'theme-colors',
    title: 'Theme Colors',
    text: 'Use the template’s semantic colors for surfaces, text, chart series and interaction states.',
    code: 'color: var(--text);\nbackground: var(--card);\nborder-color: var(--border);',
  },
  {
    id: 'spacing',
    title: 'Spacing',
    text: 'The root font size is 13px. Card gutters and sidebar spacing follow the same rem scale.',
    code: 'gap: var(--gap);\npadding: 1.5rem 2rem;',
  },
  {
    id: 'font-sizes',
    title: 'Font Sizes',
    text: 'Inter is bundled with the template. Weights from 100 to 900 are available locally.',
    code: 'font: 600 1.35rem/1.2 Inter, sans-serif;',
  },
  {
    id: 'charts',
    title: 'Charts',
    text: 'Open the sales chart to try pointer tracking, the date marker and keyboard navigation.',
    page: 'dashboards/ecommerce',
  },
  {
    id: 'tables',
    title: 'Data Tables',
    text: 'The product catalog demonstrates sorting, filtering and pagination.',
    page: 'apps/ecommerce/catalog/products',
  },
  {
    id: 'forms',
    title: 'Forms',
    text: 'The product editor brings together category selection, pricing and form validation.',
    page: 'apps/ecommerce/catalog/add-product',
  },
]
const topics = [
  {
    title: 'Quick Installation',
    text: 'Install the project dependencies, run the development server and prepare a production build.',
    icon: Settings,
    color: 'violet',
    path: overview,
    id: 'quick-setup',
  },
  {
    title: 'Layout Builder',
    text: 'Preview sidebar and header layouts and choose how the navigation fits your workspace.',
    icon: Layers3,
    color: 'green',
    path: 'layout-builder',
  },
  {
    title: 'Extended Utility Classes',
    text: 'Explore the colors, spacing and type scale used throughout the template.',
    icon: Code2,
    color: 'blue',
    path: components,
  },
  {
    title: 'Dashboard Components',
    text: 'See how sales charts, product tables and customer cards work together.',
    icon: Blocks,
    color: 'orange',
    path: 'dashboards/ecommerce',
  },
  {
    title: 'Application Pages',
    text: 'Explore the local catalog, customer management and order workflows.',
    icon: Columns3,
    color: 'green',
    path: 'apps/ecommerce/catalog/products',
  },
  {
    title: 'Chart Interactions',
    text: 'Try the interactive charts on the default dashboard.',
    icon: ChartLine,
    color: 'violet',
    path: 'index',
  },
]
const groups = [
  {
    title: 'Getting Started',
    items: [
      { title: 'Overview', path: overview },
      { title: 'Quick Setup', path: overview, id: 'quick-setup' },
      { title: 'Build Assets', path: overview, id: 'build-assets' },
      { title: 'File Structure', path: overview, id: 'file-structure' },
      { title: 'Layout Builder', path: 'layout-builder' },
      { title: 'Changelog', path: changelog },
    ],
  },
  {
    title: 'Base',
    items: [
      { title: 'Utilities', path: components },
      ...utilitySections.map((s) => ({ title: s.title, path: components, id: s.id })),
    ],
  },
  {
    title: 'Applications',
    items: [
      { title: 'eCommerce', path: 'dashboards/ecommerce' },
      { title: 'Calendar', path: 'apps/calendar' },
      { title: 'Account', path: 'account/overview' },
    ],
  },
]
const downloads = [
  { title: '中文使用指南', file: 'README.md', href: homeUrl + 'README.md' },
  { title: 'Word 使用手册', file: 'Word document', href: guideUrl },
  { title: '页面目录', file: 'PAGES.md', href: homeUrl + 'docs/PAGES.md' },
]
const title = computed(() =>
  props.path === overview ? 'Overview' : props.path === components ? 'Utilities' : 'Changelog',
)
const drawer = ref(false),
  toolkit = ref(false),
  query = ref(''),
  searching = ref(false)
const results = computed(() =>
  groups
    .flatMap((g) => g.items)
    .filter((i) => i.title.toLowerCase().includes(query.value.trim().toLowerCase())),
)
const links = (path: string, id?: string) => pageHref(path) + (id ? '#' + id : '')
function closeMenus() {
  drawer.value = toolkit.value = searching.value = false
}
function scrollAnchor() {
  const id = decodeURIComponent(location.hash.slice(1))
  if (id) nextTick(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }))
}
function escape(e: KeyboardEvent) {
  if (e.key === 'Escape') closeMenus()
}
function leaveSearch(e: FocusEvent) {
  if (!(e.currentTarget instanceof HTMLElement) || !e.currentTarget.contains(e.relatedTarget as Node | null))
    searching.value = false
}
function chooseResult(e: KeyboardEvent) {
  if (e.currentTarget instanceof HTMLElement)
    e.currentTarget.closest('.manual-search')?.querySelector<HTMLAnchorElement>('.manual-results a')?.click()
}
watch(
  () => route.fullPath,
  () => {
    closeMenus()
    scrollAnchor()
  },
  { flush: 'post' },
)
onMounted(() => {
  scrollAnchor()
  window.addEventListener('hashchange', scrollAnchor)
  window.addEventListener('keydown', escape)
})
onUnmounted(() => {
  window.removeEventListener('hashchange', scrollAnchor)
  window.removeEventListener('keydown', escape)
})
</script>
<template>
  <div class="manual">
    <a href="#dashboard-content" class="skip-nav">Skip to documentation</a>
    <button v-if="drawer" class="manual-scrim" aria-label="Close navigation" @click="drawer = false" />
    <aside class="manual-aside" :class="{ shown: drawer }">
      <div class="manual-brand">
        <a :href="homeUrl" aria-label="Agenlas Lab home"><BrandLogo /></a
        ><button class="manual-close" aria-label="Close navigation" @click="drawer = false">
          <X :size="18" />
        </button>
      </div>
      <div class="manual-scroll">
        <button class="manual-stack" :aria-expanded="toolkit" @click="toolkit = !toolkit">
          <FileCode2 :size="21" />Vue<ChevronDown :size="14" />
        </button>
        <div v-if="toolkit" class="manual-stack-menu">
          <a :href="pageHref('index')">Dashboard preview <ArrowUpRight :size="13" /></a
          ><a :href="homeUrl">Landing page <ArrowUpRight :size="13" /></a>
        </div>
        <nav aria-label="Documentation">
          <section v-for="group in groups" :key="group.title">
            <h2>{{ group.title }}</h2>
            <a
              v-for="item in group.items"
              :key="item.title"
              :href="links(item.path, item.id)"
              :class="{ active: path === item.path && !item.id }"
              @click="closeMenus"
              >{{ item.title }}<small v-if="item.path === changelog">v1.1.4</small></a
            >
          </section>
        </nav>
      </div>
    </aside>
    <div class="manual-workspace">
      <header class="manual-header">
        <div class="manual-header-inner">
          <button class="manual-toggle" aria-label="Open documentation navigation" @click="drawer = true">
            <Menu :size="20" />
          </button>
          <strong>Documentation</strong><small>Vue 3</small>
          <div class="manual-trail"><a :href="homeUrl">Home</a><i />{{ title }}</div>
          <div class="manual-search" @focusout="leaveSearch">
            <label
              ><Search :size="15" /><input
                v-model="query"
                aria-label="Search documentation"
                placeholder="Search..."
                @focus="searching = true"
                @keydown.enter="chooseResult"
            /></label>
            <div v-if="searching" class="manual-results">
              <a
                v-for="i in results"
                :key="i.title"
                :href="links(i.path, i.id)"
                @click="closeMenus"
                >{{ i.title }}</a
              >
              <p v-if="!results.length">No matching topics</p>
            </div>
          </div>
          <a class="manual-preview" :href="pageHref('index')">Preview</a>
          <button
            class="manual-theme"
            aria-label="Toggle theme"
            @click="prefs.theme = prefs.dark ? 'light' : 'dark'"
          >
            <component :is="prefs.dark ? Moon : Sun" :size="18" />
          </button>
        </div>
      </header>
      <div class="manual-layout">
        <main id="dashboard-content" tabindex="-1" class="local-manual manual-sheet">
          <template v-if="path === overview">
            <div class="manual-intro">
              <h1>Rapidly build modern web apps with <span>Agenlas</span></h1>
              <p>
                A <b>Vue 3</b> dashboard template with a shared design system, responsive layouts and
                interactive <b>components</b>.
              </p>
            </div>
            <div class="manual-topics">
              <a
                v-for="t in topics"
                :key="t.title"
                :href="links(t.path, t.id)"
                @click="$nextTick(scrollAnchor)"
                ><span :class="['topic-icon', t.color]"><component :is="t.icon" :size="26" /></span>
                <h2>{{ t.title }}</h2>
                <p>{{ t.text }}</p></a
              >
            </div>
            <section id="quick-setup" class="manual-section">
              <h2>Quick Setup</h2>
              <p>
                From the project directory, install the locked dependencies with Node.js 22.12 or later and
                start Vite.
              </p>
              <pre>npm ci\nnpm run dev</pre>
            </section>
            <section id="build-assets" class="manual-section">
              <h2>Build Assets</h2>
              <pre>npm run build\nnpm run preview</pre>
            </section>
            <section id="file-structure" class="manual-section">
              <h2>File Structure</h2>
              <pre>
src/components/     Shared interface components\nsrc/pages/          Dashboard and application pages\nsrc/stores/         Pinia state\npublic/             Local media, fixtures and guides</pre
              >
            </section>
          </template>
          <template v-else-if="path === components"
            ><h1>Overview</h1>
            <p class="manual-lead">
              Explore the visual foundations and reusable components of the Vue template.
            </p>
            <section v-for="s in utilitySections" :id="s.id" :key="s.id" class="manual-section">
              <h2>{{ s.title }}</h2>
              <p>{{ s.text }}</p>
              <div v-if="s.id === 'theme-colors'" class="manual-swatches">
                <span
                  v-for="v in ['--primary', '--lime', '--danger', '--sidebar', '--text']"
                  :key="v"
                  :style="{ background: 'var(' + v + ')' }"
                  :title="v"
                />
              </div>
              <pre v-if="s.code">{{ s.code }}</pre>
              <a v-if="s.page" class="manual-inline-link" :href="pageHref(s.page)"
                >Open example <ArrowUpRight :size="14"
              /></a>
            </section>
          </template>
          <template v-else
            ><h1>Template changelog</h1>
            <section class="manual-section">
              <h2>AgenlasTheme</h2>
              <h3>Layout and components</h3>
              <ul>
                <li>Local dashboard, application, account and utility pages with shareable routes.</li>
                <li>Responsive documentation, theme switching and downloadable guides.</li>
                <li>Sales charts with keyboard navigation, date markers and animated hover tracking.</li>
              </ul>
            </section>
            <section class="manual-section">
              <h2>Good v1.1.4</h2>
              <h3>Design reference</h3>
              <p>
                The original template update introduced Bootstrap 5.3.3 and revised its documentation.
                AgenlasTheme implements these page designs in Vue.
              </p>
            </section></template
          >
        </main>
        <aside class="manual-resources" aria-label="Downloadable resources">
          <h2><BookOpen :size="19" />Template guides</h2>
          <a v-for="d in downloads" :key="d.href" :href="d.href" download
            ><FileText :size="19" /><span
              >{{ d.title }}<small>{{ d.file }}</small></span
            ><Download :size="15"
          /></a>
        </aside>
      </div>
    </div>
  </div>
</template>
<style scoped src="./manual.css"></style>
