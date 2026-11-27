import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { api } from '../services/api'
import { isCommerceData, isStockItem, type CommerceData, type NewProduct, type StockItem } from '../types/commerce'

const storageKey = 'good-dashboard.products.v1'

function readSavedProducts(): StockItem[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    return Array.isArray(saved) ? saved.filter(isStockItem) : []
  } catch {
    return []
  }
}

export const useCommerceStore = defineStore('commerce', () => {
  const data = ref<CommerceData | null>(null)
  const loading = ref(false)
  const error = ref('')
  const savedProducts = ref<StockItem[]>(readSavedProducts())
  const stockItems = computed(() => [...savedProducts.value, ...(data.value?.stock ?? [])])
  const stockCount = computed(() => (data.value?.stockTotal ?? 0) + savedProducts.value.length)
  let pending: Promise<void> | undefined

  function load(): Promise<void> {
    if (pending) return pending
    loading.value = true
    error.value = ''
    pending = api.get<unknown>('commerce.json').then(response => {
      const payload = response.data
      if (!isCommerceData(payload)) throw new Error('Invalid commerce data')
      data.value = payload
    }).catch(() => {
      error.value = 'Commerce data could not be loaded. Please try again.'
    }).finally(() => {
      loading.value = false
      pending = undefined
    })
    return pending
  }

  function addProduct(draft: NewProduct) {
    const id = '#' + draft.id.trim().replace(/^#+/, '').toUpperCase()
    const name = draft.name.trim()
    if (!name || id.length < 2 || !draft.category.trim()) throw new Error('Enter a name, product ID and category.')
    if (!Number.isFinite(draft.price) || draft.price < 0 || !Number.isSafeInteger(draft.quantity) || draft.quantity < 0) {
      throw new Error('Enter a valid price and a whole quantity of zero or more.')
    }
    const existing = readSavedProducts()
    if ([...existing, ...(data.value?.stock ?? [])].some(row => row.id.toUpperCase() === id)) {
      throw new Error('This product ID is already in use.')
    }
    const item: StockItem = {
      ...draft, id, name,
      price: Math.round(draft.price * 100) / 100,
      dateAdded: new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date()),
      status: draft.quantity === 0 ? 'Out of Stock' : draft.quantity < 10 ? 'Low Stock' : 'In Stock',
    }
    const updated = [item, ...existing]
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated))
    } catch {
      throw new Error('Your browser could not save this product. Allow local storage and try again.')
    }
    savedProducts.value = updated
    return item
  }

  return { data, loading, error, stockItems, stockCount, load, addProduct }
})
