<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { Pencil, RotateCcw, X } from '@lucide/vue'
import { assetPath } from './model'

const props = defineProps<{ image: string; placeholder: string; label?: string }>()
const picker = ref<HTMLInputElement>()
const selected = ref('')
const removed = ref(false)
const preview = computed(() => selected.value || assetPath(removed.value ? props.placeholder : props.image))
let form: HTMLFormElement | null = null

function clearSelection() {
  if (selected.value) URL.revokeObjectURL(selected.value)
  selected.value = ''
}
function choose() {
  const file = picker.value?.files?.[0]
  if (!file) return
  clearSelection()
  selected.value = URL.createObjectURL(file)
  removed.value = false
}
function reset() {
  clearSelection()
  removed.value = false
  if (picker.value) picker.value.value = ''
}
function remove() {
  reset()
  removed.value = true
}
onMounted(() => {
  form = picker.value?.form ?? null
  form?.addEventListener('reset', reset)
})
onBeforeUnmount(() => {
  form?.removeEventListener('reset', reset)
  clearSelection()
})
</script>

<template>
  <span class="sc-profile-image">
    <img :src="preview" :alt="label || 'Profile avatar'" width="125" height="125">
    <label class="sc-profile-image-edit" :title="label ? 'Choose ' + label : 'Change avatar'">
      <Pencil :size="13" aria-hidden="true" />
      <input ref="picker" type="file" name="avatar" accept=".png,.jpg,.jpeg" :aria-label="label ? 'Choose ' + label : 'Change avatar'" @change="choose">
    </label>
    <button v-if="selected || removed" type="button" title="Restore avatar" aria-label="Restore avatar" @click="reset">
      <RotateCcw :size="14" />
    </button>
    <button v-else-if="image !== placeholder" type="button" title="Remove avatar" aria-label="Remove avatar" @click="remove"><X :size="16" /></button>
    <input type="hidden" name="avatar_remove" :value="removed ? '1' : ''">
  </span>
</template>
