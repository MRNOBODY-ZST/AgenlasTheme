<script setup lang="ts">
import { computed, nextTick, ref, shallowRef, watch, onMounted, onBeforeUnmount, useTemplateRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ArrowUpFromLine,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Ellipsis,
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
import AppPopup from './AppPopup.vue'
import ShellDialog from '../../components/ShellDialog.vue'
import PageButtons from './PageButtons.vue'
import type { ApplicationPage } from './model'
import {
  addEntries,
  changeEntry,
  prepareFileManager,
  fileContent,
  fixtureEntries,
  fileSize,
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
  form = ref<'new' | 'upload' | 'info' | 'rename' | 'move' | 'delete'>(),
  detail = ref<FileEntry>(),
  busy = ref(false)
const folderInput = useTemplateRef<HTMLInputElement>('folderInput'),
  input = useTemplateRef<HTMLInputElement>('input')
const menu = shallowRef<{ item: FileEntry; anchor: HTMLElement; share: boolean }>()
const shareReady = ref(false)
const destination = ref<string>(), folders = ref<FileEntry[]>([])
let shareTimer: ReturnType<typeof setTimeout>
function fileMenu(event: MouseEvent, item: FileEntry, share = false) {
  const anchor = event.currentTarget as HTMLElement
  clearTimeout(shareTimer)
  if (menu.value?.anchor === anchor) { menu.value = undefined; return }
  menu.value = { item, anchor, share }
  shareReady.value = false
  if (share) shareTimer = setTimeout(() => {
    shareReady.value = true
    if (event.detail === 0) nextTick(() => document.querySelector<HTMLInputElement>('.fm-share input')?.focus())
  }, 350)
  else if (event.detail === 0) nextTick(() => document.querySelector<HTMLButtonElement>('.fm-popover button')?.focus())
}
function outsideMenu(event: PointerEvent) {
  if (menu.value && event.target instanceof Element && !event.target.closest('.fm-icons,.fm-popover')) menu.value = undefined
}
function closeMenuOnEscape(event: KeyboardEvent) {
  if (menu.value && event.key === 'Escape') { menu.value.anchor.focus(); menu.value = undefined }
}
onMounted(() => {
  document.addEventListener('pointerdown', outsideMenu)
  document.addEventListener('keydown', closeMenuOnEscape)
})
onBeforeUnmount(() => {
  clearTimeout(shareTimer)
  document.removeEventListener('pointerdown', outsideMenu)
  document.removeEventListener('keydown', closeMenuOnEscape)
})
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
    await prepareFileManager()
    const result = await localEntries(here)
    if (n === serial) local.value = [...result.filter(i => i.local).reverse(), ...result.filter(i => !i.local)]
  } catch {
    if (n === serial) { local.value = original.value; say('Browser storage is unavailable. Sample items are still available.') }
  } finally {
    if (n === serial) loading.value = false
  }
}
watch(
  [directory, mode],
  () => {
    form.value = undefined
    menu.value = undefined
    pending.value = []
    selected.value = []
    page.value = 1
    search.value = ''
    local.value = []
    void refresh()
  },
  { immediate: true },
)
const entries = computed(() => local.value)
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
function show(kind: NonNullable<typeof form.value>, item?: FileEntry) {
  form.value = kind
  menu.value = undefined
  entryName.value = kind === 'rename' && item ? item.name : ''
  pending.value = []
  error.value = ''
  detail.value = item
  if (kind === 'new' || kind === 'rename') void nextTick(() => {
    const field = folderInput.value ?? document.querySelector<HTMLInputElement>('.fm-folder-form input')
    field?.focus()
    field?.select()
  })
  if (kind === 'move') {
    destination.value = undefined
    folders.value = []
    void localEntries('').then(rows => {
      const unique = new Map(rows.filter(row => row.type === 'folder' && row.id !== item?.id).map(row => [row.name,row]))
      folders.value = [...unique.values()]
    }).catch(() => { error.value = 'Could not read the folder list.' })
  }
}
async function change() {
  if (!detail.value || busy.value) return
  const action = form.value
  const parent = action === 'move' ? destination.value : detail.value.parent
  if (parent === undefined) return
  busy.value = true
  try {
    const item = detail.value
    await changeEntry(item, action === 'delete' ? undefined : {
      name: action === 'rename' ? entryName.value : item.name,
      parent,
    })
    await refresh()
    selected.value = []
    form.value = undefined
    say(action === 'delete' ? 'Item deleted.' : action === 'move' ? 'Item moved.' : 'Item renamed.')
  } catch (e) { error.value = e instanceof Error ? e.message : 'The item could not be updated.' }
  finally { busy.value = false }
}
function enqueue(files: File[]) {
  const allowed = files.filter(file => file.size <= 1024 * 1024)
  pending.value.push(...allowed)
  error.value = allowed.length === files.length ? '' : 'Each file must be 1 MB or smaller.'
}
function choose(e: Event) {
  const control = e.target as HTMLInputElement
  enqueue(Array.from(control.files || []))
  control.value = ''
}
async function store(batch?: File[]) {
  if (busy.value) return
  error.value = ''
  try {
    const items = form.value === 'new' ? [validName(entryName.value)] : batch ?? pending.value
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
    say(form.value === 'new' ? 'Folder created.' : 'Files uploaded.')
    if (batch) pending.value = pending.value.filter(file => !batch.includes(file))
    if (!batch || !pending.value.length) form.value = undefined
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
function shareUrl(item: FileEntry) {
  const link = new URL(folderLink(item.type === 'folder' ? childPath(item) : item.parent), location.href)
  if (item.type === 'file') link.searchParams.set('file', item.name)
  return link.href
}
async function share(item: FileEntry) {
  try {
    await navigator.clipboard.writeText(shareUrl(item))
    say('Link copied. Local uploads are available in this browser.')
  } catch {
    say('Your browser could not copy the link.')
  }
}
watch(
  [entries, () => route.query.file],
  () => {
    const item = entries.value.find((e) => e.type === 'file' && e.name === route.query.file)
    if (item && !form.value) show('info', item)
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
            <tr v-if="form === 'new'">
              <td></td>
              <td colspan="4">
                <form class="fm-folder-form" @submit.prevent="store()" @keydown.esc.stop="form = undefined">
                  <Folder :size="22" />
                  <input ref="folderInput" v-model="entryName" maxlength="160" required autocomplete="off" aria-label="Folder name" placeholder="Enter the folder name" />
                  <button type="submit" class="fm-icon" aria-label="Create folder" :disabled="busy"><Check :size="17" /></button>
                  <button type="button" class="fm-icon" aria-label="Cancel new folder" :disabled="busy" @click="form = undefined"><X :size="16" /></button>
                </form>
                <span v-if="error" role="alert">{{ error }}</span>
              </td>
            </tr>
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
                <form v-if="form === 'rename' && detail?.id === item.id" class="fm-folder-form" @submit.prevent="change" @keydown.esc.stop="form = undefined">
                  <input v-model="entryName" required maxlength="160" aria-label="New name" />
                  <button class="fm-icon" type="submit" :disabled="busy" aria-label="Save name"><Check :size="16" /></button>
                  <button class="fm-icon" type="button" :disabled="busy" aria-label="Cancel rename" @click="form = undefined"><X :size="16" /></button>
                  <span v-if="error" role="alert">{{ error }}</span>
                </form>
                <a
                  v-else-if="item.type === 'folder'"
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
                  <button class="fm-icon" :aria-label="'Share link to ' + item.name" :aria-expanded="menu?.item.id === item.id && menu.share" @click="fileMenu($event,item,true)">
                    <Link :size="15" /></button
                  ><button
                    class="fm-icon"
                    :aria-label="'Actions for ' + item.name"
                    :aria-expanded="menu?.item.id === item.id && !menu.share"
                    :disabled="busy"
                    @click="fileMenu($event,item)"
                  >
                    <Ellipsis :size="15" />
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
    <AppPopup v-if="menu" :key="menu.item.id + ':' + menu.share" :anchor="menu.anchor" :label="menu.share ? 'Share file link' : 'File actions'" look="fm-popover">
      <template v-if="menu.share">
        <div v-if="!shareReady" class="fm-share">Generating Share Link…</div>
        <div v-else class="fm-share">
          <strong>Share Link Generated</strong>
          <input :value="shareUrl(menu.item)" aria-label="Share link" readonly @focus="($event.target as HTMLInputElement).select()" />
          <small>Read only. <a :href="'?page=apps/file-manager/settings'">Change permissions</a></small>
          <button class="fm-btn" @click="share(menu.item)">Copy link</button>
        </div>
      </template>
      <template v-else>
        <button @click="download([menu.item]); menu = undefined">Download File</button>
        <button @click="show('rename',menu.item)">Rename</button>
        <button @click="show('move',menu.item)">Move to folder</button>
        <button class="fm-danger" @click="show('delete',menu.item)">Delete</button>
      </template>
    </AppPopup>
    <ShellDialog v-if="form === 'move'" variant="form" class="file-move-dialog" title="Move to folder" :busy="busy" @close="form = undefined">
      <form class="fm-move-form" @submit.prevent="change">
        <div class="fm-destinations">
          <label v-for="folder in folders" :key="folder.id"><input type="radio" name="move-destination" :value="folder.name" v-model="destination" /><span><Folder aria-hidden="true" />{{ folder.name }}</span></label>
          <label v-if="directory"><input type="radio" name="move-destination" value="" v-model="destination" /><span><Folder aria-hidden="true" />html</span></label>
        </div>
        <p v-if="error" role="alert">{{ error }}</p>
        <button class="fm-btn fm-primary" :disabled="busy || destination === undefined || destination === directory">Save</button>
      </form>
    </ShellDialog>
    <ShellDialog v-else-if="form === 'delete' && detail" title="Delete item" :busy="busy" @close="form = undefined">
      <p>Are you sure you want to delete {{ detail.name }}?</p>
      <p v-if="error" role="alert">{{ error }}</p>
      <div class="fm-upload-actions"><button class="fm-btn" :disabled="busy" @click="form = undefined">No, cancel</button><button class="fm-btn fm-danger" :disabled="busy" @click="change">Yes, delete!</button></div>
    </ShellDialog>
    <ShellDialog v-else-if="form === 'upload'" variant="form" title="Upload files" class="file-upload-dialog" :busy="busy" @close="form = undefined">
      <div class="fm-upload-queue" @dragover.prevent @drop.prevent="enqueue(Array.from($event.dataTransfer?.files || []))">
        <div class="fm-upload-actions">
          <button type="button" class="fm-btn fm-primary" :disabled="busy" @click="input?.click()">Attach files</button>
          <input ref="input" class="sr-only" tabindex="-1" type="file" multiple aria-label="Choose files" @change="choose" />
          <template v-if="pending.length">
            <button type="button" class="fm-btn" :disabled="busy" @click="store()">Upload All</button>
            <button type="button" class="fm-btn" :disabled="busy" @click="pending = []; error = ''">Remove All</button>
          </template>
        </div>
        <ul v-if="pending.length">
          <li v-for="(f, i) in pending" :key="i">
            <span>{{ f.name }} <small>({{ fileSize(f.size) }})</small></span>
            <button type="button" class="fm-icon" :aria-label="'Upload ' + f.name" :disabled="busy" @click="store([f])"><UploadCloud :size="16" /></button>
            <button type="button" class="fm-icon" :aria-label="'Remove ' + f.name" :disabled="busy" @click="pending.splice(i, 1)"><X :size="16" /></button>
          </li>
        </ul>
        <p>Max file size is 1MB per file.</p>
        <span v-if="error" role="alert">{{ error }}</span>
      </div>
    </ShellDialog>
    <ShellDialog v-else-if="form === 'info' && detail" :title="detail.name" :busy="busy" @close="form = undefined">
      <p>{{ detail.size }} · {{ detail.modified }}</p>
      <p v-if="!detail.local">Reference listing. Download a local sample of this file.</p>
      <button class="fm-btn fm-primary" :disabled="busy" @click="download([detail])">
        <Download :size="15" />Download file
      </button>
    </ShellDialog>
    <p v-if="notice" class="app-toast" role="status">{{ notice }}</p>
  </section>
</template>
