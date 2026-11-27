<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { Ellipsis, FileUp, Paperclip, Users, X } from '@lucide/vue'
import MessageAvatar from './MessageAvatar.vue'
import { downloadAttachment, me, saveAttachments, useMessaging, type Attachment, type Contact } from './messaging'

const props = defineProps<{ contact: Contact; group?: boolean; drawer?: boolean }>()
const emit = defineEmits<{ close:[]; contacts:[] }>()
const store = useMessaging(), draft = ref(''), files = ref<Attachment[]>([]), error = ref('')
const log = ref<HTMLElement>(), fileInput = ref<HTMLInputElement>(), messageInput = ref<HTMLTextAreaElement>()
const options = ref(false), saving = ref(false)
const thread = computed(() => props.group ? 'group:default' : 'private:'+props.contact.name)
const seeded = computed(() => props.group || props.contact.name === 'Brian Cox' ? store.fixture?.messages || [] : [])
const messages = computed(() => [...seeded.value, ...(store.saved.chats[thread.value] || [])])
const members = computed(() => [3,4,5,6,7,8,9].map(i => store.fixture?.contacts[i]).filter((c):c is Contact=>!!c))
watch(thread, async () => {
  draft.value=''; files.value=[]; error.value=''; options.value=false
  await nextTick()
  if (log.value) log.value.scrollTop = store.saved.chats[thread.value]?.length ? log.value.scrollHeight : 0
}, { immediate:true })
async function send() {
  const text=draft.value.trim()
  if ((!text && !files.value.length) || saving.value) return
  ;(store.saved.chats[thread.value] ||= []).push({ own:true, time:'Just now', body:text, files:[...files.value] })
  draft.value=''; files.value=[]
  await nextTick()
  if(log.value) log.value.scrollTop=log.value.scrollHeight
  messageInput.value?.focus()
}
async function attach(evt: Event) {
  const input=evt.target as HTMLInputElement, key=thread.value
  saving.value=true; error.value=''
  try { const attached=await saveAttachments(input.files); if(thread.value===key) files.value.push(...attached) }
  catch { error.value='The attachment could not be saved in this browser.' }
  finally { input.value=''; saving.value=false }
}
async function download(f: Attachment) {
  try { await downloadAttachment(f) } catch { error.value='This attachment is unavailable in this browser.' }
}
function enter(e: KeyboardEvent) {
  if (!e.shiftKey && !e.isComposing) { e.preventDefault(); void send() }
}
</script>
<template>
  <section class="chat-thread panel" :class="{inDrawer:drawer}" :aria-label="group?'Group chat':'Chat with '+contact.name">
    <header class="chat-head">
      <button v-if="group" class="member-stack" title="View group members" aria-label="View group members" @click="emit('contacts')">
        <MessageAvatar v-for="m in members" :key="m.name" :person="m" :size="35"/><span>+42</span>
      </button>
      <div v-else><h2>{{contact.name}}</h2><small><i class="active-dot"></i>Active</small></div>
      <div class="thread-options">
        <button v-if="!drawer" class="messaging-icon" aria-label="Conversation options" :aria-expanded="options" @click="options=!options" @keydown.esc="options=false"><Ellipsis/></button>
        <button v-else class="messaging-icon" aria-label="Close conversation" @click="emit('close')"><X/></button>
        <div v-if="options" class="messaging-popup" @keydown.esc="options=false"><button @click="options=false;emit('contacts')"><Users :size="16"/>{{ group ? 'View group members' : 'View contacts' }}</button></div>
      </div>
    </header>
    <div ref="log" class="chat-log" role="log" aria-label="Message history" aria-live="polite">
      <div v-if="!messages.length" class="messaging-empty">No messages yet.</div>
      <article v-for="(m,i) in messages" :key="thread+i" class="chat-bubble" :class="{own:m.own}">
        <div class="bubble-heading"><MessageAvatar :person="m.own?me:contact" :size="35"/><strong>{{m.own?'You':contact.name}}</strong><time>{{m.time}}</time></div>
        <div class="bubble-text"><span v-if="m.body">{{m.body}}</span><button v-for="f in m.files" :key="f.id" class="file-link" @click="download(f)"><Paperclip :size="14"/>{{f.name}}</button></div>
      </article>
    </div>
    <form class="chat-foot" @submit.prevent="send">
      <textarea ref="messageInput" v-model="draft" placeholder="Type a message" aria-label="Type a message" rows="2" @keydown.enter="enter"></textarea>
      <div v-if="files.length" class="file-list"><button v-for="f in files" :key="f.id" class="file-chip" type="button" :aria-label="'Remove '+f.name" @click="files=files.filter(x=>x.id!==f.id)">{{ f.name }} <X :size="12"/></button></div>
      <small v-if="error" role="alert">{{error}}</small>
      <input ref="fileInput" type="file" multiple hidden @change="attach"/>
      <div class="chat-actions"><div>
        <button type="button" class="messaging-icon" aria-label="Attach file" title="Attach file" @click="fileInput?.click()"><Paperclip/></button>
        <button type="button" class="messaging-icon" aria-label="Upload file" title="Upload file" @click="fileInput?.click()"><FileUp/></button>
      </div><button class="msg-primary" :disabled="saving">Send</button></div>
    </form>
  </section>
</template>
