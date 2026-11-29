<script setup lang="ts">
import { computed, inject, ref, watch } from 'vue'
import { Trash2 } from '@lucide/vue'
import { viewContext } from './context'

interface Line { id: number; name: string; description: string; quantity: string; price: string }
const { fields } = inject(viewContext)!
let nextId = 0
function line(name = '', description = '', quantity = '1', price = '0.00'): Line {
  return { id: ++nextId, name, description, quantity, price }
}
function initialLines(): Line[] {
  try {
    const saved: unknown = JSON.parse(String(fields.invoice_items))
    if (Array.isArray(saved)) return saved.filter(item => item && typeof item === 'object')
      .map(item => line(String(item.name ?? ''), String(item.description ?? ''), String(item.quantity ?? 1), String(item.price ?? '0.00')))
  } catch { /* Earlier drafts stored the first row as individual inputs. */ }
  return [line(String(fields['name[]'] ?? ''), String(fields['description[]'] ?? ''),
    String(fields['quantity[]'] ?? 1), String(fields['price[]'] ?? '0.00'))]
}
const lines = ref(initialLines())
watch(lines, value => { fields.invoice_items = JSON.stringify(value) }, { deep: true })
const amount = (item: Line) => Math.round((Number(item.price) || 0) * (Number(item.quantity) || 0) * 100) / 100
const subtotal = computed(() => lines.value.reduce((sum, item) => sum + amount(item), 0))
const currency = computed(() => {
  const code = String(fields.currnecy || 'USD')
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: /^[A-Z]{3}$/.test(code) ? code : 'USD' })
})
</script>
<template>
  <div class="table-wrap invoice-items u-mb-10" tabindex="0" aria-label="Invoice items">
    <table>
      <colgroup><col class="name-col"><col class="qty-col"><col class="price-col"><col class="total-col"><col class="action-col"></colgroup>
      <thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th><th>Action</th></tr></thead>
      <tbody>
        <tr v-for="(item, i) in lines" :key="item.id">
          <td>
            <input v-model="item.name" class="control u-mb-2" name="name[]" :aria-label="'Item ' + (i + 1) + ' name'" placeholder="Item name">
            <input v-model="item.description" class="control" name="description[]" :aria-label="'Item ' + (i + 1) + ' description'" placeholder="Description">
          </td>
          <td><input v-model="item.quantity" class="control" name="quantity[]" type="number" min="0" step="any" :aria-label="'Item ' + (i + 1) + ' quantity'"></td>
          <td><input v-model="item.price" class="control text-end" name="price[]" inputmode="decimal" :aria-label="'Item ' + (i + 1) + ' price'"></td>
          <td class="line-amount">{{ currency.format(amount(item)) }}</td>
          <td><button type="button" class="button icon-button" :aria-label="'Remove item ' + (i + 1)" @click="lines.splice(i, 1)"><Trash2 :size="17"/></button></td>
        </tr>
        <tr v-if="!lines.length"><td colspan="5" class="empty">No items</td></tr>
      </tbody>
      <tfoot>
        <tr>
          <th><button type="button" @click="lines.push(line())">Add item</button></th>
          <th colspan="2"><div>Subtotal</div><button type="button" title="Coming soon" disabled>Add tax</button><button type="button" title="Coming soon" disabled>Add discount</button></th>
          <th colspan="2">{{ currency.format(subtotal) }}</th>
        </tr>
        <tr><th></th><th colspan="2">Total</th><th colspan="2">{{ currency.format(subtotal) }}</th></tr>
      </tfoot>
    </table>
  </div>
</template>
<style scoped>
.invoice-items { overflow: auto; scrollbar-width: auto; }
.invoice-items table { min-width: 725px; }
.name-col { width: 50%; }
.qty-col { width: 10%; }
.price-col,.total-col { width: 15%; }
.action-col { width: 10%; }
.invoice-items :is(th,td) { vertical-align: top; padding: calc(1.25 * var(--unit)); border-bottom: 1px dashed var(--border); }
.invoice-items tr > :first-child { padding-left: 0; }
.invoice-items tr > :nth-child(2) { padding-left: 0; }
.invoice-items tr > :last-child { padding-right: 0; text-align: right; }
.invoice-items :is(thead,tbody) tr > :nth-child(4) { text-align: right; }
.invoice-items thead th { font-size: calc(.95 * var(--unit)); text-transform: uppercase; }
.invoice-items .line-amount { padding-top: calc(2 * var(--unit)); }
.invoice-items tbody td:first-child { min-width: 300px; }
.invoice-items tbody td:first-child .control { display: block; }
.invoice-items tbody td:nth-child(2),.invoice-items tbody td:nth-child(4) { min-width: 100px; }
.invoice-items tbody td:nth-child(3) { min-width: 150px; }
.invoice-items tbody td:last-child { min-width: 75px; }
.invoice-items .empty { text-align: center; color: var(--muted); }
.invoice-items tfoot th { text-transform: none; white-space: nowrap; font-size: calc(1.075 * var(--unit)); color: var(--text); }
.invoice-items tfoot button { display: block; padding: calc(.25 * var(--unit)) 0; font: inherit; color: var(--focus); }
.invoice-items tfoot button:disabled { color: var(--muted); }
.invoice-items tfoot tr:last-child th { border: 0; font-size: calc(1.25 * var(--unit)); }
</style>
