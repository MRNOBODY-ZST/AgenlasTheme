<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { usePreferencesStore } from '../../stores/preferences'
import { createAlertOwner } from '../../components/ownedAlert'
import { confirmBillingChange, downloadSectionTable } from './sectionActions'
import SectionBlocks from './SectionBlocks'
import { useSections, type ContentNode, type SectionContent } from './model'
import './theme.css'
import './utilities.css'
import './account-fidelity.css'
import './corporate-fidelity.css'
import './social-fidelity.css'
import './modals.css'

const props = defineProps<{ path: string; dialogName?: string }>()
const emit = defineEmits<{
  dismiss: []
  submitted: [fields: Record<string, FormDataEntryValue | FormDataEntryValue[]>]
}>()
const prefs = usePreferencesStore()
const store = useSections()
const page = shallowRef<SectionContent>()
const problem = ref(false)
const surface = ref<HTMLElement>()
const modal = ref<HTMLDialogElement>()
const dialogNodes = shallowRef<ContentNode[]>([])
const dialogHeading = ref('')
const currentDialog = ref('')
const geometry = computed(() => dialogNodes.value[0]?.modal)
const dialogInstance = ref(0)
let committed = false
let alertOwner = createAlertOwner()
const detailText = ref('')
const photo = ref('')
const message = ref('')
let request: AbortController | undefined
let dialogRequest: AbortController | undefined
let messageTimer: ReturnType<typeof setTimeout> | undefined

function notice(text: string) {
  message.value = text
  clearTimeout(messageTimer)
  messageTimer = setTimeout(() => (message.value = ''), 3800)
}

function syncWizard(wizard: HTMLElement, index = Number(wizard.dataset.stage ?? 0)) {
  const steps = Array.from(wizard.querySelectorAll<HTMLElement>('[data-step="content"]'))
  if (!steps.length) return
  const current = Math.min(Math.max(index, 0), steps.length - 1)
  wizard.dataset.stage = String(current)
  steps.forEach((step, i) => {
    step.hidden = i !== current
    step.classList.toggle('sc-current', i === current)
  })
  wizard.querySelectorAll<HTMLElement>('[data-step="nav"]').forEach((nav, i) => {
    nav.classList.toggle('sc-current', i === current)
    nav.classList.toggle('is-completed', i < current)
    if (i === current) nav.setAttribute('aria-current', 'step')
    else nav.removeAttribute('aria-current')
  })
  const hasSubmit = !!wizard.querySelector('[data-act="wizard"][data-value="submit"]')
  wizard.querySelectorAll<HTMLElement>('[data-act="wizard"]').forEach((button) => {
    const action = button.dataset.value
    if (action === 'previous') button.hidden = current === 0
    if (action === 'next') button.hidden = current >= steps.length - (hasSubmit ? 2 : 1)
    if (action === 'submit') button.hidden = current !== Math.max(0, steps.length - 2)
  })
}

function prepare(host: HTMLElement) {
  host.querySelectorAll<HTMLElement>('.sc-wizard').forEach((wizard) => syncWizard(wizard))
  // The reference identifies required controls visually. Give the native fields the same rule.
  host.querySelectorAll<HTMLLabelElement>('label.sc-required,.sc-dialog label:has(> .sc-required)').forEach((label) => {
    const field =
      label.control ?? label.parentElement?.querySelector('input:not([type=hidden]),select,textarea')
    if (
      field instanceof HTMLInputElement ||
      field instanceof HTMLSelectElement ||
      field instanceof HTMLTextAreaElement
    )
      field.required = true
  })
  if (props.path.startsWith('authentication/') && !props.path.endsWith('multi-steps')) {
    host
      .querySelectorAll<HTMLInputElement>('form input[type=email],form input[type=password]')
      .forEach((input) => (input.required = true))
  }
  host.querySelectorAll<HTMLFormElement>('form').forEach((form) => {
    form.noValidate = true
  })
  host.querySelectorAll<HTMLElement>('[data-currency].u-d-none').forEach(panel =>
    panel.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input,select').forEach(field => { field.disabled = true })
  )
  host.querySelectorAll<HTMLElement>('[data-act="tab"],[data-act="pill"]').forEach((tab) => {
    tab.setAttribute('role', 'tab')
    tab.setAttribute('aria-selected', String(tab.classList.contains('sc-active')))
  })
}

