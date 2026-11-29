<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Bold, Code, ImagePlus, Italic, Underline } from '@lucide/vue'

const props = defineProps<{ modelValue: string; name: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
const editor = ref<HTMLElement>()
const picker = ref<HTMLInputElement>()
let selection: Range | null = null
onMounted(() => { if (editor.value) editor.value.textContent = props.modelValue })
function update() { emit('update:modelValue', editor.value?.innerText || '') }
function capture() {
  const sel = window.getSelection()
  if (sel?.rangeCount && editor.value?.contains(sel.anchorNode)) selection = sel.getRangeAt(0).cloneRange()
}
function restore() {
  editor.value?.focus()
  const text = window.getSelection()
  if (text && selection && editor.value?.contains(selection.commonAncestorContainer)) {
    text.removeAllRanges()
    text.addRange(selection)
  }
}
function format(command: string, value?: string) {
  restore()
  document.execCommand(command, false, value)
  capture()
  update()
}
function addImage(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file?.type.startsWith('image/')) return
  const reader = new FileReader()
  reader.onload = () => format('insertImage', String(reader.result))
  reader.readAsDataURL(file)
}
function paste(event: ClipboardEvent) {
  event.preventDefault()
  format('insertText', event.clipboardData?.getData('text/plain') || '')
}
</script>
<template>
  <div class="description-field" :class="{ 'meta-description': name.includes('_meta_') }">
    <div class="description-tools" role="toolbar" aria-label="Description formatting">
      <select aria-label="Paragraph style" @change="format('formatBlock', ($event.target as HTMLSelectElement).value)">
        <option value="p">Normal</option><option value="h1">Heading 1</option><option value="h2">Heading 2</option>
      </select>
      <span>
        <button v-for="tool in [{ icon: Bold, label: 'Bold', key: 'bold' },{ icon: Italic, label: 'Italic', key: 'italic' },{ icon: Underline, label: 'Underline', key: 'underline' }]" :key="tool.key" type="button" :aria-label="tool.label" @mousedown.prevent @click="format(tool.key)"><component :is="tool.icon" :size="15" /></button>
      </span>
      <span>
        <button type="button" aria-label="Insert image" @mousedown.prevent @click="picker?.click()"><ImagePlus :size="15" /></button>
        <button type="button" aria-label="Code block" @mousedown.prevent @click="format('formatBlock', 'pre')"><Code :size="15" /></button>
      </span>
      <input ref="picker" type="file" accept="image/*" hidden @change="addImage" />
    </div>
    <div ref="editor" class="description-text" role="textbox" aria-label="Description" aria-multiline="true" contenteditable="true" data-placeholder="Type your text here..." @input="update" @mouseup="capture" @keyup="capture" @blur="capture" @paste="paste"></div>
    <input type="hidden" :name="name" :value="modelValue" />
  </div>
</template>
<style scoped>
.description-field { border: 1px solid var(--border); border-radius: 7px; overflow: hidden; }
.description-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 0 15px; padding: 8px; border-bottom: 1px solid var(--border); }
.description-tools > span { display: inline-flex; }
.description-tools button,.description-tools select { border: 0; background: none; color: var(--text); cursor: pointer; }
.description-tools button { width: 28px; height: 24px; display: grid; place-items: center; }
.description-tools select { width: 98px; height: 24px; }
.description-tools button:hover { color: var(--primary); }
.description-text { min-height: 200px; padding: 12px 15px; overflow-wrap: anywhere; }
.meta-description .description-text { min-height: 100px; }
.description-text:empty::before { content: attr(data-placeholder); font-style: italic; color: var(--muted); pointer-events: none; }
.description-text :deep(img) { max-width: 100%; height: auto; }
</style>
