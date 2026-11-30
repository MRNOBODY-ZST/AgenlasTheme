<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Archive, ArrowDownUp, ArrowLeft, Bookmark, ChevronLeft, ChevronRight, CircleAlert, FilePenLine, FolderInput, Inbox, ListFilter, MailCheck, Menu, Plus, RefreshCw, Search, Send, Settings, Star, Trash2, X } from '@lucide/vue'
import MailEditor from './MailEditor.vue'
import MailThread from './MailThread.vue'
import MessageAvatar from './MessageAvatar.vue'
import { me, trip, useMessaging, vDismissPopup, type Mail } from './messaging'
import './messaging.css'
const props=defineProps<{path:string}>(),store=useMessaging(),router=useRouter(),route=useRoute()
const kind=computed(()=>props.path.split('/').pop()),folder=computed(()=>String(route.query.folder || 'Inbox'))
const composeKey=computed(()=>typeof route.query.draft==='string' && /^(forward|delivery):/.test(route.query.draft) ? route.query.draft : 'compose')
const messageId=computed(()=>String(route.query.message || trip))
const query=ref(''), filter=ref('All'), order=ref('Newest'), page=ref(1), size=ref(10), selected=ref<string[]>([])
const menu=ref(''), foldersOpen=ref(false),addLabel=ref(false),labelText=ref(''),notice=ref('')
const folders=[{name:'Inbox',icon:Inbox},{name:'Marked',icon:Star},{name:'Draft',icon:FilePenLine},{name:'Sent',icon:Send},{name:'Trash',icon:Trash2}]
const labels=computed(()=>['Custom Work','Partnership','In Progress',...store.saved.labels])
const extra=computed(()=>['Archive','Spam','Scheduled'].filter(n=>store.mail.some(m=>store.flags(m.id).folder===n) || drafts.value.some(m=>draftFolder(m.id)===n)))
function draftFolder(id:string){
  if(store.saved.drafts[id.slice(6)]?.scheduledAt)return 'Scheduled'
  return store.saved.flags[id]?.folder || 'Draft'
}
const drafts=computed<Mail[]>(()=>Object.entries(store.saved.drafts).map(([key,d])=>({...me,...d,id:'draft:'+key,time:'Draft',tags:[],subject:d.subject || '(No subject)'})))
const count=computed(()=>store.mail.filter(m=>store.flags(m.id).folder==='Inbox'&&!store.flags(m.id).read).length)
const visible=computed(()=>{
  let rows:Mail[]
  if(folder.value==='Draft' || folder.value==='Scheduled') rows=drafts.value.filter(m=>draftFolder(m.id)===folder.value)
  else rows=store.mail.filter(m=>{
    const f=store.flags(m.id)
    if(folder.value==='Marked')return f.folder!=='Trash' && (f.starred || f.important)
    if(labels.value.includes(folder.value))return f.folder!=='Trash' && f.label===folder.value
    return f.folder===folder.value
  })
  if(folder.value==='Archive')rows=[...rows,...drafts.value.filter(m=>draftFolder(m.id)==='Archive')]
  if(labels.value.includes(folder.value))rows=[...rows,...drafts.value.filter(m=>store.flags(m.id).label===folder.value)]
  rows=rows.filter(m=>{
    const q=query.value.trim().toLowerCase(),f=store.flags(m.id)
    if(q && ![m.name,m.subject,m.body,m.to,...m.tags.map(t=>t.text)].some(s=>s?.toLowerCase().includes(q)))return false
    return filter.value==='All' || (filter.value==='Read'?!!f.read:filter.value==='Unread'?!f.read:filter.value==='Starred'?!!f.starred:!f.starred)
  })
  if(order.value==='Oldest')rows=rows.slice().reverse()
  if(order.value==='Unread')rows=rows.slice().sort((a,b)=>Number(store.flags(a.id).read)-Number(store.flags(b.id).read))
  return rows
})
const pages=computed(()=>Math.max(1,Math.ceil(visible.value.length/size.value)))
const rows=computed(()=>visible.value.slice((page.value-1)*size.value,page.value*size.value))
const allSelected=computed(()=>!!rows.value.length && rows.value.every(m=>selected.value.includes(m.id)))
watch([query,filter,order,size],()=>{page.value=1;selected.value=[]})
watch(pages,n=>{if(page.value>n)page.value=n})
watch(()=>route.fullPath,()=>{menu.value='';foldersOpen.value=false;selected.value=[];page.value=1;query.value='';filter.value='All';notice.value=''})
onMounted(store.load)
function go(name:string, extra:Record<string,string>={}) {return router.push({query:{page:'apps/inbox/'+name,...extra}})}
async function list(name='Inbox',message=''){await go('listing',name==='Inbox'?{}:{folder:name});notice.value=message}
function mailLink(id:string) {
  if(id==='draft:compose')return '?page=apps/inbox/compose'
  if(/^draft:(forward|delivery):/.test(id))return '?page=apps/inbox/compose&draft='+encodeURIComponent(id.slice(6))
  const key=id.startsWith('draft:')?id.slice(6):id
  return '?page=apps/inbox/reply&message='+encodeURIComponent(key)
}
function openMail(m:Mail) {
  if(m.id.startsWith('draft:')){
    const key=m.id.slice(6)
    if(key==='compose')void go('compose')
    else if(/^(forward|delivery):/.test(key))void go('compose',{draft:key})
    else void go('reply',{message:key})
  }else{store.flag(m.id,{read:true});void go('reply',{message:m.id})}
}
function chooseAll(){selected.value=allSelected.value?[]:rows.value.map(m=>m.id)}
function setMenu(id:string){menu.value=menu.value===id?'':id}
function move(ids:string[],destination:string) {
  if(!ids.length)return
  for(const id of ids) {
    if(id.startsWith('draft:')){
      const draft=store.saved.drafts[id.slice(6)]
      if(destination==='Trash'){delete store.saved.drafts[id.slice(6)];delete store.saved.flags[id]}
      else if(labels.value.includes(destination))store.flag(id,{label:destination})
      else if(draft){draft.scheduledAt=undefined;store.flag(id,{folder:destination==='Inbox'?'Draft':destination})}
      continue
    }
    if(labels.value.includes(destination))store.flag(id,{label:destination})
    else store.flag(id,{folder:destination})
  }
  menu.value='';selected.value=[]
  if(kind.value==='reply')void list('Inbox','Message moved to '+destination+'.')
  else notice.value=ids.length+' message'+(ids.length===1?'':'s')+' moved to '+destination+'.'
}
function changeMessage(offset:number){
  const ids=[trip,...store.mail.map(m=>m.id).filter(id=>id!==trip)],i=ids.indexOf(messageId.value)
  const id=ids[(i+offset+ids.length)%ids.length]!
  store.flag(id,{read:true});void go('reply',{message:id})
}
function createLabel(){
  const name=labelText.value.trim()
  if(!name)return
  if([...labels.value,...folders.map(f=>f.name),'Archive','Spam','Scheduled'].some(s=>s.toLowerCase()===name.toLowerCase())){notice.value='This label already exists.';return}
  store.saved.labels.push(name);labelText.value='';addLabel.value=false;void list(name)
}
function badge(name:string){if(name==='Inbox')return count.value;if(name==='Draft')return drafts.value.filter(m=>draftFolder(m.id)==='Draft').length;return 0}
function saved(folder='Draft') { void list(folder,folder==='Scheduled'?'Message scheduled.':folder==='Archive'?'Draft archived.':'Draft saved.') }
const settingsLinks=[['New Group','apps/chat/group'],['Contacts','apps/chat/drawer'],['Groups','apps/chat/group'],['Calls',''],['Settings','account/settings'],['Help','apps/support-center/overview'],['Privacy','account/security']]
async function reload(){await store.load();notice.value='Inbox is up to date.'}
</script>
<template>
  <div class="messaging-page" :data-mail-view="kind" @keydown.esc="menu='';foldersOpen=false;addLabel=false">
    <p v-if="store.error" class="messaging-empty" role="alert">{{store.error}} <button class="msg-link" @click="store.load()">Retry</button></p>
    <p v-else-if="!store.fixture" class="messaging-empty" role="status">Loading inbox…</p>
    <div v-else class="mail-layout">
      <button v-if="foldersOpen" class="folder-backdrop" aria-label="Close folders" @click="foldersOpen=false"></button>
      <aside class="mail-folders panel" :class="{show:foldersOpen}" aria-label="Mail folders">
        <button class="folder-close messaging-icon" aria-label="Close folders" @click="foldersOpen=false"><X/></button>
        <a class="msg-primary compose-link" href="?page=apps/inbox/compose" @click.prevent="go('compose')">New Message</a>
        <nav><button v-for="f in folders" :key="f.name" :class="{active:folder===f.name}" @click="list(f.name)"><component :is="f.icon"/><span>{{f.name}}</span><small v-if="badge(f.name)">{{badge(f.name)}}</small></button>
          <button v-for="f in extra" :key="f" :class="{active:folder===f}" @click="list(f)"><Archive/><span>{{f}}</span></button>
        </nav>
        <nav class="label-nav"><button v-for="(l,i) in labels" :key="l" :class="{active:folder===l}" @click="list(l)"><i class="label-mark" :class="'label-'+(i%3)"></i><span>{{l}}</span></button>
          <button v-if="!addLabel" @click="addLabel=true"><Plus/><span>Add Label</span></button>
          <form v-else class="new-label" @submit.prevent="createLabel"><input v-model="labelText" aria-label="New label name" placeholder="Label name" maxlength="40" required/><button title="Create label" aria-label="Create label"><Plus :size="17"/></button></form>
        </nav>
      </aside>
      <section class="mail-main panel">
        <header class="mail-toolbar">
          <button class="messaging-icon folder-show" aria-label="Show folders" @click="foldersOpen=true"><Menu/></button>
          <template v-if="kind==='listing'">
            <div class="toolbar-group"><input class="mail-check" type="checkbox" aria-label="Select all messages" :checked="allSelected" :indeterminate="selected.length>0&&!allSelected" @change="chooseAll"/>
              <button class="messaging-icon" title="Reload" aria-label="Reload inbox" @click="reload"><RefreshCw/></button>
              <button class="messaging-icon" title="Archive" aria-label="Archive selected messages" :disabled="!selected.length || folder==='Draft'" @click="move(selected,'Archive')"><Archive/></button>
              <button class="messaging-icon" title="Delete" aria-label="Delete selected messages" :disabled="!selected.length || folder==='Trash'" @click="move(selected,'Trash')"><Trash2/></button>
              <div class="action-wrap"><button class="messaging-icon" aria-label="Filter messages" title="Filter messages" @click="setMenu('filter')"><ListFilter/></button>
                <div v-if="menu==='filter'" v-dismiss-popup="()=>menu=''" class="messaging-popup"><button v-for="f in ['All','Read','Unread','Starred','Unstarred']" :key="f" :class="{active:f===filter}" @click="filter=f;menu=''">{{f}}</button></div></div>
              <div class="action-wrap"><button class="messaging-icon" aria-label="Sort messages" title="Sort" @click="setMenu('sort')"><ArrowDownUp/></button>
                <div v-if="menu==='sort'" v-dismiss-popup="()=>menu=''" class="messaging-popup"><button v-for="s in ['Newest','Oldest','Unread']" :key="s" :class="{active:s===order}" @click="order=s;menu=''">{{s}}</button></div></div>
              <div v-if="selected.length && folder!=='Draft'" class="action-wrap"><button class="messaging-icon" aria-label="Move selected messages" @click="setMenu('bulk-move')"><FolderInput/></button><div v-if="menu==='bulk-move'" v-dismiss-popup="()=>menu=''" class="messaging-popup"><button v-for="f in ['Inbox','Archive',...labels]" :key="f" @click="move(selected,f)">{{f}}</button></div></div>
            </div>
            <label class="mail-search"><Search :size="17"/><input v-model="query" type="search" aria-label="Search inbox" placeholder="Search inbox"/></label>
          </template>
          <h2 v-else-if="kind==='compose'">Compose Message</h2>
          <template v-else><div class="toolbar-group">
            <button class="messaging-icon" aria-label="Back to inbox" title="Back" @click="list()"><ArrowLeft/></button><button class="messaging-icon" aria-label="Archive message" title="Archive" @click="move([messageId],'Archive')"><Archive/></button>
            <button class="messaging-icon" aria-label="Mark as spam" title="Spam" @click="move([messageId],'Spam')"><CircleAlert/></button><button class="messaging-icon" aria-label="Delete message" title="Delete" @click="move([messageId],'Trash')"><Trash2/></button>
            <button class="messaging-icon" title="Mark as unread" aria-label="Mark as unread" @click="store.flag(messageId,{read:false});list()"><MailCheck/></button>
            <div class="action-wrap"><button class="messaging-icon" aria-label="Move message" title="Move" @click="setMenu('move')"><FolderInput/></button><div v-if="menu==='move'" v-dismiss-popup="()=>menu=''" class="messaging-popup"><button v-for="f in ['Inbox','Archive',...labels]" :key="f" @click="move([messageId],f)">{{f}}</button></div></div></div>
            <div class="toolbar-group page-tools"><small>{{messageId===trip?'1 - 50 of 235':(store.mail.findIndex(m=>m.id===messageId)+1)+' of '+store.mail.length}}</small><button class="messaging-icon" aria-label="Previous message" @click="changeMessage(-1)"><ChevronLeft/></button><button class="messaging-icon" aria-label="Next message" @click="changeMessage(1)"><ChevronRight/></button>
              <div class="action-wrap"><button type="button" class="messaging-icon" aria-label="Inbox settings" :aria-expanded="menu==='settings'" @click="setMenu('settings')"><Settings/></button>
                <div v-if="menu==='settings'" v-dismiss-popup="()=>menu=''" class="messaging-popup right-popup inbox-settings-links">
                  <template v-for="[label,target] in settingsLinks" :key="label">
                    <a v-if="target" :href="'?page='+target">{{label}}<small v-if="label==='Groups'">new</small><small v-if="label==='Privacy'">5</small></a>
                    <button v-else @click="menu='';notice='No recent calls.'">{{label}}</button>
                  </template>
                </div></div></div>
          </template>
        </header>
        <div v-if="notice" class="mail-status" role="status">{{notice}}<button aria-label="Dismiss notification" @click="notice=''"><X :size="12"/></button></div>
        <template v-if="kind==='listing'">
          <div class="mail-rows" role="region" aria-label="Inbox messages" tabindex="0">
            <table class="inbox-table" aria-label="Messages">
              <thead class="sr-only"><tr><th>Select</th><th>Actions</th><th>Sender</th><th>Subject</th><th>Time</th></tr></thead>
              <tbody>
                <tr v-for="m in rows" :key="m.id" :class="{selected:selected.includes(m.id)}"
                  @click="!($event.target as Element).closest('a,button,input,label') && openMail(m)">
                  <td><input v-model="selected" class="mail-check" type="checkbox" :aria-label="'Select '+m.subject" :value="m.id"/></td>
                  <td><div class="row-tools">
                    <button class="messaging-icon" :class="{starred:store.flags(m.id).starred}" :aria-pressed="!!store.flags(m.id).starred" :aria-label="'Star '+m.subject" @click="store.flag(m.id,{starred:!store.flags(m.id).starred})"><Star/></button>
                    <button class="messaging-icon" :class="{marked:store.flags(m.id).important}" :aria-pressed="!!store.flags(m.id).important" :aria-label="'Mark important '+m.subject" @click="store.flag(m.id,{important:!store.flags(m.id).important})"><Bookmark/></button>
                  </div></td>
                  <td><button class="mail-author" @click="openMail(m)"><MessageAvatar :person="m" :size="35" square/><span>{{m.name}}</span></button></td>
                  <td><div class="mail-summary">
                    <a :href="mailLink(m.id)" :class="{unread:!store.flags(m.id).read}" @click.prevent="openMail(m)">{{m.subject}}</a>
                    <div><span v-for="t in m.tags" :key="t.text" class="mail-tag" :class="'tag-'+t.color">{{t.text}}</span><span v-if="store.flags(m.id).label" class="mail-tag tag-primary">{{store.flags(m.id).label}}</span></div>
                  </div></td>
                  <td><time>{{m.time}}</time></td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-if="!rows.length" class="messaging-empty">{{query?'No messages match your search.':folder==='Draft'?'No saved drafts.':'No messages in this view.'}}</p>
          <footer v-if="visible.length" class="mail-pagination"><select v-model.number="size" aria-label="Messages per page"><option v-for="s in [10,25,50,100]" :key="s">{{s}}</option></select><div><button aria-label="Previous page" :disabled="page===1" @click="page--"><ChevronLeft/></button><button v-for="p in pages" :key="p" :class="{active:p===page}" :aria-label="'Page '+p" @click="page=p">{{p}}</button><button aria-label="Next page" :disabled="page===pages" @click="page++"><ChevronRight/></button></div></footer>
        </template>
        <MailEditor v-else-if="kind==='compose'" :key="composeKey" :draft-key="composeKey" :thread-id="store.saved.drafts[composeKey]?.replyThread" @sent="list('Sent','Message sent.')" @saved="saved" @discard="list('Inbox','Draft discarded.')"/>
        <MailThread v-else :message-id="messageId" @saved="saved"/>
      </section>
    </div>
  </div>
</template>
