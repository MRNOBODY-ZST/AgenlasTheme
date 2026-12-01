<script setup lang="ts">
import { computed, ref } from 'vue'
import { Eye, EyeOff } from '@lucide/vue'

const value = defineModel<string>({ required: true })
const props = defineProps<{ name: string; placeholder?: string }>()
const visible = ref(false)
const input = ref<HTMLInputElement>()
const strength = computed(() => {
  const s = value.value
  const matches = [s.length >= 8, /[a-z]/.test(s), /[A-Z]/.test(s), /\d/.test(s), /[^\w\s]/.test(s)]
  return Math.floor(matches.filter(Boolean).length * 4 / matches.length)
})
function toggle() {
  visible.value = !visible.value
  input.value?.focus()
}
</script>
<template>
  <div class="dialog-password u-mb-3">
    <input ref="input" v-model="value" :type="visible ? 'text' : 'password'" :name="props.name"
      :placeholder="placeholder" :aria-label="placeholder || name" autocomplete="new-password" class="control" />
    <button type="button" :aria-label="visible ? 'Hide password' : 'Show password'" :aria-pressed="visible" @click="toggle">
      <component :is="visible ? Eye : EyeOff" :size="18" />
    </button>
  </div>
  <div class="dialog-password-strength u-mb-3" role="meter" aria-label="Password strength" aria-valuemin="0" aria-valuemax="4" :aria-valuenow="strength">
    <span v-for="segment in 4" :key="segment" :class="{ active: segment <= strength }" />
  </div>
</template>
<style scoped>
.dialog-password { position: relative; }
.dialog-password .control { padding-inline-end: calc(3.5 * var(--unit)); }
.dialog-password button { position: absolute; inset-block:0; inset-inline-end:var(--unit); display:grid; place-items:center; color:var(--modal-muted); }
.dialog-password-strength { display:flex; gap:calc(.5 * var(--unit)); }
.dialog-password-strength span { flex:1; height:5px; border-radius:4px; background:var(--border); }
.dialog-password-strength span.active { background:var(--lime); }
</style>
