<script setup lang="ts">
import { computed, inject, ref, watch, watchEffect, onMounted, onBeforeUnmount } from 'vue'
import { catalogRows, descendants, rowName } from './catalog'
import AppNode from './AppNode.vue'
import PageButtons from './PageButtons.vue'
import { viewContext, type TableRow } from './context'
import { orderProducts, plain, readLocal, saveLocal, type Block } from './model'
const props = defineProps<{ node: Block; scope: string }>()
const ctx = inject(viewContext)!
const header = ref<HTMLTableSectionElement>()
const headerHeight = ref(52)
watchEffect((onCleanup) => {
  const element = header.value
  if (!props.node.scrollBodyHeight || !element) return
  const measure = () => { headerHeight.value = element.getBoundingClientRect().height }
  measure()
  const observer = new ResizeObserver(measure)
  observer.observe(element)
  onCleanup(() => observer.disconnect())
}, { flush: 'post' })
const page = ref(1),
  size = ref(props.node.pageSize ?? 10),
  sortBy = ref(-1),
  descending = ref(false),
  selected = ref<string[]>([])
const storageKey = 'good.apps.hidden.' + ctx.path + '.' + (props.node.ident || props.scope)
const hidden = ref<string[]>(readLocal(storageKey, []))
const rows = computed(() =>
  [...(ctx.additions.value[ctx.path] || []), ...catalogRows(ctx.path, props.node.rows || [])].map(
    (cells, i): TableRow => {
      const key = cells.map(plain).join('|') || String(i)
      return {
        key,
        cells,
        remove() {
          hidden.value.push(key)
          saveLocal(storageKey, hidden.value)
          selected.value = selected.value.filter((v) => v !== key)
        },
      }
    }
  )
)
const filtered = computed(() => {
  const term = ctx.query.value.toLowerCase().trim()
  const data = rows.value.filter(
    (r) =>
      !hidden.value.includes(r.key) &&
      (!term || r.key.toLowerCase().includes(term)) &&
      (!props.node.interactive ||
        Object.values(ctx.filters).every(
          (filter) => !filter || r.cells.some((c) => plain(c).toLowerCase().includes(filter.toLowerCase()))
        ))
  )
  if (sortBy.value >= 0) {
    const i = sortBy.value
    data.sort(
      (a, b) =>
        (descending.value ? -1 : 1) *
        plain(a.cells[i] || '').localeCompare(plain(b.cells[i] || ''), 'en', { numeric: true })
    )
  }
  return data
})
const pages = computed(() => Math.max(1, Math.ceil(filtered.value.length / size.value)))
onMounted(() => {
  ctx.exportTables.set(props.scope, () => ({ ...props.node, rows: filtered.value.map(row => row.cells) }))
})
onBeforeUnmount(() => ctx.exportTables.delete(props.scope))
const hasPaging = computed(() => props.node.interactive && !props.node.scrollBodyHeight &&
  (ctx.path.startsWith('apps/ecommerce/reports/') || props.node.ident === 'kt_permissions_table' ||
    (props.node.rows?.length ?? 0) > (props.node.pageSize ?? 10) || rows.value.length > (props.node.pageSize ?? 10)))
