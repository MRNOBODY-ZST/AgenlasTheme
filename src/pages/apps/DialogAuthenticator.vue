<script setup lang="ts">
import { ref } from 'vue'
const manual = ref(false)
const base = import.meta.env.BASE_URL
</script>
<template>
  <div class="auth-setup">
    <p>Download the <span>Authenticator app</span>, add a new account, then {{ manual ? 'enter this code' : 'scan this barcode' }} to set up your account.</p>
    <div v-if="manual" class="auth-code">gi2kdnb54is709j</div>
    <img v-else :src="base + 'media/apps/misc/qr.png'" alt="Scan this QR code">
    <button type="button" class="button u-btn-light-primary" @click="manual = !manual">{{ manual ? 'Scan barcode instead' : 'Enter code manually' }}</button>
  </div>
</template>
<style scoped>
.auth-setup { text-align:center; font-weight:600; }
p { margin:0 0 calc(1.25 * var(--unit)); }
p span { color:var(--primary); }
img { display:block; width:min(497px,100%); height:497px; object-fit:contain; margin-inline:auto; }
button { margin-top:calc(1.25 * var(--unit)); }
.auth-code { padding:calc(1.25 * var(--unit)); border:1px solid var(--border); border-radius:var(--modal-radius); font-size:calc(1.75 * var(--unit)); }
</style>
