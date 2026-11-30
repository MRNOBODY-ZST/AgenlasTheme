<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ChevronRight, Search, Star } from '@lucide/vue'
import type { Cell } from './types'
import { media, localRoute } from './types'
import WidgetChart from './WidgetChart.vue'
const props = defineProps<{ rows: Cell[][]; headings: string[]; kind: string; phase?: number }>()
const emit = defineEmits<{ select: [title: string, details: string[]] }>()
const search = ref(''),
  status = ref(''),
  sort = ref(''),
  budget = ref(''),
  category = ref('')
const statusIndex = computed(() => (props.kind === 'campaigns' ? 2 : props.kind === 'orders' ? 5 : -1))
const statuses = computed(
  () => [...new Set(props.rows.map((row) => row[statusIndex.value]?.text[0]).filter(Boolean))] as string[]
)
const visible = computed(() => {
  const found = props.rows.filter((row) => {
    if (
      props.kind === 'campaigns' &&
      props.phase &&
      row[5]?.text[0] !== ['', 'Pending', 'Completed'][props.phase]
    )
      return false
    if (status.value && row[statusIndex.value]?.text[0] !== status.value) return false
    if (category.value && row[0]?.category !== category.value) return false
    if (budget.value) {
      const amount = row[0]?.budget
      if (
        amount === undefined ||
        (budget.value === 'low' && amount >= 5000) ||
        (budget.value === 'mid' && (amount < 5000 || amount > 10000)) ||
        (budget.value === 'high' && amount <= 10000)
      )
        return false
    }
    return row
      .flatMap((c) => c.text)
      .join(' ')
      .toLowerCase()
      .includes(search.value.trim().toLowerCase())
  })
  const campaignStart = (row: Cell[]) => {
    const range = row[4]?.text[0]
    return range === 'Today' ? Date.now() : Date.parse(range?.split(' - ')[0] || '') || 0
  }
  if (sort.value) found.sort((a, b) => (campaignStart(a) - campaignStart(b)) * (sort.value === 'new' ? -1 : 1))
  return found
})
watch(
  () => props.kind,
  () => {
    search.value = ''
    status.value = ''
    sort.value = ''
    budget.value = ''
  }
)
const head = computed(() =>
  props.headings.length ? props.headings : ['Seller', 'Deliveries', 'Earnings', 'Rating']
)
const platformNames: Record<string, string> = {
  'facebook-4.svg': 'Facebook',
  'twitter-2.svg': 'Twitter',
  'linkedin-2.svg': 'LinkedIn',
  'youtube-3.svg': 'YouTube',
  'instagram-2-1.svg': 'Instagram',
}
function platformName(path: string) {
  return platformNames[path.split('/').pop() || ''] || ''
}
function select(row: Cell[]) {
  emit(
    'select',
    row[0]?.text[0] || 'Details',
    row.flatMap((cell, i) =>
      cell.text.length ? [(head.value[i] ? head.value[i] + ' · ' : '') + cell.text.join(' · ')] : []
    )
  )
}
const isBadge = (text: string) =>
  [
    'Live Now',
    'Reviewing',
    'Paused',
    'Sent',
    'In Draft',
    'In Queue',
    'In Process',
    'On Hold',
    'Pending',
    'Confirmed',
    'Shipped',
    'Rejected',
    'Completed',
  ].includes(text)
