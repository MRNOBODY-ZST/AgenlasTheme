export interface Cell {
  text: string[]
  images: string[]
  members?: ({ image: number } | { label: string; tone: 'danger' | 'primary' | 'info' | 'dark' })[]
  budget?: number
  category?: string
  trend?: number[]
  stars?: number
  share?: number
  color?: string
}
export interface ChartData {
  mode: 'area' | 'spark' | 'diverging' | 'horizontal' | 'bars' | 'bubble'
  labels: string[]
  series: number[][]
  names: string[]
  unit?: string
  colors?: string[]
  axis?: { min: number; max: number; intervals: number }
  stroke?: string
  fillOpacity?: number
  pointColors?: string[]
  cumulative?: boolean
  columnWidth?: number
  showValues?: boolean
  tooltipPrefix?: string
  tooltipSuffix?: string
}
export interface DashboardTab {
  label: string
  text?: string[]
  images?: string[]
  rows?: Cell[]
  headers?: string[]
  table?: Cell[][]
  chart?: ChartData
}
export interface Widget {
  key: string
  type: string
  title: string
  subtitle?: string
  value?: string
  change?: string
  images?: string[]
  text?: string[]
  rows?: Cell[]
  headers?: string[]
  table?: Cell[][]
  tabs?: DashboardTab[]
  initial?: number
  chart?: ChartData
  actions?: { label: string; path?: string; dialog?: string }[]
}
export interface Layout {
  card?: string
  row?: Layout[]
  span?: Record<string, number>
  children?: Layout[]
}
export interface Dashboard {
  title: string
  cards: Record<string, Widget>
  layout: Layout[]
}
export const media = (path: string) => import.meta.env.BASE_URL + 'media/' + path
export const localRoute = (path: string) => import.meta.env.BASE_URL + '?page=' + encodeURI(path)
