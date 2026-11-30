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
  sourceName?: string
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

let initialFiles: Promise<void> | undefined
export function prepareFileManager() {
  initialFiles ??= seedFiles().catch(error => { initialFiles = undefined; throw error })
  return initialFiles
}
async function seedFiles() {
  const db = await database()
  const key = 'sample-tree.v1'
  const initialized = await new Promise((resolve, reject) => {
    const lookup = db.transaction('entries').objectStore('entries').getKey(key)
    lookup.onsuccess = () => resolve(lookup.result)
    lookup.onerror = () => reject(lookup.error)
  })
  if (initialized) return
  const [folders, files] = await Promise.all(['folders', 'files'].map(async name => {
    const response = await fetch(import.meta.env.BASE_URL + 'data/apps/file-manager/' + name + '.json')
    if (!response.ok) throw new Error('Could not load the sample directory.')
    return await response.json() as ApplicationPage
  }))
  const samples = [
    ...fixtureEntries(folders!, ''), ...fixtureEntries(files!, 'account'),
    ...fixtureEntries(files!, 'widgets').filter(item => item.name.startsWith('widgets-')),
    ...['assets', 'media'].flatMap(path => fixtureEntries(files!, path).filter(item => item.name.endsWith('.jpg'))),
  ]
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction('entries', 'readwrite')
    const store = tx.objectStore('entries')
    const marker = store.getKey(key)
    marker.onsuccess = () => {
      if (marker.result) return
      samples.forEach((item, n) => store.add({ ...item, sourceName: item.name, id: 'sample:' + String(n).padStart(4, '0') }))
      store.add({ id: key })
    }
    tx.oncomplete = () => resolve()
    tx.onabort = () => reject(tx.error)
  })
}

export async function changeEntry(item: FileEntry, destination?: { name: string; parent: string }) {
  const db = await database()
  const name = destination ? validName(destination.name) : ''
  const path = (parent: string, leaf: string) => [parent, leaf].filter(Boolean).join('/')
  const oldPath = path(item.parent, item.name)
  const movedPath = destination ? path(destination.parent, name) : ''
  if (destination && movedPath === oldPath) return
  if (destination && (destination.parent === oldPath || destination.parent.startsWith(oldPath + '/')))
    throw new Error('Choose a destination outside this folder.')
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction('entries', 'readwrite')
    const store = tx.objectStore('entries')
    const read = store.index('directory').getAll()
    let problem = ''
    read.onsuccess = () => {
      const entries: FileEntry[] = read.result
      const row = entries.find(entry => entry.id === item.id)
      if (!row || row.parent !== item.parent || row.name !== item.name) problem = 'This item has changed. Reopen its folder.'
      else if (destination && entries.some(entry => entry.id !== row.id && entry.parent === destination.parent && entry.name.toLowerCase() === name.toLowerCase())) problem = 'This folder already contains an item with that name.'
      else if (destination?.parent && destination.parent !== row.parent && !entries.some(entry => entry.type === 'folder' && path(entry.parent,entry.name) === destination.parent)) problem = 'The destination folder has changed.'
      if (problem || !row) { tx.abort(); return }
      const otherAlias = entries.some(entry => entry.id !== row.id && entry.parent === row.parent && entry.name === row.name)
      const children = row.type === 'folder' ? entries.filter(entry => entry.parent === oldPath || entry.parent.startsWith(oldPath + '/')) : []
      for (const child of children) {
        if (destination) store.put({ ...child, id: otherAlias ? crypto.randomUUID() : child.id, parent: movedPath + child.parent.slice(oldPath.length) })
        else if (!otherAlias) store.delete(child.id)
      }
      if (destination) store.put({ ...row, parent: destination.parent, name, folded: name.toLowerCase() })
      else store.delete(row.id)
    }
    tx.oncomplete = () => resolve()
    tx.onabort = () => reject(new Error(problem || 'The file change could not be saved.'))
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
    const store = tx.objectStore('entries')
    let duplicate = false
    tx.oncomplete = () => resolve()
    tx.onabort = () =>
      reject(
        new Error(
          duplicate || tx.error?.name === 'ConstraintError'
            ? 'This folder already contains an item with that name.'
            : 'Your browser could not store these files.',
        ),
      )
    const siblings = store.index('directory').getAll(parent)
    siblings.onsuccess = () => {
      const names = new Set((siblings.result as FileEntry[]).map(item => item.name.toLowerCase()))
      duplicate = list.some(item => names.has(item.folded))
      if (duplicate) tx.abort()
      else list.forEach(item => store.add(item))
    }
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
  const source = item.sourceName ?? item.name
  if (!item.local && source.endsWith('.jpg')) {
    const result = await fetch(import.meta.env.BASE_URL + 'media/apps/misc/pattern-4.jpg')
    if (!result.ok) throw new Error('The sample image could not be loaded.')
    return result.blob()
  }
  const name = source.replace(/[^a-zA-Z0-9._-]/g, '')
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
