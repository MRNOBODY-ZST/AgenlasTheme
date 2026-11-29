<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { Image, Pencil, X } from '@lucide/vue'
import type { Block } from './model'

const props = defineProps<{ item: Block }>()
const preview = computed(() => props.item.children?.find((c): c is Block => typeof c === 'object' && !!c.look?.includes('upload-preview')))
const original = computed(() => preview.value?.background ? import.meta.env.BASE_URL + preview.value.background : '')
const selected = ref('')
const removed = ref(false)
const url = computed(() => selected.value || (removed.value ? '' : original.value))
const input = ref<HTMLInputElement>()
function clear() {
  if (selected.value) URL.revokeObjectURL(selected.value)
  selected.value = ''
  if (input.value) input.value.value = ''
}
function change(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file?.type.startsWith('image/')) return
  if (selected.value) URL.revokeObjectURL(selected.value)
  selected.value = URL.createObjectURL(file)
  removed.value = false
}
function remove() { clear(); removed.value = true }
onBeforeUnmount(() => { if (selected.value) URL.revokeObjectURL(selected.value) })
</script>
<template>
  <div :class="['avatar-editor',item.look]">
    <div :class="preview?.look" class="avatar-preview">
      <img v-if="url" :src="url" alt="Selected image" /><Image v-else :size="30" :stroke-width="1.2" aria-hidden="true"/>
    </div>
    <label class="avatar-edit" title="Change image"><Pencil :size="12"/><input ref="input" type="file" accept="image/png,image/jpeg" aria-label="Change image" @change="change"/></label>
    <button v-if="url" type="button" class="avatar-remove" aria-label="Remove image" @click="remove"><X :size="13"/></button>
  </div>
</template>
<style scoped>
.avatar-editor { position: relative; vertical-align: middle; }
.avatar-editor .avatar-preview { border-radius: 9px; background: var(--soft); outline: 3px solid var(--card); box-shadow: 0 0 10px #0001; color: var(--muted); display: grid; place-items: center; overflow: hidden; }
.avatar-preview img { width: 100%; height: 100%; object-fit: cover; }
.avatar-edit,.avatar-remove { position: absolute; right: -11px; z-index: 1; border: none; border-radius: 50%; width: 25px; height: 25px; background: var(--card); box-shadow: 0 2px 8px #0002; color: var(--muted); cursor: pointer; display: grid; place-items: center; }
.avatar-edit { top: -10px; }
.avatar-remove { bottom: -10px; }
.avatar-edit input { position: absolute; inset: 0; opacity: 0; width: 100%; cursor: pointer; }
.avatar-edit:focus-within { outline: 2px solid var(--primary); }
</style>