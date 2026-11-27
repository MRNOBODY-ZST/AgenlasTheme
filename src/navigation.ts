import menu from './menu.json'
import type { ShellGlyph } from './components/shellGlyphs'

export const purchase = 'https://keenthemes.com/products/good-html-pro/'
export const support = 'https://devs.keenthemes.com/'
export const guideUrl = import.meta.env.BASE_URL + 'docs/电商仪表盘开发与使用手册.docx'
export const sections = [
  { title: 'eCommerce Dashboard', id: 'overview' },
  { title: 'Sales This Months', id: 'monthly-sales' },
  { title: 'Recent Orders', id: 'recent-orders' },
  { title: 'Discounted Product Sales', id: 'discounted-sales' },
  { title: 'Product Orders', id: 'product-orders' },
  { title: 'Product Delivery', id: 'product-delivery' },
  { title: 'Stock Report', id: 'stock-report' },
]
export interface MenuEntry {
  name: string
  icon?: string
  path?: string
  children?: MenuEntry[]
}
export const sidebarGroups: { label: string; groups: MenuEntry[] }[] = menu
export const pageHref = (path: string) => '?page=' + path
export function menuIcon(name?: string): ShellGlyph {
  if (name === 'design') return 'design-1'
  if (name === 'design-frame') return 'frame'
  return (name || 'frame') as ShellGlyph
}
export function containsPage(entry: MenuEntry, path: string): boolean {
  return entry.path === path || !!entry.children?.some((child) => containsPage(child, path))
}
function indexEntries(
  entries: MenuEntry[],
  trail: string[]
): { path: string; name: string; trail: string[] }[] {
  return entries.flatMap((e) =>
    e.path ? [{ path: e.path, name: e.name, trail }] : indexEntries(e.children ?? [], [...trail, e.name])
  )
}
export const pageList = sidebarGroups.flatMap((section) => indexEntries(section.groups, []))
export const pageIndex = new Map(pageList.map((page) => [page.path, page]))
