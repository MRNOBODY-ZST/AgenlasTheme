<script setup lang="ts">
import { computed, ref, watch, onBeforeUnmount, useTemplateRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ArrowUpFromLine,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Folder,
  FolderOpen,
  FolderPlus,
  Link,
  Search,
  UploadCloud,
  X,
} from '@lucide/vue'
import AppNode from './AppNode.vue'
import PageButtons from './PageButtons.vue'
import type { ApplicationPage } from './model'
import {
  addEntries,
  fileContent,
  fixtureEntries,
  localEntries,
  saveDownload,
  validName,
  type FileEntry,
} from './FileManagerStore'
import { zipFiles } from './FileManagerArchive'
import './FileManager.css'
const props = defineProps<{ path: string; data: ApplicationPage }>()
const emptyIllustration = import.meta.env.BASE_URL + 'media/apps/illustrations/sketchy-1/5.png'
const route = useRoute(),
  router = useRouter()
const mode = computed(() => props.path.split('/').pop())
const directory = computed(() => {
  if (typeof route.query.folder === 'string')
    return route.query.folder
      .split('/')
      .filter((n) => n && n !== '.' && n !== '..')
      .join('/')
  return mode.value === 'blank' ? 'demo1' : mode.value === 'files' ? 'account' : ''
})
const pathParts = computed(() => (directory.value ? directory.value.split('/') : []))
const local = ref<FileEntry[]>([]),
  notice = ref(''),
  error = ref(''),
  loading = ref(false)
const search = ref(''),
  page = ref(1),
  perPage = ref(10),
  sortedBy = ref<'name' | 'size' | 'modified' | ''>(''),
  descending = ref(false)
const selected = ref<string[]>([]),
  entryName = ref(''),
  pending = ref<File[]>([]),
  form = ref<'new' | 'upload' | 'info'>('new'),
  detail = ref<FileEntry>(),
  busy = ref(false)
const dialog = useTemplateRef<HTMLDialogElement>('dialog'),
  input = useTemplateRef<HTMLInputElement>('input')
let serial = 0,
  timer: ReturnType<typeof setTimeout>
