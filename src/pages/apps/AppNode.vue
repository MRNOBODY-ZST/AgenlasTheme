<script setup lang="ts">
import { computed, inject, ref, onBeforeUnmount, nextTick } from 'vue'
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock,
  Download,
  Ellipsis,
  File,
  FileText,
  Folder,
  Heart,
  Mail,
  MapPin,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  SquareMinus,
  SquarePlus,
  Send,
  Settings,
  Star,
  Trash2,
  Truck,
  Upload,
  UserRound,
  Users,
  WalletCards,
  X,
} from '@lucide/vue'
import { rowName } from './catalog'
import ProjectGraphic from './ProjectGraphic.vue'
import AppTable from './AppTable.vue'
import AppCollection from './AppCollection.vue'
import InvoiceItems from './InvoiceItems.vue'
import AppImageInput from './AppImageInput.vue'
import CatalogDescription from './CatalogDescription.vue'
import SupportMap from './SupportMap.vue'
import TicketCodeExample from './TicketCodeExample.vue'
import TicketAttachments from './TicketAttachments.vue'
import TicketDate from './TicketDate.vue'
import DialogSelect from './DialogSelect.vue'
import DialogPassword from './DialogPassword.vue'
import DialogTags from './DialogTags.vue'
import GoodIcon from '../../components/GoodIcon.vue'
import AppPopup from './AppPopup.vue'
import TutorialVideo from './TutorialVideo.vue'
import ProjectMemberCards from './ProjectMemberCards.vue'
import { viewContext, type TableRow } from './context'
import { hasLook, orderProducts, plain, type Block, type Content } from './model'
const props = defineProps<{ node: Content; scope: string; row?: TableRow }>()
const ctx = inject(viewContext)!
const item = computed(() => (typeof props.node === 'string' ? null : props.node))
const base = import.meta.env.BASE_URL
const fieldKey = computed(() => item.value?.name || item.value?.ident || props.scope)
const dialogDateMode = computed(() => {
  if (!props.scope.startsWith('dialog.')) return
  if (item.value?.field === 'date-range') return 'range'
  switch (item.value?.name) {
    case 'due_date': return 'due'
    case 'event_datetime': return 'schedule'
    case 'task_duedate': return 'day'
  }
})
const stateKey = computed(() => item.value?.field === 'checkbox' && item.value.name === 'payment_type'
  ? fieldKey.value + '[' + item.value.value + ']' : fieldKey.value)
