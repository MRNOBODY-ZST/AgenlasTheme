<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';
import { CalendarDays, ChevronLeft, ChevronRight, MapPin, Pencil, Plus, Trash2 } from '@lucide/vue';
import ShellDialog from '../../components/ShellDialog.vue';
import { readLocal, saveLocal } from './model';
import { createDialogFeedback } from './dialogFeedback';

interface EventItem {
  key: string;
  day: string;
  endDay: string;
  title: string;
  color: string;
  allDay: boolean;
  start: string;
  end: string;
  location: string;
  description: string;
}
type View = 'Month' | 'Week' | 'Day' | 'List';
const modes: View[] = ['Month', 'Week', 'Day', 'List'];
const key = 'good.apps.calendar.v1',
  today = new Date(),
  focused = ref(new Date(today)),
  mode = ref<View>('Month');
const editing = ref<EventItem>(),
  detail = ref<EventItem>(),
  more = ref(''),
  awaitingResponse = ref(false),
  status = ref(''),
  formError = ref('');
const eventFormId = useId();
const feedback = createDialogFeedback('dialog.calendar-edit-dialog[open], dialog.calendar-detail-dialog[open]');
onBeforeUnmount(() => feedback.owner.close());
const timeScroll = ref<HTMLElement>(),
  weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const colors = {
  primary: 'var(--primary)',
  green: 'var(--lime)',
  indigo: '#4f55da',
  gold: '#e8c444',
  neutral: 'var(--sidebar)',
};
const pad = (n: number) => String(n).padStart(2, '0');
const dateKey = (d: Date) => [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-');
const parseDay = (s: string) =>
  new Date(Number(s.slice(0, 4)), Number(s.slice(5, 7)) - 1, Number(s.slice(8, 10)));
const shift = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const todayKey = dateKey(today);
const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
const shortTime = (time: string) => {
  const [h, m] = time.split(':').map(Number);
  return (h % 12 || 12) + (m ? ':' + pad(m) : '') + (h < 12 ? 'a' : 'p');
};
const formatDay = (s: string, opts: Intl.DateTimeFormatOptions) =>
  parseDay(s).toLocaleDateString('en-US', opts);
const ordinal = new Intl.PluralRules('en', { type: 'ordinal' });
const suffix = { one: 'st', two: 'nd', few: 'rd', other: 'th', zero: 'th', many: 'th' };
function eventBoundary(event: EventItem, end = false) {
  const day = parseDay(end ? event.endDay : event.day);
  // The grid stores the last occupied day. An all-day event ends at the following midnight.
  const date = end && event.allDay ? shift(day, 1) : day;
  const n = date.getDate();
  const stamp = `${n}${suffix[ordinal.select(n)]} ${date.toLocaleString('en-US', { month: 'short' })}, ${date.getFullYear()}`;
  if (event.allDay) return stamp;
  const [hour, minute] = (end ? event.end : event.start).split(':').map(Number);
  return `${stamp} - ${hour % 12 || 12}:${pad(minute)} ${hour < 12 ? 'am' : 'pm'}`;
}
function defaults(): EventItem[] {
  const month = (n: number) => dateKey(new Date(today.getFullYear(), today.getMonth(), n));
  const relative = (n: number) => dateKey(shift(today, n));
  const sample = (
    key: string,
    title: string,
    day: string,
    endDay: string,
    location: string,
    color = colors.primary,
    start = '',
    end = '',
  ): EventItem => ({ key, title, day, endDay, location, color, start, end, allDay: !start, description: '' });
  const samples = [
    sample('all-day', 'All Day Event', month(1), month(1), 'Federation Square', colors.green),
    sample('trip', 'Company Trip', month(2), month(2), 'Seoul, Korea', colors.indigo),
    sample('expo', 'ICT Expo 2021 - Product Release', month(3), month(4), 'Melbourne Exhibition Hall'),
    sample(
      'repeat-1',
      'Repeating Event',
      month(9),
      month(9),
      'General Area',
      colors.neutral,
      '16:00',
      '17:00',
    ),
    sample('dinner-12', 'Dinner', month(12), month(12), 'Squire’s Loft'),
    sample('report', 'Reporting', month(14), month(14), 'Meeting Room 7.03', colors.gold, '13:30', '14:30'),
    sample(
      'repeat-2',
      'Repeating Event',
      month(16),
      month(16),
      'General Area',
      colors.neutral,
      '16:00',
      '17:00',
    ),
    sample('conference', 'Conference', relative(-1), relative(0), 'Conference Hall A'),
    sample(
      'meeting-am',
      'Meeting',
      relative(0),
      relative(0),
      'Meeting Room 11.06',
      colors.neutral,
      '10:30',
      '12:30',
    ),
    sample('lunch', 'Lunch', relative(0), relative(0), 'Cafeteria', colors.neutral, '12:00', '14:00'),
    sample(
      'meeting-pm',
      'Meeting',
      relative(0),
      relative(0),
      'Meeting Room 11.10',
      colors.neutral,
      '14:30',
      '15:30',
    ),
    sample(
      'happy-hour',
      'Happy Hour',
      relative(0),
      relative(0),
      'The English Pub',
      colors.neutral,
      '17:30',
      '21:30',
    ),
    sample(
      'next-dinner',
      'Dinner',
      relative(1),
      relative(1),
      'New York Steakhouse',
      colors.neutral,
      '18:00',
      '21:00',
    ),
    sample(
      'birthday',
      'Birthday Party',
      relative(1),
      relative(1),
      'The English Pub',
      colors.neutral,
      '12:00',
      '14:00',
    ),
    sample('visit', 'Site visit', month(28), month(28), '271, Spring Street'),
  ];
  const descriptions = [
    'Toto lorem ipsum dolor sit incid idunt ut',
    'Lorem ipsum dolor sit tempor incid',
    'Lorem ipsum dolor sit tempor inci',
    'Lorem ipsum dolor sit ncididunt ut labore',
    'Lorem ipsum dolor sit amet, conse ctetur',
    'Lorem ipsum dolor incid idunt ut labore',
    'Lorem ipsum dolor sit amet, labore',
    'Lorem ipsum dolor eius mod tempor labore',
    'Lorem ipsum dolor eiu idunt ut labore',
    'Lorem ipsum dolor sit amet, ut labore',
    'Lorem ipsum conse ctetur adipi scing',
    'Lorem ipsum dolor sit amet, conse ctetur',
    'Lorem ipsum dolor sit ctetur adipi scing',
    'Lorem ipsum dolor sit amet, scing',
    'Lorem ipsum dolor sit amet, labore',
  ];
  return samples.map((event, index) => ({ ...event, description: descriptions[index]! }));
}
function loadEvents(): EventItem[] {
  const data = readLocal<Partial<EventItem>[] | null>(key, null);
  if (!Array.isArray(data)) return defaults();
  return data
    .filter(
      (e) =>
        typeof e?.key === 'string' && typeof e?.title === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(e.day || ''),
    )
    .map((e) => ({
      key: e.key!,
      title: e.title!,
      day: e.day!,
      endDay: e.endDay || e.day!,
      allDay: e.allDay !== false,
      start: e.start || '09:00',
      end: e.end || '10:00',
      color: e.color || colors.primary,
      location: e.location || '',
      description: e.description || '',
    }));
}
const events = ref(loadEvents());
const monthStart = computed(() => new Date(focused.value.getFullYear(), focused.value.getMonth(), 1));
const weekStart = computed(() => shift(focused.value, -focused.value.getDay()));
const gridStart = computed(() => shift(monthStart.value, -monthStart.value.getDay()));
const weekDays = computed(() =>
  Array.from({ length: mode.value === 'Day' ? 1 : 7 }, (_, i) =>
    dateKey(shift(mode.value === 'Day' ? focused.value : weekStart.value, i)),
  ),
);
const title = computed(() => {
  const f = focused.value;
  if (mode.value === 'Month' || mode.value === 'List')
    return f.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  if (mode.value === 'Day')
    return f.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const a = weekStart.value,
    b = shift(a, 6);
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).formatRange(a,b);
});
const isTodayRange = computed(() =>
  mode.value === 'Month' || mode.value === 'List'
    ? focused.value.getMonth() === today.getMonth() && focused.value.getFullYear() === today.getFullYear()
    : weekDays.value.includes(todayKey),
);
const onDay = (s: string) =>
  events.value
    .filter((e) => e.day <= s && e.endDay >= s)
    .sort(
      (a, b) =>
        Number(b.allDay) - Number(a.allDay) ||
        a.start.localeCompare(b.start) ||
        a.title.localeCompare(b.title),
    );
