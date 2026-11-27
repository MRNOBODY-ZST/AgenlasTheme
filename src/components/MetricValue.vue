<script setup lang="ts">
defineProps<{
  value: string
  money?: boolean
  change?: number
  favorable?: boolean
}>()
</script>

<template>
  <div class="metric-value">
    <span v-if="money" class="currency">$</span>
    <strong>{{ value }}</strong>
    <span v-if="change !== undefined" class="change" :class="{ unfavorable: favorable === false }"
      :aria-label="`${change < 0 ? 'Down' : 'Up'} ${Math.abs(change)} percent`">
      <svg viewBox="0 0 16 16" width="15" height="15" fill="none" aria-hidden="true"
        :class="{ down: change < 0 }">
        <path d="M8 13V3M2.6 8.4 8 3l5.4 5.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
      </svg>{{ Math.abs(change) }}%
    </span>
  </div>
</template>

<style scoped>
.metric-value { display: flex; align-items: center; flex-wrap: wrap; gap: 0 3px; }
.metric-value strong { color: var(--text); font-weight: 600; font-size: 32.5px; line-height: 1; letter-spacing: -1.3px; font-variant-numeric: tabular-nums; }
.currency { align-self: flex-start; color: var(--muted); font-size: 16.25px; font-weight: 500; line-height: 23px; }
.change { display: inline-flex; align-items: center; margin-left: 3px; border-radius: 6px; padding: 4px 6px 4px 3px; color: #647a14; background: #f4fbdb; font-size: 13px; line-height: 15px; font-weight: 600; white-space: nowrap; }
.change.unfavorable { color: #b74c32; background: #fff1ef; }
.change .down { transform: rotate(180deg); }
[data-theme="dark"] .change { color: #c4df76; background: #39412a; }
[data-theme="dark"] .unfavorable { color: #ff9a84; background: #492f2a; }
@media (max-width: 767px) {
  .metric-value strong { font-size: clamp(21px, calc(18.45px + 1vw), 27px); letter-spacing: -.04em; }
  .currency { font-size: 15px; line-height: 20px; }
  .change { padding: 3px 5px 3px 2px; font-size: 12px; line-height: 14px; }
  .change svg { width: 14px; height: 14px; }
}
</style>
