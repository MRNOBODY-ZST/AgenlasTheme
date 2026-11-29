<script setup lang="ts">
import { computed } from 'vue'
import { media } from './types'

const props = defineProps<{ period: number }>()
const emit = defineEmits<{ select: [title: string, details: string[]] }>()
const teams = ['Research', 'Phase 2.6 QA', 'UI Design', 'Development']
const colors = ['var(--primary)', 'var(--lime)', 'var(--danger)', '#4f55da']
const members = [
  ['dashboards/avatars/300-6.jpg', 'avatars/300-1.jpg'],
  ['avatars/300-2.jpg'],
  ['dashboards/avatars/300-5.jpg', 'dashboards/avatars/300-20.jpg'],
  ['dashboards/avatars/300-23.jpg', 'avatars/300-12.jpg', 'dashboards/avatars/300-9.jpg'],
]
interface Task {
  name: string
  start: number
  end: number
  progress: number
}
const schedules = [
  {
    units: 3,
    labels: ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30'],
    tasks: [
      { name: 'Meeting', start: 0, end: 1.5, progress: 60 },
      { name: 'Testing', start: 1, end: 2, progress: 47 },
      { name: 'Landing page', start: 0.5, end: 2.5, progress: 55 },
      { name: 'Products module', start: 1.5, end: 3, progress: 75 },
    ],
  },
  {
    units: 21,
    labels: ['Week 1', 'Week 2', 'Week 3'],
    tasks: [
      { name: 'Framework', start: 0, end: 7, progress: 71 },
      { name: 'Accessibility', start: 7, end: 14, progress: 84 },
      { name: 'Microsites', start: 3, end: 20, progress: 69 },
      { name: 'Deployment', start: 10, end: 21, progress: 74 },
    ],
  },
  {
    units: 7,
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
    tasks: [
      { name: 'Tags', start: 0, end: 2, progress: 79 },
      { name: 'Testing', start: 0.5, end: 5, progress: 64 },
      { name: 'Media', start: 2, end: 6.5, progress: 82 },
      { name: 'Plugins', start: 4, end: 7, progress: 58 },
    ],
  },
]
const schedule = computed(() => schedules[Math.min(props.period, schedules.length - 1)]!)
function openTask(task: Task, i: number) {
  emit('select', task.name, [teams[i] || '', task.progress + '% complete'])
}
</script>
<template>
  <div class="schedule-scroll" tabindex="0" aria-label="Team schedule">
    <div class="team-timeline" :style="{ '--ticks': schedule.labels.length }">
      <div v-for="(task, i) in schedule.tasks" :key="task.name" class="team-track">
        <strong>{{ teams[i] }}</strong>
        <div class="team-lane">
          <button
            class="team-task"
            :style="{
              left: (100 * task.start) / schedule.units + '%',
              width: (100 * (task.end - task.start)) / schedule.units + '%',
              '--completed': task.progress + '%',
              '--tone': colors[i],
            }"
            @click="openTask(task, i)"
          >
            <span class="team-avatars"
              ><img
                v-for="avatar in members[i]"
                :key="avatar"
                :src="media(avatar)"
                alt=""
                loading="lazy" /></span
            ><b>{{ task.name }}</b
            ><span class="team-meter">{{ task.progress }}%</span>
          </button>
        </div>
      </div>
      <div class="team-axis">
        <span v-for="tick in schedule.labels" :key="tick">{{ tick }}</span>
      </div>
    </div>
  </div>
</template>
<style scoped>
.schedule-scroll {
  overflow-x: auto;
  max-width: 100%;
  scrollbar-width: thin;
}
.team-timeline {
  min-width: 700px;
  position: relative;
  height: 350px;
}
.team-track {
  display: flex;
  height: 75px;
  align-items: stretch;
  border-bottom: 1px dashed var(--border);
}
.team-track > strong {
  display: flex;
  align-items: center;
  width: 130px;
  flex: none;
  font-size: 14px;
  font-weight: 650;
}
.team-lane {
  position: relative;
  flex: 1;
}
.team-lane,
.team-axis {
  background: repeating-linear-gradient(
    to right,
    var(--border) 0 1px,
    transparent 1px calc(100% / var(--ticks))
  );
}
.team-task {
  display: flex;
  align-items: center;
  gap: 7px;
  position: absolute;
  top: 17px;
  height: 40px;
  max-width: 100%;
  overflow: hidden;
  padding: 4px 6px;
  border: 0;
  border-radius: 20px;
  color: white;
  background: linear-gradient(
    to right,
    var(--tone) var(--completed),
    color-mix(in srgb, var(--tone) 18%, var(--card)) var(--completed)
  );
}
.team-task b {
  position: relative;
  font-size: 12px;
  font-weight: 650;
  white-space: nowrap;
}
.team-meter {
  display: grid;
  place-items: center;
  height: 100%;
  margin-left: auto;
  padding: 0 8px;
  background: var(--card);
  color: var(--text);
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
}
.team-avatars {
  display: flex;
  flex: none;
}
.team-avatars img {
  width: 25px;
  height: 25px;
  border: 1px solid var(--card);
  border-radius: 50%;
  object-fit: cover;
}
.team-avatars img + img {
  margin-left: -8px;
}
.team-axis {
  display: grid;
  grid-template-columns: repeat(var(--ticks), 1fr);
  height: 32px;
  margin-left: 130px;
  color: var(--muted);
  font-size: 12px;
}
.team-axis span {
  padding: 4px 6px;
}
</style>
