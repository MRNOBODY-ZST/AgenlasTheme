import { createServer } from 'node:http'
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

const port = Number(process.env.API_PORT || 4174)
const stockFile = resolve(process.env.STOCK_FILE || join(tmpdir(), 'dashboard-tutorial', 'stock.json'))
const samples = new URL('../../public/data/', import.meta.url)
const readSample = (name) => JSON.parse(readFileSync(new URL(name + '.json', samples), 'utf8').replace(/^\uFEFF/, ''))
const statusFor = (quantity) => (quantity === 0 ? 'Out of Stock' : quantity < 10 ? 'Low Stock' : 'In Stock')
const fail = (status, message) => Object.assign(new Error(message), { status })

function readStock() {
  try {
    return JSON.parse(readFileSync(stockFile, 'utf8'))
  } catch (error) {
    if (error.code === 'ENOENT') return []
    throw error
  }
}

function saveStock(rows) {
  mkdirSync(dirname(stockFile), { recursive: true })
  writeFileSync(stockFile + '.tmp', JSON.stringify(rows, null, 2), 'utf8')
  renameSync(stockFile + '.tmp', stockFile)
}

function commerceData(saved) {
  const base = readSample('commerce')
  const demoIds = new Set(base.stock.map((row) => row.id))
  const replaced = new Set(saved.map((row) => row.id))
  base.stock = [...saved, ...base.stock.filter((row) => !replaced.has(row.id))]
  base.stockTotal += saved.filter((row) => !demoIds.has(row.id)).length
  return base
}

async function readBody(req) {
  let text = ''
  req.setEncoding('utf8')
  for await (const chunk of req) {
    text += chunk
    if (Buffer.byteLength(text) > 16_384) throw fail(413, 'Request body exceeds 16 KiB.')
  }
  try {
    const result = JSON.parse(text)
    if (result && typeof result === 'object' && !Array.isArray(result)) return result
  } catch { /* The response below describes the expected body. */ }
  throw fail(400, 'Send a JSON object.')
}

function stockItem(body, id, previous) {
  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const category = typeof body.category === 'string' ? body.category.trim() : ''
  if (!name || !category || id.length < 2) throw fail(422, 'Enter a name, ID and category.')
  if (!Number.isFinite(body.price) || body.price < 0 || !Number.isSafeInteger(body.quantity) || body.quantity < 0) {
    throw fail(422, 'Use a nonnegative price and a whole quantity.')
  }
  const dateAdded = previous?.dateAdded || new Intl.DateTimeFormat('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
  }).format(new Date())
  return { id, name, category, dateAdded, price: Math.round(body.price * 100) / 100,
    quantity: body.quantity, status: statusFor(body.quantity) }
}

const server = createServer(async (req, res) => {
  const send = (status, value) => {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
    res.end(value === undefined ? undefined : JSON.stringify(value))
  }
  try {
    const origin = req.headers.origin
    if (origin && !/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(origin)) {
      throw fail(403, 'Use a local development origin.')
    }
    if (origin) {
      res.setHeader('Access-Control-Allow-Origin', origin)
      res.setHeader('Vary', 'Origin')
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
    const path = new URL(req.url || '/', 'http://127.0.0.1').pathname
    if (req.method === 'OPTIONS') return send(204)
    if (req.method === 'GET' && ['/api/metrics.json', '/api/messaging.json'].includes(path)) {
      return send(200, readSample(path.slice(5, -5)))
    }
    if (req.method === 'GET' && path === '/api/commerce.json') return send(200, commerceData(readStock()))
    const create = req.method === 'POST' && path === '/api/stock'
    const edit = req.method === 'PATCH' && /^\/api\/stock\/[^/]+$/.test(path)
    if (!create && !edit) throw fail(404, 'Route not found.')
    const body = await readBody(req)
    const rawId = create ? body.id : decodeURIComponent(path.slice('/api/stock/'.length))
    const id = '#' + (typeof rawId === 'string' ? rawId.trim().replace(/^#+/, '').toUpperCase() : '')
    const saved = readStock()
    const previous = commerceData(saved).stock.find((row) => row.id.toUpperCase() === id)
    if (create && previous) throw fail(409, 'This product ID is already in use.')
    if (edit && !previous) throw fail(404, 'Product not found.')
    const item = stockItem({ ...previous, ...body }, id, previous)
    saveStock([item, ...saved.filter((row) => row.id !== id)])
    return send(create ? 201 : 200, item)
  } catch (error) {
    if (!error.status) console.error(error.message)
    return send(error.status || 500, { message: error.status ? error.message : 'Could not process the request.' })
  }
})

server.listen(port, '127.0.0.1', () => {
  console.log('Development API  http://127.0.0.1:' + port + '/api/')
  console.log('Stock records     ' + stockFile)
})