const pageSizes = computed(() => [...new Set([props.node.pageSize ?? 10, 10, 25, 50, 100])])
const shown = computed(() =>
  props.node.interactive && !props.node.scrollBodyHeight
    ? filtered.value.slice((page.value - 1) * size.value, page.value * size.value)
    : filtered.value
)
watch([() => ctx.query.value, () => Object.values(ctx.filters).join('\n'), size], () => (page.value = 1))
watch(pages, (n) => {
  if (page.value > n) page.value = n
})
if (props.node.scrollBodyHeight) {
  const initialNames = new Set(ctx.fields.order_lines !== undefined
    ? orderProducts(ctx.fields.order_lines).map((p) => p.name)
    : props.node.selectedNames)
  selected.value = rows.value.filter((r) => initialNames.has(rowName(r.cells))).map((r) => r.key)
  watch(selected, (keys) => {
    const lines = rows.value
      .filter((r) => keys.includes(r.key))
      .map((r) => {
        const price = plain(r.cells[1] || '').match(/Price:\s*\$\s*([\d.]+)/)
        return {
          name: rowName(r.cells),
          sku: plain(r.cells[1]).match(/SKU:\s*(\w+)/)?.[1] || '—',
          price: Number(price?.[1] || 0),
          image: descendants(r.cells).find((n) => n.background || n.src)?.background || descendants(r.cells).find((n) => n.src)?.src,
        }
      })
    ctx.fields.order_total = lines.reduce((sum, l) => sum + l.price, 0).toFixed(2)
    ctx.fields.order_lines = JSON.stringify(lines)
  })
}
function sort(i: number) {
  descending.value = sortBy.value === i ? !descending.value : false
  sortBy.value = i
}
function hasCheck(node: Block): boolean {
  return node.field === 'checkbox' || !!node.children?.some((c) => typeof c !== 'string' && hasCheck(c))
}
function toggleAll() {
  const keys = shown.value.map((r) => r.key)
  selected.value = keys.every((k) => selected.value.includes(k))
    ? selected.value.filter((k) => !keys.includes(k))
    : [...new Set([...selected.value, ...keys])]
}
</script>
<template>
  <div class="data-table" :class="[node.look, { 'picker-table': node.scrollBodyHeight }]">
    <div class="table-wrap" :style="node.scrollBodyHeight ? { '--body-height': node.scrollBodyHeight + 'px', '--header-height': headerHeight + 'px' } : undefined">
      <table>
        <thead v-if="node.headers?.length" ref="header">
          <tr>
            <th
              v-for="(c, i) in node.headers"
              :key="i"
              :class="c.look"
              :colspan="Number(c.span) || 1"
              :aria-sort="sortBy === i ? (descending ? 'descending' : 'ascending') : undefined"
            >
              <input
                v-if="hasCheck(c)"
                type="checkbox"
                aria-label="Select all rows"
                :checked="!!shown.length && shown.every((r) => selected.includes(r.key))"
                @change="toggleAll"
              />
              <button
                v-else-if="node.interactive && plain(c) && plain(c) !== 'Actions'"
                class="sort-heading"
                @click="sort(i)"
              >
                {{ plain(c) }}<span v-if="sortBy === i">{{ descending ? ' ↓' : ' ↑' }}</span>
              </button>
              <AppNode v-else :node="c" :scope="scope + '.head.' + i" />
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, ri) in shown" :key="row.key + ri">
            <td
              v-for="(cell, ci) in row.cells"
              :key="ci"
              :class="cell.look"
              :colspan="Number(cell.span) || 1"
            >
              <input
                v-if="hasCheck(cell) && ci === 0"
                v-model="selected"
                type="checkbox"
                :value="row.key"
                :aria-label="'Select row ' + (ri + 1)"
              />
              <AppNode v-else :node="cell" :scope="scope + '.row.' + ri + '.' + ci" :row="row" />
            </td>
          </tr>
          <tr v-if="!shown.length">
            <td class="empty-cell" :colspan="Math.max(1, node.headers?.length || 0)">No matching records.</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-if="hasPaging" class="report-paging"
      :class="{ 'inline-paging': ctx.path.startsWith('apps/subscriptions/') || ctx.path.startsWith('apps/user-management/users/') || ctx.path.includes('/roles/view') || ctx.path.endsWith('/details') || ctx.path === 'apps/customers/view' }">
      <select v-model="size" aria-label="Rows per page">
        <option v-for="n in pageSizes" :key="n" :value="n">{{ n }}</option>
      </select>
      <span v-if="selected.length" aria-live="polite">{{ selected.length }} selected</span>
      <span class="sr-only">{{ filtered.length ? (page - 1) * size + 1 : 0 }}–{{ Math.min(page * size, filtered.length) }} of {{ filtered.length }}</span>
      <PageButtons :page="page" :pages="pages" @change="page = $event" />
    </div>
    <p v-else-if="node.interactive && !node.scrollBodyHeight && selected.length" role="status">
      {{ selected.length }} selected
    </p>
  </div>
</template>