</script>
<template>
  <div v-if="kind === 'campaigns' || kind === 'orders'" class="rd-table-filters">
    <label v-if="kind === 'campaigns'"
      >Type
      <select v-model="sort">
        <option value="">Show All</option>
        <option value="new">Newest</option>
        <option value="old">Oldest</option>
      </select></label
    >
    <label v-if="kind === 'orders'"
      >Category
      <select v-model="category">
        <option value="">Show All</option>
        <option>Category A</option>
        <option>Category B</option>
      </select></label
    >
    <label
      >Status
      <select v-model="status">
        <option value="">Show All</option>
        <option v-for="s in statuses" :key="s">{{ s }}</option>
      </select></label
    >
    <label v-if="kind === 'campaigns'"
      >Budget
      <select v-model="budget">
        <option value="">Show All</option>
        <option value="low">Less than $5,000</option>
        <option value="mid">$5,000 – $10,000</option>
        <option value="high">More than $10,000</option>
      </select></label
    >
    <label class="rd-table-search"
      ><Search :size="15" /><input
        v-model="search"
        type="search"
        aria-label="Search records"
        placeholder="Search"
    /></label>
  </div>
  <div class="rd-table-wrap" tabindex="0">
    <table class="rd-table">
      <thead v-if="head.some(Boolean)">
        <tr>
          <template v-for="(h, i) in head" :key="i"
            ><th v-if="!(kind === 'campaigns' && i === 5)">{{ h }}</th></template
          >
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, index) in visible" :key="index">
          <template v-for="(cell, i) in row" :key="i">
            <td v-if="!(kind === 'campaigns' && i === 5)">
              <div v-if="kind === 'campaigns' && i === 1" class="rd-cell rd-campaign-cell">
                <span v-if="cell.images.length" class="rd-platform-icons">
                  <img
                    v-for="image in cell.images"
                    :key="image"
                    :src="media(image)"
                    :alt="platformName(image)"
                    :title="platformName(image)"
                    width="20"
                    height="20"
                  />
                </span>
                <small>{{ cell.text[0] }}</small>
              </div>
              <div v-else-if="kind === 'campaigns' && i === 3 && cell.members" class="rd-cell rd-campaign-cell">
                <span class="rd-team-avatars">
                  <template v-for="(member, index) in cell.members" :key="index">
                    <img
                      v-if="'image' in member"
                      :src="media(cell.images[member.image]!)"
                      alt=""
                      width="25"
                      height="25"
                    />
                    <span v-else :class="'rd-member-' + member.tone">{{ member.label }}</span>
                  </template>
                </span>
                <small>{{ cell.text[cell.text.length - 1] }}</small>
              </div>
              <div v-else-if="cell.trend" class="rd-table-spark">
                <WidgetChart
                  :chart="{
                    mode: 'spark',
                    labels: cell.trend.map((_, n) => String(n + 1)),
                    series: [cell.trend],
                    names: ['Progress'],
                    colors: ['var(--lime)'],
                  }"
                  compact
                />
              </div>
              <div
                v-else-if="cell.stars !== undefined"
                class="rd-table-rating"
                :aria-label="cell.stars + ' out of 5 stars'"
              >
                <span><Star v-for="n in 5" :key="n" :size="13" :class="{ filled: n <= cell.stars }" /></span
                ><small>{{ cell.text[0] }}</small>
              </div>
              <div v-else class="rd-cell">
                <span v-if="cell.images.length" class="rd-cell-images"
                  ><img
                    v-for="im in cell.images.slice(0, 3)"
                    :key="im"
                    :src="media(im)"
                    width="30"
                    height="30"
                    alt=""
                    loading="lazy"
                /></span>
                <span v-if="cell.text.length"
                  ><a v-if="i === 0 && ['sellers','orders'].includes(kind)" class="rd-text-button"
                    :href="localRoute(kind === 'sellers' ? 'account/overview' : 'apps/ecommerce/catalog/edit-product')">{{ cell.text[0] }}</a>
                  <button v-else-if="i === 0" class="rd-text-button" @click="select(row)">
                    {{ cell.text[0] }}</button
                  ><b v-else :class="{ 'rd-badge': isBadge(cell.text[0]!) }">{{ cell.text[0] }}</b
                  ><small v-if="cell.text.length > 1">{{ cell.text.slice(1).join(' · ') }}</small></span
                >
                <button
                  v-else-if="!cell.images.length && i === row.length - 1"
                  class="rd-icon"
                  aria-label="View record"
                  @click="select(row)"
                >
                  <ChevronRight :size="15" />
                </button>
              </div>
            </td>
          </template>
        </tr>
      </tbody>
    </table>
    <p v-if="!visible.length" class="rd-empty">No matching records.</p>
  </div>
</template>
