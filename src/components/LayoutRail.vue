<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import BrandLogo from './BrandLogo.vue'
import GoodIcon from './GoodIcon.vue'
import type { ShellGlyph } from './shellGlyphs'
import { homeUrl } from '../brand'
import { pageList, pageHref } from '../navigation'

const groups: { title: string; icon: ShellGlyph; paths: RegExp }[] = [
  { title: 'Dashboards', icon: 'home-2', paths: /^(index$|landing$|dashboards\/)/ },
  { title: 'Layouts', icon: 'element-11', paths: /^layouts\// },
  { title: 'Pages', icon: 'financial-schedule', paths: /^pages\// },
  { title: 'Account', icon: 'security-user', paths: /^account\// },
  { title: 'Authentication', icon: 'lock-3', paths: /^authentication\// },
  { title: 'Utilities', icon: 'setting-2', paths: /^utilities\// },
  { title: 'Apps', icon: 'frame', paths: /^apps\// },
  { title: 'Help', icon: 'exit-right-corner', paths: /^(help\/|layout-builder$)/ },
]
const root = ref<HTMLElement>(),
  active = ref<number | null>(null),
  top = ref(0)
const links = computed(() =>
  active.value === null ? [] : pageList.filter((p) => groups[active.value!].paths.test(p.path)),
)
let timer: ReturnType<typeof setTimeout> | undefined
function cancel() {
  clearTimeout(timer)
}
function close() {
  cancel()
  active.value = null
}
function leave() {
  cancel()
  timer = setTimeout(close, 150)
}
function show(index: number, event: Event) {
  if (!(event.currentTarget instanceof HTMLElement)) return
  cancel()
  active.value = index
  top.value = Math.max(
    8,
    Math.min(
      event.currentTarget.getBoundingClientRect().top,
      window.innerHeight - Math.min(400, window.innerHeight - 16) - 8,
    ),
  )
}
async function openLinks(index:number, event:KeyboardEvent) {
  show(index,event)
  await nextTick()
  root.value?.querySelector<HTMLAnchorElement>('.rail-flyout a')?.focus()
}
function outside(e: PointerEvent) {
  if (!root.value?.contains(e.target as Node)) close()
}
function keyboard(e: KeyboardEvent) {
  if (e.key === 'Escape' && active.value !== null) {
    root.value?.querySelector<HTMLButtonElement>('[aria-expanded=true]')?.focus()
    close()
  }
}
onMounted(() => {
  document.addEventListener('pointerdown', outside)
  document.addEventListener('keydown', keyboard)
})
onUnmounted(() => {
  cancel()
  document.removeEventListener('pointerdown', outside)
  document.removeEventListener('keydown', keyboard)
})
</script>
<template>
  <aside
    ref="root"
    class="layout-rail"
    aria-label="Main navigation"
    @pointerenter="cancel"
    @pointerleave="leave"
    @focusout="
      (e) => {
        if (!root?.contains(e.relatedTarget as Node)) close()
      }
    "
  >
    <a class="rail-logo" :href="homeUrl" aria-label="Agenlas Lab home"><BrandLogo mark /></a>
    <nav class="rail-icons" aria-label="Sidebar">
      <button
        v-for="(g, i) in groups"
        :key="g.title"
        :title="g.title"
        :aria-label="g.title"
        :class="{ selected: active === i || (active === null && i === 1) }"
        :aria-expanded="active === i"
        @pointerenter="show(i, $event)"
        @click="show(i, $event)"
        @keydown.right.prevent="openLinks(i, $event)"
      >
        <GoodIcon :name="g.icon" :size="32.5" />
      </button>
    </nav>
    <div v-if="active !== null" class="rail-flyout" :style="{ top: top + 'px' }" @pointerenter="cancel">
      <h2>{{ groups[active].title }}</h2>
      <a v-for="p in links" :key="p.path" :href="pageHref(p.path)" @click="close"
        ><small v-if="links.length > 12">{{ p.trail.at(-1) }}</small
        >{{ p.name }}</a
      >
    </div>
  </aside>
</template>
<style scoped>
.layout-rail {
  display: none;
}
@media (min-width: 992px) {
  .layout-rail {
    display: flex;
    flex-direction: column;
    position: fixed;
    inset: 0 auto 0 0;
    z-index: 10;
    width: var(--sidebar-width);
    background: #161514;
    color: #a19d93;
  }
  .rail-logo {
    display: grid;
    place-items: center;
    height: 85.45px;
    flex: none;
  }
  .rail-icons {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6.5px;
    padding-block: 3.25px;
    margin: 19.5px auto;
    width: 100%;
    overflow: auto;
    scrollbar-width: none;
  }
  .rail-icons button {
    width: 60px;
    height: 60px;
    border-radius: 0.95rem;
    display: grid;
    place-items: center;
    flex: none;
    color: inherit;
  }
  .rail-icons button.selected,
  .rail-icons button:hover {
    background: #282725;
  }
  .overlay .layout-rail {
    background: var(--page);
    color: #b4b4c2;
    box-shadow: 4px 0 44px rgb(0 0 0 / 5%);
  }
  .overlay .rail-logo {
    height: 57.5px;
    align-items: end;
  }
  .overlay .rail-icons {
    margin: auto 0;
    padding-right: 10px;
  }
  .overlay .rail-icons button.selected,
  .overlay .rail-icons button:hover {
    background: var(--soft);
  }
  .rail-flyout {
    position: fixed;
    left: var(--sidebar-width);
    width: 245px;
    max-height: min(400px, calc(100dvh - 16px));
    overflow: auto;
    background: var(--page);
    color: var(--text);
    box-shadow: var(--shadow);
    border-radius: 0.95rem;
    padding: 0.75rem;
  }
  .rail-flyout h2 {
    margin: 0.35rem 0.75rem 0.6rem;
    font-size: 1.15rem;
  }
  .rail-flyout a {
    display: block;
    border-radius: 0.6rem;
    padding: 0.63rem 0.75rem;
    font-weight: 500;
  }
  .rail-flyout a:hover,
  .rail-flyout a:focus-visible {
    background: var(--selected);
    color: var(--focus);
  }
  .rail-flyout small {
    display: block;
    color: var(--muted);
    font-weight: 400;
  }
}
</style>
