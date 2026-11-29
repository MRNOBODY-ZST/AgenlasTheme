<script setup lang="ts">
import MessageAvatar from './MessageAvatar.vue'
import { computed,ref,watch } from 'vue'
import { X } from '@lucide/vue'
import type {Contact} from './messaging'
const value=defineModel<string>({required:true})
const props=defineProps<{contacts:Contact[];label:string}>()
const tokens=ref<string[]>(value.value.split(/[,;]/).map(s=>s.trim()).filter(Boolean)), input=ref(''), focus=ref(false)
const choices=computed(()=>input.value.trim()?props.contacts.filter(c=>(c.name+' '+c.email).toLowerCase().includes(input.value.trim().toLowerCase())&&!tokens.value.includes(c.email)).slice(0,5):[])
function sync() { value.value=[...tokens.value,input.value.trim()].filter(Boolean).join(', ') }
function add(choice?:string) {
  const proposed=(choice || input.value).split(/[,;]/).map(s=>s.trim()).filter(Boolean)
  if (!proposed.length) return
  tokens.value=[...new Set([...tokens.value,...proposed])];input.value='';sync()
}
const tokenPeople = computed(() => new Map(props.contacts.map(person => [person.email, person])))
function key(e:KeyboardEvent) {
  if (e.isComposing) return
  if (['Enter',',',';'].includes(e.key)) { e.preventDefault();add(choices.value[0]?.email) }
  if(e.key==='Backspace'&&!input.value){tokens.value.pop();sync()}
}
watch(value,v=>{if(v!==[...tokens.value,input.value.trim()].filter(Boolean).join(', ')){tokens.value=v.split(/[,;]/).map(s=>s.trim()).filter(Boolean);input.value=''}})
</script>
<template>
  <div class="recipient-field">
    <button v-for="t in tokens" :key="t" type="button" class="recipient-chip" :title="'Remove '+t" @click="tokens=tokens.filter(s=>s!==t);sync()"><MessageAvatar v-if="tokenPeople.get(t)" :person="tokenPeople.get(t)!" :size="25"/>{{tokenPeople.get(t)?.name || t}}<X :size="11"/></button>
    <input v-model="input" type="text" :aria-label="label" autocomplete="off" @focus="focus=true" @blur="focus=false;add()" @keydown="key" @input="sync"/>
    <div v-if="focus && choices.length" class="messaging-popup recipient-options"><button v-for="c in choices" :key="c.email" type="button" @pointerdown.prevent @click="add(c.email)">{{c.name}} <small>{{c.email}}</small></button></div>
  </div>
</template>
