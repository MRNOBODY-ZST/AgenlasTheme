export interface ProductCategory {
  name: string
  icon: string
}

export interface RecentItem {
  id: string
  name: string
  category: string
  image: string
  quantity: number
  price: number
  total: number
}

export interface OrderLine {
  sku: string
  name: string
  image: string
  quantity: number
  unitPrice: number
}

export interface ProductOrder {
  id: string
  created: string
  customer: string
  total: number
  profit: number
  category: string
  status: string
  items: OrderLine[]
}

export interface Delivery {
  id: string
  name: string
  recipient: string
  image: string
  status: string
}

export interface StockItem {
  id: string
  name: string
  category: string
  dateAdded: string
  price: number
  quantity: number
  status: string
}

export interface CommerceData {
  categories: ProductCategory[]
  recentItems: RecentItem[]
  orders: ProductOrder[]
  deliveries: Delivery[]
  stock: StockItem[]
  stockTotal: number
}

export type NewProduct = Pick<StockItem, 'name' | 'id' | 'category' | 'price' | 'quantity'>

type JsonRecord = Record<string, unknown>

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function hasTextFields(value: unknown, keys: string[]): value is JsonRecord {
  if (!isRecord(value)) return false
  return keys.every(key => {
    const field = value[key]
    return typeof field === 'string' && field.trim().length > 0
  })
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function isPrice(value: unknown): boolean {
  return isFiniteNumber(value) && value >= 0
}

function isQuantity(value: unknown): boolean {
  return isFiniteNumber(value) && Number.isSafeInteger(value) && value >= 0
}

function isListOf(value: unknown, validate: (entry: unknown) => boolean): boolean {
  return Array.isArray(value) && value.every(validate)
}

export function isStockItem(value: unknown): value is StockItem {
  return hasTextFields(value, ['id', 'name', 'category', 'dateAdded', 'status'])
    && isPrice(value.price) && isQuantity(value.quantity)
}

function isOrderLine(value: unknown): boolean {
  return hasTextFields(value, ['sku', 'name', 'image']) && isQuantity(value.quantity) && isPrice(value.unitPrice)
}

function isOrder(value: unknown): boolean {
  return hasTextFields(value, ['id', 'created', 'customer', 'category', 'status'])
    && isPrice(value.total) && isFiniteNumber(value.profit) && isListOf(value.items, isOrderLine)
}

export function isCommerceData(value: unknown): value is CommerceData {
  if (!isRecord(value)) return false
  return isQuantity(value.stockTotal)
    && isListOf(value.categories, entry => hasTextFields(entry, ['name', 'icon']))
    && isListOf(value.recentItems, entry => hasTextFields(entry, ['id', 'name', 'category', 'image'])
      && isQuantity(entry.quantity) && isPrice(entry.price) && isPrice(entry.total))
    && isListOf(value.orders, isOrder)
    && isListOf(value.deliveries, entry => hasTextFields(entry, ['id', 'name', 'recipient', 'image', 'status']))
    && isListOf(value.stock, isStockItem)
}
