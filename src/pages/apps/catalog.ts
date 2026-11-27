import axios from 'axios'
import { plain, readLocal, saveLocal, type ApplicationPage, type Block, type Content } from './model'

type Fields = Record<string, string | boolean>
type StoredRow = { id: string; cells: Block[]; fields: Fields }
type Records = Record<string, StoredRow[]>

const catalog = 'apps/ecommerce/catalog/'
const sales = 'apps/ecommerce/sales/'
const lists: Record<string, string> = {
  [catalog + 'add-product']: catalog + 'products',
  [catalog + 'edit-product']: catalog + 'products',
  [catalog + 'add-category']: catalog + 'categories',
  [catalog + 'edit-category']: catalog + 'categories',
  [sales + 'add-order']: sales + 'listing',
  [sales + 'edit-order']: sales + 'listing',
}
const storage = 'good.apps.catalog.v2'
export function descendants(nodes: Content[]): Block[] {
  return nodes.flatMap((n) => (typeof n === 'string' ? [] : [n, ...descendants(n.children ?? [])]))
}
export function rowName(cells: Block[]) {
  for (const cell of cells) {
    const link = descendants(cell.children || []).find((n) => n.kind === 'link' && plain(n))
    if (link) return plain(link)
  }
  return cells.map(plain).find(Boolean) || ''
}
export function catalogRows(path: string, original: Block[][]) {
  const saved = readLocal<Records>(storage, {})[path] || []
  const replaced = new Set(saved.map((row) => row.id))
  return [...saved.map((row) => row.cells), ...original.filter((row) => !replaced.has(rowName(row)))]
}
function parseRow(path: string, cells: Block[]): Fields {
  const name = rowName(cells),
    texts = cells.map(plain)
  if (path.endsWith('/products'))
    return {
      product_name: name,
      sku: texts[2],
      shelf: texts[3].match(/\d+/)?.[0] || '0',
      price: texts[4],
      kt_ecommerce_add_product_status_select: texts[6].toLowerCase(),
    }
  if (path.endsWith('/categories')) return { category_name: name, method: texts[2] === 'Manual' ? '0' : '1' }
  const customer =
    descendants(cells[2]?.children || [])
      .filter((n) => n.kind === 'link')
      .map(plain)
      .sort((a, b) => b.length - a.length)[0] || texts[2]
  return {
    order_id: name,
    customer,
    order_status: texts[3],
    order_total: texts[4].replace(/[^\d.]/g, ''),
    order_date: texts[5],
  }
}
export async function catalogItem(path: string, name: string, signal: AbortSignal) {
  const list = lists[path] || (path === sales + 'details' ? sales + 'listing' : '')
  if (!list || !name) return
  const saved = (readLocal<Records>(storage, {})[list] || []).find(
    (entry) => entry.id === name || rowName(entry.cells) === name
  )
  if (saved)
    return { id: saved.id, cells: saved.cells, fields: { ...parseRow(list, saved.cells), ...saved.fields } }
  const result = await axios.get<ApplicationPage>(import.meta.env.BASE_URL + 'data/' + list + '.json', {
    signal,
    timeout: 12000,
  })
  const row = descendants(result.data.body)
    .find((node) => node.kind === 'table')
    ?.rows?.find((cells) => rowName(cells) === name)
  if (row) return { id: name, cells: row, fields: parseRow(list, row) }
}
const cell = (...children: Content[]): Block => ({ kind: 'cell', children })
const link = (label: string, to: string): Block => ({
  kind: 'link',
  look: 'bold hover-link',
  to,
  children: [label],
})
function badge(text: string, color: string): Block {
  return { kind: 'inline', look: 'badge u-badge-light-' + color, children: [text] }
}
function actions(to: string): Block {
  return cell(
    {
      kind: 'action',
      action: 'menu',
      look: 'button small-button u-btn-light',
      children: ['Actions', { kind: 'icon', text: 'down' }],
    },
    {
      kind: 'popup',
      children: [
        { ...link('Edit', to), look: 'menu-link' },
        { kind: 'action', look: 'menu-link', action: 'detail', children: ['Delete'] },
      ],
    }
  )
}
export function saveCatalogItem(path: string, id: string | undefined, fields: Fields, original?: Block[]) {
  const list = lists[path]
  if (!list) return
  const all = readLocal<Records>(storage, {}),
    rows = all[list] || []
  const name = String(fields.product_name || fields.category_name || fields.order_id || '').trim()
  const checkbox = cell({ kind: 'field', field: 'checkbox' }),
    cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
  let cells: Block[]
  if (list.endsWith('/products')) {
    if (!name) throw new Error('Enter a product name to save.')
    const status = cap(String(fields.kt_ecommerce_add_product_status_select || 'published'))
    cells = [
      checkbox,
      cell(link(name, catalog + 'edit-product')),
      cell(String(fields.sku || '—')),
      cell(String(fields.shelf || 0)),
      cell(String(fields.price || 0)),
      cell('—'),
      cell(badge(status, status === 'Published' ? 'success' : status === 'Inactive' ? 'danger' : 'primary')),
      actions(catalog + 'edit-product'),
    ]
  } else if (list.endsWith('/categories')) {
    if (!name) throw new Error('Enter a category name to save.')
    cells = [
      checkbox,
      cell(link(name, catalog + 'edit-category')),
      cell(badge(fields.method === '1' ? 'Automated' : 'Manual', 'success')),
      actions(catalog + 'edit-category'),
    ]
  } else {
    const number = name || String(Math.max(20000, ...rows.map((r) => Number(rowName(r.cells)) || 0)) + 1)
    const date = String(fields.order_date || new Date().toISOString().slice(0, 10))
    cells = [
      checkbox,
      cell(link(number, sales + 'details')),
      cell(String(fields.customer || 'Guest')),
      cell(badge('Processing', 'primary')),
      cell('$' + Number(fields.order_total || 0).toFixed(2)),
      cell(date),
      cell(date),
      actions(sales + 'edit-order'),
    ]
  }
  if (original?.length === cells.length) {
    // Retain the thumbnail, review stars, description and record-specific links when editing.
    const source = structuredClone(original) as Block[]
    const label = descendants(source[1].children || []).find((n) => n.kind === 'link' && plain(n))
    if (label) {
      label.children = [rowName(cells)]
      cells[1] = source[1]
    }
    cells[0] = source[0]
    cells[cells.length - 1] = source.at(-1)!
    if (list.endsWith('/products')) cells[5] = source[5]
    if (list.endsWith('/listing')) {
      cells[2] = source[2]
      cells[3] = source[3]
      cells[5] = source[5]
    }
  }
  const key = id || rowName(cells)
  const duplicate = rows.some((row) => row.id !== key && rowName(row.cells) === rowName(cells))
  if (duplicate) throw new Error('This name is already in use.')
  all[list] = [{ id: key, cells, fields }, ...rows.filter((row) => row.id !== key)]
  saveLocal(storage, all)
  return list
}

