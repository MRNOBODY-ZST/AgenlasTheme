<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { ArrowDownUp, Bookmark, ChevronDown, MailOpen, Paperclip, Printer, Reply, Star } from '@lucide/vue'
import MailEditor from './MailEditor.vue'
import MessageAvatar from './MessageAvatar.vue'
import { downloadAttachment, safeFormat, trip, tripTitle, useMessaging, type Attachment, type Mail, type Person } from './messaging'
const props=defineProps<{messageId:string}>()
const emit=defineEmits<{saved:[]}>()
const store=useMessaging(), opened=ref<Record<string,boolean>>({}), detail=ref(''),reverse=ref(false),failure=ref(''),notice=ref('')
const editor=ref<InstanceType<typeof MailEditor>>(), editorVersion=ref(0)
const mail=computed(()=>store.mail.find(m=>m.id===props.messageId)), isTrip=computed(()=>props.messageId===trip)
const subject=computed(()=>isTrip.value?tripTitle:mail.value?.subject || '')
const recipients=computed(()=>isTrip.value?'e.smith@kpmg.com.au, max@kt.com, sean@dellito.com':mail.value?.fromEmail || mail.value?.to || '')
interface Entry extends Person { key:string;time:string;date:string;preview:string;body:string[];details:Record<string,string>;files?:Attachment[];format?:string }
function entry(m:Mail): Entry {
  return {...m,key:m.id,date:m.time,preview:m.body,body:m.body.split('\n'),details:{From:m.fromEmail || m.name,To:m.to || 'me',Subject:m.subject,...(m.cc?{Cc:m.cc}:{}),...(m.bcc?{Bcc:m.bcc}:{})}}
}
const entries=computed(()=>{
  const base:Entry[]=isTrip.value?(store.fixture?.thread || []).map((m,i)=>({...m,key:'trip-'+i})):mail.value?[entry(mail.value)]:[]
  const items=[...base,...(store.saved.replies[props.messageId] || []).map(entry)]
  return reverse.value?items.reverse():items
})
watch(()=>props.messageId,()=>{opened.value={};detail.value='';reverse.value=false;notice.value='';errorReset()}, {immediate:true})
function errorReset(){ failure.value='' }
function expanded(key:string){return opened.value[key] ?? (key===entries.value.find(m=>m.key===(isTrip.value?'trip-0':props.messageId))?.key)}
function toggle(key:string){opened.value[key]=!expanded(key);detail.value=''}
async function focusReply(){await nextTick();editor.value?.focus()}
function sent(id:string){editorVersion.value++;opened.value[id]=true;notice.value='Reply sent.'}
function printThread(){window.print()}
async function download(f:Attachment){try{await downloadAttachment(f)}catch{failure.value='This attachment is unavailable in this browser.'}}
</script>
<template>
  <section class="thread-content" v-if="entries.length">
    <div class="thread-title"><div><h2>{{subject}}</h2><span v-for="tag in isTrip?[{text:'inbox',color:'primary'},{text:'important',color:'danger'}]:mail?.tags" :key="tag.text" class="mail-tag" :class="'tag-'+tag.color">{{tag.text}}</span></div>
      <div><button class="messaging-icon" aria-label="Reverse message order" title="Sort" @click="reverse=!reverse"><ArrowDownUp/></button><button class="messaging-icon" aria-label="Print thread" title="Print" @click="printThread"><Printer/></button></div>
    </div>
    <article v-for="message in entries" :key="message.key" class="thread-item">
      <div class="thread-heading">
        <button class="thread-person" :aria-expanded="expanded(message.key)" @click="toggle(message.key)"><MessageAvatar :person="message" :size="50" square/><span><b>{{message.name}} <i class="active-dot"></i> <small>{{message.time}}</small></b><span v-if="!expanded(message.key)">{{message.preview}}</span></span></button>
        <div v-if="expanded(message.key)" class="thread-recipient"><button @click="detail=detail===message.key?'':message.key">to {{message.name==='You'?'recipient':'me'}} <ChevronDown :size="13"/></button>
          <dl v-if="detail===message.key" class="messaging-popup"><template v-for="(value,key) in message.details" :key="key"><dt>{{key}}</dt><dd>{{value}}</dd></template></dl>
        </div>
        <div class="thread-utilities"><small>{{message.date}}</small><span class="thread-actions"><button class="messaging-icon" :class="{starred:store.flags(message.key).starred}" aria-label="Star message" :aria-pressed="!!store.flags(message.key).starred" @click="store.flag(message.key,{starred:!store.flags(message.key).starred})"><Star/></button><button class="messaging-icon" :class="{marked:store.flags(message.key).important}" aria-label="Mark message important" :aria-pressed="!!store.flags(message.key).important" @click="store.flag(message.key,{important:!store.flags(message.key).important})"><Bookmark/></button><button class="messaging-icon" aria-label="Reply to message" title="Reply" @click="focusReply"><Reply/></button>
          <button class="messaging-icon" aria-label="Show message details" @click="opened[message.key]=true;detail=message.key"><MailOpen/></button></span></div>
      </div>
      <div v-if="expanded(message.key)" class="mail-body-text"><div v-if="message.format" v-html="safeFormat(message.format)"></div><template v-else><p v-for="(p,i) in message.body" :key="i">{{p}}</p></template><button v-for="f in message.files" :key="f.id" class="file-link" @click="download(f)"><Paperclip :size="14"/>{{f.name}}</button></div>
    </article>
    <p v-if="failure" class="mail-error" role="alert">{{failure}}</p><p v-if="notice" class="mail-status" role="status">{{notice}}</p>
    <MailEditor ref="editor" :key="messageId+':'+editorVersion" :draft-key="messageId" :initial-to="recipients" :initial-subject="'Re: '+subject.replace(/^Re: /i,'')" @sent="sent" @saved="emit('saved')" @discard="editorVersion++;notice='Reply discarded.'"/>
  </section>
  <div v-else class="messaging-empty"><MailOpen :size="26"/><p>Message not found.</p></div>
</template>
