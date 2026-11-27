<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ChevronDown } from '@lucide/vue'
import GoodIcon from './GoodIcon.vue'
import { containsPage, menuIcon, pageHref, type MenuEntry } from '../navigation'
const props = withDefaults(
  defineProps<{ entry: MenuEntry; current: string; depth?: number; compact?: boolean }>(),
  { depth: 0 }
)
const emit = defineEmits<{ pick: []; expand: [] }>()
const inside = computed(() => containsPage(props.entry, props.current))
const expanded = ref(inside.value)
watch(
  () => props.current,
  () => {
    expanded.value = inside.value
  }
)
function toggle() {
  if (props.compact) {
    emit('expand')
    expanded.value = true
  } else expanded.value = !expanded.value
}
</script>
<template>
  <div class="nav-group" :class="{ 'nested-group': depth > 0 }">
    <button
      v-if="entry.children"
      class="nav-row"
      :class="{ 'nested-row': depth > 0 }"
      :title="entry.name"
      :aria-expanded="expanded"
      @click="toggle"
    >
      <GoodIcon v-if="depth === 0" :name="menuIcon(entry.icon)" class="nav-icon" :size="19.5" />
      <span>{{ entry.name }}</span
      ><ChevronDown class="nav-chevron" :class="{ up: expanded }" />
    </button>
    <a
      v-else
      :href="pageHref(entry.path!)"
      :title="entry.name"
      :class="[depth === 0 ? 'nav-row' : 'nav-leaf', { active: inside }]"
      :aria-current="inside ? 'page' : undefined"
      @click="emit('pick')"
    >
      <GoodIcon v-if="depth === 0" :name="menuIcon(entry.icon)" class="nav-icon" :size="19.5" /><span>{{
        entry.name
      }}</span>
    </a>
    <div v-if="entry.children && expanded" class="nav-sub" :class="{ 'deep-nav': depth > 0 }">
      <SidebarBranch
        v-for="child in entry.children"
        :key="child.name + (child.path || '')"
        :entry="child"
        :current="current"
        :depth="depth + 1"
        @pick="emit('pick')"
        @expand="emit('expand')"
      />
    </div>
  </div>
</template>
