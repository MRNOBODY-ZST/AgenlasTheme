import type { ApplicationPage, Content } from './model'

export interface FileEntry {
  id: string
  name: string
  parent: string
  type: 'file' | 'folder'
  size: string
  modified: string
  local: boolean
  bytes?: number
  blob?: Blob
  folded?: string
}

let opening: Promise<IDBDatabase> | undefined
function database() {
  if (opening) return opening
  opening = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('good-file-manager-v1', 1)
    request.onupgradeneeded = () => {
      const entries = request.result.createObjectStore('entries', { keyPath: 'id' })
      entries.createIndex('directory', 'parent')
      entries.createIndex('directoryName', ['parent', 'folded'], { unique: true })
    }
    request.onsuccess = () => {
      const db = request.result
      db.onversionchange = () => {
        db.close()
        opening = undefined
      }
      resolve(db)
    }
    request.onerror = () => {
      opening = undefined
      reject(request.error)
    }
  })
  return opening
}

export async function localEntries(parent: string): Promise<FileEntry[]> {
  const db = await database()
  return new Promise((resolve, reject) => {
    const request = db.transaction('entries').objectStore('entries').index('directory').getAll(parent)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export function validName(value: string) {
  const name = value.trim()
  if (!name || name === '.' || name === '..' || /[\\/\u0000-\u001f]/.test(name))
    throw new Error('Use a name without path separators or control characters.')
  return name
}

export function fileSize(bytes: number) {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' KB'
  return (bytes / 1024 / 1024).toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' MB'
}

export async function addEntries(parent: string, entries: (string | File)[]) {
  const db = await database()
  const list = entries.map((item) => {
    const file = typeof item !== 'string' ? item : null
    const name = validName(file ? file.name : String(item))
    return {
      id: crypto.randomUUID(),
      parent,
      name,
      folded: name.toLowerCase(),
      local: true,
      type: file ? 'file' : 'folder',
      bytes: file?.size || 0,
      size: file ? fileSize(file.size) : '–',
      modified: new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }),
      blob: file,
    }
  })
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction('entries', 'readwrite')
    tx.oncomplete = () => resolve()
    tx.onabort = () =>
      reject(
        new Error(
          tx.error?.name === 'ConstraintError'
            ? 'This folder already contains an item with that name.'
            : 'Your browser could not store these files.',
        ),
      )
    list.forEach((item) => tx.objectStore('entries').add(item))
  })
}

function walk(node: Content | undefined, kind: string): Exclude<Content, string> | undefined {
  if (!node || typeof node === 'string') return
  if (node.kind === kind) return node
  for (const child of node.children || []) {
    const found = walk(child, kind)
    if (found) return found
  }
}
function text(node: Content | undefined): string {
  if (!node) return ''
  if (typeof node === 'string') return node
  return (node.children || []).map(text).join(' ').trim()
}
export function fixtureEntries(data: ApplicationPage, parent: string): FileEntry[] {
  const table = data.body.map((node) => walk(node, 'table')).find(Boolean)
  return (table?.rows || []).map((cells, i) => {
    const icon = walk(cells[1], 'icon')
    return {
      id: 'sample-' + i,
      name: text(cells[1]),
      parent,
      local: false,
      type: icon?.text === 'folder' ? 'folder' : 'file',
      size: text(cells[2]),
      modified: text(cells[3]),
    }
  })
}

export async function fileContent(item: FileEntry): Promise<Blob> {
  if (item.blob) return item.blob
  if (!item.local && item.name.endsWith('.jpg')) {
    const result = await fetch(import.meta.env.BASE_URL + 'media/apps/misc/pattern-4.jpg')
    if (!result.ok) throw new Error('The sample image could not be loaded.')
    return result.blob()
  }
  const name = item.name.replace(/[^a-zA-Z0-9._-]/g, '')
  const stem = name.replace(/\.html$/, '')
  const path = ['index', 'landing'].includes(stem)
    ? stem
    : /^widgets-/.test(stem)
      ? 'index'
      : 'account/' + stem
  const link = new URL(import.meta.env.BASE_URL, location.origin)
  link.searchParams.set('page', path)
  return new Blob(
    [
      '<!doctype html><meta charset="utf-8"><title>' +
        name +
        '</title><h1>' +
        name +
        '</h1><p>Good File Manager demonstration document.</p><a href="' +
        link.href +
        '">Open the dashboard page</a>',
    ],
    { type: 'text/html;charset=utf-8' },
  )
}

export function saveDownload(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = name
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