async function load() {
  alertOwner.close()
  alertOwner = createAlertOwner()
  request?.abort()
  dialogRequest?.abort()
  modal.value?.close()
  request = new AbortController()
  const signal = request.signal
  page.value = undefined
  problem.value = false
  message.value = ''
  if (props.dialogName) {
    await showReferencedDialog(props.dialogName, '')
    return
  }
  try {
    const payload = await store.load(props.path, signal)
    if (signal.aborted) return
    page.value = payload
    await nextTick()
    if (surface.value) prepare(surface.value)
  } catch {
    if (!signal.aborted) problem.value = true
  }
}
watch([() => props.path, () => props.dialogName], load, { immediate: true })
onBeforeUnmount(() => {
  alertOwner.close()
  request?.abort()
  dialogRequest?.abort()
  clearTimeout(messageTimer)
})

async function showModal(nodes: ContentNode[] = [], title = '', body = '', image = '') {
  dialogInstance.value++
  committed = false
  dialogNodes.value = nodes
  dialogHeading.value = title
  detailText.value = body
  photo.value = image
  await nextTick()
  if (!modal.value) return
  prepare(modal.value)
  if (!modal.value.open) modal.value.showModal()
  modal.value.scrollTop = 0
  modal.value.focus({ preventScroll: true })
}
async function showReferencedDialog(name: string, label: string) {
  dialogRequest?.abort()
  dialogRequest = new AbortController()
  const signal = dialogRequest.signal
  try {
    const node = await store.loadDialog(name === 'create-project' ? 'create-project-b5349d97' : name, signal)
    if (!signal.aborted) {
      currentDialog.value = name
      await showModal([node], label || name.replaceAll('-', ' '))
    }
  } catch {
    if (!signal.aborted) {
      notice('This dialog could not be loaded. Try opening it again.')
      if (props.dialogName) emit('dismiss')
    }
  }
}
function commitDialog(form: HTMLFormElement | null) {
  if (committed) return
  committed = true
  const data = form ? new FormData(form) : new FormData()
  if (!form && modal.value) {
    modal.value.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input[name],select[name],textarea[name]').forEach(field => {
      if (field.disabled || (field instanceof HTMLInputElement && /^(radio|checkbox)$/.test(field.type) && !field.checked)) return
      if (field instanceof HTMLSelectElement) {
        for (const option of field.selectedOptions) data.append(field.name, option.value)
      } else if (field instanceof HTMLInputElement && field.type === 'file') {
        for (const file of field.files ?? []) data.append(field.name, file)
      } else data.append(field.name, field.value)
    })
  }
  const fields: Record<string, FormDataEntryValue | FormDataEntryValue[]> = {}
  for (const key of new Set(data.keys())) {
    const entries = data.getAll(key)
    fields[key] = entries.length > 1 ? entries : entries[0]!
  }
  if (currentDialog.value.startsWith('create-project')) prefs.addProject(String(data.get('settings_name') ?? ''))
  emit('submitted', fields)
}
function dismissMenu() {
  surface.value?.querySelectorAll('.sc-dropdown.is-open').forEach(menu => {
    menu.classList.remove('is-open')
    menu.parentElement?.querySelector(':scope > [data-act="menu"]')?.setAttribute('aria-expanded', 'false')
  })
}
function fieldValid(scope: ParentNode) {
  const fields = scope.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
    'input,select,textarea'
  )
  for (const input of fields) {
    if (!input.getClientRects().length || input.disabled || !input.willValidate) continue
    if (!input.reportValidity()) return false
  }
  return true
}
function submit(form: HTMLFormElement | null) {
  if (form && !fieldValid(form)) return
  if (form) {
    const pw = Array.from(form.querySelectorAll<HTMLInputElement>('input[type=password]'))
    if (pw.length > 1 && pw.at(-1)!.value !== pw[0].value && !props.path.includes('settings')) {
      pw.at(-1)!.setCustomValidity('Enter the same password in both fields.')
      pw.at(-1)!.reportValidity()
      pw.at(-1)!.setCustomValidity('')
      return
    }
  }
  const destinations: Record<string, string> = {
    'authentication/sign-in/basic': 'index',
    'authentication/sign-in/password-reset': 'authentication/general/verify-email',
    'authentication/sign-in/new-password': 'authentication/general/password-confirmation',
    'authentication/sign-up/basic': 'authentication/general/welcome',
    'authentication/sign-up/free-trial': 'authentication/general/welcome',
  }
  if (destinations[props.path]) {
    window.location.assign('?page=' + destinations[props.path])
    return
  }
  if (props.path === 'layout-builder') {
    const selected = form?.querySelector<HTMLInputElement>(
      'input[type="radio"][name$="[general][layout]"]:checked'
    )
    const preset = selected?.value.replaceAll('_', '-')
    if (preset && /^(?:light|dark)-(?:sidebar|header)$|^(?:mini-sidebar|overlay)$/.test(preset)) {
      window.location.assign('?page=layouts/' + preset)
      return
    }
  }
  if (props.path.includes('utilities/search/') && !modal.value?.open) {
    const search = form?.querySelector<HTMLInputElement>('input[type=search],input[type=text]')
    if (search) filterRows(search)
    return
  }
  if (modal.value?.open) {
    commitDialog(form)
    modal.value.close()
  }
  notice(
    props.path.includes('contact') || props.path.includes('careers/apply')
      ? 'Your sample submission is complete.'
      : 'Changes applied to this preview.'
  )
}

