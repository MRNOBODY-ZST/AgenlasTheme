<script setup lang="ts">
import { computed, ref } from 'vue'
import { Check, Copy } from '@lucide/vue'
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
    </div><button type="button" class="copy-code" :aria-label="copied ? 'Copied' : 'Copy code'" @click="copy">
      <component :is="copied ? Check : Copy" :size="14" aria-hidden="true" /><span>{{ copied ? 'Copied' : 'Copy' }}</span>
    </button></header>
    <pre tabindex="0" role="tabpanel" :aria-label="samples[active]?.language"><code><span v-for="(token, i) in tokens" :key="i" :class="token.type">{{ token.text }}</span></code></pre>
  </section>
</template>
<style scoped>
.ticket-code { position: relative; padding: 19.5px; background: var(--soft); border-radius: 8px; container-type: inline-size; }
.ticket-code header { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 13px; }
.ticket-code [role="tablist"] { display: flex; flex-wrap: wrap; }
.ticket-code button { background: transparent; border: none; color: var(--muted); font-weight: 600; padding: 10px 15px; border-radius: 6px; }
.ticket-code [aria-selected="true"] { color: var(--primary); background: var(--card); }
.ticket-code .copy-code { color: var(--muted); font-size: 12px; padding: 5px 9px; }
.copy-code svg { display: none; }
@container (max-width: 300px) {
  .ticket-code header { gap: 4px; padding-bottom: var(--unit); }
  .ticket-code [role="tablist"] { column-gap: calc(.75 * var(--unit)); }
  .ticket-code [role="tab"] { padding: calc(.35 * var(--unit)) var(--unit); font-size: calc(.9 * var(--unit)); }
  .ticket-code .copy-code { display: grid; place-items: center; min-width: 24px; min-height: 24px; padding: 3px; }
  .copy-code svg { display: block; }
  .copy-code span { display: none; }
}
.ticket-code pre { display: block; max-width: 100%; overflow: auto; margin: 0; padding: 13px 0; font: 13px/24px ui-monospace, Consolas, monospace; white-space: pre; tab-size: 4; color: var(--text); }
@container (max-width: 300px) {
  .ticket-code pre { font-size: 12px; line-height: 25px; }
}
.ticket-code pre code { font: inherit; }
.comment { color: var(--muted); }.string { color: #a05a39; }.keyword,.tag { color: #6369aa; }
</style>
