<script setup lang="ts">
import { computed, ref } from 'vue'
import type { StockItem } from '../../types/commerce'
import { stockPrice, productLink } from './presentation'

const props = defineProps<{ items: StockItem[]; total: number }>()
const category = ref('')
const status = ref('')
const categories = computed(() => [...new Set(props.items.map(item => item.category))].sort())
const statuses = computed(() => [...new Set(props.items.map(item => item.status))])
const filtered = computed(() => props.items.filter(item => (!category.value || item.category === category.value)
    && (!status.value || item.status === status.value)))
function reset() { category.value = ''; status.value = '' }
defineExpose({ reset })
</script>

<template>
  <section id="stock-report" tabindex="-1" class="panel commerce-panel stock-panel" aria-labelledby="stock-title">
    <header class="commerce-heading">
      <div><h2 id="stock-title">Stock Report</h2><p>Total {{ total.toLocaleString('en-US') }} Items in the Stock</p></div>
      <div class="filter-bar">
        <label>Category<select v-model="category" aria-label="Stock category"><option value="">Show All</option><option v-for="entry in categories" :key="entry">{{ entry }}</option></select></label>
        <label>Status<select v-model="status" aria-label="Stock status"><option value="">Show All</option><option v-for="entry in statuses" :key="entry">{{ entry }}</option></select></label>
        <a href="?page=apps/ecommerce/catalog/products" class="commerce-button light-button">View Stock</a>
      </div>
    </header>
    <div class="commerce-scroll">
      <table class="commerce-table stock-table">
        <thead><tr><th scope="col">Item</th><th scope="col">Product ID</th><th scope="col">Date Added</th><th scope="col">Price</th><th scope="col">Status</th><th scope="col">Qty</th></tr></thead>
        <tbody>
          <tr v-for="item in filtered" :key="item.id + item.name">
            <td><a class="text-action emphasized" :href="productLink(item.name)">{{ item.name }}</a></td><td>{{ item.id }}</td><td>{{ item.dateAdded }}</td>
            <td>{{ stockPrice(item.price) }}</td><td><span class="commerce-status" :data-status="item.status">{{ item.status }}</span></td><td class="emphasized">{{ item.quantity }} PCS</td>
          </tr>
          <tr v-if="!filtered.length"><td colspan="6" class="empty-result">No stock items match your filters. <button type="button" class="text-action" @click="reset">Clear filters</button></td></tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
