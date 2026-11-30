import type { ChartData } from '../dashboards/types'
import axios from 'axios'
import { defineStore } from 'pinia'
import { sectionTitles } from './titles'

export interface PageAction {
  kind: string
  target?: string
  value?: string
}
export interface ContentNode {
  tag: string
  modal?: { width?: number; centered?: boolean; fullscreen?: boolean; extraLarge?: boolean }
  class?: string
  attrs?: Record<string, string | boolean>
  children?: Array<ContentNode | string>
  image?: string
  background?: string
  icon?: string
  action?: PageAction
  next?: string
  style?: string
  chart?: ChartData
  chartTitle?: string
}
export interface SectionContent {
  title: string
  content: ContentNode[]
  dialogs?: Record<string, string>
  standalone?: boolean
}

export const assetPath = (path: string) => import.meta.env.BASE_URL + path

export const useSections = defineStore('section-content', () => {
  const cache = new Map<string, SectionContent>()
  async function load(path: string, signal: AbortSignal) {
    if (!Object.hasOwn(sectionTitles, path)) throw new Error('Unknown section')
    const cached = cache.get(path)
    if (cached) return cached
    const url = assetPath('data/sections/' + path.replaceAll('/', '-') + '.json')
    const response = await axios.get<SectionContent>(url, { signal, timeout: 15000 })
    if (!Array.isArray(response.data.content)) throw new Error('Invalid page description')
    if (cache.size >= 8) cache.delete(cache.keys().next().value!)
    cache.set(path, response.data)
    return response.data
  }
  const dialogs = new Map<string, ContentNode>()
  async function loadDialog(name: string, signal: AbortSignal) {
    if (!/^[a-z0-9-]+$/.test(name)) throw new Error('Unknown dialog')
    const cached = dialogs.get(name)
    if (cached) return cached
    const url = assetPath('data/sections/dialogs/' + name + '.json')
    const { data } = await axios.get<ContentNode>(url, { signal, timeout: 15000 })
    if (!data.tag) throw new Error('Invalid dialog description')
    if (dialogs.size >= 8) dialogs.delete(dialogs.keys().next().value!)
    dialogs.set(name, data)
    return data
  }
  return { load, loadDialog }
})
