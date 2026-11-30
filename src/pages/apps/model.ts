import type { ChartData } from '../dashboards/types'

export type Content = string | Block
export interface CodeSample { language: string; code: string }
export type Cell = Block
export interface Block {
  kind: string
  look?: string
  children?: Content[]
  text?: string
  name?: string
  ident?: string
  target?: string
  action?: string
  to?: string
  background?: string
  src?: string
  alt?: string
  hint?: string
  field?: string
  selectMenu?: 'menu' | 'search'
  lines?: number
  value?: string
  required?: boolean
  checked?: boolean
  initial?: boolean
  percent?: number
  rating?: number
  level?: number
  forId?: string
  span?: string
  options?: { text: string; value: string }[]
  headers?: Cell[]
  rows?: Cell[][]
  interactive?: boolean
  pageSize?: number
  scrollBodyHeight?: number
  selectedNames?: string[]
  samples?: CodeSample[]
  chart?: ChartData
}
export interface OrderProduct { name: string; sku: string; price: number; image?: string }
export function orderProducts(value: string | boolean | undefined): OrderProduct[] {
  try {
    const parsed: unknown = JSON.parse(String(value || '[]'))
    return Array.isArray(parsed) ? parsed.filter((p) => p && typeof p.name === 'string' && Number.isFinite(p.price)) : []
  } catch { return [] }
}
export interface DialogContent {
  title: string
  children: Content[]
}
export interface ApplicationPage {
  title: string
  body: Content[]
  dialogs: Record<string, DialogContent>
}
export function plain(node: Content): string {
  if (typeof node === 'string') return node
  if (node.kind === 'icon' || node.field === 'checkbox' || node.field === 'radio') return ''
  return (node.children?.map(plain).filter(Boolean).join(' ') || node.text || '').trim()
}
export function firstText(nodes: Content[]) {
  return nodes.map(plain).filter(Boolean)[0] || ''
}
export function hasLook(node: Block, token: string) {
  return node.look?.split(' ').includes(token) ?? false
}
export function readLocal<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key)
    return value ? (JSON.parse(value) as T) : fallback
  } catch {
    return fallback
  }
}
export function saveLocal(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value))
}
