export interface SalesPoint {
  date: string
  value: number
}

export interface SalesSeries {
  amount: number
  points: SalesPoint[]
  axis: { min: number; max: number; intervals: number }
}

export interface DashboardMetrics {
  earnings: {
    amount: number
    change: number
    categories: { name: string; value: number; share: number; color: string }[]
  }
  orders: { total: number; change: number; remaining: number; progress: number }
  daily: { amount: number; change: number; bars: { day: string; value: number }[] }
  customers: {
    total: number
    heroes: { name: string; avatar?: string; color?: string }[]
    additional: string[]
  }
  monthly: SalesSeries & { remaining: number }
  discounted: SalesSeries & { change: number }
}

type JsonObject = Record<string, unknown>

const record = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)
const text = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0
const listOf = (value: unknown, valid: (item: unknown) => boolean) => Array.isArray(value) && value.every(valid)

function calendarDate(value: unknown): boolean {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value + 'T00:00:00Z')
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function validSalesSeries(value: unknown): boolean {
  if (!record(value) || !record(value.axis)) return false
  const { min, max, intervals } = value.axis
  return finite(value.amount) && finite(min) && finite(max) && max > min
    && finite(intervals) && Number.isInteger(intervals) && intervals > 0
    && listOf(value.points, point => record(point) && calendarDate(point.date) && finite(point.value))
}

export function isDashboardMetrics(value: unknown): value is DashboardMetrics {
  if (!record(value)) return false
  const { earnings, orders, daily, customers, monthly, discounted } = value
  return record(earnings) && finite(earnings.amount) && finite(earnings.change)
    && listOf(earnings.categories, item => record(item) && text(item.name) && finite(item.value)
      && finite(item.share) && item.share >= 0 && text(item.color))
    && record(orders) && finite(orders.total) && finite(orders.change) && finite(orders.remaining)
    && finite(orders.progress) && orders.progress >= 0 && orders.progress <= 100
    && record(daily) && finite(daily.amount) && finite(daily.change)
    && listOf(daily.bars, bar => record(bar) && text(bar.day) && finite(bar.value))
    && record(customers) && finite(customers.total) && listOf(customers.additional, text)
    && listOf(customers.heroes, hero => record(hero) && text(hero.name)
      && (hero.avatar === undefined || text(hero.avatar)) && (hero.color === undefined || text(hero.color)))
    && record(monthly) && finite(monthly.remaining) && validSalesSeries(monthly)
    && record(discounted) && finite(discounted.change) && validSalesSeries(discounted)
}
