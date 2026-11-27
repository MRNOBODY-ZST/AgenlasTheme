<script setup lang="ts">
import {
  BookOpen,
  Boxes,
  ChartLine,
  LayoutDashboard,
  Layers,
  MousePointer2,
  Settings2,
  Table,
  FileClock,
} from '@lucide/vue'
import { guideUrl, pageHref } from '../navigation'
import { homeUrl } from '../brand'
defineProps<{ path: string }>()
const topics = [
  {
    title: 'Quick Installation',
    summary: 'Install the dependencies and start the Vue development server.',
    path: 'help/documentation',
    icon: BookOpen,
  },
  {
    title: 'Layout Builder',
    summary: 'Explore the available layout settings.',
    path: 'layout-builder',
    icon: LayoutDashboard,
  },
  {
    title: 'Charts',
    summary: 'Inspect the sales curves, daily bars and earnings ring.',
    path: 'dashboards/ecommerce',
    icon: ChartLine,
  },
  {
    title: 'Forms',
    summary: 'Try the product form, category picker and validation.',
    path: 'apps/ecommerce/catalog/add-product',
    icon: MousePointer2,
  },
  {
    title: 'Data Tables',
    summary: 'Search, sort and paginate the product catalog.',
    path: 'apps/ecommerce/catalog/products',
    icon: Table,
  },
  {
    title: 'Utilities',
    summary: 'Try a project wizard and local dialogs.',
    path: 'utilities/wizards/create-project',
    icon: Layers,
  },
]
</script>
<template>
  <section class="panel local-manual">
    <template v-if="path === 'help/documentation'"
      ><BookOpen />
      <h2>Documentation</h2>
      <p>
        Agenlas Lab dashboard template for Vue. The Chinese manual includes installation, data contracts, page
        navigation and deployment.
      </p>
      <div class="guide-downloads">
        <a class="primary-btn" :href="homeUrl + 'README.md'" download>下载中文 README</a>
        <a :href="guideUrl" download>Word 使用手册</a>
        <a :href="homeUrl + 'docs/PAGES.md'" download>页面目录</a>
      </div>
      <h3>Quick Installation</h3>
      <pre>
npm ci
npm run dev</pre
      >
      <h3>Production build</h3>
      <pre>
npm run build
npm run preview</pre
      >
    </template>
    <template v-else-if="path === 'help/components'"
      ><Boxes />
      <h2>Components</h2>
      <div class="topic-grid">
        <a v-for="t in topics" :key="t.title" :href="pageHref(t.path)"
          ><component :is="t.icon" :size="21" /><strong>{{ t.title }}</strong
          ><span>{{ t.summary }}</span></a
        >
      </div></template
    >
    <template v-else
      ><FileClock />
      <h2>Template changelog</h2>
      <h3>Local pages and chart interactions</h3>
      <ul>
        <li>Dashboard, account, application and utility routes open in the local workspace.</li>
        <li>Sales tooltips show the selected amount, date marker and crosshair.</li>
        <li>Navigation icons preserve the positioning of both layers.</li>
      </ul>
      <h3>eCommerce dashboard</h3>
      <p>Sales, orders, deliveries, stock reports, color modes and CSV exports.</p>
      <a class="primary-btn" :href="pageHref('help/documentation')">Documentation</a></template
    >
  </section>
</template>
<style scoped>
.local-manual {
  padding: 32px;
  max-width: 1100px;
  line-height: 1.65;
}
.local-manual > svg {
  color: var(--focus);
}
.guide-downloads {
  display: flex;
  align-items: center;
  gap: 10px 18px;
  flex-wrap: wrap;
}
.guide-downloads a:not(.primary-btn) {
  text-decoration: underline;
  text-underline-offset: 3px;
}
h2 {
  font-size: 25px;
  margin: 6px 0 14px;
}
h3 {
  margin: 24px 0 6px;
  font-size: 17px;
}
p {
  max-width: 70ch;
  color: var(--muted);
  margin: 0 0 15px;
}
pre {
  max-width: 100%;
  overflow: auto;
  padding: 14px 20px;
  border-radius: 8px;
  background: var(--soft);
}
.topic-grid {
  margin-top: 20px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(210px, 100%), 1fr));
  gap: 17px;
}
.topic-grid a {
  padding: 17px;
  display: grid;
  gap: 6px;
  border: 1px dashed var(--border);
  border-radius: 8px;
}
.topic-grid a:hover {
  border-color: var(--primary);
}
.topic-grid svg,
.topic-grid span {
  color: var(--muted);
}
</style>