const parentScope = computed(() => props.scope.substring(0, props.scope.lastIndexOf('.')))
const submenu = computed(() => item.value?.action === 'menu' && item.value.children?.find(
  (node): node is Block => typeof node === 'object' && node.kind === 'popup'
))
const submenuTrigger = ref<HTMLButtonElement>()
const submenuOpen = ref(false)
let closeTimer: ReturnType<typeof setTimeout> | undefined
function keepSubmenu() { clearTimeout(closeTimer); submenuOpen.value = true }
function leaveSubmenu(event: PointerEvent) {
  if (event.pointerType === 'mouse') closeTimer = setTimeout(() => { submenuOpen.value = false }, 180)
}
async function enterSubmenu() {
  keepSubmenu()
  await nextTick()
  document.querySelector<HTMLElement>('.app-popup-child button, .app-popup-child a')?.focus()
}
onBeforeUnmount(() => clearTimeout(closeTimer))
const hintTrigger = ref<HTMLButtonElement>()
const hintOpen = ref(false)
const model = computed({
  get() {
    const n = item.value
    return (
      ctx.fields[stateKey.value] ??
      (n?.field === 'checkbox'
        ? !!n.checked
        : n?.field === 'radio'
          ? n.checked
            ? n.value || props.scope
            : ''
          : (n?.value ?? ''))
    )
  },
  set(value: string | boolean) {
    const n = item.value
    if (!n) return
    ctx.fields[stateKey.value] = value
    if (
      n.field === 'select' &&
      !props.scope.includes('dialog') &&
      !n.name &&
      (n.text === 'Status' ||
        n.text?.startsWith('Select status') ||
        (hasLook(n, 'control') && n.options?.some((o) => o.text === 'All')))
    ) {
      const opt = n.options?.find((o) => o.value === value)
      ctx.filters[fieldKey.value] = !opt || /^(all|show all|status|select)/i.test(opt.text) ? '' : opt.text
    }
    if ((n.text || '').toLowerCase().includes('search') && n.field !== 'select')
      ctx.query.value = String(value)
  },
})
const textModel = computed({
  get: () => String(model.value),
  set: (v: string) => {
    model.value = v
  },
})
function formatBalance(amount: number) {
  return 'US$ ' + amount.toLocaleString('en-US', { minimumFractionDigits:2, maximumFractionDigits:2 })
}
const balancePreview = computed(() => {
  const delta = ctx.fields.balance_delta
  return delta === undefined ? '--' : formatBalance(Number(item.value?.value) + Number(delta))
})
function updateBalance() {
  const amount = Number(textModel.value.replace(/[^\d.-]/g, ''))
  if (!Number.isFinite(amount)) return
  ctx.fields.balance_delta = String(amount)
  if (textModel.value.trim()) textModel.value = formatBalance(amount)
}
const tags: Record<string, string> = {
  paragraph: 'p',
  inline: 'span',
  cell: 'span',
  strong: 'strong',
  small: 'small',
  list: 'ul',
  item: 'li',
  label: 'label',
  group: 'div',
  break: 'br',
  rule: 'hr',
  form: 'form',
  pane: 'section',
  collapse: 'section',
}
const tag = computed(() =>
  item.value?.kind === 'heading' ? 'h' + item.value.level : tags[item.value?.kind || ''] || 'div'
)
const icon = computed(() => {
  const n = item.value?.text || ''
  if (n === 'minus-square') return SquareMinus
  if (n === 'plus-square') return SquarePlus
  if (n.includes('search') || n.includes('magnifier')) return Search
  if (n.includes('plus') || n === 'add') return Plus
  if (n.includes('download')) return Download
  if (n === 'two-credit-cart') return WalletCards
  if (n === 'delivery') return Truck
  if (n === 'briefcase') return BriefcaseBusiness
  if (n === 'geolocation') return MapPin
  if (n.includes('down')) return ChevronDown
  if (n.includes('right')) return ChevronRight
  if (n.includes('cross') || n === 'close') return X
  if (n.includes('check') || n.includes('tick')) return Check
  if (n.includes('pencil') || n.includes('note')) return Pencil
  if (n.includes('trash')) return Trash2
  if (n.includes('folder')) return Folder
  if (n.includes('file')) return FileText
  if (n.includes('message')) return MessageSquare
  if (n.includes('sms')) return Mail
  if (n.includes('send')) return Send
  if (n.includes('user') || n.includes('profile')) return UserRound
  if (n.includes('people')) return Users
  if (n.includes('gear') || n.includes('setting')) return Settings
  if (n.includes('time') || n.includes('calendar')) return Clock
  if (n.includes('heart') || n.includes('like')) return Heart
  if (n.includes('star')) return Star
  if (n.includes('upload')) return Upload
  if (n.includes('document')) return File
  if (n.includes('dots') || n.includes('menu') || n.includes('element')) return Ellipsis
  if (n.includes('arrow')) return ArrowUpRight
  return Circle
})
const style = computed(() => {
  const n = item.value
  return n?.background
    ? { backgroundImage: 'url("' + base + n.background + '")' }
    : n?.percent !== undefined
      ? { width: n.percent + '%' }
      : undefined
})
const shown = computed(() => {
  const n = item.value
  if (!n) return true
  if (n.kind === 'pane') return ctx.activePanes[ctx.paneGroups[n.ident!] || ''] === n.ident
  if (n.kind === 'collapse') return ctx.openSections[n.ident!] ?? n.initial
  return true
})
const selectedTab = computed(() => {
  const n = item.value
  return n?.action === 'tab' || n?.action === 'pill'
    ? ctx.activePanes[ctx.paneGroups[n.target!] || ''] === n.target
    : false
})
const fileName = ref(''),
  preview = ref('')
