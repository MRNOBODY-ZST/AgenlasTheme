<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ChevronDown, ChevronRight, Ellipsis } from '@lucide/vue'
import { openTemplateDialog } from './templateDialog'
import { localRoute } from '../pages/dashboards/types'

const props = defineProps<{
  label: string
  contacts?: boolean
  payments?: boolean
  secondary?: string
  report?: boolean
  sidebar?: boolean
}>()
const emit = defineEmits<{ secondary: []; report: [] }>()
const id = useId()
const trigger = ref<HTMLButtonElement>()
const panel = ref<HTMLElement>()
const route = useRoute()
watch(() => route.fullPath, () => {
  if (panel.value?.matches(':popover-open')) panel.value.hidePopover()
})
const expanded = ref(false)
const nested = ref(false)
const hint = ref('')
const recurring = ref(true)
const links = [
  ['New Ticket', 'apps/support-center/overview&modal=kt_modal_new_ticket'],
  ['New Customer', 'apps/customers/list&modal=kt_modal_add_customer'],
]
const paymentLinks = [
  ['Create Invoice', 'apps/invoices/create'], ['Create Payment', 'account/billing'], ['Generate Bill', 'apps/invoices/create'],
]
const groups = ['Admin Group', 'Staff Group', 'Member Group']
const subscriptionLinks = [['Plans', 'apps/subscriptions/list'], ['Billing', 'account/billing'], ['Statements', 'account/statements']]
const position = ref({ left: '0px', top: '0px' })
let hoverTimer: ReturnType<typeof setTimeout> | undefined
function keepHover() { clearTimeout(hoverTimer) }
function sidebarClick(event: PointerEvent) {
  if (props.sidebar && event.pointerType === 'mouse' && matchMedia('(min-width:992px) and (hover:hover)').matches) {
    event.preventDefault()
    keepHover()
    panel.value?.showPopover()
  }
}
function hoverStart(event: PointerEvent) {
  if (!props.sidebar || event.pointerType !== 'mouse' || !matchMedia('(min-width:992px) and (hover:hover)').matches) return
  clearTimeout(hoverTimer)
  panel.value?.showPopover()
}
function hoverEnd() {
  if (props.sidebar && matchMedia('(min-width:992px) and (hover:hover)').matches)
    hoverTimer = setTimeout(() => panel.value?.hidePopover(), 160)
}
const submenuPosition = ref<{ left?: string; top?: string }>({})
function place() {
  if (!trigger.value || !panel.value?.matches(':popover-open')) return
  const anchor = trigger.value.getBoundingClientRect()
  const size = panel.value.getBoundingClientRect()
  const roomBelow = innerHeight - anchor.bottom
  position.value = {
    left: Math.max(6, Math.min(anchor.right - size.width, innerWidth - size.width - 6)) + 'px',
    top: Math.max(6, Math.min(roomBelow >= size.height || roomBelow >= anchor.top ? anchor.bottom : anchor.top - size.height, innerHeight - size.height - 6)) + 'px',
  }
  if (nested.value) nextTick(() => {
    if (!panel.value) return
    const group = panel.value.querySelector('.widget-menu-group')!.getBoundingClientRect()
    const sub = panel.value.querySelector('.widget-submenu')?.getBoundingClientRect()
    if (!sub) return
    const r = panel.value.getBoundingClientRect()
    submenuPosition.value = {
      left: (innerWidth - r.right >= sub.width ? r.right : Math.max(3,r.left - sub.width)) + 'px',
      top: Math.max(6,Math.min(group.top - 6,innerHeight - sub.height - 6)) + 'px',
    }
  })
}
function track(open: boolean) {
  expanded.value = open
  const method = open ? 'addEventListener' : 'removeEventListener'
  window[method]('resize', place)
  window[method]('scroll', place, true)
  if (open) place()
  else { nested.value = false; hint.value = '' }
}
function setNested(open: boolean) {
  nested.value = open
  nextTick(place)
}
function groupKey(event: KeyboardEvent) {
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
  event.preventDefault()
  setNested(event.key === 'ArrowRight')
  if (nested.value) nextTick(() => panel.value?.querySelector<HTMLElement>('.widget-submenu :is(a,button)')?.focus())
  else panel.value?.querySelector<HTMLElement>('.widget-menu-group')?.focus()
}
function contactDialog(name: string) {
  panel.value?.hidePopover()
  trigger.value?.focus()
  openTemplateDialog(name)
}
function action(kind: 'report' | 'secondary') {
  panel.value?.hidePopover()
  trigger.value?.focus()
  if (kind === 'secondary') emit('secondary')
  else emit('report')
}
onBeforeUnmount(() => { clearTimeout(hoverTimer); track(false) })
</script>

