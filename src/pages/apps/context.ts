import type { InjectionKey, Ref } from 'vue'
import type { LocationQueryRaw } from 'vue-router'
import type { Block, Content, DialogContent } from './model'
export interface TableRow {
  key: string
  cells: Block[]
  remove: () => void
}
export interface AppViewContext {
  exportTables: Map<string, () => Block>
  path: string
  query: Ref<string>
  filters: Record<string, string>
  fields: Record<string, string | boolean>
  preferences: Record<string, string>
  activePanes: Record<string, string>
  openSections: Record<string, boolean>
  paneGroups: Record<string, string>
  menuAnchor: Ref<HTMLElement | null>
  menu: Ref<string>
  contextItem: string
  dialogs: Record<string, DialogContent>
  navigate: (path: string, query?: LocationQueryRaw) => void
  show: (title: string, children: Content[]) => void
  confirmRemove: (row: TableRow) => void
  notify: (text: string) => void
  save: (form?: HTMLFormElement | null) => void
  submitAction: (node: Block, scope: string, row?: TableRow) => void
  additions: Ref<Record<string, Block[][]>>
}
export const viewContext: InjectionKey<AppViewContext> = Symbol('app page')