interface Segment {
  ev: EventItem;
  start: number;
  span: number;
  lane: number;
}
const weeks = computed(() =>
  Array.from({ length: 6 }, (_, w) => {
    const days = Array.from({ length: 7 }, (_, i) => dateKey(shift(gridStart.value, w * 7 + i)));
    const spans: Segment[] = [],
      busy: number[][] = Array.from({ length: 7 }, () => []);
    const placed = new Set<string>();
    for (let i = 0; i < 7; i++) {
      const day = days[i]!;
      for (const ev of onDay(day)) {
        if (placed.has(ev.key)) continue;
        placed.add(ev.key);
        let end = i;
        while (end < 6 && days[end + 1]! <= ev.endDay) end++;
        let lane = 0;
        while (busy.slice(i, end + 1).some((col) => col.includes(lane))) lane++;
        for (let j = i; j <= end; j++) busy[j]!.push(lane);
        spans.push({ ev, start: i, span: end - i + 1, lane });
      }
    }
    return {
      days,
      spans: spans.filter((s) => s.lane < 3),
      overflow: busy.map((lanes) => lanes.filter((l) => l >= 3).length),
      counts: busy.map((lanes) => lanes.length),
    };
  }),
);
const listDays = computed(() =>
  Array.from(
    { length: new Date(focused.value.getFullYear(), focused.value.getMonth() + 1, 0).getDate() },
    (_, i) => dateKey(shift(monthStart.value, i)),
  )
    .map((day) => ({ day, items: onDay(day) }))
    .filter((d) => d.items.length),
);
function timeline(day: string) {
  const sorted = onDay(day)
    .filter((e) => !e.allDay)
    .map((e) => ({
      e,
      lo: e.day < day ? 0 : minutes(e.start),
      hi: e.endDay > day ? 1440 : minutes(e.end),
      lane: 0,
      columns: 1,
    }));
  let group: typeof sorted = [],
    limits: number[] = [];
  const flush = () => {
    for (const item of group) item.columns = limits.length;
    group = [];
    limits = [];
  };
  for (const i of sorted) {
    if (group.length && i.lo >= Math.max(...limits)) flush();
    const free = limits.findIndex((end) => end <= i.lo);
    i.lane = free < 0 ? limits.length : free;
    limits[i.lane] = i.hi;
    group.push(i);
  }
  flush();
  return sorted;
}
const timeDays = computed(() =>
  weekDays.value.map((day) => ({ day, allDay: onDay(day).filter((e) => e.allDay), timed: timeline(day) })),
);
function move(dir: number) {
  if (mode.value === 'Month' || mode.value === 'List')
    focused.value = new Date(focused.value.getFullYear(), focused.value.getMonth() + dir, 1);
  else focused.value = shift(focused.value, dir * (mode.value === 'Day' ? 1 : 7));
  more.value = '';
}
watch(mode, async () => {
  more.value = '';
  await nextTick();
  if (timeScroll.value) timeScroll.value.scrollTop = 6 * 44;
});
function newEvent(day: string, allDay = false, time = '09:00') {
  editing.value = {
    key: crypto.randomUUID(),
    day,
    endDay: day,
    title: '',
    color: allDay ? colors.primary : colors.neutral,
    allDay,
    start: time,
    end: time === '23:00' ? '23:59' : pad(Number(time.slice(0, 2)) + 1) + ':00',
    location: '',
    description: '',
  };
  detail.value = undefined;
  more.value = '';
  status.value = '';
  formError.value = '';
}
function selectEvent(e: EventItem) {
  detail.value = e;
  more.value = '';
  status.value = '';
}
function editEvent() {
  if (detail.value) {
    editing.value = { ...detail.value };
    detail.value = undefined;
    formError.value = '';
  }
}
function updateStart(day: string) {
  if (editing.value) {
    editing.value.day = day;
    if (editing.value.endDay < day) editing.value.endDay = day;
  }
}
function commit(items: EventItem[]) {
  events.value = items;
  try {
    saveLocal(key, items);
    return true;
  } catch {
    return false;
  }
}
async function discardEvent(source: 'button' | 'backdrop' | 'escape') {
  if (awaitingResponse.value) return;
  if (source !== 'button') { editing.value = undefined; return; }
  awaitingResponse.value = true;
  try {
    if (await feedback.confirmFormCancel()) editing.value = undefined;
  } finally { awaitingResponse.value = false; }
}
async function save(submission: SubmitEvent) {
  const e = editing.value;
  if (!e || awaitingResponse.value) return;
  const fields = submission.currentTarget as HTMLFormElement;
  const invalidRange = e.endDay < e.day || (!e.allDay && e.day === e.endDay && e.end <= e.start);
  formError.value = invalidRange ? 'End must be after the start.' : '';
  awaitingResponse.value = true;
  try {
    if (!e.title.trim() || !fields.checkValidity() || invalidRange) {
      await feedback.acknowledge('Sorry, looks like there are some errors detected, please try again.', 'error');
      return;
    }
    if (!await feedback.acknowledge('New event added to calendar!', 'success')) return;
  } finally { awaitingResponse.value = false; }
  const existing = events.value.some((v) => v.key === e.key);
  const ok = commit([...events.value.filter((v) => v.key !== e.key), { ...e, title: e.title.trim() }]);
  focused.value = parseDay(e.day);
  editing.value = undefined;
  status.value = ok ? (existing ? 'Event updated.' : 'Event added.') : 'Event saved for this session only.';
}
async function remove() {
  if (!detail.value || awaitingResponse.value) return;
  awaitingResponse.value = true;
  try {
    if (!await feedback.confirmChange('Are you sure you would like to delete this event?', 'Yes, delete it!')) {
      if (feedback.owner.active) await feedback.acknowledge('Your event was not deleted!.', 'error');
      return;
    }
  } finally { awaitingResponse.value = false; }
  const ok = commit(events.value.filter((v) => v.key !== detail.value!.key));
  detail.value = undefined;
  status.value = ok ? 'Event deleted.' : 'Event deleted for this session only.';
}
function showDay(day: string) {
  focused.value = parseDay(day);
  mode.value = 'Day';
}
</script>
<template>
  <section class="good-calendar sheet">
    <header class="calendar-heading">
      <h2>Calendar</h2>
      <button class="calendar-primary" @click="newEvent(dateKey(focused))">
        <Plus :size="18" /> Add Event
      </button>
    </header>
    <div class="calendar-surface">
      <div class="calendar-toolbar">
        <div class="period-tools">
          <div class="button-strip">
            <button aria-label="Previous period" @click="move(-1)"><ChevronLeft /></button
            ><button aria-label="Next period" @click="move(1)"><ChevronRight /></button>
          </div>
          <button :disabled="isTodayRange" @click="focused = new Date()">Today</button>
        </div>
        <h2 aria-live="polite">{{ title }}</h2>
        <div class="button-strip view-tabs">
          <button
            v-for="m in modes"
            :key="m"
            :aria-pressed="mode === m"
            :class="{ selected: mode === m }"
            @click="mode = m"
          >
            {{ m }}
          </button>
        </div>
      </div>
      <p v-if="status" role="status" class="calendar-status">{{ status }}</p>
      <div v-if="mode === 'Month'" class="month-grid" aria-label="Month calendar">
        <div class="day-headings">
          <b v-for="w in weekdays" :key="w">{{ w }}</b>
        </div>
        <div v-for="week in weeks" :key="week.days[0]" class="month-week">
          <div
            v-for="(day, i) in week.days"
            :key="day"
            class="date-cell"
            :class="{ outside: parseDay(day).getMonth() !== focused.getMonth(), today: day === todayKey }"
            @click.self="newEvent(day, true)"
          >
            <button
              class="day-number"
              :title="'Go to ' + day"
              :aria-label="'Go to ' + day"
              @click="showDay(day)"
            >
              {{ parseDay(day).getDate() }}
            </button>
            <button
              v-if="week.overflow[i]"
              class="day-more expanded-count"
              :aria-label="'Show all events on ' + day"
              @click="more = day"
            >
              +{{ week.overflow[i] }} more
            </button>
            <button v-if="week.counts[i]" class="day-more compact-count" :aria-label="'Show all events on ' + day" @click="more = day">
              +{{ week.counts[i] }} more
            </button>
          </div>
          <div class="month-events">
            <button
              v-for="s in week.spans"
              :key="s.ev.key"
              class="date-event"
              :class="{ timed: !s.ev.allDay, plain: s.ev.color === colors.neutral }"
              :style="{
                '--event-color': s.ev.color,
                gridColumn: s.start + 1 + ' / span ' + s.span,
                gridRow: s.lane + 1,
              }"
              :title="s.ev.title"
              @click="selectEvent(s.ev)"
            >
              <i v-if="!s.ev.allDay"></i><time v-if="!s.ev.allDay">{{ shortTime(s.ev.start) }}</time
              ><span>{{ s.ev.title }}</span>
            </button>
          </div>
        </div>
      </div>
      <div v-else-if="mode === 'List'" class="agenda-list">
        <p v-if="!listDays.length" class="agenda-empty">No events to display</p>
        <section v-for="d in listDays" :key="d.day">
          <h3>{{ formatDay(d.day, { weekday: 'long', month: 'long', day: 'numeric' }) }}</h3>
          <button v-for="e in d.items" :key="e.key" @click="selectEvent(e)">
            <time>{{ e.allDay ? 'All day' : shortTime(e.start) + ' – ' + shortTime(e.end) }}</time
            ><i :style="{ background: e.color === colors.neutral ? colors.primary : e.color }"></i
            ><strong>{{ e.title }}</strong>
          </button>
        </section>
      </div>
      <div v-else class="calendar-timeline" :style="{ '--days': timeDays.length }">
        <div class="time-heading">
          <div></div>
          <button
            v-for="d in timeDays"
            :key="d.day"
            :class="{ today: d.day === todayKey }"
            @click="showDay(d.day)"
          >
            {{
              formatDay(
                d.day,
                mode === 'Day' ? { weekday: 'long' } : { weekday: 'short', month: 'numeric', day: 'numeric' },
              )
            }}
          </button>
        </div>
        <div class="all-day">
          <small>all-day</small>
          <div
            v-for="d in timeDays"
            :key="d.day"
            :class="{ today: d.day === todayKey }"
            @dblclick.self="newEvent(d.day, true)"
          >
            <button
              v-for="e in d.allDay"
              :key="e.key"
              :title="e.title"
              :style="{ '--event-color': e.color }"
              @click="selectEvent(e)"
            >
              {{ e.title }}
            </button>
          </div>
        </div>
        <div ref="timeScroll" class="time-scroll">
          <div class="time-body">
            <div class="time-labels">
              <small v-for="h in 24" :key="h">{{ shortTime(pad(h - 1) + ':00') }}</small>
            </div>
            <div v-for="d in timeDays" :key="d.day" class="time-lane" :class="{ today: d.day === todayKey }">
              <button
                v-for="h in 24"
                :key="h"
                class="hour-slot"
                :aria-label="'Add event ' + d.day + ' ' + pad(h - 1) + ':00'"
                @click="newEvent(d.day, false, pad(h - 1) + ':00')"
              ></button>
              <button
                v-for="it in d.timed"
                :key="it.e.key"
                class="time-event"
                :style="{
                  top: (it.lo / 1440) * 100 + '%',
                  height: 'max(20px,' + ((it.hi - it.lo) / 1440) * 100 + '%)',
                  left: (it.lane / it.columns) * 100 + '%',
                  width: 'calc(' + 100 / it.columns + '% - 2px)',
                  '--event-color': it.e.color === colors.neutral ? colors.primary : it.e.color,
                }"
                @click="selectEvent(it.e)"
              >
                <time>{{ shortTime(it.e.start) }} – {{ shortTime(it.e.end) }}</time
                ><strong>{{ it.e.title }}</strong>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    <ShellDialog
      v-if="more"
      :title="formatDay(more, { weekday: 'long', month: 'long', day: 'numeric' })"
      @close="more = ''"
      ><div class="overflow-events">
        <button v-for="e in onDay(more)" :key="e.key" @click="selectEvent(e)">
          <span>{{ e.allDay ? 'All day' : shortTime(e.start) }}</span
          >{{ e.title }}</button
        ><button class="calendar-primary" @click="newEvent(more, true)"><Plus :size="16" />Add Event</button>
      </div></ShellDialog
    >
    <ShellDialog
      v-if="detail"
      variant="form"
      class="calendar-detail-dialog"
      hide-title
      :title="detail.title"
      :busy="awaitingResponse"
      @close="detail = undefined"
    >
      <template #tools>
        <button type="button" class="plain-icon" aria-label="Edit Event" :disabled="awaitingResponse" @click="editEvent"><Pencil :size="17" /></button>
        <button type="button" class="plain-icon" aria-label="Delete event" :disabled="awaitingResponse" @click="remove"><Trash2 :size="17" /></button>
      </template>
      <div class="calendar-event-summary">
        <div class="calendar-event-title">
          <CalendarDays aria-hidden="true" />
          <div>
            <div class="event-heading"><h3>{{ detail.title }}</h3><span v-if="detail.allDay" class="event-all-day">All Day</span></div>
            <p>{{ detail.description || '--' }}</p>
          </div>
        </div>
        <p class="summary-date"><i aria-hidden="true"></i><span><b>Starts</b> {{ eventBoundary(detail) }}</span></p>
        <p class="summary-date end-date"><i aria-hidden="true"></i><span><b>Ends</b> {{ eventBoundary(detail, true) }}</span></p>
        <p class="event-place"><MapPin aria-hidden="true" /><span>{{ detail.location || '--' }}</span></p>
      </div>
    </ShellDialog>
    <ShellDialog
      v-if="editing"
      variant="form"
      class="calendar-edit-dialog"
      :busy="awaitingResponse"
      :title="events.some((e) => e.key === editing?.key) ? 'Edit an Event' : 'Add a New Event'"
      @close="discardEvent"
    >
      <form :id="eventFormId" class="event-form" novalidate @submit.prevent="save">
        <label><span>Event Name <em>*</em></span><input v-model="editing.title" required maxlength="150" /></label
        ><label>Event Description<input v-model="editing.description" /></label
        ><label>Event Location<input v-model="editing.location" /></label>
        <label class="all-day-choice"><input v-model="editing.allDay" type="checkbox" /> All Day</label>
        <div class="event-fields">
          <label
            ><span>Event Start Date <em>*</em></span><input
              :value="editing.day"
              type="date"
              required
              @input="updateStart(($event.target as HTMLInputElement).value)" /></label
          ><label v-if="!editing.allDay"
            >Event Start Time<input v-model="editing.start" type="time" required
          /></label>
        </div>
        <div class="event-fields">
          <label
            ><span>Event End Date <em>*</em></span><input v-model="editing.endDay" :min="editing.day" type="date" required /></label
          ><label v-if="!editing.allDay"
            >Event End Time<input v-model="editing.end" type="time" required
          /></label>
        </div>
        <p v-if="formError" role="alert" class="error">{{ formError }}</p>
      </form>
      <template #footer>
        <button type="button" class="calendar-secondary event-action" :disabled="awaitingResponse" @click="discardEvent('button')">Cancel</button>
        <button type="submit" :form="eventFormId" class="calendar-primary event-action" :disabled="awaitingResponse">Submit</button>
      </template>
    </ShellDialog>
  </section>
