<script setup lang="ts">
import {
  ArrowDown,
  ArrowDownRight,
  ArrowUp,
  ArrowUpRight,
  BusFront,
  ChevronRight,
  Diamond,
  ExternalLink,
  MapPin,
  Plane,
  Ship,
  Truck,
} from '@lucide/vue'
import { media, localRoute, type Cell } from './types'
import WidgetActionMenu from '../../components/WidgetActionMenu.vue'

const props = defineProps<{ kind: string; rows: Cell[] }>()
const emit = defineEmits<{ select: [title: string, details: string[]] }>()
const tones = ['var(--lime)', '#ffc700', 'var(--primary)', '#4f55da', 'var(--danger)', '#968e7e']
const transport = [Ship, Truck, Truck, Plane]
const fleetIcons = [Ship, Truck, Plane, BusFront]
function rowLink(row: Cell) {
  if (props.kind === 'recommended') return localRoute('pages/user-profile/overview')
  if (props.kind === 'fleet' && row.text[0] === 'Add Vehicle') return localRoute('apps/ecommerce/catalog/add-product')
}
function select(row: Cell) {
  const title = row.text[props.kind === 'agenda' ? 2 : props.kind === 'recommended' ? 1 : 0] || 'Details'
  emit('select', title, row.text)
}
</script>
<template>
  <div class="widget-records" :class="'records-' + kind">
    <component :is="rowLink(row) ? 'a' : kind === 'products' ? 'div' : 'button'"
      v-for="(row, i) in rows" :key="i" class="widget-row" :href="rowLink(row)"
      @click="!rowLink(row) && kind !== 'products' && select(row)">
      <template v-if="kind === 'timeline'">
        <time>{{ row.text[0] }}</time
        ><i class="timeline-point" :style="{ color: tones[i % tones.length] }"></i>
        <span class="timeline-detail"
          >{{ row.text.slice(1).join(' ') }}
          <img v-for="src in row.images" :key="src" :src="media(src)" alt="" />
        </span>
      </template>
      <template v-else-if="kind === 'history'">
        <span class="shipment-heading">
          <span class="record-symbol" :style="{ backgroundColor: tones[(i + 2) % tones.length] }"
            ><component :is="transport[i % transport.length]" :size="22"
          /></span>
          <span class="record-copy"
            ><small>{{ row.text[0] }}</small
            ><strong>{{ row.text[1] }}</strong></span
          >
          <span class="shipment-status" :data-status="row.text[2]">{{ row.text[2] }}</span>
        </span>
        <span class="shipment-stops">
          <span v-for="j in [3, 5]" :key="j"
            ><component :is="j === 3 ? Diamond : MapPin" :size="15" />
            <span class="record-copy"
              ><small>{{ row.text[j] }}</small
              ><b>{{ row.text[j + 1] }}</b></span
            >
          </span>
        </span>
      </template>
      <template v-else-if="kind === 'agenda'">
        <i class="agenda-stripe" :style="{ background: tones[(i + 3) % tones.length] }"></i>
        <span class="record-copy"
          ><strong
            >{{ row.text[0] }} <small>{{ row.text[1] }}</small></strong
          ><b>{{ row.text[2] }}</b
          ><small>{{ row.text.slice(3, -1).join(' ') }}</small></span
        >
        <span class="record-action">View</span>
      </template>
      <template v-else-if="kind === 'countries'">
        <img :src="media(row.images[0]!)" alt="" /><strong>{{ row.text[0] }}</strong
        ><b class="record-end">{{ row.text[1] }}</b>
        <span class="record-change"
          ><component
            :is="[1, 4, 6].includes(i) ? ArrowDown : ArrowUp"
            :class="{ down: [1, 4, 6].includes(i) }"
          />{{ row.text[2] }}</span
        >
      </template>
      <template v-else-if="kind === 'fleet' && row.text.length === 1">
        <span class="fleet-add">+ {{ row.text[0] }}</span>
      </template>
      <template v-else>
        <img v-if="row.images[0]" :src="media(row.images[0])" alt="" loading="lazy" />
        <span v-else-if="kind === 'fleet' || kind === 'recommended'" class="record-symbol">
          <component v-if="kind === 'fleet'" :is="fleetIcons[i % fleetIcons.length]" :size="22" /><template
            v-else
            >{{ row.text[0] }}</template
          >
        </span>
        <span class="record-copy"
          ><strong>{{ row.text[kind === 'recommended' ? 1 : 0] }}</strong>
          <small v-if="!['highlights', 'links'].includes(kind)">{{
            row.text[kind === 'recommended' ? 2 : 1]
          }}</small>
        </span>
        <span
          v-if="kind === 'networks' && row.text.length === 3 && row.text[2]?.endsWith('%')"
          class="record-percent"
        >
          <span><i :style="{ width: row.text[2], background: tones[i % tones.length] }"></i></span
          >{{ row.text[2] }}
        </span>
        <span v-else-if="kind === 'networks' || kind === 'fleet'" class="record-end record-copy"
          ><b>{{ row.text[2] }}</b
          ><small>{{ row.text[3] }}</small></span
        >
        <b v-else-if="kind === 'highlights'" class="record-end highlight-number"
          ><component :is="i === 1 ? ArrowDownRight : ArrowUpRight" :class="{ down: i === 1 }" :size="17" />{{
            row.text.slice(1).join(' ')
          }}</b
        >
        <ExternalLink v-else-if="kind === 'links'" class="record-end" :size="17" />
        <WidgetActionMenu v-else-if="kind === 'products'" :label="'Actions for ' + row.text[0]" payments secondary="View details" @secondary="select(row)" />
        <span v-else class="record-action"
          ><component :is="kind === 'recommended' ? ArrowUpRight : ChevronRight" :size="15"
        /></span>
      </template>
    </component>
  </div>
