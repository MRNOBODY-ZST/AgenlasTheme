<script setup lang="ts">
import type { Person } from './messaging'
defineProps<{ person: Person; size: number; square?: boolean }>()
const base=import.meta.env.BASE_URL
</script>
<template>
  <span class="msg-avatar" :class="['tone-'+person.color, {square}]" :style="{width:size+'px',height:size+'px'}" aria-hidden="true">
    <img v-if="person.avatar" :src="base+person.avatar" alt="" loading="lazy"/>
    <template v-else>{{ person.initial || person.name.charAt(0) }}</template>
  </span>
</template>
<style scoped>
.msg-avatar{border-radius:50%;display:inline-grid;place-items:center;flex:none;overflow:hidden;background:var(--selected);color:var(--primary);font-size:1rem;font-weight:700}.msg-avatar img{width:100%;height:100%;object-fit:cover}.msg-avatar.square{border-radius:.45rem}.tone-danger{background:color-mix(in srgb,var(--danger) 12%,var(--card));color:var(--danger)}.tone-warning{color:#c79b1f;background:color-mix(in srgb,#f4c948 14%,var(--card))}.tone-success{color:#6d8a1b;background:color-mix(in srgb,var(--lime) 14%,var(--card))}.tone-info{color:#9973d1;background:color-mix(in srgb,#aa85ea 12%,var(--card))}
</style>