</template>
<style scoped>
.good-calendar {
  min-width: 0;
  --cal-line: var(--border);
  --cal-today: color-mix(in srgb, var(--primary) 7%, var(--card));
}
.good-calendar .calendar-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 70px;
  padding: 0 2.25rem;
  border-bottom: 1px solid var(--border);
}
.calendar-heading h2,
.calendar-toolbar h2 {
  margin: 0;
  font-size: 1.35rem;
  letter-spacing: -0.025em;
  font-weight: 650;
}
.calendar-surface {
  padding: 2rem 2.25rem;
  container-type: inline-size;
}
.good-calendar .calendar-primary,
.calendar-primary,
.calendar-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  line-height: 1.4;
  font-size: 1rem;
  font-weight: 600;
  padding: 0.85rem 1.35rem;
  border-radius: 0.65rem;
}
.good-calendar .calendar-primary,
.calendar-primary {
  background: var(--primary);
  color: #fff;
}
.calendar-secondary {
  background: var(--soft);
  color: var(--text);
}
.calendar-toolbar,
.period-tools,
.button-strip {
  display: flex;
  align-items: center;
}
.calendar-toolbar {
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.5rem;
}
.period-tools {
  gap: 0.7rem;
}
.calendar-toolbar button {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--sidebar);
  color: var(--muted);
  border-radius: 0.85rem;
  min-height: 40px;
  padding: 0.65rem 1.25rem;
  font-weight: 650;
}
.calendar-toolbar button svg {
  width: 15px;
  height: 15px;
}
.calendar-toolbar button:hover,
.calendar-toolbar button.selected {
  background: var(--nav-hover);
  color: var(--text);
}
.calendar-toolbar .button-strip button {
  border-radius: 0;
}
.calendar-toolbar .button-strip button:first-child {
  border-radius: 0.85rem 0 0 0.85rem;
}
.calendar-toolbar .button-strip button:last-child {
  border-radius: 0 0.85rem 0.85rem 0;
}
.calendar-toolbar button:disabled {
  opacity: 0.5;
}
.calendar-status {
  font-size: 0.9rem;
  color: var(--focus);
  margin: 0 0 0.7rem;
}
.month-grid {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  border: 1px solid var(--cal-line);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  aspect-ratio: 1.35;
  min-height: 670px;
  border-radius: 0.3rem;
}
.day-headings,
.month-week,
.month-events {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
}
.day-headings {
  min-height: 45px;
  border-bottom: 1px solid var(--cal-line);
}
.day-headings b {
  display: grid;
  place-items: center;
  font-weight: 650;
}
.day-headings b:not(:last-child),
.date-cell:not(:nth-child(7)) {
  border-right: 1px solid var(--cal-line);
}
.month-week {
  position: relative;
  flex: 1;
  min-height: 0;
  border-bottom: 1px solid var(--cal-line);
}
.month-week:last-child {
  border-bottom: 0;
}
.date-cell {
  min-width: 0;
  text-align: right;
  position: relative;
  cursor: pointer;
}
.date-cell.today,
.time-lane.today,
.time-heading .today,
.all-day .today {
  background: var(--cal-today);
}
.date-cell.outside .day-number {
  opacity: 0.35;
}
.good-calendar .day-number {
  padding: 0.45rem 0.65rem;
  line-height: 1.5;
  font-weight: 550;
}
.good-calendar .day-number:hover {
  text-decoration: underline;
  color: var(--focus);
}
.month-events {
  position: absolute;
  top: 30px;
  left: 0;
  right: 0;
  align-items: start;
  grid-auto-rows: 28px;
  pointer-events: none;
}
.good-calendar .date-event,
.all-day button,
.time-event {
  color: white;
  background: var(--event-color, var(--primary));
  border-radius: 0.35rem;
  font-weight: 600;
  text-align: left;
  overflow: hidden;
}
.good-calendar .date-event {
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: 0.3rem;
  min-width: 0;
  height: 26px;
  margin: 0 2px;
  padding: 0.22rem 0.4rem;
  font-size: 0.9rem;
  line-height: 1.25;
}
.date-event span {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.good-calendar .date-event.plain {
  color: var(--text);
}
.date-event i {
  width: 7px;
  height: 7px;
  margin-right: 0.05rem;
  border-radius: 50%;
  background: var(--primary);
  flex: none;
}
.date-event time {
  font-weight: 550;
  font-size: 0.88em;
}
.date-event:hover,
.time-event:hover,
.all-day button:hover {
  filter: brightness(0.95);
}
.good-calendar .day-more {
  position: absolute;
  top: 114px;
  left: 0.3rem;
  font-weight: 650;
  font-size: 0.87rem;
  padding: 0.1rem 0.3rem;
}
.day-more:hover {
  text-decoration: underline;
}
.day-more.compact-count { display: none; }
@media (max-width: 575px) {
  .good-calendar .month-grid { min-height: 270px; }
  .good-calendar .month-events,
  .good-calendar .expanded-count { display: none; }
  .good-calendar .day-more.compact-count { display: block; top: 21px; }
}
.calendar-timeline,
.agenda-list {
  border: 1px solid var(--cal-line);
  border-radius: 0.3rem;
  overflow: hidden;
}
.time-heading,
.all-day,
.time-body {
  display: grid;
  grid-template-columns: 44px repeat(var(--days), minmax(0, 1fr));
}
.time-heading,
.all-day {
  border-bottom: 1px solid var(--cal-line);
}
.time-heading > *,
.all-day > *,
.time-lane {
  border-left: 1px solid var(--cal-line);
}
.time-heading > :first-child,
.all-day > :first-child {
  border-left: 0;
}
.time-heading button {
  min-height: 44px;
  font-weight: 650;
}
.all-day > div {
  padding: 3px 1px;
  min-height: 35px;
}
.all-day button {
  display: block;
  width: 100%;
  white-space: nowrap;
  text-overflow: ellipsis;
  padding: 0.2rem 0.4rem;
  font-size: 0.87rem;
}
.all-day > small {
  align-self: center;
  text-align: center;
  color: var(--muted);
}
.time-scroll {
  max-height: clamp(440px, 65vh, 770px);
  overflow: auto;
  scrollbar-width: thin;
}
.time-labels small {
  display: block;
  text-align: right;
  padding: 0.15rem 0.5rem;
  height: 44px;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}
.time-lane {
  position: relative;
}
.good-calendar .hour-slot {
  display: block;
  width: 100%;
  height: 44px;
  padding: 0;
  border-radius: 0;
  border-top: 1px solid var(--cal-line);
  background: linear-gradient(
    to bottom,
    transparent 49%,
    color-mix(in srgb, var(--cal-line) 50%, transparent) 50%,
    transparent 52%
  );
}
.hour-slot:hover {
  background: var(--selected);
}
.good-calendar .time-event {
  position: absolute;
  z-index: 1;
  padding: 0.25rem 0.35rem;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
}
.time-event time {
  font-size: 0.76rem;
  line-height: 1.2;
}
.time-event strong {
  font-size: 0.87rem;
  line-height: 1.25;
  overflow-wrap: anywhere;
}
.agenda-list h3 {
  padding: 0.8rem 1rem;
  margin: 0;
  background: var(--soft);
  font-size: 1.03rem;
}
.agenda-list button,
.overflow-events button:not(.calendar-primary) {
  display: flex;
  align-items: center;
  gap: 1rem;
  text-align: left;
  width: 100%;
  padding: 0.85rem 1rem;
  border-top: 1px solid var(--cal-line);
}
.agenda-list button:hover,
.overflow-events button:not(.calendar-primary):hover {
  background: var(--selected);
}
.agenda-list time,
.overflow-events span {
  width: 110px;
  flex: none;
  font-size: 0.88rem;
  color: var(--muted);
}
.agenda-list i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
.agenda-empty {
  color: var(--muted);
  text-align: center;
  padding: 2rem;
}
.overflow-events .calendar-primary {
  margin-top: 1rem;
}
.event-form {
  display: grid;
  gap: calc(2.25 * var(--dialog-unit));
  padding-bottom: calc(2.25 * var(--dialog-unit));
}
.event-form label {
  display: grid;
  min-width: 0;
  gap: calc(.5 * var(--dialog-unit));
  font-size: calc(1.075 * var(--dialog-unit));
  line-height: 1.5;
  font-weight: 500;
}
.event-form em { font-style: normal; color: var(--danger); }
.event-form label input:not([type='checkbox']) {
  width: 100%;
  min-width: 0;
  height: calc(3.05 * var(--dialog-unit) + 2px);
  padding: calc(.775 * var(--dialog-unit)) var(--dialog-unit);
  border: 1px solid transparent;
  border-radius: calc(.95 * var(--dialog-unit));
  background: var(--sidebar);
  color: var(--text);
  font-size: var(--dialog-unit);
  line-height: 1.5;
}
.event-form .all-day-choice {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}
.all-day-choice input {
  width: calc(1.75 * var(--dialog-unit));
  height: calc(1.75 * var(--dialog-unit));
  margin: 0;
  accent-color: var(--primary);
}
.event-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: calc(2.5 * var(--dialog-unit));
}
.event-action { padding: calc(.775 * var(--dialog-unit)) calc(1.5 * var(--dialog-unit)); border: 1px solid transparent; font-size: var(--dialog-unit); line-height: 1.5; border-radius: calc(.95 * var(--dialog-unit)); font-weight: 500; }
.calendar-event-summary {
  --event-icon: calc(1.3 * var(--dialog-unit) + .6vw);
  --event-heading: calc(1.26 * var(--dialog-unit) + .12vw);
  font-size: calc(1.075 * var(--dialog-unit));
  overflow-wrap: anywhere;
}
@media (min-width:1200px) {
  .calendar-event-summary { --event-icon:calc(1.75 * var(--dialog-unit)); --event-heading:calc(1.35 * var(--dialog-unit)); }
}
.calendar-event-summary p { margin: 0; line-height: 1.5; }
.calendar-event-title, .summary-date, .event-place { display: flex; align-items: center; gap: calc(1.25 * var(--dialog-unit)); }
.calendar-event-title { align-items: flex-start; margin-bottom: calc(2.25 * var(--dialog-unit)); }
.event-heading { display:flex; align-items:center; flex-wrap:wrap; gap:calc(.75 * var(--dialog-unit)); margin-bottom:calc(.5 * var(--dialog-unit)); }
.calendar-event-title h3 { margin:0; font-size:var(--event-heading); font-weight:600; line-height:1.5; }
.calendar-event-title svg,.event-place svg { flex:none; width:var(--event-icon); height:var(--event-icon); color:var(--icon); }
.event-all-day { border-radius:.45em; background:var(--selected); color:var(--focus); padding:.3em .6em; font-size:calc(.85 * var(--dialog-unit)); line-height:1; }
.calendar-event-summary .summary-date { gap:calc(1.75 * var(--dialog-unit)); margin-bottom:calc(.5 * var(--dialog-unit)); }
.summary-date i { flex: 0 0 10px; height: 10px; margin-inline-start: calc(.5 * var(--dialog-unit)); border-radius: 50%; background: var(--lime); }
.calendar-event-summary .end-date { margin-bottom:calc(2.25 * var(--dialog-unit)); }
.end-date i { background: var(--danger); }
:global(.calendar-detail-dialog .dialog-surface header:has(.sr-only)) { border: 0; justify-content: flex-end; }
:global(.calendar-detail-dialog .dialog-surface:has(.sr-only) .dialog-content) { padding-block: 0 calc(5 * var(--dialog-unit)); }
.error {
  color: var(--danger);
  margin: 0;
}
@container (max-width: 1150px) {
  .month-grid {
    min-height: 700px;
  }
  .month-events {
    grid-auto-rows: 23px;
    top: 26px;
  }
  .good-calendar .date-event {
    height: 22px;
    font-size: 0.86rem;
  }
  .good-calendar .day-more {
    top: 94px;
  }
}
@media (max-width: 767px) {
  .good-calendar .calendar-heading,
  .calendar-surface {
    padding-inline: 1.25rem;
  }
  .calendar-surface {
    padding-block: 1.4rem;
  }
  .calendar-toolbar {
    flex-wrap: wrap;
    gap: 0.65rem;
  }
  .calendar-toolbar h2 {
    flex: 1;
    text-align: right;
    font-size: 1.16rem;
  }
  .calendar-toolbar .view-tabs {
    flex-basis: 100%;
  }
  .calendar-toolbar button {
    min-height: 34px;
    padding: 0.5rem 0.85rem;
  }
  .day-headings {
    min-height: 32px;
  }
  .day-headings b {
    font-size: 0.81rem;
  }
  .month-grid {
    aspect-ratio: auto;
    min-height: 570px;
  }
  .month-events {
    top: 22px;
    grid-auto-rows: 17px;
  }
  .good-calendar .date-event {
    height: 16px;
    font-size: 0.67rem;
    padding: 0 0.15rem;
    gap: 0.12rem;
    margin-inline: 1px;
    border-radius: 0.2rem;
  }
  .date-event i {
    display: none;
  }
  .good-calendar .day-number {
    font-size: 0.85rem;
    padding: 0.15rem 0.3rem;
  }
  .good-calendar .day-more {
    top: 73px;
    font-size: 0.67rem;
    left: 0;
    padding: 0 0.1rem;
  }
  .time-heading,
  .all-day,
  .time-body {
    grid-template-columns: 32px repeat(var(--days), minmax(0, 1fr));
  }
  .time-heading button {
    font-size: 0.73rem;
    padding: 0 0.1rem;
  }
  .all-day button,
  .time-event strong {
    font-size: 0.69rem;
  }
  .time-event time {
    font-size: 0.6rem;
  }
  .good-calendar .time-event {
    padding: 0.15rem;
  }
  .time-labels small {
    font-size: 0.7rem;
  }
  .agenda-list time {
    width: 72px;
  }
}
</style>