export function applyOrderDetails(page: ApplicationPage, fields: Fields) {
  const name = String(fields.order_id || ''),
    date = String(fields.order_date || '—')
  const value = (key: string) => String(fields[key] || '—')
  const ordinary: Record<string, string> = {
    'Date Added': date,
    Customer: value('customer'),
    Email: value('email'),
    Phone: value('phone'),
    'Payment Method': value('payment_method'),
    'Shipping Method': value('shipping_method'),
  }
  for (const n of descendants(page.body)) {
    if (n.kind === 'heading')
      n.children = n.children?.map((c) => (typeof c === 'string' ? c.replace('#14534', '#' + name) : c))
    if (n.kind !== 'table' || !n.rows) continue
    if (n.headers?.some((h) => plain(h) === 'Unit Price')) {
      const lines = JSON.parse(String(fields.order_lines || '[]')) as {
        name: string
        sku: string
        price: number
      }[]
      n.rows = lines.map((l) => [
        cell(l.name),
        cell(l.sku),
        cell('1'),
        cell('$' + l.price.toFixed(2)),
        cell('$' + l.price.toFixed(2)),
      ])
      if (!lines.length) n.rows.push([{ ...cell('Line items unavailable for this order.'), span: '5' }])
      n.rows.push([
        { ...cell('Grand Total'), span: '4' },
        cell('$' + Number(fields.order_total || 0).toFixed(2)),
      ])
    } else if (n.headers?.some((h) => plain(h) === 'Order Status')) {
      n.rows = [
        [
          cell(date),
          cell('Order status'),
          cell(value('order_status') === '—' ? 'Processing' : value('order_status')),
          cell('—'),
        ],
      ]
    } else {
      for (const row of n.rows) {
        const label = plain(row[0])
        if (label in ordinary) row[1] = cell(ordinary[label])
      }
    }
  }
}
