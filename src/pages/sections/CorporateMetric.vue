<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{ value: number; prefix?: string }>()
const element = ref<HTMLElement>()
const display = ref('0')

watch([element, () => props.value, () => props.prefix], ([host], _, cleanup) => {
  if (!host) return
  const media = window.matchMedia('(prefers-reduced-motion: reduce)')
  const format = (value: number) => (props.prefix ?? '') + String(value)
  display.value = '0'
  if (media.matches) {
    display.value = format(props.value)
    return
  }

  let frame = 0
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) return
    observer.disconnect()
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min((now - start) / 2000, 1)
      const progress = (1 - 2 ** (-10 * t)) / (1 - 2 ** -10)
      display.value = format(Math.round(props.value * progress))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  })
  observer.observe(host)

  const stop = () => {
    observer.disconnect()
    cancelAnimationFrame(frame)
  }
  const onMotionChange = () => {
    if (media.matches) {
      stop()
      display.value = format(props.value)
    }
  }
  media.addEventListener('change', onMotionChange)
  cleanup(() => {
    stop()
    media.removeEventListener('change', onMotionChange)
  })
}, { flush: 'post' })
</script>

<template>
  <span ref="element">
    <span aria-hidden="true" class="sc-metric-value">{{ display }}</span>
    <span class="sr-only">{{ prefix }}{{ value }}</span>
  </span>
</template>
