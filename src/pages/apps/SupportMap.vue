<script setup lang="ts">
import { ref } from 'vue'
import { MapPin, Minus, Plus } from '@lucide/vue'

const image = import.meta.env.BASE_URL + 'data/apps/media/office-map.svg'
const zoom = ref(1)
const offset = ref({ x: 0, y: 0 })
const showAddress = ref(true)
let start: { x: number; y: number; ox: number; oy: number } | null = null

function resize(next: number) {
  zoom.value = Math.max(1, Math.min(4, next))
  offset.value = { x: 0, y: 0 }
}
function begin(event: PointerEvent) {
  if ((event.target as Element).closest('button, a')) return
  const el = event.currentTarget as HTMLElement
  el.setPointerCapture(event.pointerId)
  start = { x: event.clientX, y: event.clientY, ox: offset.value.x, oy: offset.value.y }
}
function move(event: PointerEvent) {
  if (!start) return
  const el = event.currentTarget as HTMLElement
  const clamp = (delta: number, size: number) => Math.max(-size, Math.min(size, delta))
  offset.value = {
    x: clamp(start.ox + event.clientX - start.x, el.clientWidth * (zoom.value - 1) / 2),
    y: clamp(start.oy + event.clientY - start.y, el.clientHeight * (zoom.value - 1) / 2),
  }
}
</script>
<template>
  <section class="office-map" aria-label="Office location map" @pointerdown="begin" @pointermove="move" @pointerup="start = null" @pointercancel="start = null">
    <img :src="image" alt="Street map of the East Village in New York" draggable="false" :style="{ transform: 'translate(' + offset.x + 'px,' + offset.y + 'px) scale(' + zoom + ')' }" />
    <div class="map-marker" :style="{ transform: 'translate(' + offset.x + 'px,' + offset.y + 'px)' }">
      <span v-if="showAddress">430 E 6th St, New York, 10009.</span>
      <button type="button" aria-label="Office address" :aria-expanded="showAddress" @click="showAddress = !showAddress"><MapPin :size="32" fill="currentColor" stroke="white" /></button>
    </div>
    <div class="map-zoom">
      <button type="button" aria-label="Zoom in" :disabled="zoom === 4" @click="resize(zoom * 2)"><Plus :size="18" /></button>
      <button type="button" aria-label="Zoom out" :disabled="zoom === 1" @click="resize(zoom / 2)"><Minus :size="18" /></button>
    </div>
    <a class="map-credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>
  </section>
</template>
<style scoped>
.office-map { height: 486px; margin-top: 6px; border-radius: 8px; overflow: hidden; position: relative; touch-action: none; background: #eadfd8; cursor: grab; }
.office-map:active { cursor: grabbing; }
.office-map > img { width: 100%; height: 100%; object-fit: cover; pointer-events: none; }
.map-marker { position: absolute; top: 50%; left: 50%; color: var(--primary); }
.map-marker button { position: absolute; inset: auto auto 0 -16px; background: none; border: 0; color: var(--primary); }
.map-marker span { position: absolute; bottom: 39px; transform: translateX(-50%); background: white; color: #303238; font-size: 12px; padding: 8px 12px; border-radius: 5px; white-space: nowrap; box-shadow: 0 2px 10px #0002; }
.map-zoom { position: absolute; top: 12px; left: 12px; display: grid; overflow: hidden; border: 1px solid #8887; border-radius: 5px; }
.map-zoom button { display: grid; place-items: center; width: 30px; height: 30px; border: 0; color: #222; background: white; }
.map-zoom button + button { border-top: 1px solid #ddd; }
.map-zoom button:disabled { color: #999; }
.map-credit { position: absolute; right: 0; bottom: 0; font: 11px/1.4 sans-serif; color: #336888; background: #fffd; padding: 1px 4px; }
</style>