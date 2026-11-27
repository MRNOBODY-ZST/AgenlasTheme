<script setup lang="ts">
import { computed } from 'vue'
const props = defineProps<{ period: number }>()
const emit = defineEmits<{ select: [title: string, details: string[]] }>()
const periods = [
  ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00'],
  ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'],
  ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov'],
]
const names = [
  ['Meeting', 'Testing', 'Landing page', 'Products module'],
  ['Framework', 'Accessibility', 'Microsites', 'Deployment'],
  ['Research plan', 'Quality checks', 'Interface design', 'Release review'],
  ['Discovery', 'System tests', 'Design handoff', 'Delivery'],
]
const teams = ['Research', 'Phase 2.6 QA', 'UI Design', 'Development']
const labels = computed(() => periods[props.period] ?? periods[0]!)
</script>
<template>
  <div class="rd-schedule" tabindex="0">
    <div class="rd-schedule-grid">
      <div class="rd-time-head">
        <span /><span v-for="label in labels" :key="label">{{ label }}</span>
      </div>
      <div v-for="(team, i) in teams" :key="team" class="rd-time-row">
        <strong>{{ team }}</strong>
        <div class="rd-track">
          <button
            :class="'rd-slot slot-' + i"
            :style="{ left: ((i * 17 + period * 5) % 57) + '%', width: 33 + (i % 2) * 8 + '%' }"
            @click="() => {
              emit('select', names[period]?.[i] || team, [team, labels[(i + period) % labels.length] || ''])
            }"
          >
            {{ names[period]?.[i] }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
