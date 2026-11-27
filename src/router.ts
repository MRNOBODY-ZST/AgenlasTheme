import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', component: App },
    { path: '/:unmatched(.*)*', redirect: '/' },
  ],
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.hash && (!to.query.page || to.query.page === 'landing')) {
      const anchor = document.getElementById(to.hash.slice(1))
      if (anchor) return { el: anchor }
    }
    if (!to.hash && (to.query.page !== from.query.page || from.hash)) return { top: 0 }
  },
})

// Ordinary links retain their href for bookmarking, opening a new tab and static hosting.
export function followLocalPage(event: MouseEvent) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    event.shiftKey
  )
    return
  const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null
  if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return
  const destination = new URL(link.href, location.href)
  if (
    destination.origin !== location.origin ||
    destination.pathname !== location.pathname ||
    (!destination.searchParams.has('page') && (destination.search || destination.hash))
  )
    return
  event.preventDefault()
  if (!destination.search && !destination.hash && !location.search && !location.hash) {
    window.scrollTo({ top: 0 })
    return
  }
  void router.push({ path: '/', query: Object.fromEntries(destination.searchParams), hash: destination.hash })
}
