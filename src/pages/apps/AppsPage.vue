<script setup lang="ts">
import { defineAsyncComponent, computed, provide, ref, shallowRef, reactive, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import { exportTable, insertDialogRow } from './tableActions'
import { catalogItem, saveCatalogItem, descendants, applyOrderDetails } from './catalog'
import AppNode from './AppNode.vue'
const FileManagerPage = defineAsyncComponent(() => import('./FileManagerPage.vue'))
const AppCalendar = defineAsyncComponent(() => import('./AppCalendar.vue'))
import ShellDialog from '../../components/ShellDialog.vue'
import AppDialog from './AppDialog.vue'
import { createDialogFeedback, headerCloseAction, validForm, usesFeedback } from './dialogFeedback'
import { viewContext, type TableRow } from './context'
import {
  plain,
  readLocal,
  saveLocal,
  type ApplicationPage,
  type Block,
  type Content,
  type DialogContent,
} from './model'
import { pageIndex } from '../../navigation'
import './apps.css'
import './content-metrics.css'
import './layout.css'
import './long-pages.css'
import './app-dialog.css'
const props = defineProps<{ path: string }>()
let dialogFeedback = createDialogFeedback()
const route = useRoute(),
  router = useRouter()
const data = ref<ApplicationPage>(),
  error = ref(false),
  search = ref(''),
  filters = reactive<Record<string, string>>({})
const fields = reactive<Record<string, string | boolean>>({}),
  activePanes = reactive<Record<string, string>>({}),
  paneGroups: Record<string, string> = {},
  openSections = reactive<Record<string, boolean>>({})
const menu = ref(''),
  menuAnchor = shallowRef<HTMLElement | null>(null),
  dialog = ref<DialogContent | null>(null),
  deleting = ref<TableRow | null>(null),
  toast = ref(''),
  refresh = ref(0)
const additions = ref<Record<string, Block[][]>>(readLocal('good.apps.records.v1', {}))
const exportTables = new Map<string, () => Block>()
function relevantTable(scope: string) {
  const depth = (candidate: string) => {
    const segments = scope.split('.')
    let length = 0
    for (const segment of candidate.split('.')) {
      if (segments[length] !== segment) break
      length++
    }
    return length
  }
  const applicable = [...exportTables].filter(entry => entry[0].startsWith('page.'))
  applicable.sort((a, b) => depth(b[0]) - depth(a[0]))
  return applicable[0]?.[1]()
}
async function exportFrom(scope: string, format: string, row?: TableRow) {
  const table = relevantTable(scope)
  if (!table || !data.value) return
  if (row) table.rows = [row.cells]
  try {
    await exportTable([table], [], format, data.value.title.replace(/[^a-z0-9-]/gi, '-'), '')
    if (format === 'copy') notify('Table copied to clipboard')
  } catch { notify('Could not export the table. Please try again.') }
}
const dialogId = ref(''),
  editingRow = ref<TableRow>()
const userRolePicker = computed(() => dialogId.value === 'kt_modal_update_role' && props.path === 'apps/user-management/users/view')
const dialogNeedsSave = computed(
  () =>
    !!dialogId.value &&
    !!dialog.value &&
    !descendants(dialog.value.children).some((n) => n.action === 'save') &&
    /^Add |^Edit |^Update |^Create /i.test(dialog.value.title)
)
const itemName = String(route.query.item || ''),
  storage = 'good.apps.forms.' + props.path + '.' + itemName
const preferences = reactive(readLocal<Record<string,string>>(storage + '.preferences', {}))
let originalId: string | undefined, originalCells: Block[] | undefined
let timer: ReturnType<typeof setTimeout>, request: AbortController | undefined
function notify(text: string) {
  toast.value = text
  clearTimeout(timer)
  timer = setTimeout(() => (toast.value = ''), 2600)
}
function index(nodes: Content[], scope: string) {
  nodes.forEach((n, i) => {
    if (typeof n === 'string') return
    if (n.kind === 'collapse' && n.ident) openSections[n.ident] = !!n.initial
    if (n.kind === 'pane' && n.ident) {
      paneGroups[n.ident] = scope
      if (n.initial || !activePanes[scope]) activePanes[scope] = n.ident
    }
    if (n.children) index(n.children, scope + '.' + i)
  })
}
async function load() {
  request?.abort()
  const req = new AbortController()
  request = req
  error.value = false
  try {
    const response = await axios.get<ApplicationPage>(
      import.meta.env.BASE_URL + 'data/' + props.path + '.json',
      { signal: req.signal, timeout: 12000 }
    )
    if (!Array.isArray(response.data.body)) throw new Error()
    index(response.data.body, 'page')
    for (const [key, dlg] of Object.entries(response.data.dialogs)) index(dlg.children, 'dialog.' + key)
    const item = await catalogItem(props.path, itemName, req.signal)
    originalId = item?.id
    originalCells = item?.cells
    Object.assign(fields, item?.fields, readLocal(storage, {}))
    if (itemName && props.path.includes('edit-product') && !fields.product_name)
      fields.product_name = itemName
    if (item && props.path === 'apps/ecommerce/sales/details') applyOrderDetails(response.data, item.fields)
    data.value = response.data
  } catch (e) {
    if (!req.signal.aborted) error.value = true
  }
}
watch(refresh, load, { immediate: true })
const requestedModal = computed(() => typeof route.query.modal === 'string' ? route.query.modal : '')
watch([requestedModal, data], ([id, page], [previousId]) => {
  if (!page) return
  if (id !== previousId) {
    dialogFeedback.owner.close()
    dialogFeedback = createDialogFeedback()
    editingRow.value = undefined
  }
  if (Object.hasOwn(page.dialogs, id)) {
    const requested = page.dialogs[id]
    show(requested.title, requested.children, id)
  } else if (id !== previousId) {
    dialog.value = null
  }
})
watch(dialog, (next, previous) => {
  if (!next && previous && route.query.modal === dialogId.value) {
    const { modal: _modal, ...query } = route.query
    void router.replace({ path: route.path, query, hash: route.hash })
  }
})
function show(title: string, children: Content[], id = '') {
  menu.value = ''
  dialogId.value = id
  dialog.value = { title, children }
}
function clickOutside(event: PointerEvent) {
  if (!(event.target as Element).closest('.standalone-menu,[aria-label="Options"],button')) menu.value = ''
}
function closeOnEscape(e: KeyboardEvent) {
  if (e.key === 'Escape') menu.value = ''
}
onMounted(() => {
  document.addEventListener('pointerdown', clickOutside)
  document.addEventListener('keydown', closeOnEscape)
})
onBeforeUnmount(() => {
  dialogFeedback.owner.close()
  request?.abort()
  clearTimeout(timer)
  document.removeEventListener('pointerdown', clickOutside)
  document.removeEventListener('keydown', closeOnEscape)
})
async function discard() {
  if (!usesFeedback(dialogId.value) || await dialogFeedback.confirmFormCancel()) dialog.value = null
}
async function closeFromHeader() {
  const action = headerCloseAction(dialogId.value, userRolePicker.value)
  if (action === 'cancel') return discard()
  if (action === 'dismiss' || await dialogFeedback.confirmChange('Are you sure you would like to close?', 'Yes, close it!')) dialog.value = null
}
const saving = ref(false)
async function save(form?: HTMLFormElement | null) {
  if (saving.value) return
  const { owner, acknowledge } = dialogFeedback
  const feedback = !!dialog.value && usesFeedback(dialogId.value)
  form ??= document.querySelector<HTMLFormElement>('dialog.app-modal[open] form')
  saving.value = true
  try {
    if (form && feedback && !validForm(form, dialogId.value)) {
      await acknowledge('Sorry, looks like there are some errors detected, please try again.', 'error')
      form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      return
    }
    if (form && !feedback && !form.reportValidity()) return
    // Keep non-sensitive prototype fields on this browser only.
    const saved = Object.fromEntries(
      Object.entries(fields).filter(([k]) => !/(pass|secret|token|credit|cvv|card_number|api_key)/i.test(k))
    )
    if (dialog.value && data.value) {
      const id = dialogId.value
      if (id.includes('export')) {
        if (feedback && !await acknowledge(id === 'kt_modal_export_users' ? 'User list has been successfully exported!' : 'Customer list has been successfully exported!', 'success')) return
        dialog.value = null
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
        if (owner.active) await exportFrom('page', String(saved.format || 'csv'))
        return
      }
      const table = descendants(data.value.body).find((node) => node.kind === 'table')
      const row = table?.headers && insertDialogRow(props.path, id, saved, table.headers)
      if (row) {
        if (id.includes('update')) editingRow.value?.remove()
        additions.value = { ...additions.value, [props.path]: [row, ...(additions.value[props.path] || [])] }
        saveLocal('good.apps.records.v1', additions.value)
      } else if (id && Object.keys(saved).length) saveLocal(storage + '.' + id, saved)
      if (feedback && !await acknowledge('Form has been successfully submitted!', 'success')) return
      dialog.value = null
      if (!feedback) notify('Changes saved')
      return
    }
    const target = saveCatalogItem(props.path, originalId, saved, originalCells)
    if (target) {
      localStorage.removeItem(storage)
      void router.push({ path: '/', query: { page: target } })
      return
    }
    saveLocal(storage, saved)
    notify('Changes saved')
  } catch (error) {
    notify(error instanceof Error ? error.message : 'Your browser could not save these changes.')
  } finally {
    saving.value = false
  }
}
function act(n: Block, scope: string, row?: TableRow) {
  const title = plain(n) || n.hint || 'Details',
    target = n.target,
    policy = n.action
  if (policy === 'tab' || policy === 'pill') {
    if (target) activePanes[paneGroups[target]] = target
    return
  }
  if (policy === 'collapse' && target) {
    openSections[target] = !openSections[target]
    return
  }
  if (policy === 'tooltip') return
  if (policy === 'modal' && target && data.value?.dialogs[target]) {
    const d = data.value.dialogs[target]
    editingRow.value = row
    for (const node of descendants(d.children)) if (node.name) delete fields[node.name]
    if (target.includes('update_permission') && row) fields.permission_name = plain(row.cells[0])
    show(d.title, d.children, target)
    return
  }
  if (/^(delete|remove)$/i.test(title) && row) {
    deleting.value = row
    return
  }
  if (/^(close|cancel|discard)$/i.test(title) && dialog.value) {
    void discard()
    return
  }
  if (
    /^(save|create|submit|add |update|send)/i.test(title) &&
    (dialog.value || n.ident?.includes('submit'))
  ) {
    save()
    return
  }
  if (/print/i.test(title)) {
    window.print()
    return
  }
  if (policy === 'set-default' && n.name && target) {
    const { confirmChange, acknowledge } = dialogFeedback
    const preference = n.name
    const subject = title === 'Set as Primary' ? 'this card as primary' : 'this address as default'
    void confirmChange('Are you sure you would like to set ' + subject + '?', 'Yes, set it!').then(async confirmed => {
      if (!confirmed) return
      preferences[preference] = target
      saveLocal(storage + '.preferences', preferences)
      await acknowledge(title === 'Set as Primary' ? 'Your card was set to primary!.' : 'The default address has been updated.', 'success')
    })
    return
  }
  if (/^(apply|reset|clear)$/i.test(title)) {
    if (!/^apply/i.test(title)) {
      search.value = ''
      Object.keys(filters).forEach((k) => delete filters[k])
    }
    dialog.value = null
    return
  }
  const format = /^Export as (CSV|Excel|PDF)$/i.exec(title)?.[1]?.toLowerCase()
  if (format || title === 'Copy to clipboard' || title === 'Download Report' || (row && title === 'Download')) {
    void exportFrom(scope, format || (title === 'Copy to clipboard' ? 'copy' : 'csv'), row)
    return
  }
  if (target) {
    const el = document.getElementById(target)
    if (el) {
      el.scrollIntoView({ block: 'center' })
      return
    }
  }
  if (title === 'Drawer Chat') {
    show('Messages', [
      { kind: 'link', action: 'route', to: 'apps/chat/private', children: ['Open private chat'] },
    ])
    return
  }
  if (policy === 'quick-action' && n.to) {
    void router.push({ path: '/', query: { page: n.to, ...(n.target ? { modal: n.target } : {}) } })
  }
}
provide(viewContext, {
  exportTables,
  path: props.path,
  query: search,
  filters,
  fields,
  preferences,
  activePanes,
  paneGroups,
  openSections,
  menu,
  menuAnchor,
  contextItem: itemName,
  get dialogs() {
    return data.value?.dialogs || {}
  },
  navigate: (path, query) => void router.push({ path: '/', query: { page: path, ...query } }),
  show,
  confirmRemove: (row) => {
    deleting.value = row
  },
  notify,
  save,
  submitAction: act,
  additions,
})
const isCalendar = computed(() => props.path === 'apps/calendar')
</script>
<template>
  <div v-if="error" class="panel load-state" role="alert">
    <h2>{{ pageIndex.get(path)?.name }}</h2>
    <p>Page data could not be loaded.</p>
    <button class="primary-btn" @click="refresh++">Try again</button>
  </div>
  <div v-else-if="data" class="app-view" :data-page="path">
    <FileManagerPage v-if="path.startsWith('apps/file-manager/')" :path="path" :data="data" />
    <AppCalendar v-else-if="isCalendar" />
    <AppNode v-else v-for="(n, i) in data.body" :key="i" :node="n" :scope="'page.' + i" />
    <AppDialog v-if="dialog && dialogId" :key="dialogId" :title="dialog.title" :modal-id="dialogId" :actions="dialogNeedsSave" :user-role-picker="userRolePicker"
        @close="closeFromHeader" @dismiss="dialog = null" @discard="discard" @submit="save">
      <AppNode v-for="(n, i) in dialog.children" :key="i" :node="n" :scope="'dialog.' + dialogId + '.' + i" />
    </AppDialog>
    <ShellDialog v-else-if="dialog" :title="dialog.title" @close="dialog = null">
      <div class="app-view embedded-view">
        <AppNode v-for="(n, i) in dialog.children" :key="i" :node="n" :scope="'dialog.' + i" />
      </div>
    </ShellDialog>
    <ShellDialog v-if="deleting" title="Remove this record?" @close="deleting = null"
      ><p>This removes the record from this browser’s list.</p>
      <div class="confirm-buttons">
        <button @click="deleting = null">Cancel</button
        ><button
          class="primary-btn"
          @click="() => {
            deleting?.remove()
            deleting = null
            notify('Record removed')
          }"
        >
          Remove
        </button>
      </div></ShellDialog
    >
    <div v-if="toast" role="status" class="app-toast">{{ toast }}</div>
  </div>
  <div v-else class="panel skeleton" aria-busy="true" aria-label="Loading page"><i /><i /></div>
</template>
