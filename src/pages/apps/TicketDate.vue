<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import flatpickr from 'flatpickr'
import type { Instance } from 'flatpickr/dist/types/instance'
import 'flatpickr/dist/flatpickr.css'

const props = defineProps<{ modelValue: string; id?: string; name: string; placeholder?: string; required?: boolean; look?: string; mode?: 'due' | 'schedule' | 'day' | 'range' }>()
const emit = defineEmits<{ 'update:modelValue': [string] }>()
const input = ref<HTMLInputElement>()
let picker: Instance | undefined
onMounted(() => {
  if (!input.value) return
  const range = props.mode === 'range'
  picker = flatpickr(input.value, {
    enableTime: !range && props.mode !== 'day', mode: range ? 'range' : 'single',
    dateFormat: range || props.mode === 'day' ? 'Y-m-d' : props.mode === 'schedule' ? 'Y-m-d H:i' : 'd, M Y, H:i',
    altInput: range, altFormat: 'F j, Y',
    defaultDate: props.modelValue || undefined, static: true,
    onChange: (_selected, value) => emit('update:modelValue', value),
  })
  if (picker.altInput) picker.altInput.setAttribute('aria-label', props.placeholder || props.name)
})
onBeforeUnmount(() => picker?.destroy())
</script>
<template>
  <div class="ticket-date"><input ref="input" type="text" :id="id" :name="name" :placeholder="placeholder" :aria-label="placeholder" :required="required" :class="['control', look]"></div>
</template>
