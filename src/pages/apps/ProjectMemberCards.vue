<script setup lang="ts">
import { computed, inject, ref, watch } from 'vue'
import AppNode from './AppNode.vue'
import PageButtons from './PageButtons.vue'
import { viewContext } from './context'
import { plain, type Block } from './model'

const props = defineProps<{ node: Block; scope: string }>()
const ctx = inject(viewContext)!
const page = ref(1)
const grid = ref<HTMLElement>()
const pageSize = 9
const members = computed(() => (props.node.children ?? []).filter(card =>
  plain(card).toLowerCase().includes(ctx.query.value.trim().toLowerCase())))
const count = computed(() => Math.max(1, Math.ceil(members.value.length / pageSize)))
const start = computed(() => (page.value - 1) * pageSize)
watch(() => ctx.query.value, () => { page.value = 1 })
function go(number: number) {
  page.value = number
  grid.value?.scrollIntoView({ block: 'start' })
}
</script>
<template>
  <div ref="grid" :class="node.look">
    <AppNode v-for="(member, i) in members.slice(start, start + pageSize)" :key="start + i"
      :node="member" :scope="scope + '.' + (start + i)" />
  </div>
  <div class="member-pagination u-d-flex between wrap u-pt-10">
    <span aria-live="polite">{{ members.length ? `Showing ${start + 1} to ${Math.min(start + pageSize, members.length)} of ${members.length} entries` : 'No matching members.' }}</span>
    <PageButtons v-if="count > 1" :page="page" :pages="count" @change="go" />
  </div>
</template>