function say(msg: string) {
  notice.value = msg
  clearTimeout(timer)
  timer = setTimeout(() => (notice.value = ''), 4500)
}
onBeforeUnmount(() => clearTimeout(timer))
const original = computed(() => {
  const entries = fixtureEntries(props.data, directory.value)
  if (mode.value === 'folders' && !directory.value) return entries
  if (mode.value !== 'files') return []
  if (directory.value === 'account') return entries
  if (directory.value === 'assets' || directory.value === 'media')
    return entries.filter((e) => e.name.endsWith('.jpg'))
  if (directory.value === 'widgets') return entries.filter((e) => /^widgets-/.test(e.name))
  return []
})
async function refresh() {
  const n = ++serial,
    here = directory.value
  loading.value = true
  try {
    const result = await localEntries(here)
    if (n === serial) local.value = result.reverse()
  } catch {
    if (n === serial) say('Browser storage is unavailable. Sample items are still available.')
  } finally {
    if (n === serial) loading.value = false
  }
}
watch(
  [directory, mode],
  () => {
    selected.value = []
    page.value = 1
    search.value = ''
    local.value = []
    void refresh()
  },
  { immediate: true },
)
const entries = computed(() => [...local.value, ...original.value])
const visible = computed(() => {
  const result = entries.value.filter((e) => e.name.toLowerCase().includes(search.value.trim().toLowerCase()))
  const key = sortedBy.value
  const bytes = (item: FileEntry) =>
    item.bytes ??
    (Number.parseFloat(item.size) || 0) * (/MB/.test(item.size) ? 1048576 : /KB/.test(item.size) ? 1024 : 1)
  if (key)
    result.sort(
      (a, b) =>
        (key === 'name'
          ? a.name.localeCompare(b.name)
          : key === 'size'
            ? bytes(a) - bytes(b)
            : (Date.parse(a.modified) || 0) - (Date.parse(b.modified) || 0)) * (descending.value ? -1 : 1),
    )
  return result
})
const pages = computed(() => Math.max(1, Math.ceil(visible.value.length / perPage.value)))
const scrollFolders = computed(() => mode.value === 'folders')
const rows = computed(() => scrollFolders.value ? visible.value : visible.value.slice((page.value - 1) * perPage.value, page.value * perPage.value))
watch([search, perPage], () => (page.value = 1))
watch(pages, (n) => (page.value = Math.min(page.value, n)))
function sort(by: 'name' | 'size' | 'modified') {
  descending.value = sortedBy.value === by ? !descending.value : false
  sortedBy.value = by
}
function toggle() {
  const ids = rows.value.map((e) => e.id)
  selected.value = ids.every((id) => selected.value.includes(id))
    ? selected.value.filter((id) => !ids.includes(id))
    : [...new Set([...selected.value, ...ids])]
}
function folderLink(path: string) {
  return (
    '?' +
    new URLSearchParams(
      path ? { page: 'apps/file-manager/files', folder: path } : { page: 'apps/file-manager/folders' },
    ).toString()
  )
}
function open(path: string) {
  void router.push(folderLink(path))
}
function childPath(entry: FileEntry) {
  return [entry.parent, entry.name].filter(Boolean).join('/')
}
function show(kind: 'new' | 'upload' | 'info', item?: FileEntry) {
  form.value = kind
  entryName.value = ''
  pending.value = []
  error.value = ''
  detail.value = item
  dialog.value?.showModal()
}
function choose(e: Event) {
  const control = e.target as HTMLInputElement
  pending.value.push(...Array.from(control.files || []))
  control.value = ''
}
async function store() {
  if (busy.value) return
  error.value = ''
  try {
    const items = form.value === 'new' ? [validName(entryName.value)] : pending.value
    if (!items.length) throw new Error('Choose at least one file.')
    const known = new Set(entries.value.map((i) => i.name.toLowerCase()))
    for (const item of items) {
      const name = validName(typeof item === 'string' ? item : item.name).toLowerCase()
      if (known.has(name)) throw new Error('This folder already contains an item with that name.')
      known.add(name)
    }
    busy.value = true
    await addEntries(directory.value, items)
    await refresh()
    search.value = ''
    page.value = 1
    dialog.value?.close()
    say(form.value === 'new' ? 'Folder created.' : 'Files uploaded.')
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'The files could not be saved.'
  } finally {
    busy.value = false
  }
}
async function archive(items: FileEntry[]) {
  const files: { name: string; blob: Blob }[] = [],
    seen = new Set<string>()
  const collect = async (entry: FileEntry, prefix = '') => {
    const name = prefix + entry.name + (entry.type === 'folder' ? '/' : '')
    if (seen.has(name)) return
    seen.add(name)
    if (entry.type === 'file') {
      files.push({ name, blob: await fileContent(entry) })
      return
    }
    files.push({ name, blob: new Blob([]) })
    const path = childPath(entry),
      children = await localEntries(path)
    if (
      !entry.local &&
      (!entry.parent || entry.parent === 'demo1') &&
      ['account', 'assets', 'widgets', 'media'].includes(entry.name)
    ) {
      const url = import.meta.env.BASE_URL + 'data/apps/file-manager/files.json'
      const sample = (await (await fetch(url)).json()) as ApplicationPage
      let seeded = fixtureEntries(sample, path)
      if (entry.name === 'widgets') seeded = seeded.filter((e) => /^widgets-/.test(e.name))
      if (entry.name === 'assets' || entry.name === 'media')
        seeded = seeded.filter((e) => e.name.endsWith('.jpg'))
      children.push(...seeded)
    }
    for (const child of children) await collect(child, name)
  }
  for (const item of items) await collect(item)
  return zipFiles(files)
}
async function download(items: FileEntry[]) {
  if (!items.length || busy.value) return
  busy.value = true
  try {
    const item = items[0]!
    if (items.length === 1 && item.type === 'file') saveDownload(await fileContent(item), item.name)
    else saveDownload(await archive(items), items.length === 1 ? item.name + '.zip' : 'files.zip')
    say('Download started.')
  } catch {
    say('The download could not be prepared.')
  } finally {
    busy.value = false
  }
}
async function share(item: FileEntry) {
  const link = new URL(folderLink(item.type === 'folder' ? childPath(item) : item.parent), location.href)
  if (item.type === 'file') link.searchParams.set('file', item.name)
  try {
    await navigator.clipboard.writeText(link.href)
    say('Link copied. Local uploads are available in this browser.')
  } catch {
    say('Your browser could not copy the link.')
  }
}
watch(
  [entries, () => route.query.file],
  () => {
    const item = entries.value.find((e) => e.type === 'file' && e.name === route.query.file)
    if (item && !dialog.value?.open) show('info', item)
  },
  { flush: 'post' },
)
</script>
<template>
  <AppNode v-if="data.body[0]" :node="data.body[0]" scope="page.0" />
  <template v-if="mode === 'settings'"
    ><AppNode v-for="(n, i) in data.body.slice(1)" :key="i" :node="n" :scope="'page.' + (i + 1)"
  /></template>
  <section v-else class="sheet fm-files" aria-label="File manager">
    <header class="sheet-head fm-toolbar">
      <label class="fm-search"
        ><Search :size="17" /><input
          v-model="search"
          type="search"
          aria-label="Search files and folders"
          placeholder="Search Files &amp; Folders"
      /></label>
      <div class="fm-tools">
        <button
          v-if="directory"
          class="fm-btn"
          title="Parent folder"
          aria-label="Parent folder"
          @click="open(pathParts.slice(0, -1).join('/'))"
        >
          <ArrowUpFromLine :size="17" /></button
        ><button class="fm-btn" @click="show('new')"><FolderPlus :size="17" /> New Folder</button
        ><button class="fm-btn fm-primary" @click="show('upload')">
          <UploadCloud :size="17" />Upload Files
        </button>
      </div>
    </header>
    <div class="sheet-body">
      <div class="fm-pathline">
        <nav aria-label="Folder path">
          <FolderOpen :size="16" /><a :href="folderLink('')" @click.prevent="open('')">Keenthemes</a
          ><span>›</span><a :href="folderLink('')" @click.prevent="open('')">themes</a><span>›</span
          ><a :href="folderLink('')" @click.prevent="open('')">html</a
          ><template v-for="(part, i) in pathParts" :key="i"
            ><span>›</span
            ><a
              :href="folderLink(pathParts.slice(0, i + 1).join('/'))"
              @click.prevent="open(pathParts.slice(0, i + 1).join('/'))"
              >{{ part }}</a
            ></template
          >
        </nav>
        <b>{{ entries.length }} items</b>
      </div>
      <div v-if="selected.length" class="fm-selected">
        {{ selected.length }} selected
        <button
          class="fm-btn"
          :disabled="busy"
          @click="download(entries.filter((e) => selected.includes(e.id)))"
        >
          <Download :size="14" />Download
        </button>
      </div>
      <div class="fm-table-wrap" :class="{ 'fm-folder-scroll': scrollFolders }">
        <table>
          <thead>
            <tr>
              <th>
                <input
                  type="checkbox"
                  aria-label="Select all visible items"
                  :checked="!!rows.length && rows.every((e) => selected.includes(e.id))"
                  @change="toggle"
                />
              </th>
              <th><button @click="sort('name')">Name</button></th>
              <th><button @click="sort('size')">Size</button></th>
              <th><button @click="sort('modified')">Last Modified</button></th>
              <th><span class="fm-sr">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in rows" :key="item.id">
              <td>
                <input
                  v-model="selected"
                  type="checkbox"
                  :value="item.id"
                  :aria-label="'Select ' + item.name"
                />
              </td>
              <td>
                <a
                  v-if="item.type === 'folder'"
                  class="fm-name"
                  :href="folderLink(childPath(item))"
                  @click.prevent="open(childPath(item))"
                  ><Folder :size="22" />{{ item.name }}</a
                ><button v-else class="fm-name" @click="show('info', item)">
                  <FileText :size="21" />{{ item.name }}
                </button>
              </td>
              <td>{{ item.size }}</td>
              <td>{{ item.modified }}</td>
              <td>
                <div class="fm-icons">
                  <button class="fm-icon" :aria-label="'Copy link to ' + item.name" @click="share(item)">
                    <Link :size="15" /></button
                  ><button
                    class="fm-icon"
                    :aria-label="'Download ' + item.name"
                    :disabled="busy"
                    @click="download([item])"
                  >
                    <Download :size="15" />
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!visible.length">
              <td colspan="5" class="fm-empty" aria-live="polite">
                <p v-if="loading || search">{{ loading ? 'Loading files…' : 'No matching files or folders.' }}</p>
                <template v-else>
                  <img :src="emptyIllustration" alt="" width="400" height="400" />
                  <h3>No items found.</h3>
                  <p>Start creating new folders or uploading a new file!</p>
                </template>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="!scrollFolders && (entries.length > 10 || !entries.length)" class="fm-paging" :class="{ 'fm-empty-paging': !entries.length }">
        <label v-if="entries.length"
          ><span class="fm-sr">Rows per page</span>
          <select v-model.number="perPage">
            <option v-for="n in [10, 25, 50, 100]" :key="n">{{ n }}</option>
          </select></label>
        <PageButtons v-if="entries.length" :page="page" :pages="pages" @change="page = $event" />
        <template v-else>
          <button class="fm-icon" aria-label="Previous page" disabled><ChevronLeft :size="16" /></button>
          <button class="fm-icon" aria-label="Next page" disabled><ChevronRight :size="16" /></button>
        </template>
      </div>
    </div>
    <dialog
      ref="dialog"
      class="fm-dialog"
      :aria-label="form === 'new' ? 'New Folder' : form === 'upload' ? 'Upload Files' : 'File details'"
      @click.self="!busy && dialog?.close()"
    >
      <header>
        <h2>{{ form === 'new' ? 'New Folder' : form === 'upload' ? 'Upload Files' : detail?.name }}</h2>
        <button class="fm-icon" aria-label="Close dialog" :disabled="busy" @click="dialog?.close()">
          <X :size="16" />
        </button>
      </header>
      <form v-if="form !== 'info'" @submit.prevent="store">
        <label v-if="form === 'new'" class="fm-field"
          >Folder name<input v-model="entryName" maxlength="160" required autofocus autocomplete="off"
        /></label>
        <template v-else
          ><label
            class="fm-drop"
            @dragover.prevent
            @drop.prevent="pending.push(...Array.from($event.dataTransfer?.files || []))"
            ><UploadCloud :size="24" /><strong>Drop files here or choose files</strong
            ><input ref="input" type="file" multiple aria-label="Choose files" @change="choose"
          /></label>
          <ul v-if="pending.length">
            <li v-for="(f, i) in pending" :key="i">
              {{ f.name
              }}<button
                type="button"
                class="fm-icon"
                :aria-label="'Remove ' + f.name"
                @click="pending.splice(i, 1)"
              >
                <X :size="13" />
              </button>
            </li></ul
        ></template>
        <p v-if="error" role="alert">{{ error }}</p>
        <footer>
          <button type="button" class="fm-btn" :disabled="busy" @click="dialog?.close()">Cancel</button
          ><button class="fm-btn fm-primary" :disabled="busy || (form === 'upload' && !pending.length)">
            {{ form === 'new' ? 'Create folder' : 'Upload' }}
          </button>
        </footer>
      </form>
      <template v-else-if="detail"
        ><p>{{ detail.size }} · {{ detail.modified }}</p>
        <p v-if="!detail.local">Reference listing. Download a local sample of this file.</p>
        <footer>
          <button class="fm-btn fm-primary" :disabled="busy" @click="download([detail!])">
            <Download :size="15" />Download file
          </button>
        </footer></template
      >
    </dialog>
    <p v-if="notice" class="app-toast" role="status">{{ notice }}</p>
  </section>
</template>
