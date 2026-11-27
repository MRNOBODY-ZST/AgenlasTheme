import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'

export type Theme = 'light' | 'dark' | 'system'
const key = 'good-dashboard.preferences.v1'
const defaults = ['Good CRM App', 'Oppo Booking Site', 'FinOptima SaaS', 'Degree Mobile App']

function readPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? '{}')
    return saved && typeof saved === 'object' ? saved : {}
  } catch { return {} }
}

export const usePreferencesStore = defineStore('preferences', () => {
  const saved = readPreferences()
  const theme = ref<Theme>(['light', 'dark', 'system'].includes(saved.theme) ? saved.theme : 'light')
  const compact = ref(saved.compact === true)
  const customProjects = ref<string[]>(Array.isArray(saved.customProjects)
    ? saved.customProjects.filter((p: unknown) => typeof p === 'string' && p.trim()) : [])
  const projects = computed(() => [...defaults, ...customProjects.value])
  const project = ref<string>(projects.value.includes(saved.project) ? saved.project : '')
  const scheme = window.matchMedia('(prefers-color-scheme: dark)')
  const systemDark = ref(scheme.matches)
  scheme.addEventListener('change', event => { systemDark.value = event.matches })
  const dark = computed(() => theme.value === 'dark' || (theme.value === 'system' && systemDark.value))
  watch(dark, active => { document.documentElement.dataset.theme = active ? 'dark' : 'light' }, { immediate: true, flush: 'sync' })
  watch([theme, compact, project, customProjects], () => {
    try { localStorage.setItem(key, JSON.stringify({ theme: theme.value, compact: compact.value, project: project.value, customProjects: customProjects.value })) }
    catch { /* Preferences still apply for the current session. */ }
  }, { deep: true })
  function addProject(name: string) {
    const clean = name.trim()
    if (!clean) return false
    const found = projects.value.find(existing => existing.toLowerCase() === clean.toLowerCase())
    if (!found) customProjects.value.push(clean)
    project.value = found ?? clean
    return true
  }
  return { theme, dark, compact, customProjects, projects, project, addProject }
})
