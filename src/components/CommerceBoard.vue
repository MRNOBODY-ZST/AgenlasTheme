<script setup lang="ts">
import { computed, nextTick, reactive, ref, useTemplateRef } from 'vue'
import { Search, X } from '@lucide/vue'
import DiscountSales from './DiscountSales.vue'
import RecentOrders from './commerce/RecentOrders.vue'
import ProductOrders from './commerce/ProductOrders.vue'
import DeliveryList from './commerce/DeliveryList.vue'
import StockReport from './commerce/StockReport.vue'
import { media, orderDetail, stockPrice, type Detail } from './commerce/presentation'
import { useCommerceStore } from '../stores/commerce'
import type { DashboardMetrics } from '../types/metrics'
import type { NewProduct, ProductOrder, StockItem } from '../types/commerce'
import './commerce/commerce.css'

defineProps<{ metrics: DashboardMetrics }>()
const store = useCommerceStore()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const stockReport = useTemplateRef<InstanceType<typeof StockReport>>('stockReport')
const mode = ref<'detail' | 'create' | 'inventory'>('detail')
const selection = ref<Detail>({ title: '', rows: [] })
const search = ref('')
const stockQuery = computed(() => {
  const value = search.value.trim().toLowerCase()
  return store.stockItems.filter(row => [row.name, row.id, row.category, row.status].join(' ').toLowerCase().includes(value))
})
const categories = computed(() => [...new Set(['Category A','Category B',...store.stockItems.map(item => item.category)])].sort())
const blankDraft = (): NewProduct => ({ name: '', id: '', category: 'Category A', price: 0, quantity: 0 })
const draft = reactive(blankDraft())
const feedback = ref('')

async function present(next: typeof mode.value) {
  mode.value = next
  await nextTick()
  if (dialog.value && !dialog.value.open) dialog.value.showModal()
}
function openDetail(detail: Detail) {
  selection.value = detail
  void present('detail')
}
function openOrder(order: ProductOrder) { openDetail(orderDetail(order)) }
function openStock(item: StockItem) {
  openDetail({ title: item.name, rows: [
    ['Product ID', item.id], ['Category', item.category], ['Date added', item.dateAdded],
    ['Price', stockPrice(item.price)], ['Status', item.status], ['Quantity', item.quantity + ' PCS'],
  ] })
}
function newProduct() {
  Object.assign(draft, blankDraft())
  feedback.value = ''
  void present('create')
}
function showInventory() { search.value = ''; void present('inventory') }
function saveProduct() {
  try {
    const item = store.addProduct(draft)
    stockReport.value?.reset()
    openDetail({ title: 'Product added', rows: [['Name',item.name], ['Product ID',item.id], ['Status',item.status], ['Quantity', item.quantity + ' PCS']] })
  } catch (error) {
    feedback.value = error instanceof Error ? error.message : 'Could not save this product.'
  }
}
defineExpose({ openOrder, openStock, newProduct })
</script>

<template>
  <div v-if="store.data" class="commerce-board">
    <div class="commerce-row commerce-halves">
      <RecentOrders :items="store.data.recentItems" :categories="store.data.categories" @detail="openDetail" @create="newProduct"/>
      <DiscountSales :metrics="metrics"/>
    </div>
    <div class="commerce-row commerce-thirds">
      <section id="ecommerce-app" class="panel commerce-panel app-promo" aria-labelledby="promo-title">
        <h2 id="promo-title">Have you tried<br>new <b>eCommerce App ?</b></h2>
        <img class="promo-picture promo-light" :src="media('svg/illustrations/easy/2.svg')" width="200" height="156" alt="" loading="lazy">
        <img class="promo-picture promo-dark" :src="media('svg/illustrations/easy/2-dark.svg')" width="200" height="156" alt="" loading="lazy">
        <div class="promo-actions"><a class="commerce-button primary-button" href="?page=apps/ecommerce/sales/listing">View App</a>
          <a class="commerce-button light-button" href="?page=apps/ecommerce/catalog/add-product">New Product</a></div>
      </section>
      <ProductOrders :orders="store.data.orders" @select="openOrder"/>
    </div>
    <div class="commerce-row commerce-thirds">
      <DeliveryList :deliveries="store.data.deliveries" @detail="openDetail"/>
      <StockReport ref="stockReport" :items="store.stockItems" :total="store.stockCount" @select="openStock" @inventory="showInventory"/>
    </div>
    <dialog ref="dialog" class="commerce-dialog" aria-labelledby="commerce-dialog-title" @click.self="dialog?.close()">
      <div class="commerce-dialog-content">
        <header class="commerce-heading">
          <h2 id="commerce-dialog-title">{{ mode === 'create' ? 'New Product' : mode === 'inventory' ? 'Stock Inventory' : selection.title }}</h2>
          <button type="button" class="expand-action" aria-label="Close dialog" @click="dialog?.close()"><X :size="16"/></button>
        </header>
        <form v-if="mode === 'create'" class="product-form" @submit.prevent="saveProduct">
          <label>Product name<input v-model="draft.name" required maxlength="90" autocomplete="off"></label>
          <label>Product ID<input v-model="draft.id" required maxlength="35" placeholder="SKU-001" autocomplete="off"></label>
          <label>Category<select v-model="draft.category"><option v-for="cat in categories" :key="cat">{{ cat }}</option></select></label>
          <div class="form-numbers"><label>Price (USD)<input v-model.number="draft.price" required type="number" min="0" step="0.01"></label>
            <label>Quantity<input v-model.number="draft.quantity" required type="number" min="0" step="1"></label></div>
          <p v-if="feedback" class="form-error" role="alert">{{ feedback }}</p>
          <div class="form-actions"><button class="commerce-button light-button" type="button" @click="dialog?.close()">Cancel</button>
            <button class="commerce-button primary-button" type="submit">Save product</button></div>
        </form>
        <template v-else-if="mode === 'inventory'">
          <label class="commerce-search inventory-search"><Search :size="16"/><input v-model="search" type="search" placeholder="Search inventory" aria-label="Search inventory"></label>
          <ul class="inventory-items"><li v-for="item in stockQuery" :key="item.id + item.name">
            <button type="button" @click="openStock(item)"><span>{{ item.name }}<small>{{ item.id }}</small></span><b>{{ item.quantity }} PCS</b></button>
          </li></ul><p v-if="!stockQuery.length" class="empty-result">No matching products.</p>
        </template>
        <template v-else>
          <img v-if="selection.image" class="detail-image" :src="media(selection.image)" width="100" height="100" alt="">
          <dl class="commerce-detail"><div v-for="([key, value], index) in selection.rows" :key="index"><dt>{{ key }}</dt><dd>{{ value }}</dd></div></dl>
        </template>
      </div>
    </dialog>
  </div>
</template>
