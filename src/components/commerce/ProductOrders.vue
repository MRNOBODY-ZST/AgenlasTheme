<script setup lang="ts">
import { computed, ref } from 'vue'
import { Search, Plus, Minus } from '@lucide/vue'
import type { ProductOrder } from '../../types/commerce'
import { media, money, productLink } from './presentation'

const props = defineProps<{ orders: ProductOrder[] }>()
const emit = defineEmits<{ select: [order: ProductOrder] }>()
const category = ref('')
const status = ref('')
const query = ref('')
const expanded = ref<string[]>([])
const categories = computed(() => [...new Set(props.orders.map(row => row.category))])
const statuses = computed(() => [...new Set(props.orders.map(row => row.status))])
const filtered = computed(() => {
  const search = query.value.trim().toLowerCase()
  return props.orders.filter(row => (!category.value || row.category === category.value)
    && (!status.value || row.status === status.value)
    && [row.id, row.customer, row.created, row.status, row.category].join(' ').toLowerCase().includes(search))
})
function toggle(id: string) {
  expanded.value = expanded.value.includes(id) ? expanded.value.filter(key => key !== id) : [...expanded.value, id]
}
</script>
<template>
  <section id="product-orders" tabindex="-1" class="panel commerce-panel orders-panel" aria-labelledby="orders-title">
    <header class="commerce-heading">
      <div><h2 id="orders-title">Product Orders</h2><p>Avg. 57 orders per day</p></div>
      <div class="filter-bar">
        <label>Category<select v-model="category" aria-label="Product order category"><option value="">Show All</option><option v-for="entry in categories" :key="entry">{{ entry }}</option></select></label>
        <label>Status<select v-model="status" aria-label="Product order status"><option value="">Show All</option><option v-for="entry in statuses" :key="entry">{{ entry }}</option></select></label>
        <label class="commerce-search"><Search :size="16" aria-hidden="true"/><input v-model="query" type="search" placeholder="Search" aria-label="Search product orders"></label>
      </div>
    </header>
    <div class="commerce-scroll">
      <table class="commerce-table order-table">
        <thead><tr><th scope="col">Order ID</th><th scope="col">Created</th><th scope="col">Customer</th><th scope="col">Total</th><th scope="col">Profit</th><th scope="col">Status</th><th scope="col"><span class="commerce-sr">Items</span></th></tr></thead>
        <tbody>
          <template v-for="order in filtered" :key="order.id">
            <tr><td><a class="text-action emphasized" :href="productLink(order.items[0]?.name || order.id)">{{ order.id }}</a></td><td>{{ order.created }}</td>
              <td><button type="button" class="text-action" @click="emit('select', order)">{{ order.customer }}</button></td>
              <td>{{ money(order.total) }}</td><td class="emphasized">{{ money(order.profit) }}</td>
              <td><span class="commerce-status" :data-status="order.status">{{ order.status }}</span></td>
              <td><button class="expand-action" type="button" :aria-label="(expanded.includes(order.id) ? 'Collapse ' : 'Expand ') + order.id" :aria-expanded="expanded.includes(order.id)" @click="toggle(order.id)"><component :is="expanded.includes(order.id) ? Minus : Plus" :size="15" /></button></td>
            </tr>
            <template v-if="expanded.includes(order.id)">
              <tr v-for="(line, i) in order.items" :key="line.sku + i" class="order-line">
                <td colspan="3"><span class="commerce-product"><img :src="media(line.image)" width="42" height="42" alt="" loading="lazy"><span>{{ line.name }}<small>{{ line.sku }}</small></span></span></td>
                <td><small>Cost</small>{{ money(line.unitPrice) }}</td><td><small>Qty</small>{{ line.quantity }}</td>
                <td colspan="2"><small>Total</small>{{ money(line.unitPrice * line.quantity) }}</td>
              </tr>
            </template>
          </template>
          <tr v-if="!filtered.length"><td class="empty-result" colspan="7">No orders match your filters. <button class="text-action" type="button" @click="category = ''; status = ''; query = ''">Clear filters</button></td></tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
