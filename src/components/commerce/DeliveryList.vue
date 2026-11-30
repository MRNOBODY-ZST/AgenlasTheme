<script setup lang="ts">
import WidgetActionMenu from '../WidgetActionMenu.vue'
import type { Delivery } from '../../types/commerce'
import { media, productLink, type Detail } from './presentation'

defineProps<{ deliveries: Delivery[] }>()
const emit = defineEmits<{ detail: [payload: Detail] }>()
function show(delivery: Delivery) {
  emit('detail', { title: delivery.name, image: delivery.image, rows: [
    ['Shipment', delivery.id], ['Recipient', delivery.recipient], ['Status', delivery.status],
  ] })
}
</script>

<template>
  <section id="product-delivery" class="panel commerce-panel delivery-panel" aria-labelledby="delivery-title">
    <header class="commerce-heading">
      <div><h2 id="delivery-title">Product Delivery</h2><p>1M Products Shipped so far</p></div>
      <a class="commerce-button light-button" href="?page=apps/ecommerce/sales/details">Order Details</a>
    </header>
    <div class="delivery-list" tabindex="0" aria-label="Shipments">
      <article v-for="item in deliveries" :key="item.id" class="delivery-item">
        <div class="delivery-line">
          <a class="commerce-product" :href="productLink(item.name)"><img :src="media(item.image)" width="50" height="50" alt="" loading="lazy"><span>{{ item.name }}</span></a>
          <WidgetActionMenu :label="'Shipment actions for ' + item.recipient" secondary="Shipment details" @secondary="show(item)" />
        </div>
        <div class="delivery-line"><span class="delivery-recipient">To: <a class="text-action emphasized" href="?page=apps/ecommerce/sales/details">{{ item.recipient }}</a></span>
          <span class="commerce-status" :data-status="item.status">{{ item.status }}</span></div>
      </article>
      <p v-if="deliveries.length === 0" class="empty-result">No shipments available.</p>
    </div>
  </section>
</template>
