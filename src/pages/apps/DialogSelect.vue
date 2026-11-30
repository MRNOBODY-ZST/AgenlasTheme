<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'
import { ChevronDown } from '@lucide/vue'
import AppPopup from './AppPopup.vue'
import type { Block } from './model'

const props = defineProps<{ field: Block; name: string; modelValue: string }>()
const emit = defineEmits<{ 'update:modelValue': [string] }>()
const trigger = ref<HTMLButtonElement>(), list = ref<HTMLDivElement>(), search = ref<HTMLInputElement>()
const open = ref(false), filter = ref(''), highlighted = ref(0)
const listId = useId()
const choices = computed(() => (props.field.options || []).filter(option => option.value && option.text.toLowerCase().includes(filter.value.toLowerCase())))
const selected = computed(() => props.field.options?.find(option => option.value === props.modelValue))
const width = ref(160)
function outside(e: PointerEvent) {
  const target = e.target as Node
  if (!trigger.value?.contains(target) && !list.value?.contains(target)) open.value = false
}
function close() { open.value = false; trigger.value?.focus({preventScroll:true}) }
async function expand() {
  if (!trigger.value) return
  filter.value = ''
  width.value = trigger.value.getBoundingClientRect().width
  highlighted.value = Math.max(0, choices.value.findIndex(option => option.value === props.modelValue))
  open.value = true
  await nextTick()
  if (props.field.selectMenu === 'search') search.value?.focus({preventScroll:true})
  else list.value?.focus({preventScroll:true})
  scrollToOption()
}
function choose(index: number) {
  const option = choices.value[index]
  if (option) emit('update:modelValue', option.value)
  close()
}
function scrollToOption() {
  list.value?.querySelectorAll('[role="option"]')[highlighted.value]?.scrollIntoView({block:'nearest'})
}
function key(event: KeyboardEvent) {
  if (event.key === 'Tab') { open.value = false; return }
  if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); return }
  if (event.key === 'Enter' || (event.key === ' ' && event.target !== search.value)) {
    event.preventDefault(); choose(highlighted.value); return
  }
  if (!choices.value.length) return
  const end = choices.value.length - 1
  if (event.key === 'ArrowDown') highlighted.value = Math.min(end,highlighted.value + 1)
  else if (event.key === 'ArrowUp') highlighted.value = Math.max(0,highlighted.value - 1)
  else if (event.key === 'Home') highlighted.value = 0
  else if (event.key === 'End') highlighted.value = end
  else if (event.key.length === 1 && !search.value) {
    const index = choices.value.findIndex(option => option.text.toLowerCase().startsWith(event.key.toLowerCase()))
    if (index >= 0) highlighted.value = index
  } else return
  event.preventDefault()
  scrollToOption()
}
watch(open, isOpen => {
  if (isOpen) document.addEventListener('pointerdown',outside)
  else document.removeEventListener('pointerdown',outside)
})
onBeforeUnmount(() => document.removeEventListener('pointerdown',outside))
</script>
<template>
  <select class="sr-only" :name="name" tabindex="-1" aria-hidden="true" :value="modelValue" :required="field.required"
    @change="emit('update:modelValue',($event.target as HTMLSelectElement).value)">
    <option v-if="!field.options?.some(option => !option.value)" value=""></option>
    <option v-for="option in field.options" :key="option.value + option.text" :value="option.value">{{ option.text }}</option>
  </select>
  <button ref="trigger" type="button" :id="field.ident" :class="['control',field.look,'app-dialog-select',{'is-empty':!modelValue}]"
    role="combobox" aria-haspopup="listbox" :aria-controls="listId" :aria-expanded="open" :aria-label="field.text || name"
    @click="open ? close() : expand()" @keydown.down.prevent="expand" @keydown.up.prevent="expand">
    <span>{{ selected?.text || field.text }}</span><ChevronDown aria-hidden="true" :size="14" />
  </button>
  <AppPopup v-if="open && trigger" :anchor="trigger" :label="field.text || name">
    <div ref="list" class="dialog-choices" tabindex="-1" :style="{width:width+'px'}" @keydown="key">
      <input v-if="field.selectMenu === 'search'" ref="search" v-model="filter" class="control" aria-label="Search options" @input="highlighted = 0">
      <div :id="listId" role="listbox" :aria-label="field.text || name" :aria-activedescendant="listId+'-'+highlighted">
        <div v-for="(option,i) in choices" :id="listId+'-'+i" :key="option.value+option.text" role="option" :aria-selected="option.value === modelValue"
          :class="{'is-highlighted':i===highlighted}" @pointerenter="highlighted = i" @pointerdown.prevent @click="choose(i)">{{ option.text }}</div>
        <div v-if="!choices.length" class="empty-options">No results found</div>
      </div>
    </div>
  </AppPopup>
</template>
<style scoped>
.app-modal .control.app-dialog-select { display:flex; align-items:center; justify-content:space-between; gap:.5em; width:100%; min-height:calc(3.05 * var(--unit) + 2px); text-align:start; }
.app-dialog-select.is-empty,.app-dialog-select svg { color:var(--modal-muted); }
.dialog-choices { max-width:100%; padding:5px 0; outline:0; }
.dialog-choices > input { width:calc(100% - 16px); margin:4px 8px 8px; }
[role="listbox"] { max-height:255px; overflow-y:auto; }
[role="option"],.empty-options { padding:9px 14px; font-weight:500; line-height:1.5; cursor:pointer; }
[role="option"].is-highlighted { color:var(--primary); background:color-mix(in srgb,var(--primary) 10%,var(--page)); }
[role="option"][aria-selected="true"] { color:var(--primary); }
</style>