function fileChanged(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (!f) return
  fileName.value = f.name
  if (f.type.startsWith('image/')) {
    const reader = new FileReader()
    reader.onload = () => {
      preview.value = String(reader.result)
    }
    reader.readAsDataURL(f)
  }
}
function click(e: MouseEvent) {
  const n = item.value
  if (!n) return
  if (n.action === 'menu') {
    ctx.menuAnchor.value = e.currentTarget as HTMLElement
    ctx.menu.value = ctx.menu.value === parentScope.value ? '' : parentScope.value
    return
  }
  ctx.menu.value = ''
  if (n.action === 'save') {
    const form = (e.currentTarget as HTMLElement).closest('form')
    ctx.save(form)
    return
  }
  ctx.submitAction(n, props.scope, props.row)
}
function toggleRolePermissions(event: Event) {
  const input = event.target as HTMLInputElement
  const form = input.form
  if (!form || !props.scope.match(/^dialog\.kt_modal_(add|update)_role\./)) return
  const all = form.querySelector<HTMLInputElement>('input[name="kt_roles_select_all"]')
  if (!all) return
  const permissions = [...form.querySelectorAll<HTMLInputElement>('input[type="checkbox"][name]')].filter(box => box !== all)
  if (input === all) permissions.forEach(box => { ctx.fields[box.name] = input.checked })
  else ctx.fields[all.name] = permissions.every(box => box.checked)
}
</script>
<template>
  <template v-if="typeof node === 'string'">{{ node + ' ' }}</template>
  <template v-else-if="item">
    <DialogPassword v-if="item.kind === 'password-meter'" v-model="textModel" :name="fieldKey" :placeholder="item.text" />
    <div v-else-if="item.kind === 'balance-preview'" :class="item.look" aria-live="polite">{{ balancePreview }}</div>
    <strong v-else-if="item.ident === 'kt_ecommerce_edit_order_total_price' && ctx.fields.order_total != null">{{
      ctx.fields.order_total
    }}</strong>
    <div v-else-if="item.ident === 'kt_ecommerce_edit_order_selected_products' && ctx.fields.order_lines !== undefined" :id="item.ident" :class="item.look">
      <span v-if="!orderProducts(ctx.fields.order_lines).length" class="u-w-100 u-text-muted">Select one or more products from the list below by ticking the checkbox.</span>
      <article v-for="p in orderProducts(ctx.fields.order_lines)" :key="p.sku" class="order-product">
        <img v-if="p.image" :src="base + p.image" alt="" width="50" height="50" />
        <div><strong>{{ p.name }}</strong><span>Price: $ {{ p.price.toFixed(2) }}</span><small>SKU: {{ p.sku }}</small></div>
      </article>
    </div>
    <TicketAttachments v-else-if="item.ident === 'kt_modal_create_ticket_attachments'" @change="files => ctx.fields.ticket_attachments = JSON.stringify(files)" />
    <AppTable v-else-if="item.kind === 'table'" :node="item" :scope="scope" />
    <template v-else-if="item.kind === 'preference' && item.name">
      <span v-if="ctx.preferences[item.name] ? ctx.preferences[item.name] === item.target : item.initial" :class="item.look">{{ plain(item) }}</span>
    </template>
    <AppCollection v-else-if="item.kind === 'collection'" :node="item" :scope="scope" />
    <InvoiceItems v-else-if="item.kind === 'invoice-items'" />
    <template v-else-if="item.kind === 'cell'">
      <AppNode v-for="(child, i) in item.children" :key="i" :node="child" :scope="scope + '.' + i" :row="row" />
    </template>
    <div v-else-if="item.kind === 'progress'" :class="item.look" role="progressbar" :aria-label="item.hint"
      :aria-valuenow="item.percent" aria-valuemin="0" aria-valuemax="100" :style="style" />
    <SupportMap v-else-if="item.kind === 'map'" />
    <TicketCodeExample v-else-if="item.kind === 'code-example' && item.samples" :samples="item.samples" />
    <AppImageInput v-else-if="hasLook(item, 'image-input')" :item="item" />
    <img
      v-else-if="item.kind === 'image'"
      :class="item.look"
      :src="base + item.src"
      :alt="item.alt || ''"
      :loading="item.src?.includes('/illustrations/') ? 'eager' : 'lazy'"
    />
    <GoodIcon v-else-if="item.kind === 'icon' && item.text === 'element-11'" name="element-11" :size="13" />
    <component
      :is="icon"
      v-else-if="item.kind === 'icon'"
      :class="['view-icon', item.look]"
      :aria-hidden="true"
    />
    <TutorialVideo v-else-if="item.kind === 'tutorial-video'" />
    <ProjectMemberCards v-else-if="item.kind === 'member-grid'" :node="item" :scope="scope" />
    <span v-else-if="item.kind === 'stars'" class="review-stars" :aria-label="item.rating + ' of 5 stars'"
      ><Star v-for="i in 5" :key="i" :fill="i <= (item.rating || 0) ? 'currentColor' : 'none'"
    /></span>
    <template v-else-if="item.kind === 'field'">
      <DialogSelect v-if="item.field === 'select' && item.selectMenu" v-model="textModel" :field="item" :name="fieldKey" />
      <DialogTags v-else-if="item.ident === 'kt_modal_add_schedule_tagify'" v-model="textModel" :name="fieldKey" :id="item.ident" label="Add an event invitee" />
      <select
        v-else-if="item.field === 'select'"
        v-model="model"
        :aria-label="item.text || item.name || 'Filter'"
        :name="fieldKey"
        :id="item.ident"
        :class="['control', item.look]"
        :required="item.required"
      >
        <option v-if="item.text && !item.options?.some((o) => o.value === '')" value="">
          {{ item.text }}
        </option>
        <option v-for="(opt, i) in item.options" :key="i" :value="opt.value">{{ opt.text }}</option>
      </select>
      <CatalogDescription
        v-else-if="item.field === 'textarea' && /^kt_ecommerce_add_(category|product)_(meta_)?description$/.test(fieldKey)"
        v-model="textModel"
        :name="fieldKey"
      />
      <textarea
        v-else-if="item.field === 'textarea'"
        v-model="textModel"
        :id="item.ident"
        :name="fieldKey"
        :aria-label="item.text || fieldKey"
        :placeholder="item.text"
        :class="['control', item.look]"
        :required="item.required"
        :rows="item.lines ?? (scope.startsWith('dialog.') ? 2 : 4)"
      />
      <TicketDate v-else-if="dialogDateMode" :mode="dialogDateMode"
        v-model="textModel" :id="item.ident" :name="fieldKey" :placeholder="item.text" :look="item.look" :required="item.required" />
      <input v-else-if="item.ident === 'kt_modal_inputmask'" v-model="textModel" type="text" inputmode="decimal" :id="item.ident" :name="fieldKey"
        :placeholder="item.text" :aria-label="item.text" :class="['control', item.look]" @blur="updateBalance" />
      <input
        v-else-if="item.field === 'checkbox'"
        v-model="model"
        type="checkbox"
        @change="toggleRolePermissions"
        :aria-label="item.text || fieldKey"
        :id="item.ident"
        :name="fieldKey"
      />
      <input
        v-else-if="item.field === 'radio'"
        v-model="model"
        :value="item.value || scope"
        type="radio"
        :aria-label="item.text || fieldKey"
        :id="item.ident"
        :name="fieldKey"
      />
      <label v-else-if="item.field === 'file'" class="file-choice"
        ><Upload :size="16" />{{ fileName || 'Choose file' }}<input type="file" @change="fileChanged" /><img
          v-if="preview"
          :src="preview"
          alt="Selected file"
      /></label>
      <input
        v-else
        v-model="model"
        :type="item.field || 'text'"
        :name="fieldKey"
        :id="item.ident"
        :placeholder="item.text"
        :aria-label="item.text || fieldKey"
        :class="['control', item.look]"
        :required="item.required"
      />
    </template>
    <template v-else-if="item.kind === 'popup'">
      <AppPopup v-if="ctx.menu.value === parentScope && ctx.menuAnchor.value" :anchor="ctx.menuAnchor.value" :look="item.look" label="Actions">
          <AppNode
            v-for="(child, i) in item.children"
            :key="i"
            :node="child"
            :scope="scope + '.' + i"
            :row="row"
          />
      </AppPopup>
    </template>
    <a v-else-if="item.kind === 'external' && item.to" :href="item.to" :class="item.look" target="_blank" rel="noopener noreferrer">
      <AppNode v-for="(child, i) in item.children" :key="i" :node="child" :scope="scope + '.' + i" />
    </a>
    <a
      v-else-if="item.kind === 'link'"
      :href="
        '?page=' +
        item.to?.replace(/\/$/, '') +
        (row
          ? '&item=' + encodeURIComponent(rowName(row.cells))
          : ctx.contextItem && item.to?.includes('/edit-')
            ? '&item=' + encodeURIComponent(ctx.contextItem)
            : '')
      "
      :class="[item.look, { 'has-art': !!item.background, 'is-active': ctx.path === item.to }]"
      :style="style"
      ><AppNode
        v-for="(child, i) in item.children"
        :key="i"
        :node="child"
        :scope="scope + '.' + i"
        :row="row"
    /></a>
    <template v-else-if="submenu">
      <button ref="submenuTrigger" type="button" class="menu-link app-submenu-toggle" aria-haspopup="true" :aria-expanded="submenuOpen"
        @pointerenter="keepSubmenu" @pointerleave="leaveSubmenu" @click="keepSubmenu" @keydown.right.prevent="enterSubmenu" @keydown.esc.stop="submenuOpen = false">
        {{ plain(item.children?.[0] || '') }} <ChevronRight :size="14" />
      </button>
      <AppPopup v-if="submenuOpen && submenuTrigger" :anchor="submenuTrigger" :look="submenu.look" :label="plain(item.children?.[0] || '')" nested>
        <div @pointerenter="keepSubmenu" @pointerleave="leaveSubmenu" @keydown.left.prevent="submenuOpen = false; submenuTrigger?.focus()" @keydown.esc.stop="submenuOpen = false; submenuTrigger?.focus()">
          <AppNode v-for="(child, i) in submenu.children" :key="i" :node="child" :scope="scope + '.submenu.' + i" :row="row" />
        </div>
      </AppPopup>
    </template>
    <template v-else-if="item.action === 'popover'">
      <button ref="hintTrigger" type="button" :class="item.look" :aria-label="item.hint || 'More information'"
        :aria-expanded="hintOpen" @focus="hintOpen = true" @blur="hintOpen = false" @pointerenter="hintOpen = true"
        @pointerleave="hintOpen = false" @click="hintOpen = true" @keydown.esc.stop="hintOpen = false">
        <AppNode v-for="(child, i) in item.children" :key="i" :node="child" :scope="scope + '.' + i" />
      </button>
      <AppPopup v-if="hintOpen && hintTrigger" :anchor="hintTrigger" label="More information">
        <p class="app-hint" role="tooltip">{{ item.hint }}</p>
      </AppPopup>
    </template>
    <component
      :is="item.action === 'tooltip' ? 'span' : 'button'"
      v-else-if="item.kind === 'action'"
      :type="item.action === 'tooltip' ? undefined : 'button'"
      :class="[item.look, { 'is-active': selectedTab, 'has-art': !!item.background }]"
      :style="style"
      :title="item.hint"
      :aria-expanded="item.action === 'collapse' && item.target ? !!ctx.openSections[item.target] : undefined"
      :aria-haspopup="item.action === 'menu' ? 'true' : undefined"
      :aria-label="plain(item) ? undefined : item.hint || 'Options'"
      @click="click"
    >
      <AppNode
        v-for="(child, i) in item.children"
        :key="i"
        :node="child"
        :scope="scope + '.' + i"
        :row="row"
      />
    </component>
    <ProjectGraphic v-else-if="item.kind === 'chart'" :name="item.ident" :chart="item.chart" />
    <component
      :is="tag"
      v-else-if="shown"
      :id="item.ident"
      :class="[item.look, { 'has-art': !!item.background }]"
      :style="style"
      :for="item.forId"
      :novalidate="item.kind === 'form' && scope.startsWith('dialog.') ? true : undefined"
      :data-scope="scope"
      @submit="item.kind === 'form' && ($event.preventDefault(), ctx.save($event.target))"
    >
      <AppNode
        v-for="(child, i) in item.children"
        :key="i"
        :node="child"
        :scope="scope + '.' + i"
        :row="row"
      />
    </component>
  </template>
</template>
