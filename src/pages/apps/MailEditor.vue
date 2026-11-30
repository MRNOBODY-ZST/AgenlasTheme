<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { Bold, ChevronDown, CodeXml, Image, Italic, Paperclip, Save, Settings, Trash2, Underline, X } from '@lucide/vue'
import RecipientField from './RecipientField.vue'
import { newDraft, safeFormat, saveAttachments, useMessaging, vDismissPopup, type Draft } from './messaging'
const props=defineProps<{draftKey:string;threadId?:string;initialTo?:string;initialSubject?:string}>()
const emit=defineEmits<{ sent:[id:string]; discard:[]; saved:[folder?:string] }>()
const store=useMessaging(), isReply=computed(()=>!!props.threadId)
const initial=store.saved.drafts[props.draftKey] || {...newDraft(),to:props.initialTo || '',subject:props.initialSubject || ''}
const draft=ref<Draft>({...initial, files:[...initial.files]})
const showCc=ref(!!draft.value.cc), showBcc=ref(!!draft.value.bcc), tools=ref(false), sendOptions=ref(false)
const editor=ref<HTMLDivElement>(), input=ref<HTMLInputElement>(), imageInput=ref<HTMLInputElement>(), error=ref(''), saving=ref(false)
const format=ref('p'), preview=ref(false), scheduling=ref(false), sendAt=ref('')
onMounted(()=>{ if(editor.value) { if(draft.value.format) editor.value.innerHTML=safeFormat(draft.value.format);else editor.value.innerText=draft.value.body } })
let finalized=false
watch(draft,val=>{
  if(!finalized)store.saved.drafts[props.draftKey]={...val,files:[...val.files]}
},{deep:true,flush:'sync'})
function capture(){ if(editor.value){ draft.value.body=editor.value.innerText;draft.value.format=safeFormat(editor.value.innerHTML) } }
function command(cmd:string,arg?:string){editor.value?.focus();document.execCommand(cmd,false,arg);capture()}
function paste(e:ClipboardEvent){e.preventDefault();command('insertText',e.clipboardData?.getData('text/plain') || '')}
async function attach(e:Event) {
  const el=e.target as HTMLInputElement;saving.value=true;error.value=''
  try{draft.value.files.push(...await saveAttachments(el.files))}catch{error.value='The attachment could not be saved in this browser.'}
  finally{el.value='';saving.value=false}
}
function discard(){finalized=true;delete store.saved.drafts[props.draftKey];emit('discard')}
function save(){store.flag('draft:'+props.draftKey,{folder:'Draft'}); draft.value.scheduledAt=undefined;store.saved.drafts[props.draftKey]={...draft.value,files:[...draft.value.files]};emit('saved')}
function fileDraft(folder:'Archive'|'Scheduled',due?:number) {
  const key=props.draftKey.startsWith('delivery:') ? props.draftKey : 'delivery:'+crypto.randomUUID()
  finalized=true
  if (key!==props.draftKey) {
    delete store.saved.drafts[props.draftKey]
    delete store.saved.flags['draft:'+props.draftKey]
  }
  store.saved.drafts[key]={...draft.value,scheduledAt:due,replyThread:props.threadId,files:[...draft.value.files]}
  store.flag('draft:'+key,{folder})
  emit('saved',folder)
}
function schedule(){
  if (!validateMessage()) return
  const due=Date.parse(sendAt.value)
  if (!Number.isFinite(due) || due<=Date.now()) { error.value='Choose a future send time.'; return }
  fileDraft('Scheduled',due)
}
function validateMessage(){
  error.value='';const targets=draft.value.to.split(/[,;]/).map(s=>s.trim()).filter(Boolean)
  const addresses=[...targets,...[draft.value.cc,draft.value.bcc].flatMap(s=>s.split(/[,;]/).map(a=>a.trim()).filter(Boolean))]
  if(!targets.length || !addresses.every(email=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))){error.value='Enter a valid email address for each recipient.';return}
  if(!draft.value.body.trim()&&!draft.value.files.length){error.value='Write a message or attach a file.';editor.value?.focus();return}
  return !saving.value
}
function send(){
  if(!validateMessage())return
  finalized=true
  const item=store.sendMail({...draft.value,subject:draft.value.subject.trim() || '(No subject)'},props.threadId,props.draftKey)
  emit('sent',item.id)
}
async function toggle(label:'Cc'|'Bcc'){if(label==='Cc')showCc.value=true;else showBcc.value=true;await nextTick();document.querySelector<HTMLInputElement>(`.mail-editor input[aria-label="${label}"]`)?.focus()}
function replyTo(address:string) {
  if (address) draft.value.to=address
  editor.value?.focus()
  editor.value?.scrollIntoView({block:'center'})
}
defineExpose({replyTo})
</script>
<template>
  <form class="mail-editor" @submit.prevent="send">
    <div class="recipient-line"><strong>To:</strong><RecipientField v-model="draft.to" label="To" :contacts="store.fixture?.contacts || []"/><div class="cc-buttons"><button v-if="!showCc" type="button" @click="toggle('Cc')">Cc</button><button v-if="!showBcc" type="button" @click="toggle('Bcc')">Bcc</button></div></div>
    <div v-if="showCc" class="recipient-line"><strong>Cc:</strong><RecipientField v-model="draft.cc" label="Cc" :contacts="store.fixture?.contacts || []"/><button type="button" class="messaging-icon" aria-label="Remove Cc" @click="showCc=false;draft.cc=''"><X/></button></div>
    <div v-if="showBcc" class="recipient-line"><strong>Bcc:</strong><RecipientField v-model="draft.bcc" label="Bcc" :contacts="store.fixture?.contacts || []"/><button type="button" class="messaging-icon" aria-label="Remove Bcc" @click="showBcc=false;draft.bcc=''"><X/></button></div>
    <input v-model="draft.subject" class="mail-subject-input" aria-label="Subject" placeholder="Subject"/>
    <div class="format-tools" role="toolbar" aria-label="Message formatting">
      <select v-model="format" aria-label="Paragraph style" @change="command('formatBlock',format)"><option value="p">Normal</option><option value="h2">Heading 1</option><option value="h3">Heading 2</option></select>
      <span class="format-group"><button v-for="[label,icon,cmd] in [['Bold',Bold,'bold'],['Italic',Italic,'italic'],['Underline',Underline,'underline']]" :key="String(label)" type="button" :aria-label="String(label)" :title="String(label)" @mousedown.prevent @click="command(String(cmd))"><component :is="icon"/></button>
      </span><span class="format-group"><button type="button" aria-label="Attach image" title="Attach image" @click="imageInput?.click()"><Image/></button>
      <button type="button" aria-label="Code block" title="Code block" @mousedown.prevent @click="command('formatBlock','pre')"><CodeXml/></button></span>
    </div>
    <div ref="editor" class="message-editor-area" :class="{short:isReply}" role="textbox" aria-label="Message body" aria-multiline="true" contenteditable="true" data-placeholder="Type your text here..." @input="capture" @paste="paste"></div>
    <div class="attachment-zone"><button v-for="f in draft.files" :key="f.id" class="file-chip" type="button" :aria-label="'Remove '+f.name" @click="draft.files=draft.files.filter(x=>x.id!==f.id)"><Paperclip :size="13"/>{{f.name}}<X :size="12"/></button></div>
    <input ref="input" hidden type="file" multiple @change="attach"/><input ref="imageInput" hidden type="file" accept="image/*" multiple @change="attach"/>
    <p v-if="error" class="mail-error" role="alert">{{error}}</p>
    <div class="editor-actions">
      <div class="editor-action-group"><div class="send-split">
        <button class="msg-primary" :disabled="saving">Send</button><button type="button" class="msg-primary" title="Send options" aria-label="Send options" :aria-expanded="sendOptions" @click="sendOptions=!sendOptions"><ChevronDown :size="14"/></button>
        <div v-if="sendOptions" v-dismiss-popup="()=>{sendOptions=false;scheduling=false}" class="messaging-popup pop-up">
          <template v-if="scheduling"><label class="schedule-send-time">Send at<input v-model="sendAt" aria-label="Send at" type="datetime-local"></label><button type="button" @click="schedule">Schedule</button></template>
          <template v-else><button type="button" @click="scheduling=true">Schedule send</button><button type="button" @click="fileDraft('Archive')">Save &amp; archive</button></template>
          <button type="button" @click="sendOptions=false;scheduling=false">Cancel</button></div>
      </div><button type="button" class="messaging-icon" aria-label="Attach file" title="Attach file" @click="input?.click()"><Paperclip/></button>
      <button type="button" class="messaging-icon" aria-label="Save draft" title="Save draft" @click="save"><Save/></button></div>
      <div class="editor-action-group"><div class="action-wrap"><button type="button" class="messaging-icon" title="More actions" aria-label="More actions" @click="tools=!tools"><Settings/></button><div v-if="tools" v-dismiss-popup="()=>tools=false" class="messaging-popup pop-up right-popup"><button type="button" @click="preview=!preview;tools=false">Preview message</button><button type="button" @click="save">Save draft</button></div></div>
      <button type="button" title="Discard draft" aria-label="Discard draft" class="messaging-icon" @click="discard"><Trash2/></button></div>
    </div><div v-if="preview" class="draft-preview"><strong>{{draft.subject || 'Message preview'}}</strong><p>{{draft.body}}</p></div>
  </form>
</template>
