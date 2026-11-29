<script setup lang="ts">
import { computed, ref } from 'vue'
import type { CodeSample } from './model'

const props = defineProps<{ samples: CodeSample[] }>()
const active = ref(0)
const copied = ref(false)
const source = computed(() => props.samples[active.value]?.code ?? '')
const tokens = computed(() => {
  const pattern = /(\/\/[^\n]*|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|<\/?[\w-]+|\b(?:var|function|setTimeout)\b)/g
  return source.value.split(pattern).filter(Boolean).map(text => {
    const type = text.startsWith('//') ? 'comment' : /^["']/.test(text) ? 'string' : text.startsWith('<') ? 'tag' : /^(var|function|setTimeout)$/.test(text) ? 'keyword' : ''
    return { text, type }
  })
})
function select(index: number) { active.value = index; copied.value = false }
async function copy(event: MouseEvent) {
  try { await navigator.clipboard.writeText(source.value); copied.value = true }
  catch {
    const block = (event.currentTarget as HTMLElement).closest('section')?.querySelector('pre')
    if (block) { const range = document.createRange(); range.selectNodeContents(block); const sel = window.getSelection(); sel?.removeAllRanges(); sel?.addRange(range) }
  }
}
</script>
<template>
  <section class="ticket-code" aria-label="Code example">
    <header><div role="tablist" aria-label="Code language">
      <button v-for="(sample, i) in samples" :key="sample.language" type="button" role="tab" :aria-selected="active === i" @click="select(i)" @keydown.right.prevent="select((i + 1) % samples.length)" @keydown.left.prevent="select((i + samples.length - 1) % samples.length)">{{ sample.language }}</button>
    </div><button type="button" class="copy-code" @click="copy">{{ copied ? 'Copied' : 'Copy' }}</button></header>
    <pre tabindex="0" role="tabpanel" :aria-label="samples[active]?.language"><code><span v-for="(token, i) in tokens" :key="i" :class="token.type">{{ token.text }}</span></code></pre>
  </section>
</template>
<style scoped>
.ticket-code { position: relative; padding: 19.5px; background: var(--soft); border-radius: 8px; }
.ticket-code header { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 13px; }
.ticket-code [role="tablist"] { display: flex; flex-wrap: wrap; }
.ticket-code button { background: transparent; border: none; color: var(--muted); font-weight: 600; padding: 10px 15px; border-radius: 6px; }
.ticket-code [aria-selected="true"] { color: var(--primary); background: var(--card); }
.ticket-code .copy-code { color: var(--muted); font-size: 12px; padding: 5px 9px; }
.ticket-code pre { display: block; max-width: 100%; overflow: auto; margin: 0; padding: 13px 0; font: 13px/24px ui-monospace, Consolas, monospace; white-space: pre; tab-size: 4; color: var(--text); }
.ticket-code pre code { font: inherit; }
.comment { color: var(--muted); }.string { color: #a05a39; }.keyword,.tag { color: #6369aa; }
</style>