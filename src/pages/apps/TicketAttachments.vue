<script setup lang="ts">
import { ref } from 'vue'
import { X } from '@lucide/vue'
const emit = defineEmits<{ change: [string[]] }>()
const files = ref<File[]>([])
const dragging = ref(false)
const message = ref('')
function update(next: File[]) {
  files.value = next
  emit('change', next.map(file => file.name))
}
function add(filesToAdd: FileList | null) {
  if (!filesToAdd) return
  const incoming = Array.from(filesToAdd).filter(file => file.size <= 10 * 1024 * 1024)
  const room = 10 - files.value.length
  message.value = incoming.length !== filesToAdd.length ? 'Each attachment must be 10 MB or smaller.' :
    incoming.length > room ? 'You can attach up to 10 files.' : ''
  update([...files.value, ...incoming.slice(0, room)])
}
function pick(event: Event) {
  const input = event.currentTarget as HTMLInputElement
  add(input.files)
  input.value = ''
}
function drop(event: DragEvent) {
  dragging.value = false
  add(event.dataTransfer?.files ?? null)
}
function remove(index: number) {
  update(files.value.filter((_, i) => i !== index))
  message.value = ''
}
</script>
<template>
  <div class="ticket-files">
    <label class="ticket-drop" :class="{ dragging }" @dragover.prevent="dragging = true" @dragleave="dragging = false" @drop.prevent="drop">
      <input type="file" multiple aria-label="Attach files to ticket" @change="pick">
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path fill="currentColor" opacity=".27" d="M3 14A11 11 0 0 1 14 3h12v12c0 5 3 8 8 8h12v10a12 12 0 0 1-12 12H15A12 12 0 0 1 3 33z"/>
        <path fill="currentColor" d="M29 3.5 45 20H34a5 5 0 0 1-5-5z"/>
        <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.6" d="M17 37V23m-6 6 6-6 6 6"/>
      </svg>
      <span><strong>Drop files here or click to upload.</strong><small>Upload up to 10 files</small></span>
    </label>
    <ul v-if="files.length" aria-label="Attachments">
      <li v-for="(file, i) in files" :key="i"><span>{{ file.name }}</span><button type="button" :aria-label="'Remove ' + file.name" @click="remove(i)"><X :size="15" /></button></li>
    </ul>
    <p v-if="message" role="alert">{{ message }}</p>
  </div>
</template>
<style scoped>
.ticket-files .ticket-drop { position:relative; display:flex; align-items:center; gap:var(--unit); padding:calc(1.5 * var(--unit)) calc(1.75 * var(--unit)); border:1px dashed var(--primary); border-radius:var(--modal-radius); background:color-mix(in srgb,var(--primary) 18%,var(--page)); cursor:pointer; }
.ticket-drop svg { width:min(calc(3.5 * var(--unit)), calc(1.475 * var(--unit) + 2.7vw)); height:auto; flex:none; color:var(--primary); }
.ticket-drop strong,.ticket-drop small { display:block; }
.ticket-drop strong { font-size:calc(1.15 * var(--unit)); line-height:1.2; font-weight:600; margin-bottom:calc(.25 * var(--unit)); }
.ticket-drop small { font-size:calc(.95 * var(--unit)); min-height:calc(1.5 * var(--unit)); color:var(--modal-muted); }
.ticket-drop input { position:absolute; inset:0; width:100%; height:100%; opacity:0; cursor:pointer; }
.ticket-drop:focus-within,.ticket-drop.dragging { outline:2px solid var(--primary); }
.ticket-files ul { padding:0; list-style:none; }
.ticket-files li { display:flex; align-items:center; gap:var(--unit); }
.ticket-files li span { overflow-wrap:anywhere; }
.ticket-files p { color:var(--danger); }
</style>
