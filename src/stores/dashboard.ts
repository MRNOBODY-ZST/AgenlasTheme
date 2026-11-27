import { ref } from 'vue'
import { defineStore } from 'pinia'
import { api } from '../services/api'
import { isDashboardMetrics, type DashboardMetrics } from '../types/metrics'

export const useDashboardStore = defineStore('dashboard', () => {
  const metrics = ref<DashboardMetrics | null>(null)
  const error = ref('')
  const loading = ref(false)

  async function load() {
    if (loading.value) return
    loading.value = true
    error.value = ''
    try {
      const { data } = await api.get<unknown>('metrics.json')
      if (!isDashboardMetrics(data)) {
        throw new Error('Invalid metrics response')
      }
      metrics.value = data
    } catch {
      error.value = 'Sales metrics could not be loaded. Please try again.'
    } finally {
      loading.value = false
    }
  }
  return { metrics, error, loading, load }
})
