import type { ProductOrder } from '../../types/commerce'

export const productLink = (name: string) => '?page=apps/ecommerce/catalog/edit-product&item=' + encodeURIComponent(name)
export function media(path: string) {
  return import.meta.env.BASE_URL + 'media/' + path
}

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const wholePrice = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
export const money = (amount: number) => currency.format(amount)
export const stockPrice = (amount: number) => Number.isInteger(amount) ? wholePrice.format(amount) : money(amount)

export interface Detail {
  title: string
  image?: string
  rows: [string, string][]
}
export function orderDetail(order: ProductOrder): Detail {
  return { title: 'Order ' + order.id, rows: [
    ['Customer', order.customer], ['Created', order.created], ['Category', order.category],
    ['Status', order.status], ['Total', money(order.total)], ['Profit', money(order.profit)],
    ...order.items.map(line => [line.name + ' × ' + line.quantity, money(line.unitPrice * line.quantity)] as [string, string]),
  ] }
}
