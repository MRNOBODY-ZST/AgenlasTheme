<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue'
import { MoreHorizontal } from '@lucide/vue'
import type { ProductCategory, RecentItem } from '../../types/commerce'
import { media, money, type Detail } from './presentation'

const props = defineProps<{ categories: ProductCategory[]; items: RecentItem[] }>()
const emit = defineEmits<{ detail: [payload: Detail]; create: [] }>()
const selected = ref('')
const menu = useTemplateRef<HTMLDetailsElement>('menu')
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

function showItem(item: RecentItem) {
  emit('detail', { title: item.name, image: item.image, rows: [
    ['Item', item.id], ['Category', item.category], ['Quantity', String(item.quantity)],
    ['Price', money(item.price)], ['Total price', money(item.total)],
  ] })
}

function closeMenu() {
  if (menu.value) menu.value.open = false
}

function closeOnBlur(event: FocusEvent) {
  if (!(event.relatedTarget instanceof Node) || !menu.value?.contains(event.relatedTarget)) closeMenu()
}

function exportItems() {
  closeMenu()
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
      <details ref="menu" class="commerce-action-menu" @keydown.esc="closeMenu()" @focusout="closeOnBlur">
        <summary aria-label="Recent order actions" class="square-action"><MoreHorizontal :size="15" /></summary>
        <div class="action-list">
          <button type="button" @click="exportItems">Export selected orders</button>
          <button type="button" @click="closeMenu(); emit('create')">New product</button>
        </div>
      </details>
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
            <td><button type="button" class="commerce-product" @click="showItem(item)">
              <img :src="media(item.image)" alt="" width="50" height="50" loading="lazy">
              <span>{{ item.name }}<small>Item: {{ item.id }}</small></span>
            </button></td>
            <td>x{{ item.quantity }}</td><td>{{ money(item.price) }}</td><td>{{ money(item.total) }}</td>
          </tr>
          <tr v-if="visible.length === 0"><td colspan="4" class="empty-result">No recent orders in this category.</td></tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
