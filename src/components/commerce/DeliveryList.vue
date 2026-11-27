<script setup lang="ts">
import { MoreHorizontal } from '@lucide/vue'
import type { Delivery } from '../../types/commerce'
import { media, type Detail } from './presentation'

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
      <a class="commerce-button light-button" href="#product-orders">Order Details</a>
    </header>
    <div class="delivery-list" tabindex="0" aria-label="Shipments">
      <article v-for="item in deliveries" :key="item.id" class="delivery-item">
        <div class="delivery-line">
          <button class="commerce-product" type="button" @click="show(item)"><img :src="media(item.image)" width="50" height="50" alt="" loading="lazy"><span>{{ item.name }}</span></button>
          <button class="square-action" type="button" :aria-label="'View shipment to ' + item.recipient" @click="show(item)"><MoreHorizontal :size="15" /></button>
        </div>
        <div class="delivery-line"><span class="delivery-recipient">To: <button type="button" class="text-action emphasized" @click="show(item)">{{ item.recipient }}</button></span>
          <span class="commerce-status" :data-status="item.status">{{ item.status }}</span></div>
      </article>
      <p v-if="deliveries.length === 0" class="empty-result">No shipments available.</p>
    </div>
  </section>
</template>
