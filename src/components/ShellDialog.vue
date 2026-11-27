<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { X } from '@lucide/vue'

defineProps<{ title: string; drawer?: boolean }>()
const emit = defineEmits<{ close: [] }>()
const element = ref<HTMLDialogElement>()
onMounted(() => element.value?.showModal())
onUnmounted(() => element.value?.close())
</script>

<template>
  <Teleport to="body">
    <dialog ref="element" class="shell-dialog" :class="{ drawer }" :aria-label="title"
      @cancel.prevent="emit('close')" @click="($event.target === element) && emit('close')">
      <div class="dialog-surface">
        <header><h2>{{ title }}</h2><button class="plain-icon" aria-label="Close" @click="emit('close')"><X :size="20" /></button></header>
        <div class="dialog-content"><slot /></div>
      </div>
    </dialog>
  </Teleport>
</template>
