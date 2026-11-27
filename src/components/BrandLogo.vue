<script setup lang="ts">
import { brand, homeUrl } from '../brand'

defineProps<{ mark?: boolean }>()
</script>

<template>
  <img
    class="site-brand"
    :class="{ 'site-mark': mark }"
    :src="homeUrl + (mark ? brand.iconPath : brand.logoPath)"
    :width="mark ? 32 : 268"
    :height="mark ? 32 : 62"
    :alt="brand.name"
  />
</template>

<style>
.site-brand {
  display: block;
  width: var(--brand-width, 146px);
  max-width: 100%;
  height: auto;
  object-fit: contain;
}
.site-brand.site-mark { width: 32px; height: 32px; }
:where([data-theme='dark'], .dark-header, .dark-sidebar .brand-row, .land-foot) .site-brand:not(.site-mark) {
  border-radius: 6px;
  background: #faf0df;
}
</style>
