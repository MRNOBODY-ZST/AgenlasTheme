<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { X } from '@lucide/vue'

const props = defineProps<{ side: 'start' | 'end' }>()
const narrow = window.matchMedia('(max-width: 991.98px)')
const mobile = ref(narrow.matches)
const panel = ref<HTMLDialogElement>()
function updateViewport() {
  panel.value?.close()
  mobile.value = narrow.matches
}
function dismissBackdrop(event: MouseEvent) {
  if (event.target !== panel.value || !panel.value) return
  const box = panel.value.getBoundingClientRect()
  if (event.clientX < box.left || event.clientX > box.right) panel.value.close()
}
onMounted(() => narrow.addEventListener('change', updateViewport))
onBeforeUnmount(() => narrow.removeEventListener('change', updateViewport))
</script>

<template>
  <dialog
    v-if="mobile" ref="panel" :id="'sec-social-drawer-' + side"
    class="social-drawer" :class="'social-drawer-' + side"
    :aria-label="props.side === 'start' ? 'Profile navigation' : 'Social suggestions'"
    v-bind="$attrs" @click="dismissBackdrop"
  >
    <button type="button" class="drawer-close" aria-label="Close panel" @click="panel?.close()"><X :size="17" /></button>
    <slot />
  </dialog>
  <div v-else v-bind="$attrs"><slot /></div>
</template>

<style scoped>
.social-drawer {
  position:fixed; inset:0 0 0 auto; margin:0; width:min(300px,90vw); max-width:100vw;
  height:100dvh; max-height:100dvh; overflow-y:auto; overscroll-behavior:contain;
  padding:1rem; border:0; color:var(--text); background:var(--page);
}
.social-drawer:not([open]) { display:none; }
.social-drawer-start { inset:0 auto 0 0; }
.social-drawer::backdrop { background:rgb(33 31 28 / .34); }
.drawer-close { display:flex; align-items:center; justify-content:center; width:32px; height:32px; margin:0 0 .5rem auto; }
</style>
