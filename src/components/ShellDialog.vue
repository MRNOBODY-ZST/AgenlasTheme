<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId } from 'vue'
import { X } from '@lucide/vue'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ title: string; drawer?: boolean; variant?: 'form'; hideTitle?: boolean; busy?: boolean }>()
const emit = defineEmits<{ close: [source: 'button' | 'backdrop' | 'escape'] }>()
const element = ref<HTMLDialogElement>()
onMounted(() => element.value?.showModal())
onBeforeUnmount(() => element.value?.close())
const titleId = useId()
function dismiss(source: 'button' | 'backdrop' | 'escape') {
  if (!props.busy) emit('close', source)
}
</script>

<template>
  <Teleport to="body">
    <dialog ref="element" v-bind="$attrs" class="shell-dialog" :class="{ drawer, 'form-dialog': variant === 'form' }" :aria-labelledby="titleId"
      @cancel.prevent="dismiss('escape')" @click="($event.target === element) && dismiss('backdrop')">
      <div class="dialog-surface">
        <header>
          <h2 :id="titleId" :class="{ 'sr-only': hideTitle }">{{ title }}</h2>
          <slot name="tools" />
          <button type="button" class="plain-icon" aria-label="Close" :disabled="busy" @click="dismiss('button')"><X :size="20" /></button>
        </header>
        <div class="dialog-content"><slot /></div>
        <footer v-if="$slots.footer" class="dialog-footer"><slot name="footer" /></footer>
      </div>
    </dialog>
  </Teleport>
</template>

<style>
.shell-dialog.form-dialog {
  --dialog-unit: 13px;
  --dialog-gap: calc(1.75 * var(--dialog-unit));
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: var(--dialog-gap);
  border: 0;
  border-radius: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  background: transparent;
  box-shadow: none;
  color: var(--text);
  font-size: var(--dialog-unit);
}
.form-dialog[open] { display: flex; flex-direction: column; }
.shell-dialog.form-dialog::backdrop { background: rgb(0 0 0 / .4); }
.form-dialog > .dialog-surface {
  flex: none;
  width: min(100%, 650px);
  margin: auto;
  border-radius: calc(.95 * var(--dialog-unit));
  background: var(--page);
  box-shadow: 0 .5rem 1rem rgb(0 0 0 / .1);
}
.form-dialog .dialog-surface > header {
  min-height: 0;
  padding: calc(1.75 * var(--dialog-unit));
  border-bottom: 1px solid var(--border);
  gap: calc(.5 * var(--dialog-unit));
}
.form-dialog .dialog-surface > header h2 {
  margin: 0 auto calc(.5 * var(--dialog-unit)) 0;
  font-size: min(calc(1.5 * var(--dialog-unit)), calc(1.275 * var(--dialog-unit) + .3vw));
  line-height: 1.2;
}
.form-dialog .dialog-surface > header .plain-icon {
  display: grid;
  place-items: center;
  width: calc(2.525 * var(--dialog-unit) + 2px);
  height: calc(2.525 * var(--dialog-unit) + 2px);
  padding: 0;
  color: var(--icon);
}
.form-dialog .dialog-surface > header .plain-icon:hover { color: var(--primary); }
.form-dialog .dialog-content { padding: calc(2.5 * var(--dialog-unit)) calc(4.25 * var(--dialog-unit)); }
.form-dialog .dialog-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--dialog-unit);
  border-top: 1px solid var(--border);
  padding: calc(1.75 * var(--dialog-unit));
}
@media (max-width: 991.98px) {
  .shell-dialog.form-dialog { --dialog-unit: 12px; }
  .form-dialog .dialog-content { padding-inline: calc(1.75 * var(--dialog-unit)); }
}
@media (max-width: 575.98px) {
  .shell-dialog.form-dialog { --dialog-gap: calc(.5 * var(--dialog-unit)); }
}
@media (min-width: 576px) {
  .shell-dialog.form-dialog { padding-inline: 0; }
}
@media (prefers-reduced-motion: no-preference) {
  .form-dialog[open] > .dialog-surface { animation: shell-form-enter .3s ease-out; }
  .form-dialog[open]::backdrop { animation: shell-backdrop-enter .15s linear; }
  @keyframes shell-form-enter { from { opacity: 0; transform: translateY(-36px); } }
  @keyframes shell-backdrop-enter { from { opacity: 0; } }
}
</style>
