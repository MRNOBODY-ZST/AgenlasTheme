<script setup lang="ts">
import { computed, ref } from 'vue'

const props = defineProps<{ modelValue: string; name: string; id?: string; label?: string }>()
const emit = defineEmits<{ 'update:modelValue': [string] }>()
const draft = ref('')
const input = ref<HTMLInputElement>()
const values = computed(() => props.modelValue.split(',').map(tag => tag.trim()).filter(Boolean))
function add() {
  const next = draft.value.split(/[,;\n]/).map(tag => tag.trim()).filter(Boolean)
  if (next.length) emit('update:modelValue', [...new Set([...values.value,...next])].join(', '))
  draft.value = ''
}
function remove(index: number) {
  emit('update:modelValue', values.value.filter((_, i) => i !== index).join(', '))
  input.value?.focus()
}
</script>
<template>
  <div class="control dialog-tags" @click.self="input?.focus()">
    <input type="hidden" :name="name" :value="modelValue">
    <span v-for="(value,i) in values" :key="value" class="dialog-tag">
      <span>{{ value }}</span><button type="button" :aria-label="'Remove ' + value" @click="remove(i)">×</button>
    </span>
    <input ref="input" v-model="draft" :id="id" type="text" :aria-label="label || 'Add recipient'" @blur="add" @keydown.enter.prevent="add" @keydown.,.prevent="add"
      @keydown.backspace="!draft && values.length && remove(values.length - 1)" />
  </div>
</template>
<style scoped>
.app-view .control.dialog-tags { display:flex; align-items:center; flex-wrap:wrap; gap:calc(.25 * var(--unit)); min-height:calc(3.05 * var(--unit) + 2px); padding:calc(.375 * var(--unit)) var(--unit); cursor:text; }
.dialog-tag { display:inline-flex; flex:none; align-items:center; padding:calc(.4 * var(--unit)); border-radius:4px; background:var(--border); font-size:var(--unit); font-weight:500; line-height:1; }
.dialog-tag span { padding-inline:calc(.5 * var(--unit)); }
.dialog-tag button { display:grid; place-content:center; width:calc(.6 * var(--unit)); height:var(--unit); margin-inline-end:calc(.5 * var(--unit)); }
.dialog-tags input[type="text"] { flex:1; min-width:6em; height:calc(1.875 * var(--unit)); border:none; outline:0; padding:0 .5em; color:inherit; background:transparent; }
</style>
