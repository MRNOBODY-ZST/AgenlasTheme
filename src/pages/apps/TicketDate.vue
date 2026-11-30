<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import flatpickr from 'flatpickr'
import type { Instance } from 'flatpickr/dist/types/instance'
import 'flatpickr/dist/flatpickr.css'

const props = defineProps<{ modelValue: string; id?: string; name: string; placeholder?: string; required?: boolean; look?: string }>()
const emit = defineEmits<{ 'update:modelValue': [string] }>()
const input = ref<HTMLInputElement>()
let picker: Instance | undefined
onMounted(() => {
  if (!input.value) return
  picker = flatpickr(input.value, {
    enableTime: true, dateFormat: 'd, M Y, H:i', defaultDate: props.modelValue || undefined, static: true,
    onChange: (_selected, value) => emit('update:modelValue', value),
  })
})
onBeforeUnmount(() => picker?.destroy())
</script>
<template>
  <div class="ticket-date"><input ref="input" type="text" :id="id" :name="name" :placeholder="placeholder" :aria-label="placeholder" :required="required" :class="['control', look]"></div>
</template>
