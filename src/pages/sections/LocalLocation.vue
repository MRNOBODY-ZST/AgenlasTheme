<script setup lang="ts">
import { computed, ref } from 'vue'
import { MapPin } from '@lucide/vue'
import { assetPath } from './model'

const position = ref({ x: 50, y: 50 })
const latitude = computed(() => (40.73 - (position.value.y / 100) * 0.01).toFixed(5))
const longitude = computed(() => (-73.992 + (position.value.x / 100) * 0.014).toFixed(5))
function set(x: number, y: number) {
  position.value = { x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) }
}
function locate(e: PointerEvent) {
  const frame = (e.currentTarget as Element).getBoundingClientRect()
  set(((e.clientX - frame.left) / frame.width) * 100, ((e.clientY - frame.top) / frame.height) * 100)
}
function nudge(e: KeyboardEvent) {
  const offset: Record<string, [number, number]> = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  }
  const step = offset[e.key]
  if (step) {
    e.preventDefault()
    set(position.value.x + step[0], position.value.y + step[1])
  }
}
</script>
<template>
  <div class="local-location">
    <button
      type="button"
      class="location-map"
      aria-label="Select a location in East Village. Use the arrow keys to move the pin."
      @pointerdown="locate"
      @keydown="nudge"
    >
      <img
        :src="assetPath('media/sections/east-village.svg')"
        alt="Street map of East Village, New York City"
        width="800"
        height="700"
      />
      <MapPin :size="28" class="map-pin" :style="{ left: position.x + '%', top: position.y + '%' }" />
    </button>
    <div class="location-caption">
      <output class="map-coordinate">{{ latitude }}, {{ longitude }}</output
      ><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer"
        >© OpenStreetMap contributors</a
      >
    </div>
  </div>
</template>
<style scoped>
.location-map {
  position: relative;
  display: block;
  width: 100%;
  padding: 0;
  height: clamp(220px, 46vh, 450px);
  overflow: hidden;
  background: #eee;
  border: 0;
  border-radius: 9px;
  cursor: crosshair;
}
.location-map img {
  width: 100%;
  height: 100%;
  object-fit: fill;
}
.map-pin {
  position: absolute;
  color: #088f9d;
  fill: white;
  transform: translate(-50%, -100%);
  pointer-events: none;
}
.location-caption {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.5rem 0;
  color: var(--muted);
  font-size: 0.9rem;
}
</style>