<template>
  <button ref="trigger" type="button" class="widget-menu-trigger" :aria-label="label" :aria-expanded="expanded"
    :class="{ 'plain-icon layout-trigger': sidebar }" :popovertarget="id" :aria-controls="id"
    @pointerenter="hoverStart" @pointerleave="hoverEnd" @click="sidebarClick">
    <slot><Ellipsis :size="21" /></slot>
  </button>
  <div :id="id" ref="panel" popover="auto" class="widget-action-popover" :style="position"
    :aria-label="contacts ? 'Contacts' : payments ? 'Payments' : 'Quick Actions'" @toggle="track($event.newState === 'open')"
    @pointerenter="keepHover" @pointerleave="hoverEnd">
    <strong class="widget-menu-heading">{{ contacts ? 'Contacts' : payments ? 'Payments' : 'Quick Actions' }}</strong>
    <div class="widget-menu-entries" @pointerleave="setNested(false)">
      <a v-for="[label, path] in contacts ? [] : payments ? paymentLinks : links" :key="label" :href="localRoute(path!)" @pointerenter="setNested(false)">{{ label }}</a>
      <template v-if="contacts">
        <button type="button" @pointerenter="setNested(false)" @click="contactDialog('users-search')">Add Contact</button>
        <button type="button" @pointerenter="setNested(false)" @click="contactDialog('invite-friends')">Invite Contacts <span title="Specify a contact email to send an invitation">ⓘ</span></button>
      </template>
      <button type="button" class="widget-menu-group" :aria-expanded="nested" @pointerenter="($event.pointerType === 'mouse') && setNested(true)"
        @keydown="groupKey" @click="setNested($event.detail && $event.pointerType === 'mouse' ? true : !nested)">{{ contacts ? 'Groups' : payments ? 'Subscription' : 'New Group' }}<component :is="nested ? ChevronDown : ChevronRight" :size="14" /></button>
      <div v-if="nested" class="widget-submenu" :style="submenuPosition" @keydown="groupKey">
        <template v-if="payments">
          <a v-for="[label, path] in subscriptionLinks" :key="label" :href="localRoute(path!)">{{ label }}</a>
          <label><input v-model="recurring" type="checkbox"> Recurring</label>
        </template>
        <a v-for="group in payments || contacts ? [] : groups" :key="group" :href="localRoute('apps/user-management/roles/view') + '&item=' + encodeURIComponent(group)">{{ group }}</a>
        <button v-for="name in contacts ? ['Create Group','Invite Members','Settings'] : []" :key="name" type="button"
          title="Coming soon" @focus="hint=name" @pointerenter="hint=name" @click="hint=name">{{ name }}<small v-if="hint===name">Coming soon</small></button>
      </div>
      <button v-if="contacts" type="button" title="Coming soon" @pointerenter="setNested(false);hint='settings'"
        @focus="hint='settings'" @click="hint='settings'">Settings<small v-if="hint==='settings'">Coming soon</small></button>
      <a v-else :href="localRoute(payments ? 'account/settings' : 'apps/contacts/add-contact')" @pointerenter="setNested(false)">{{ payments ? 'Settings' : 'New Contact' }}</a>
    </div>
    <footer v-if="!contacts && (!payments || secondary)">
      <button v-if="report" type="button" class="widget-menu-report" @click="action('report')">Generate Reports</button>
      <a v-else-if="!payments" class="widget-menu-report" :href="localRoute('apps/ecommerce/reports/sales')">Generate Reports</a>
      <button v-if="secondary" type="button" class="widget-extra-action" @click="action('secondary')">{{ secondary }}</button>
    </footer>
  </div>
</template>

<style scoped>
.widget-menu-trigger { display:inline-grid; place-items:center; padding:0; width:42px; height:42px; flex:none; cursor:pointer; border:0; border-radius:8px; color:var(--muted); background:transparent; }
.widget-menu-trigger svg { width:21px; height:21px; padding:3px; border-radius:6px; background:var(--border); }
.widget-menu-trigger.layout-trigger { width:1.5rem; height:3.203rem; }
.widget-menu-trigger:hover, .widget-menu-trigger[aria-expanded="true"] { color:var(--primary); }
.widget-action-popover { position:fixed; inset:auto; margin:0; width:min(200px,calc(100vw - 12px)); max-height:calc(100dvh - 12px); padding:0; overflow:auto; border:0; border-radius:12px; background:var(--page); color:var(--text); box-shadow:0 5px 35px rgb(34 28 18 / 12%); font-size:13px; font-weight:500; text-align:start; }
.widget-menu-heading { display:block; padding:13px 19px; border-bottom:1px solid var(--border); font-size:12px; text-transform:uppercase; color:var(--muted); }
.widget-menu-entries { padding:9px 10px; }
.widget-menu-entries :is(a,button,label), .widget-action-popover .widget-extra-action { display:flex; align-items:center; justify-content:space-between; width:100%; padding:8px 10px; border:0; border-radius:7px; background:transparent; color:var(--text); font:inherit; text-align:start; text-decoration:none; cursor:pointer; }
.widget-menu-entries :is(a,button):is(:hover,:focus-visible), .widget-menu-group[aria-expanded="true"] { background:var(--soft); color:var(--primary); }
.widget-menu-entries .widget-submenu { margin:2px 0 2px 10px; padding-left:4px; border-inline-start:1px solid var(--border); }
.widget-submenu label { justify-content:flex-start; gap:5px; }
@media (min-width: 480px) {
  .widget-menu-entries .widget-submenu { position:fixed; width:180px; margin:0; padding:6px; border:0; border-radius:10px; box-shadow:0 5px 35px rgb(34 28 18 / 12%); background:var(--page); }
}
.widget-action-popover footer { display:flex; align-items:flex-start; flex-direction:column; gap:4px; padding:9px 19px; border-top:1px solid var(--border); }
.widget-menu-report { padding:8px 12px; border:0; border-radius:7px; background:var(--primary); color:white; font:inherit; font-weight:600; text-decoration:none; cursor:pointer; }
.widget-action-popover .widget-extra-action { width:auto; padding:4px 0; font-size:12px; color:var(--muted); }
</style>
