<script setup lang="ts">
import { computed, inject, ref, watch } from 'vue'
import AppNode from './AppNode.vue'
import PageButtons from './PageButtons.vue'
import { viewContext } from './context'
import { plain, type Block } from './model'

const props = defineProps<{ node: Block; scope: string }>()
const context = inject(viewContext)!
const page = ref(1)
const size = computed(() => props.node.pageSize || 10)
const records = computed(() => {
  const query = context.query.value.trim().toLowerCase()
  return (props.node.children || []).filter(record => !query || plain(record).toLowerCase().includes(query))
})
const pages = computed(() => Math.max(1, Math.ceil(records.value.length / size.value)))
const start = computed(() => (page.value - 1) * size.value)
const visible = computed(() => records.value.slice(start.value, start.value + size.value))
watch([records, size], () => { page.value = 1 })
</script>
<template>
  <div :class="node.look">
    <AppNode v-for="(record, i) in visible" :key="start + i" :node="record" :scope="scope + '.' + (start + i)" />
    <p v-if="!visible.length" role="status">No matching records.</p>
  </div>
  <div class="collection-paging" :class="{ 'with-count': node.ident === 'projects' }">
    <span v-if="node.ident === 'projects'" class="u-fs-6 semibold">
      Showing {{ visible.length ? start + 1 : 0 }} to {{ start + visible.length }} of {{ records.length }} entries
    </span>
    <PageButtons :page="page" :pages="pages" @change="page = $event" />
  </div>
</template>