</template>
<style scoped>
.widget-row {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 13px 0;
  border: 0;
  border-bottom: 1px dashed var(--border);
  background: transparent;
  text-align: left;
  color: var(--text);
  font: inherit;
  line-height: 1.5;
  cursor: pointer;
}
.widget-row:first-child {
  padding-top: 0;
}
.widget-row:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}
.widget-row:hover strong {
  color: var(--primary);
}
.widget-row > img {
  width: 30px;
  height: 30px;
  object-fit: contain;
  flex: none;
}
.records-products .widget-menu-trigger { margin-inline-start:auto; }
.record-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.record-copy > strong,
.record-copy > b,
.widget-row > strong {
  font-size: 14px;
  font-weight: 650;
}
.record-copy > small,
.timeline-detail {
  font-size: 13px;
  font-weight: 550;
  color: var(--muted);
}
.record-end,
.record-action,
.record-percent,
.shipment-status {
  margin-inline-start: auto;
}
.record-end.record-copy {
  text-align: right;
}
.record-action,
.record-symbol {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  border-radius: 7px;
  background: var(--soft);
  color: var(--muted);
}
.record-action {
  min-width: 30px;
  height: 30px;
  padding: 0 7px;
  font-weight: 600;
  font-size: 12px;
}
.record-symbol {
  width: 42px;
  height: 42px;
  font-size: 16px;
  font-weight: 700;
}
.record-percent {
  display: flex;
  flex: 0 1 125px;
  gap: 7px;
  align-items: center;
  justify-content: flex-end;
  color: var(--muted);
  font-size: 13px;
  font-weight: 550;
}
.record-percent > span {
  flex: 1;
  height: 6px;
  border-radius: 4px;
  background: var(--soft);
  overflow: hidden;
}
.record-percent i {
  display: block;
  height: 100%;
  border-radius: inherit;
}
.records-links .widget-row,
.records-highlights .widget-row {
  padding: 10px 0;
  line-height: 21px;
}
.records-links .widget-row:first-child,
.records-highlights .widget-row:first-child {
  padding-top: 0;
}
.records-links .widget-row:last-child,
.records-highlights .widget-row:last-child {
  padding-bottom: 0;
}
.records-products .widget-row {
  margin-bottom: 22px;
  padding: 0;
  border: 0;
}
.records-products .widget-row:last-child {
  margin: 0;
}
.records-products img {
  width: 75px;
  height: 50px;
  border-radius: 7px;
  object-fit: cover;
}
.records-countries .widget-row {
  border: 0;
  padding: 0;
  margin-bottom: 26px;
  line-height: 21px;
}
.records-countries .widget-row:last-child {
  margin: 0;
}
.records-countries img {
  width: 20px;
  height: auto;
  border-radius: 4px;
}
.record-change {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 3px;
  min-width: 66px;
  font-size: 13px;
  font-weight: 650;
}
.record-change svg {
  width: 14px;
  height: 14px;
  color: var(--lime);
}
.record-change .down {
  color: var(--danger);
}
.records-timeline .widget-row {
  position: relative;
  gap: 8px;
  min-height: 33px;
  padding: 0 0 16px;
  border: 0;
  align-items: flex-start;
}
.records-timeline .widget-row:not(:last-child)::before {
  content: '';
  position: absolute;
  left: 54px;
  top: 9px;
  bottom: -9px;
  border-left: 2px solid var(--border);
}
.records-timeline time {
  width: 42px;
  font-size: 13px;
  font-weight: 700;
  flex: none;
}
.timeline-point {
  z-index: 1;
  flex: none;
  width: 10px;
  height: 10px;
  margin-top: 5px;
  border-radius: 50%;
  border: 3px solid currentColor;
  background: var(--card);
}
.timeline-detail {
  flex: 1;
  color: var(--text);
  font-size: 12px;
}
.timeline-detail img {
  width: 35px;
  height: 35px;
  vertical-align: middle;
  border-radius: 6px;
  margin-left: 4px;
}
.records-history .widget-row {
  flex-direction: column;
  align-items: stretch;
  gap: 15px;
  padding: 19px 0;
}
.records-history .widget-row:first-child {
  padding-top: 0;
}
.shipment-heading,
.shipment-stops > span {
  display: flex;
  align-items: center;
  gap: 13px;
}
.shipment-heading .record-symbol {
  width: 45px;
  height: 45px;
  color: white;
}
.shipment-heading .record-copy strong {
  font-size: 16px;
}
.shipment-status {
  border-radius: 5px;
  background: #f4fbdb;
  color: #80951e;
  padding: 4px 7px;
  font-size: 11px;
  font-weight: 650;
}
.shipment-status[data-status='Shipping'] {
  background: #ddf8fc;
  color: #258797;
}
.shipment-status[data-status='Delayed'] {
  background: #fff0ed;
  color: #cb5032;
}
.shipment-stops {
  display: grid;
  gap: 19px;
  margin-left: 12px;
}
.shipment-stops > span {
  position: relative;
  gap: 18px;
}
.shipment-stops > span:first-child:after {
  content: '';
  position: absolute;
  left: 7px;
  top: 26px;
  height: 35px;
  border-left: 1px dashed var(--muted);
}
.shipment-stops svg {
  color: var(--muted);
}
.records-agenda .widget-row {
  border: 0;
  min-height: 70px;
  margin-bottom: 19px;
  padding: 0;
  gap: 13px;
}
.records-agenda .widget-row:last-child {
  margin: 0;
}
.agenda-stripe {
  align-self: stretch;
  width: 4px;
  border-radius: 6px;
  flex: none;
}
.records-agenda .record-copy strong {
  font-size: 19px;
}
.records-agenda .record-copy small {
  color: var(--muted);
  font-size: 12px;
}
.records-fleet .widget-row {
  padding: 15px 0;
}
.fleet-add {
  display: block;
  width: 100%;
  text-align: center;
  padding: 8px;
  border: 1px dashed var(--border);
  border-radius: 7px;
  color: var(--muted);
  font-weight: 650;
}
</style>
