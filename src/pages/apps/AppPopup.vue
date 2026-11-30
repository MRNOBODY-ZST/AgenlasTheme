<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps<{ anchor: HTMLElement; look?: string; label: string; nested?: boolean }>()
const popup = ref<HTMLElement>()
const trigger = props.anchor
const position = ref({ left: '0px', top: '0px' })
let observer: ResizeObserver | undefined
function place() {
  if (!popup.value) return
  const a = trigger.getBoundingClientRect()
  const menu = popup.value.getBoundingClientRect()
  const width = document.documentElement.clientWidth
  const height = window.innerHeight
  const side = a.right + menu.width <= width - 6 ? a.right : a.left - menu.width
  const below = a.bottom + menu.height + 4 <= height || a.top < menu.height ? a.bottom + 4 : a.top - menu.height - 4
  const left = props.nested ? side : a.right - menu.width
  const top = props.nested ? a.top : below
  position.value = {
    left: Math.max(6, Math.min(left, width - menu.width - 6)) + 'px',
    top: Math.max(6, Math.min(top, height - menu.height - 6)) + 'px',
  }
}
onMounted(() => {
  place()
  observer = new ResizeObserver(place)
  observer.observe(popup.value!)
  window.addEventListener('resize', place)
  window.addEventListener('scroll', place, true)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  window.removeEventListener('resize', place)
  window.removeEventListener('scroll', place, true)
})
</script>
<template>
  <Teleport :to="trigger.closest('dialog') || 'body'">
    <div ref="popup" class="app-view standalone-menu app-popup" :class="{ 'app-popup-child': nested }" :style="position" role="group" :aria-label="label">
      <div :class="look"><slot /></div>
    </div>
  </Teleport>
</template>

<style scoped>
.app-view.app-popup { z-index:81; width:max-content; max-width:calc(100vw - 12px); max-height:calc(100dvh - 12px); padding:0; border:0; overflow:auto; }
.app-view.app-popup > div { max-width:calc(100vw - 12px); }
.app-view.app-popup-child { z-index:82; }
</style>
