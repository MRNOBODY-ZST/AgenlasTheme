<script setup lang="ts">
import { shellGlyphs, type ShellGlyph } from './shellGlyphs'

withDefaults(defineProps<{ name: ShellGlyph; size?: number }>(), { size: 20 })
</script>

<template>
  <i class="good-icon" aria-hidden="true" :style="{ fontSize: size + 'px' }"
    :data-ink="shellGlyphs[name][0]" :data-shade="shellGlyphs[name][1]" />
</template>

<style scoped>
@font-face {
  font-family: 'Good Shell Icons';
  src: url('../assets/keenicons-shell.woff2') format('woff2');
  font-weight: 400;
  font-style: normal;
  font-display: block;
}
.good-icon {
  position: relative;
  display: inline-block;
  flex: none;
  width: 1em;
  height: 1em;
  font-family: 'Good Shell Icons';
  font-style: normal;
  font-weight: 400;
  line-height: 1;
  vertical-align: middle;
  letter-spacing: 0;
  -webkit-font-smoothing: antialiased;
}
.good-icon::before, .good-icon::after { position: absolute; inset: 0; }
.good-icon::before { content: attr(data-shade); opacity: .3; }
.good-icon::after { content: attr(data-ink); }
</style>
