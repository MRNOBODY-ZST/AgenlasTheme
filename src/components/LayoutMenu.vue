<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import { pageList, pageHref } from '../navigation'
const groups = ['Dashboards', 'Pages', 'Apps', 'Layouts', 'Help']
const group = ref(''),
  root = ref<HTMLElement>()
const entries = computed(() =>
  pageList
    .filter((p) => {
      if (group.value === 'Dashboards')
        return p.path === 'index' || p.path === 'landing' || p.path.startsWith('dashboards/')
      if (group.value === 'Layouts') return p.path.startsWith('layouts/')
      if (group.value === 'Help') return p.path === 'layout-builder' || p.path.startsWith('help/')
      if (group.value === 'Apps') return p.path.startsWith('apps/')
      return /^(account|pages|authentication|utilities)\//.test(p.path)
    })
    .filter((p, i, a) => a.findIndex((other) => other.path === p.path) === i)
)
function outside(event: PointerEvent) {
  if (!root.value?.contains(event.target as Node)) group.value = ''
}
onMounted(() => document.addEventListener('pointerdown', outside))
onBeforeUnmount(() => document.removeEventListener('pointerdown', outside))
</script>
<template>
  <nav ref="root" class="layout-menu" aria-label="Header navigation" @keydown.esc="group = ''">
    <button
      v-for="label in groups"
      :key="label"
      :class="{ chosen: (group || 'Layouts') === label }"
      :aria-expanded="group === label"
      @click="group = group === label ? '' : label"
    >
      {{ label }}
    </button>
    <div v-if="group" class="layout-menu-panel" :class="{ wide: entries.length > 20 }">
      <a v-for="item in entries" :key="item.path" :href="pageHref(item.path)" @click="group = ''">
        <small v-if="entries.length > 20">{{ item.trail.join(' / ') }}</small
        >{{ item.name }}
      </a>
    </div>
  </nav>
</template>
