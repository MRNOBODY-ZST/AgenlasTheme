<script setup lang="ts">
import { shallowRef, ref, watch } from 'vue'
import axios from 'axios'
import DashboardLayout from './DashboardLayout.vue'
import type { Dashboard } from './types'
import './dashboards.css'
const props = defineProps<{ path: string }>()
const page = shallowRef<Dashboard>()
const failed = ref(false)
const reload = ref(0)
watch(
  [() => props.path, reload],
  async ([path], _, onCleanup) => {
    page.value = undefined
    failed.value = false
    const controller = new AbortController()
    onCleanup(() => controller.abort())
    const slug = path.split('/').pop()
    try {
      const response = await axios.get<Dashboard>(
        import.meta.env.BASE_URL + 'data/dashboards/' + slug + '.json',
        { signal: controller.signal, timeout: 10000 }
      )
      if (!response.data.cards || !Array.isArray(response.data.layout)) throw new Error('Invalid dashboard')
      if (!controller.signal.aborted) page.value = response.data
    } catch {
      if (!controller.signal.aborted) failed.value = true
    }
  },
  { immediate: true }
)
</script>
<template>
  <div v-if="page" :key="path" class="rd-dashboard">
    <DashboardLayout :items="page.layout" :cards="page.cards" />
  </div>
  <div v-else-if="failed" class="rd-load" role="alert">
    This dashboard could not be loaded. <button type="button" @click="reload++">Try again</button>
  </div>
  <div v-else class="rd-load" role="status">Loading dashboard…</div>
</template>
