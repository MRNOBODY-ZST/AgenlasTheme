<script setup lang="ts">
import { ref, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { ChevronDown, X } from '@lucide/vue'
import { brand, homeUrl } from '../brand'
import BrandLogo from './BrandLogo.vue'
import GoodIcon from './GoodIcon.vue'
import { sidebarGroups, pageHref } from '../navigation'
import SidebarBranch from './SidebarBranch.vue'
import { usePreferencesStore } from '../stores/preferences'

const props = defineProps<{ mobileOpen: boolean; current: string; compact: boolean }>()
const emit = defineEmits<{
  expand: []
  close: []
  open: [name: 'layout' | 'project' | 'profile' | 'chat']
  jump: [id: string]
}>()
const prefs = usePreferencesStore()
const base = import.meta.env.BASE_URL
const pane = ref<HTMLElement>()
const closeControl = ref<HTMLButtonElement>()
const mobile = window.matchMedia('(max-width: 991px)')
let returnFocus: HTMLElement | null = null
watch(
  () => props.mobileOpen,
  (open) => {
    if (open) {
      returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
      requestAnimationFrame(() => closeControl.value?.focus())
    } else {
      returnFocus?.focus()
      returnFocus = null
    }
  }
)
function keyboard(e: KeyboardEvent) {
  if (!props.mobileOpen) return
  if (e.key === 'Escape') {
    emit('close')
    return
  }
  if (e.key !== 'Tab') return
  const focusable = [...(pane.value?.querySelectorAll<HTMLElement>('a[href],button,select') ?? [])].filter(
    (el) => el.offsetWidth
  )
  const first = focusable[0],
    last = focusable.at(-1)
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault()
    last?.focus()
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault()
    first?.focus()
  }
}
async function revealActive() {
  await nextTick()
  const nav = pane.value?.querySelector('nav')
  const selected = nav?.querySelector('[aria-current=page]')
  if (!nav || !selected || !selected.getClientRects().length) return
  const box = selected.getBoundingClientRect(), window = nav.getBoundingClientRect()
  if (box.bottom > window.bottom || box.top < window.top) nav.scrollTop += box.top - window.top - nav.clientHeight / 3
}
watch(() => props.current, revealActive)
const checkWidth = () => {
  if (!mobile.matches && props.mobileOpen) emit('close')
}
onMounted(() => {
  void revealActive()
  window.addEventListener('keydown', keyboard)
  mobile.addEventListener('change', checkWidth)
})
onUnmounted(() => {
  window.removeEventListener('keydown', keyboard)
  mobile.removeEventListener('change', checkWidth)
})
</script>

<template>
  <button v-if="mobileOpen" class="nav-backdrop" aria-label="Close navigation" @click="emit('close')" />
  <aside
    id="sidebar"
    ref="pane"
    class="sidebar"
    :class="{ 'mobile-open': mobileOpen }"
    aria-label="Main navigation"
    :role="mobileOpen ? 'dialog' : undefined"
    :aria-modal="mobileOpen || undefined"
  >
    <div class="brand-row">
      <a :href="homeUrl" class="brand" :aria-label="brand.name + ' home'" @click="emit('close')">
        <BrandLogo />
      </a>
      <button class="plain-icon layout-trigger" aria-label="Layout settings" @click="emit('open', 'layout')">
        <GoodIcon name="setting-2" :size="23" />
      </button>
      <button
        ref="closeControl"
        class="plain-icon close-nav"
        aria-label="Close navigation"
        @click="emit('close')"
      >
        <X :size="20" />
      </button>
      <button class="plain-icon expand-nav" aria-label="Expand sidebar" @click="emit('expand')">
        <BrandLogo mark />
      </button>
    </div>
    <div class="project-row">
      <label class="project-select"
        ><select v-model="prefs.project" aria-label="Select project">
          <option value="">Select Project</option>
          <option v-for="project in prefs.projects" :key="project">{{ project }}</option></select
        ><ChevronDown :size="14"
      /></label>
      <button
        class="add-project"
        title="Add project"
        aria-label="Add project"
        @click="emit('open', 'project')"
      >
        <GoodIcon name="plus" :size="24" />
      </button>
    </div>
    <nav class="nav-scroll" aria-label="Sidebar">
      <section v-for="section in sidebarGroups" :key="section.label" class="nav-section">
        <div v-if="section.label" class="nav-heading">{{ section.label }}</div>
        <SidebarBranch
          v-for="group in section.groups"
          :key="group.name"
          :entry="group"
          :current="current"
          :compact="compact"
          @pick="emit('close')"
          @expand="emit('expand')"
        />
      </section>
    </nav>
    <div class="profile-row">
      <button class="profile-trigger" @click="emit('open', 'profile')" aria-label="Paul Melone profile">
        <img :src="base + 'media/avatars/300-1.jpg'" alt="" width="40" height="40" />
        <span><strong>Paul Melone</strong><small>Python Dev</small></span>
      </button>
      <a
        class="plain-icon signout"
        :href="pageHref('authentication/sign-in/basic')"
        aria-label="View sign-in demo"
        title="View sign-in demo"
        ><GoodIcon name="entrance-left" :size="20"
      /></a>
    </div>
  </aside>
</template>