function filterRows(field: HTMLInputElement) {
  const host = modal.value?.open ? modal.value : surface.value
  if (!host) return
  const term = field.value.trim().toLowerCase()
  if (currentDialog.value === 'users-search' && modal.value?.open) {
    const results = Array.from(host.querySelectorAll<HTMLElement>('[data-user-row]'))
    results.forEach(row => { row.hidden = !row.textContent?.toLowerCase().includes(term) })
    const state = term ? (results.some(row => !row.hidden) ? 'results' : 'empty') : 'suggestions'
    host.querySelectorAll<HTMLElement>('[data-search-state]').forEach(panel => {
      panel.classList.toggle('u-d-none', panel.dataset.searchState !== state)
    })
    host.querySelector('[data-act="clear-user-search"]')?.classList.toggle('u-d-none', !term)
    return
  }
  const cards = host.querySelectorAll<HTMLElement>(
    '.sc-tab-panel .sc-grid > *, .sc-scroll-table tbody tr, .sc-data-table tbody tr'
  )
  cards.forEach((row) => {
    row.hidden = !!term && !(row.textContent ?? '').toLowerCase().includes(term)
  })
  // User search dialogs use a list of avatars and labels instead of a data table.
  if (modal.value?.open && !cards.length) {
    host.querySelectorAll<HTMLElement>('.sc-avatar').forEach((avatar) => {
      const row = avatar.closest<HTMLElement>('.u-d-flex.u-align-items-center')
      if (row && !row.contains(field))
        row.hidden = !!term && !(row.textContent ?? '').toLowerCase().includes(term)
    })
  }
}
function inputChanged(event: Event) {
  const field = event.target
  if (modal.value?.open && (field instanceof HTMLInputElement || field instanceof HTMLSelectElement) && field.name === 'currency_type') {
    modal.value.querySelectorAll<HTMLElement>('[data-currency]').forEach(panel => {
      const inactive = panel.dataset.currency !== field.value
      panel.classList.toggle('u-d-none', inactive)
      panel.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input,select').forEach(control => { control.disabled = inactive })
    })
  }
  if (!(field instanceof HTMLInputElement)) return
  if (field.type === 'search' || /search|keyword/i.test([field.name, field.placeholder, field.id].join(' ')))
    filterRows(field)
}
function activateTab(trigger: HTMLElement, target: HTMLElement) {
  target.parentElement?.querySelectorAll(':scope > .sc-tab-panel').forEach((pane) => {
    pane.classList.toggle('sc-active', pane === target)
    pane.classList.toggle('sc-shown', pane === target)
  })
  const group = trigger.closest('.sc-nav-list,[role=tablist]') ?? trigger.parentElement?.parentElement
  group?.querySelectorAll<HTMLElement>('[data-act=tab],[data-act=pill]').forEach((tab) => {
    tab.classList.toggle('sc-active', tab === trigger)
    tab.setAttribute('aria-selected', String(tab === trigger))
  })
}
function onClick(event: MouseEvent) {
  if (!(event.target instanceof Element)) return
  const el = event.target.closest<HTMLElement>('[data-act],button,a')
  if (!el || !surface.value?.contains(el)) {
    dismissMenu()
    return
  }
  const kind = el.dataset.act
  const id = el.dataset.target
  const activeSurface = modal.value?.open ? modal.value : surface.value
  const target = id ? activeSurface.querySelector<HTMLElement>('#' + CSS.escape('sec-' + id)) : null
  const label = (el.textContent ?? '').trim().replace(/\s+/g, ' ')
  if (kind || el.getAttribute('href') === '#') event.preventDefault()
  if (!kind && el.nextElementSibling?.classList.contains('sc-dropdown')) {
    const menu = el.nextElementSibling
    const open = !menu.classList.contains('is-open')
    menu.classList.toggle('is-open', open)
    el.setAttribute('aria-expanded', String(open))
    return
  }
  if (kind !== 'menu') dismissMenu()
  if (el.id === 'sec-kt_followers_show_more_button' || el.id === 'sec-kt_widget_11_load_more_btn') {
    const block = el.id.includes('followers') ? 'sec-kt_followers_show_more_cards' : 'sec-kt_widget_11'
    document.getElementById(block)?.classList.remove('u-d-none')
    el.hidden = true
    return
  }
  if (/^(Download|Download Report)$/.test(label) && props.path.startsWith('account/')) {
    const table = el.closest('table') ?? el.closest('.sc-sheet')?.querySelector('table')
    if (table) { downloadSectionTable(table, el.closest('tr') ?? undefined); return }
  }
  if (el.id === 'sec-kt_account_billing_cancel_subscription_btn') {
    void confirmBillingChange(alertOwner, surface.value, 'subscription')
    return
  }
  if (label === 'Delete' && props.path === 'account/billing') {
    const item = el.closest('.sc-grid > *')
    if (item) {
      const subject = el.closest('#sec-kt_billing_creditcard') ? 'card' : 'address'
      void confirmBillingChange(alertOwner, surface.value, subject).then(confirmed => { if (confirmed) item.remove() })
      return
    }
  }
  if (/^(Admin Group|Staff Group|Member Group)$/.test(label) && el.closest('.sc-dropdown')) {
    void showReferencedDialog('users-search', 'Add users to ' + label)
    return
  }
  if (label === 'Explore' && el.closest('.sc-overlay')) {
    const image = el.closest('.sc-overlay')?.querySelector('img')
    if (image) { void showModal([], image.alt || label, '', image.src); return }
  }
  if (label === 'Reply' && el.closest('.sc-sheet')) {
    const field = el.closest('.sc-sheet')?.querySelector<HTMLTextAreaElement>('textarea')
    if (field) { field.focus(); return }
  }
  if (kind === 'auth-method' && modal.value) {
    const target = el.dataset.value === 'selected' ? modal.value.querySelector<HTMLInputElement>('[name=auth_option]:checked')?.value : 'options'
    modal.value.querySelectorAll<HTMLElement>('[data-auth-method]').forEach(panel => {
      panel.classList.toggle('u-d-none', panel.dataset.authMethod !== target)
      if (panel.dataset.authMethod === target) panel.querySelector<HTMLElement>('input,button')?.focus()
    })
    return
  }
  if (kind === 'payment-option') {
    const input = el.closest('form')?.querySelector<HTMLInputElement>('[name=bid_amount]')
    if (input) { input.value = el.dataset.value ?? ''; input.dispatchEvent(new Event('input', { bubbles:true })) }
    return
  }
  if (kind === 'dial') {
    const input = el.parentElement?.querySelector<HTMLInputElement>('input')
    if (input) {
      const amount = Number(input.value.replace(/[^\d.]/g, '')) || 50
      input.value = '$' + Math.min(50000, Math.max(50, amount + (el.dataset.value === 'increase' ? 100 : -100))).toFixed(2)
      input.dispatchEvent(new Event('input', { bubbles:true }))
    }
    return
  }
  if (kind === 'clear-user-search') {
    const input = modal.value?.querySelector<HTMLInputElement>('input[name=search]')
    if (input) { input.value = ''; filterRows(input); input.focus() }
    return
  }
  if (kind === 'add-users' && modal.value) {
    const users = Array.from(modal.value.querySelectorAll<HTMLInputElement>('input[name=users]:checked'))
    if (!users.length) { modal.value.querySelector<HTMLInputElement>('[data-user-row]:not([hidden]) input')?.focus(); return }
    emit('submitted', { users: users.map(user => user.value) }); modal.value.close()
    notice(users.length + (users.length === 1 ? ' user added.' : ' users added.'))
    return
  }
  if (kind === 'pick-user') {
    const chosen = el.getAttribute('aria-pressed') !== 'true'
    el.setAttribute('aria-pressed', String(chosen)); el.classList.toggle('sc-active', chosen)
    el.textContent = chosen ? 'Selected' : 'Select'
    return
  }
  if (kind === 'duration') {
    const fixed = el.dataset.value === 'fixed'
    el.parentElement?.querySelectorAll<HTMLElement>('[data-act=duration]').forEach(b => { b.classList.toggle('sc-active',b===el); b.setAttribute('aria-pressed',String(b===el)) })
    const period = el.closest('[data-step=content]')?.querySelector<HTMLInputElement>('input[name*=date]')
    if (period) { period.disabled = !fixed; period.classList.toggle('u-d-none', !fixed) }
    return
  }
  if (kind === 'social-drawer' && target instanceof HTMLDialogElement) {
    target.showModal()
    return
  }
  if (el.id === 'sec-kt_modal_select_location_button') {
    event.preventDefault()
    const coordinate = modal.value?.querySelector('.map-coordinate')?.textContent?.trim()
    modal.value?.close()
    if (coordinate) notice('Selected location: ' + coordinate)
    return
  }
  if (props.path === 'layout-builder' && el.id.startsWith('sec-kt_layout_builder_')) {
    const form = el.closest('form')
    if (el.id.endsWith('_reset')) {
      event.preventDefault()
      form?.reset()
      notice('Layout settings reset.')
      return
    }
    if (el.id.endsWith('_export') && form) {
      event.preventDefault()
      const options = Object.fromEntries(new FormData(form))
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(options, null, 2)], { type: 'application/json' })
      )
      const link = document.createElement('a')
      link.href = url
      link.download = 'good-layout.json'
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      return
    }
  }
  if (props.path === 'pages/social/feeds') {
    if (el.id === 'sec-kt_social_feeds_more_posts_btn') {
      document.getElementById('sec-kt_social_feeds_more_posts')?.classList.remove('u-d-none')
      el.hidden = true
      return
    }
    if (el.id === 'sec-kt_social_feeds_post_btn') {
      const field = surface.value.querySelector<HTMLTextAreaElement>('#sec-kt_social_feeds_post_input')
      if (!field?.value.trim()) {
        field?.focus()
        return
      }
      const article = document.createElement('article')
      article.className = 'sc-sheet u-p-6 u-mb-6'
      const author = document.createElement('strong')
      author.textContent = 'You'
      const body = document.createElement('p')
      body.className = 'u-mt-3'
      body.textContent = field.value.trim()
      article.append(author, body)
      document.getElementById('sec-kt_social_feeds_posts')?.prepend(article)
      field.value = ''
      notice('Post added to this preview.')
      return
    }
  }
  if (props.path === 'account/settings') {
    const holder = el.closest('[id$="_button"]')
    const field =
      holder?.id === 'sec-kt_signin_email_button' || /^sec-kt_signin_(submit|cancel)$/.test(el.id)
        ? 'email'
        : holder?.id === 'sec-kt_signin_password_button' || /^sec-kt_password_(submit|cancel)$/.test(el.id)
          ? 'password'
          : ''
    if (field) {
      event.preventDefault()
      const editing = !!holder
      const form = el.closest('form')
      if (el.id.endsWith('_submit') && form && !fieldValid(form)) return
      const prefix = 'sec-kt_signin_' + field
      document.getElementById(prefix)?.classList.toggle('u-d-none', editing)
      document.getElementById(prefix + '_button')?.classList.toggle('u-d-none', editing)
      document.getElementById(prefix + '_edit')?.classList.toggle('u-d-none', !editing)
      if (el.id.endsWith('_submit')) notice('Change applied to this preview.')
      return
    }
  }
  if (kind === 'modal' && id && page.value?.dialogs?.[id]) {
    void showReferencedDialog(page.value.dialogs[id], label || 'Details')
    return
  }
  if (kind === 'close' || kind === 'dismiss') {
    modal.value?.close()
    return
  }
  if (kind === 'submit') {
    submit(el.closest('form'))
    return
  }
  if ((kind === 'tab' || kind === 'pill') && target) {
    const radio = el.querySelector<HTMLInputElement>('input[type=radio]')
    if (radio) radio.checked = true
    activateTab(el, target)
    return
  }
  if (kind === 'collapse' && target) {
    target.classList.toggle('sc-shown')
    el.setAttribute('aria-expanded', String(target.classList.contains('sc-shown')))
    return
  }
  if (kind === 'menu') {
    const menu =
      el.nextElementSibling?.closest<HTMLElement>('.sc-dropdown') ??
      el.parentElement?.querySelector<HTMLElement>(':scope > .sc-dropdown')
    if (menu) {
      const open = !menu.classList.contains('is-open')
      dismissMenu()
      menu.classList.toggle('is-open', open)
      el.setAttribute('aria-expanded', String(open))
    }
    return
  }
  if (kind === 'follow') {
    const following = el.getAttribute('aria-pressed') === 'true' || el.textContent?.trim() === 'Following'
    el.setAttribute('aria-pressed', String(!following))
    el.textContent = following ? 'Follow' : 'Following'
    return
  }
  if (kind === 'price') {
    const annual = /annual|year/i.test(el.dataset.value ?? '')
    surface.value
      .querySelectorAll<HTMLElement>('[data-month]')
      .forEach((price) => (price.textContent = (annual ? price.dataset.year : price.dataset.month) ?? ''))
    modal.value?.querySelectorAll<HTMLElement>('[data-price-period]').forEach(period => { period.textContent = annual ? 'Ann' : 'Mon' })
    el.parentElement
      ?.querySelectorAll<HTMLElement>('[data-act="price"]')
      .forEach((btn) => btn.classList.toggle('sc-active', btn === el))
    return
  }
  if (kind === 'wizard') {
    const wizard = el.closest<HTMLElement>('.sc-wizard') ?? el.closest<HTMLElement>('form')?.parentElement
    if (!wizard) return
    const stage = Number(wizard.dataset.stage ?? 0)
    const action = el.dataset.value
    if (action === 'restart') {
      wizard.querySelector('form')?.reset()
      committed = false
      syncWizard(wizard, 0)
      return
    }
    const next = action !== 'previous'
    const step = wizard.querySelectorAll<HTMLElement>('[data-step=content]')[stage]
    if (next && step && !fieldValid(step)) return
    if (action === 'submit' && modal.value?.open) commitDialog(el.closest('form') ?? wizard.querySelector('form'))
    syncWizard(wizard, stage + (next ? 1 : -1))
    wizard.closest('.sc-dialog-body')?.scrollTo({top: 0})
    modal.value?.scrollTo({top: 0})
    return
  }
  if (kind === 'photo') {
    const url = el.querySelector<HTMLImageElement>('img')?.src ?? el.getAttribute('href') ?? ''
    if (url && !url.startsWith('#')) void showModal([], el.getAttribute('title') || 'Photo', '', url)
    return
  }
  if (kind === 'password') {
    const field = el.parentElement?.querySelector<HTMLInputElement>('input')
    if (field) field.type = field.type === 'password' ? 'text' : 'password'
    return
  }
  if (kind === 'copy' && target) {
    const value = target instanceof HTMLInputElement ? target.value : (target.textContent ?? '')
    void navigator.clipboard
      ?.writeText(value)
      .then(() => notice('Copied to clipboard.'))
      .catch(() => notice('Select the text to copy it.'))
    return
  }
  if (el instanceof HTMLButtonElement && el.type === 'submit' && el.form) return
  if (el.closest('.sc-page-item') && el.getAttribute('href') === '#') {
    const group = el.closest('.sc-pagination')
    group
      ?.querySelectorAll('.sc-page-item')
      .forEach((item) => item.classList.toggle('sc-active', item.contains(el)))
    return
  }
  if (el.getAttribute('href')?.startsWith('#') && el.getAttribute('href') !== '#') {
    const anchor = document.getElementById('sec-' + el.getAttribute('href')!.slice(1))
    if (anchor) {
      event.preventDefault()
      anchor.scrollIntoView({ block: 'start', behavior: 'smooth' })
      return
    }
  }
  if (el instanceof HTMLAnchorElement && el.getAttribute('href') !== '#') return
  if (/cancel|dismiss|close/i.test(label) && modal.value?.open) {
    modal.value.close()
    return
  }
  if (/^(save|submit|send|apply|update|complete|publish|subscribe|preview)/i.test(label)) {
    submit(el.closest('form'))
    return
  }
  if (label && /^(sign (in|up) with|continue with)/i.test(label)) {
    void showModal([], label, 'This template runs locally. Use the email form to continue the demonstration.')
    return
  }
  if (label && /^(share|bookmark|like|subscribe|follow)/i.test(label)) {
    const selected = el.getAttribute('aria-pressed') === 'true'
    el.setAttribute('aria-pressed', String(!selected))
    el.classList.toggle('sc-active', !selected)
    notice(selected ? 'Selection cleared.' : 'Selection updated.')
    return
  }
  if (label && el.getAttribute('href') === '#') {
    if (el.title) { notice(el.title); return }
    if (modal.value?.open) return
    const row = el.closest<HTMLElement>('tr,article,.u-border.u-rounded,.sc-timeline-entry,.sc-sheet')
    const details = row?.innerText.split(/\s*\n\s*/).filter(part => part && part !== label).join(' · ')
    void showModal([], label, details || page.value?.title || '')
  }
}
function keyHandler(event: KeyboardEvent) {
  if (event.key === 'Escape') dismissMenu()
  if (
    (event.key === 'Enter' || event.key === ' ') &&
    event.target instanceof HTMLElement &&
    event.target.matches('[data-act][role="button"]')
  ) {
    event.preventDefault()
    event.target.click()
  }
}
</script>
<template>
  <section
    ref="surface"
    class="section-view"
    :data-section-path="path"
    :class="{
      'sc-dialog-host': dialogName,
      'sc-auth': path.startsWith('authentication/'),
      'sc-auth-email': path.startsWith('authentication/email/'),
    }"
    @click="onClick"
    @keydown="keyHandler"
    @input="inputChanged"
    @submit.prevent="submit($event.target as HTMLFormElement)"
  >
    <div v-if="page" :class="page.standalone ? 'sc-auth-standalone' : 'sc-page-content'">
      <SectionBlocks :nodes="page.content" />
    </div>
    <p v-else-if="problem" class="sc-state" role="alert">
      This page could not be loaded. <button class="sc-action" type="button" @click="load">Retry</button>
    </p>
    <p v-else-if="!dialogName" class="sc-state" role="status">Loading…</p>
    <dialog
      ref="modal"
      class="sc-dialog"
      tabindex="-1"
      :class="{'sc-dialog-centered': geometry?.centered || !dialogNodes.length, 'sc-dialog-fullscreen': geometry?.fullscreen, 'sc-dialog-xl': geometry?.extraLarge}"
      :style="geometry?.width ? {'--dialog-width': geometry.width + 'px'} : undefined"
      :data-dialog="dialogNodes.length ? currentDialog : undefined"
      :aria-label="dialogHeading || 'Details'"
      @click.self="modal?.close()"
      @close="emit('dismiss')"
    >
      <div v-if="dialogNodes.length" :key="dialogInstance" class="sc-dialog-surface"><SectionBlocks :nodes="dialogNodes" /></div>
      <div v-else class="sc-dialog-surface sc-feedback-detail">
        <h2>{{ dialogHeading }}</h2>
        <p v-if="detailText">{{ detailText }}</p>
        <img v-if="photo" :src="photo" class="sc-photo-view" :alt="dialogHeading" /><button
          type="button"
          class="sc-action"
          @click="modal?.close()"
        >
          Close
        </button>
      </div>
    </dialog>
    <div v-if="message" class="sc-notice" role="status">{{ message }}</div>
  </section>
</template>
