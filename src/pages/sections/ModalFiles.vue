<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

defineProps<{ name: string; id?: string }>()
const filenames = ref<string[]>([])
const picker = ref<HTMLInputElement>()
let form: HTMLFormElement | null = null
function selected(event: Event) {
  const input = event.target as HTMLInputElement
  filenames.value = Array.from(input.files || [], file => file.name)
}
function clear() { filenames.value = [] }
onMounted(() => {
  form = picker.value?.form ?? null
  form?.addEventListener('reset', clear)
})
onBeforeUnmount(() => form?.removeEventListener('reset', clear))
</script>
<template>
  <div :id="id" class="sc-upload">
    <div class="sc-upload-target">
      <slot />
      <input ref="picker" :name="name" type="file" :multiple="name !== 'project_logo'" :aria-label="name === 'project_logo' ? 'Choose project logo' : 'Choose files'" @change="selected">
    </div>
    <ul v-if="filenames.length" aria-live="polite"><li v-for="(file, i) in filenames" :key="i">{{ file }}</li></ul>
  </div>
</template>
<style scoped>
.sc-upload-target { position:relative; padding:calc(1.5 * var(--sc-unit)); border:1px dashed var(--primary); border-radius:calc(.95 * var(--sc-unit)); background:var(--sc-soft-primary); }
.sc-upload-target :deep(> div) { display:flex; align-items:center; }
.sc-upload-target input { position:absolute; inset:0; height:100%; width:100%; opacity:0; cursor:pointer; }
.sc-upload-target:focus-within { outline:2px solid var(--primary); }
.sc-upload li { overflow-wrap:anywhere; }
</style>
