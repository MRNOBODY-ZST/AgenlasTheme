import { computed, onScopeDispose, ref, watch, type ObjectDirective } from 'vue'
import { defineStore } from 'pinia'
import { api } from '../../services/api'

export interface Person { name: string; avatar: string; initial: string; color: string }
export interface Contact extends Person {
  job: string
  email: string
  presence?: boolean
  private?: { time: string; unread: string }
  group?: { time: string; unread: string }
}
export interface Attachment { id: string; name: string; size: number }
export interface Message { own: boolean; time: string; body: string; files?: Attachment[] }
export interface Mail extends Person {
  id: string
  subject: string
  body: string
  time: string
  tags: { text: string; color: string }[]
  fromEmail?: string
  to?: string
  cc?: string
  bcc?: string
  files?: Attachment[]
  format?: string
}
export interface ThreadItem extends Person { time: string; date: string; preview: string; body: string[]; details: Record<string, string> }
interface Fixture { contacts: Contact[]; messages: Message[]; mail: Mail[]; thread: ThreadItem[] }
interface MailFlags { read?: boolean; starred?: boolean; important?: boolean; folder?: string; label?: string }
export interface Draft { scheduledAt?: number; replyThread?:string; to: string; cc: string; bcc: string; subject: string; body: string; files: Attachment[]; format?: string }
interface Saved {
  chats: Record<string, Message[]>
  seen: Record<string, boolean>
  flags: Record<string, MailFlags>
  sent: Mail[]
  replies: Record<string, Mail[]>
  drafts: Record<string, Draft>
  labels: string[]
}
export const me: Person = { name: 'You', avatar: 'media/avatars/300-1.jpg', initial: 'Y', color: 'primary' }
export const trip = 'trip-reminder'
export const tripTitle = 'Trip Reminder. Thank you for flying with us!'
export const newDraft = (): Draft => ({ to: '', cc: '', bcc: '', subject: '', body: '', files: [] })
const formattingElements=new Set(['P','DIV','BR','B','STRONG','I','EM','U','H2','H3','PRE','CODE','SPAN'])
export function safeFormat(html:string) {
  const template=document.createElement('template')
  template.innerHTML=html
  for(const el of template.content.querySelectorAll('*')) {
    if(!formattingElements.has(el.tagName)){el.replaceWith(...Array.from(el.childNodes));continue}
    for(const attr of Array.from(el.attributes))el.removeAttribute(attr.name)
  }
  return template.innerHTML
}
const defaults = (): Saved => ({ chats:{}, seen:{}, flags:{}, sent:[], replies:{}, drafts:{}, labels:[] })
const storageKey = 'good.messaging.v1'
function readSaved(): Saved {
  const result = defaults()
  try {
    const raw = JSON.parse(localStorage.getItem(storageKey) || '{}')
    for (const key of Object.keys(result) as (keyof Saved)[]) {
      const value = raw?.[key]
      if (value && typeof value === 'object' && Array.isArray(value) === Array.isArray(result[key])) Object.assign(result, { [key]:value })
    }
  } catch { /* A disabled storage area still permits an in-memory session. */ }
  return result
}
export const useMessaging = defineStore('messaging', () => {
  const fixture = ref<Fixture>(), error = ref(''), saved = ref(readSaved())
  let loading: Promise<void> | undefined
  function load() {
    if (fixture.value) return Promise.resolve()
    if (!loading) {
      error.value = ''
      loading = api.get<Fixture>('messaging.json').then(({data}) => {
        if (![data.contacts, data.messages, data.mail, data.thread].every(Array.isArray)) throw new Error('Invalid fixture')
        fixture.value = data
      }).catch(() => { error.value = 'Messages could not be loaded.' }).finally(() => { loading = undefined })
    }
    return loading
  }
  watch(saved, val => {
    try { localStorage.setItem(storageKey, JSON.stringify(val)) } catch { /* Keep the live session usable. */ }
  }, { deep:true })
  const mail = computed(() => {
    const rows=[...saved.value.sent, ...(fixture.value?.mail || [])]
    const sample=fixture.value?.thread[0], modified=saved.value.flags[trip]
    if(sample && modified && (modified.folder || modified.label || modified.starred || modified.important || modified.read===false)){
      rows.push({...sample,id:trip,subject:tripTitle,body:sample.body.join('\n'),tags:[{text:'inbox',color:'primary'},{text:'important',color:'danger'}]})
    }
    return rows
  })
  function flags(id: string): MailFlags {
    const unread = ['inbox-1','inbox-3','inbox-4'].includes(id)
    const base = { read:!unread, folder:id.startsWith('sent-')?'Sent':'Inbox' }
    return { ...base, ...saved.value.flags[id] }
  }
  function flag(id: string, update: MailFlags) {
    saved.value.flags[id] = { ...saved.value.flags[id], ...update }
  }
  function sendMail(draft: Draft, threadId?: string, draftKey = threadId || 'compose') {
    const item: Mail = { ...me, ...draft, files:[...draft.files], id:'sent-'+crypto.randomUUID(), time:'Just now', tags:[] }
    saved.value.sent.unshift(item)
    if (threadId) (saved.value.replies[threadId] ||= []).push(item)
    delete saved.value.drafts[draftKey]
    delete saved.value.flags['draft:'+draftKey]
    return item
  }
  function sendChat(thread: string, body: string, files: Attachment[]) {
    saved.value.chats[thread] ||= []
    const history=saved.value.chats[thread]
    history.push({ own:true, time:'Just now', body, files:[...files] })
    window.setTimeout(() => {
      history.push({ own:false, time:'Just now', body:'Thank you for your awesome support!' })
    }, 2000)
  }
  let deliveryTimer: number | undefined
  watch(() => Object.entries(saved.value.drafts).filter(([, d]) => d.scheduledAt).map(([key, d]) => [key, d.scheduledAt!] as const), jobs => {
    clearTimeout(deliveryTimer)
    if (!jobs.length) return
    const first = Math.min(...jobs.map(([, due]) => due))
    const deliver = () => {
      if (first>Date.now()) {
        deliveryTimer=window.setTimeout(deliver,Math.min(2147483647,first-Date.now()))
        return
      }
      for (const [key, due] of jobs) {
        const draft=saved.value.drafts[key]
        if (draft?.scheduledAt===due && due<=Date.now()) {
          const { scheduledAt,replyThread,...message }=draft
          sendMail(message,replyThread,key)
        }
      }
    }
    deliveryTimer=window.setTimeout(deliver,Math.min(2147483647,Math.max(0,first-Date.now())))
  }, { immediate:true })
  onScopeDispose(()=>clearTimeout(deliveryTimer))
  return { fixture, error, saved, mail, flags, flag, load, sendMail, sendChat }
})

