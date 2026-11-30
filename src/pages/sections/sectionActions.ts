import type { AlertOwner } from '../../components/ownedAlert'

const menuDestinations: Record<string, string> = {
  'New Ticket': 'apps/support-center/overview&modal=kt_modal_new_ticket',
  'New Customer': 'apps/customers/list&modal=kt_modal_add_customer',
  'New Contact': 'apps/contacts/add-contact',
  'Generate Reports': 'apps/ecommerce/reports/sales',
  'Create Invoice': 'apps/invoices/create',
  'Generate Bill': 'apps/invoices/create',
  'Create Payment': 'account/billing',
  'Plans': 'apps/subscriptions/list',
  'Billing': 'account/billing',
  'Statements': 'account/statements',
  'Settings': 'account/settings',
  'Help Page': 'apps/support-center/overview',
}

export function sectionMenuHref(label: string) {
  const route = menuDestinations[label.trim()]
  return route ? '?page=' + route : '#'
}

export async function confirmBillingChange(owner: AlertOwner, host: HTMLElement, subject: 'subscription' | 'card' | 'address') {
  const options = { target:host, buttonsStyling:false, heightAuto:false }
  const text = subject === 'subscription' ? 'Are you sure you would like to cancel your subscription?' : `Are you sure you would like to delete selected ${subject}?`
  const result = await owner.dialog({
    ...options,
    text, icon:'warning', showDenyButton:true, confirmButtonText:'Yes', denyButtonText:'No',
    customClass:{confirmButton:'sc-action sc-button-primary', denyButton:'sc-action sc-button-light-danger'},
  })
  if (!result.isConfirmed) return false
  const acknowledgement = await owner.dialog({
    ...options,
    text: subject === 'subscription' ? 'Your subscription has been canceled.' : `Your selected ${subject} has been successfully deleted.`,
    icon:'success', confirmButtonText:'Ok', customClass:{confirmButton:'sc-action sc-button-light-primary'},
  })
  return acknowledgement.isConfirmed
}

export function downloadSectionTable(table: HTMLTableElement, row?: HTMLTableRowElement) {
  const records = row ? [...Array.from(table.tHead?.rows ?? []), row] : Array.from(table.rows)
  const csv = records.map(record => Array.from(record.cells)
    .filter(cell => !cell.querySelector('button'))
    .map(cell => {
      const text = cell.innerText.trim().replace(/\s+/g, ' ')
      return '"' + (/^[=+@-]/.test(text) ? "'" : '') + text.replaceAll('"', '""') + '"'
    }).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type:'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = (row ? 'statement' : 'activity-report') + '.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
