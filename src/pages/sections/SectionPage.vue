<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import SectionBlocks from './SectionBlocks'
import { useSections, type ContentNode, type SectionContent } from './model'
import './theme.css'
import './utilities.css'
import './account-fidelity.css'
import './corporate-fidelity.css'
import './social-fidelity.css'

const props = defineProps<{ path: string }>()
const store = useSections()
const page = shallowRef<SectionContent>()
const problem = ref(false)
const surface = ref<HTMLElement>()
const modal = ref<HTMLDialogElement>()
const dialogNodes = shallowRef<ContentNode[]>([])
const dialogHeading = ref('')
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
  host.querySelectorAll<HTMLLabelElement>('label.sc-required').forEach((label) => {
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
  host.querySelectorAll<HTMLElement>('[data-act="tab"],[data-act="pill"]').forEach((tab) => {
    tab.setAttribute('role', 'tab')
    tab.setAttribute('aria-selected', String(tab.classList.contains('sc-active')))
  })
}

async function load() {
  request?.abort()
  dialogRequest?.abort()
  modal.value?.close()
  request = new AbortController()
  const signal = request.signal
  page.value = undefined
  problem.value = false
  message.value = ''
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
watch(() => props.path, load, { immediate: true })
onBeforeUnmount(() => {
  request?.abort()
  dialogRequest?.abort()
  clearTimeout(messageTimer)
})

async function showModal(nodes: ContentNode[] = [], title = '', body = '', image = '') {
  dialogNodes.value = nodes
  dialogHeading.value = title
  detailText.value = body
  photo.value = image
  await nextTick()
  if (!modal.value) return
  if (!modal.value.open) modal.value.showModal()
  prepare(modal.value)
  modal.value.scrollTop = 0
  if (!nodes.length) modal.value.querySelector<HTMLButtonElement>('button')?.focus()
}
async function showReferencedDialog(name: string, label: string) {
  dialogRequest?.abort()
  dialogRequest = new AbortController()
  const signal = dialogRequest.signal
  try {
    const node = await store.loadDialog(name, signal)
    if (!signal.aborted) await showModal([node], label)
  } catch {
    if (!signal.aborted) notice('This dialog could not be loaded. Try opening it again.')
  }
}
function dismissMenu() {
  surface.value?.querySelectorAll('.sc-dropdown.is-open').forEach((menu) => menu.classList.remove('is-open'))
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
  if (modal.value?.open) modal.value.close()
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
  const target = id ? document.getElementById('sec-' + id) : null
  const label = (el.textContent ?? '').trim().replace(/\s+/g, ' ')
  if (kind || el.getAttribute('href') === '#') event.preventDefault()
  if (kind !== 'menu') dismissMenu()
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
    el.parentElement
      ?.querySelectorAll<HTMLElement>('[data-act="price"]')
      .forEach((btn) => btn.classList.toggle('sc-active', btn === el))
    return
  }
  if (kind === 'wizard') {
    const wizard = el.closest<HTMLElement>('.sc-wizard') ?? el.closest<HTMLElement>('form')?.parentElement
    if (!wizard) return
    const stage = Number(wizard.dataset.stage ?? 0)
    const next = el.dataset.value !== 'previous'
    const step = wizard.querySelectorAll<HTMLElement>('[data-step=content]')[stage]
    if (next && step && !fieldValid(step)) return
    syncWizard(wizard, stage + (next ? 1 : -1))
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
    const row = el.closest('tr,article,.sc-timeline-entry,.sc-sheet')
    const details = row?.querySelector('p,small,.sc-wizard-hint')?.textContent?.trim()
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
    <p v-else class="sc-state" role="status">Loading…</p>
    <dialog
      ref="modal"
      class="sc-dialog"
      :aria-label="dialogHeading || 'Details'"
      @click.self="modal?.close()"
    >
      <div v-if="dialogNodes.length" class="sc-dialog-surface"><SectionBlocks :nodes="dialogNodes" /></div>
      <div v-else class="sc-feedback-detail">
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