function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('good.messaging.files', 1)
    req.onupgradeneeded = () => req.result.createObjectStore('files')
    req.onerror = () => reject(req.error)
    req.onsuccess = () => resolve(req.result)
  })
}
export async function saveAttachments(list: FileList | null): Promise<Attachment[]> {
  if (!list?.length) return []
  const db = await database()
  try {
    const files = Array.from(list).map(file => ({ id:crypto.randomUUID(), name:file.name, size:file.size, file }))
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('files', 'readwrite')
      tx.oncomplete = () => resolve()
      tx.onabort = tx.onerror = () => reject(tx.error)
      files.forEach(({id,file}) => tx.objectStore('files').put(file,id))
    })
    return files.map(({id,name,size}) => ({id,name,size}))
  } finally { db.close() }
}
export async function downloadAttachment(item: Attachment) {
  const db = await database()
  try {
    const file = await new Promise<Blob>((resolve,reject) => {
      const req = db.transaction('files').objectStore('files').get(item.id)
      req.onsuccess = () => req.result ? resolve(req.result) : reject(new Error('Missing file'))
      req.onerror = () => reject(req.error)
    })
    const link = document.createElement('a')
    const url = URL.createObjectURL(file)
    link.href = url; link.download = item.name; link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  } finally { db.close() }
}

const popupCleanups = new WeakMap<HTMLElement, () => void>()
export const vDismissPopup: ObjectDirective<HTMLElement, () => void> = {
  mounted(el, binding) {
    const wrapper = el.parentElement
    function pointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !wrapper?.contains(event.target)) binding.value()
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      binding.value()
      wrapper?.querySelector<HTMLElement>('button')?.focus()
    }
    document.addEventListener('pointerdown', pointerDown, true)
    document.addEventListener('keydown', escape)
    popupCleanups.set(el, () => {
      document.removeEventListener('pointerdown', pointerDown, true)
      document.removeEventListener('keydown', escape)
    })
  },
  unmounted(el) { popupCleanups.get(el)?.(); popupCleanups.delete(el) },
}
