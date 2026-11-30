<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue'
import WidgetActionMenu from '../WidgetActionMenu.vue'
import type { ProductCategory, RecentItem } from '../../types/commerce'
import { media, money, productLink } from './presentation'

const props = defineProps<{ categories: ProductCategory[]; items: RecentItem[] }>()
const emit = defineEmits<{ create: [] }>()
const selected = ref('')
const tabs = useTemplateRef<HTMLButtonElement[]>('tabs')
watch(() => props.categories, categories => {
  if (!categories.some(c => c.name === selected.value)) selected.value = categories[0]?.name ?? ''
}, { immediate: true })
const visible = computed(() => props.items.filter(item => item.category === selected.value))

function moveTab(event: KeyboardEvent, index: number) {
  const length = props.categories.length
  const targets: Record<string, number> = {
    ArrowRight: (index + 1) % length, ArrowLeft: (index - 1 + length) % length, Home: 0, End: length - 1,
  }
  const next = targets[event.key]
  if (next === undefined) return
  event.preventDefault()
  selected.value = props.categories[next]!.name
  tabs.value?.[next]?.focus()
}

function exportItems() {
  const cells = (row: unknown[]) => row.map(value => '"' + String(value).replaceAll('"', '""') + '"').join(',')
  const rows = [['Item','Product ID','Quantity','Price','Total price'], ...visible.value.map(i => [i.name,i.id,i.quantity,i.price,i.total])]
  const url = URL.createObjectURL(new Blob([rows.map(cells).join('\r\n')], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'recent-orders-' + selected.value.toLowerCase() + '.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
</script>

<template>
  <section id="recent-orders" class="panel commerce-panel recent-orders" aria-labelledby="recent-title">
    <header class="commerce-heading recent-heading">
      <h2 id="recent-title">Recent Orders</h2>
      <WidgetActionMenu label="Recent order actions" secondary="New product" report @secondary="emit('create')" @report="exportItems" />
    </header>
    <div class="category-tabs" role="tablist" aria-label="Recent order category">
      <button v-for="(category, index) in categories" :id="'recent-tab-' + index" :key="category.name" ref="tabs" type="button" role="tab"
        :aria-selected="selected === category.name" :tabindex="selected === category.name ? 0 : -1" aria-controls="recent-results"
        @keydown="moveTab($event, index)" @click="selected = category.name">
        <img :src="media(category.icon)" width="30" height="30" alt="" loading="lazy">
        <span>{{ category.name }}</span>
      </button>
    </div>
    <div id="recent-results" class="commerce-scroll recent-results" role="tabpanel" :aria-labelledby="'recent-tab-' + categories.findIndex(c => c.name === selected)">
      <table class="commerce-table recent-table">
        <thead><tr><th scope="col">Item</th><th scope="col">Qty</th><th scope="col">Price</th><th scope="col">Total Price</th></tr></thead>
        <tbody>
          <tr v-for="item in visible" :key="item.id">
            <td><a class="commerce-product" :href="productLink(item.name)">
              <img :src="media(item.image)" alt="" width="50" height="50" loading="lazy">
              <span>{{ item.name }}<small>Item: {{ item.id }}</small></span>
            </a></td>
            <td>x{{ item.quantity }}</td><td>{{ money(item.price) }}</td><td>{{ money(item.total) }}</td>
          </tr>
          <tr v-if="visible.length === 0"><td colspan="4" class="empty-result">No recent orders in this category.</td></tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
