<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute,useRouter } from 'vue-router'
import { Search } from '@lucide/vue'
import ShellDialog from '../../components/ShellDialog.vue'
import ChatThread from './ChatThread.vue'
import PageButtons from './PageButtons.vue'
import MessageAvatar from './MessageAvatar.vue'
import { useMessaging, type Contact } from './messaging'
import './messaging.css'
const props=defineProps<{path:string}>(), store=useMessaging(), route=useRoute(), router=useRouter()
const query=ref(''), contactList=ref(false), directoryFilter=ref('Online'), drawer=ref<Contact>()
const mode=computed(() => props.path.split('/').pop()), group=computed(()=>mode.value==='group')
const people=computed(()=>store.fixture?.contacts || [])
const current=computed(()=> people.value.find(p=>p.name===route.query.contact) || people.value.find(p=>p.name==='Brian Cox'))
const contacts=computed(()=>people.value.filter(c=>c.private && (c.name+' '+c.email).toLowerCase().includes(query.value.trim().toLowerCase())))
const groupMembers=computed(()=>[3,4,5,6,7,8,9].map(i=>people.value[i]).filter((c):c is Contact=>!!c))
const directoryPage=ref(1), perPage=12
const pageContacts=computed(()=>people.value.slice((directoryPage.value-1)*perPage,directoryPage.value*perPage))
const directoryPages=computed(()=>Math.max(1,Math.ceil(people.value.length/perPage)))
function choose(c:Contact) {
  contactList.value=false
  store.saved.seen[(group.value?'group:':'private:')+c.name]=true
  void router.push({query:{page:'apps/chat/private',contact:c.name}})
}
watch(()=>props.path,()=>{ query.value='';contactList.value=false;drawer.value=undefined;directoryFilter.value='Online' })
onMounted(store.load)
</script>
<template>
  <div class="messaging-page">
    <p v-if="store.error" class="messaging-empty" role="alert">{{store.error}} <button class="msg-link" @click="store.load()">Retry</button></p>
    <p v-else-if="!store.fixture" class="messaging-empty" role="status">Loading messages…</p>
    <template v-else-if="mode==='drawer'">
      <div class="directory-head"><h2>My Contacts <small>({{people.length}})</small></h2><select v-model="directoryFilter" aria-label="Contact status"><option v-for="s in ['Online','Pending','Declined','Accepted']" :key="s">{{s}}</option></select></div>
      <div v-if="directoryFilter==='Online'" class="directory-grid">
        <article v-for="p in pageContacts" :key="p.name" class="directory-card panel">
          <MessageAvatar :person="p" :size="75"/><h3>{{p.name}}</h3><p>{{p.job}}</p>
          <div class="directory-stats"><div><strong>$14,560</strong><span>Avg. Earnings</span></div><div><strong>$236,400</strong><span>Total Sales</span></div></div>
          <button class="msg-tint" @click="drawer=p">Send Message</button>
        </article>
      </div>
      <div v-else class="panel messaging-empty">No {{directoryFilter.toLowerCase()}} contacts.</div>
      <footer v-if="directoryFilter==='Online' && people.length" class="directory-count">
        <span>Showing {{(directoryPage-1)*perPage+1}} to {{Math.min(directoryPage*perPage,people.length)}} of {{people.length}} contacts</span>
        <PageButtons :page="directoryPage" :pages="directoryPages" @change="directoryPage=$event" />
      </footer>
      <Teleport to="body"><dialog v-if="drawer" :ref="el=>{const d=el as HTMLDialogElement|null;if(d && !d.open)d.showModal()}" class="chat-drawer" :aria-label="'Chat with '+drawer.name" @cancel.prevent="drawer=undefined" @click="($event.target===$event.currentTarget) && (drawer=undefined)">
        <ChatThread :contact="drawer" drawer @close="drawer=undefined"/>
      </dialog></Teleport>
    </template>
    <div v-else-if="current" class="chat-layout">
      <section class="chat-contacts panel" aria-label="Contacts">
        <div class="contacts-search"><Search :size="20"/><input v-model="query" type="search" placeholder="Search by username or email..." aria-label="Search by username or email"/></div>
        <div class="contact-list">
          <button v-for="c in contacts" :key="c.name" class="contact-row" :aria-label="'Chat with '+c.name" @click="choose(c)">
            <span class="presence-wrap"><MessageAvatar :person="c" :size="45"/><i v-if="c.presence" class="presence-dot"></i></span>
            <span class="contact-name"><strong>{{c.name}}</strong><small>{{c.email}}</small></span>
            <span class="contact-time"><time>{{c[group?'group':'private']?.time}}</time><b v-if="c[group?'group':'private']?.unread && !store.saved.seen[(group?'group:':'private:')+c.name]">{{c[group?'group':'private']?.unread}}</b></span>
          </button>
          <p v-if="!contacts.length" class="messaging-empty">No contacts found.</p>
        </div>
      </section>
      <ChatThread :contact="current" :group="group" @contacts="contactList=true"/>
    </div>
    <ShellDialog v-if="contactList" :title="group?'Group members':'Contacts'" @close="contactList=false">
      <div class="messaging-page"><button v-for="p in group?groupMembers:people" :key="p.name" class="contact-row" @click="choose(p)"><MessageAvatar :person="p" :size="35"/><span class="contact-name"><strong>{{p.name}}</strong><small>{{p.email}}</small></span></button></div>
    </ShellDialog>
  </div>
</template>
