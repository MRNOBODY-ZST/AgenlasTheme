<script setup lang="ts">
import { inject, toRef } from 'vue'
import { viewContext } from './context'

const { openSections } = inject(viewContext)!
const manual = toRef(openSections, 'authenticatorManualCode', false)
const base = import.meta.env.BASE_URL
</script>
<template>
  <div class="auth-setup">
    <p>Download the <a href="#">Authenticator app</a>, add a new account, then {{ manual ? 'enter this code' : 'scan this barcode' }} to set up your account.</p>
    <div class="auth-stage" :class="{ 'auth-scan': !manual }">
      <div v-if="manual" class="auth-code">gi2kdnb54is709j</div>
      <div v-else class="auth-barcode">
        <img :src="base + 'media/apps/misc/qr.png'" width="503" height="497" alt="Scan this QR code">
      </div>
      <button type="button" class="auth-switch" @click="manual = !manual">
        <span class="button u-btn-light-primary">{{ manual ? 'Scan barcode instead' : 'Enter code manually' }}</span>
      </button>
    </div>
  </div>
</template>
<style scoped>
.auth-setup {
  --control-gap: calc(1.25 * var(--unit));
  text-align: center;
  font-weight: 600;
}
p { margin: 0 0 var(--control-gap); }
.auth-setup a { color: var(--primary); transition: color .2s; }
.auth-setup a:hover { color: light-dark(#30a6b6, #72d4e1); }
.auth-scan {
  container: auth-scan / inline-size;
  margin-inline: calc(-1.75 * var(--unit));
}
.auth-barcode {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  place-items: center;
  min-block-size: 497px;
}
.auth-barcode img {
  display: block;
  max-inline-size: 100%;
  block-size: auto;
}
.auth-switch {
  display: block;
  margin: var(--control-gap) auto 0;
}
.auth-switch:is(:hover, :active) .button {
  background-color: var(--primary);
  color: #fff;
  filter: none;
}
/* When the barcode scales down, the space around its mode switch is tappable. */
@container auth-scan (inline-size < 503px) {
  .auth-switch {
    margin-block-start: 0;
    padding-block: var(--control-gap);
  }
}
.auth-code {
  padding: var(--control-gap);
  border: 1px solid var(--border);
  border-radius: var(--modal-radius);
  font-size: calc(1.3 * var(--unit) + .6vw);
}
@media (min-width: 1200px) {
  .auth-code { font-size: calc(1.75 * var(--unit)); }
}
</style>
