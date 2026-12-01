import type { SweetAlertOptions } from 'sweetalert2'
import { createAlertOwner } from '../../components/ownedAlert'

const rules: Record<string,string[]> = {
  kt_customers_export_modal: ['date'],
  kt_subscriptions_export_modal: ['date'],
  kt_modal_add_address: ['name', 'country', 'address1', 'city', 'state', 'postcode'],
  kt_modal_update_address: ['name', 'country', 'address1', 'city', 'state', 'postcode'],
  kt_modal_add_customer: ['name', 'email', 'first-name', 'last-name', 'country', 'address1', 'city', 'state', 'postcode'],
  kt_modal_add_one_time_password: ['otp_mobile_number', 'otp_confirm_password'],
  kt_modal_add_payment: ['invoice', 'status', 'amount'],
  kt_modal_add_permission: ['permission_name'],
  kt_modal_add_product: [],
  kt_modal_add_role: ['role_name'],
  kt_modal_add_schedule: ['event_datetime', 'event_name', 'event_org', 'event_invitees'],
  kt_modal_add_task: ['task_duedate', 'task_name', 'task_status'],
  kt_modal_add_user: ['user_name', 'user_email'],
  kt_modal_adjust_balance: ['adjustment', 'amount'],
  kt_modal_export_users: ['format'],
  kt_modal_new_ticket: ['subject','user','due_date','description'],
  kt_modal_update_customer: [],
  kt_modal_update_details: [],
  kt_modal_update_email: ['profile_email'],
  kt_modal_update_password: ['current_password','new_password','confirm_password'],
  kt_modal_update_permission: ['permission_name'],
  kt_modal_update_phone: ['profile_phone'],
  kt_modal_update_role: [],
}
export function usesFeedback(id: string) { return Object.hasOwn(rules, id) }
export function headerCloseAction(id: string, userRolePicker: boolean): 'dismiss' | 'close' | 'cancel' {
  if (userRolePicker) return 'cancel'
  if (['kt_modal_add_auth_app', 'kt_modal_add_one_time_password', 'kt_modal_add_permission',
    'kt_modal_update_permission', 'kt_modal_add_role', 'kt_modal_update_role'].includes(id)) return 'close'
  if (id === 'kt_modal_add_product' || id === 'kt_modal_new_ticket' || !usesFeedback(id)) return 'dismiss'
  return 'cancel'
}
export function validForm(form: HTMLFormElement, id: string) {
  const required = rules[id] || []
  let valid = true
  for (const control of form.elements) {
    if (!(control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement || control instanceof HTMLSelectElement)) continue
    if (required.includes(control.name)) control.required = true
    const missing = required.includes(control.name) && !control.value.trim()
    const notificationsMissing = id === 'kt_modal_new_ticket' && control.name === 'notify_email' &&
      !form.querySelector('input[name^="notify_"]:checked')
    const passwordMismatch = id === 'kt_modal_update_password' && control.name === 'confirm_password' &&
      control.value !== form.querySelector<HTMLInputElement>('[name="new_password"]')?.value
    const invalid = !control.validity.valid || missing || notificationsMissing || passwordMismatch
    if (invalid) valid = false
    control.setAttribute('aria-invalid', String(invalid))
  }
  return valid
}
export function createDialogFeedback(host = 'dialog.app-modal[open]') {
  const owner = createAlertOwner()
  function fire(options: SweetAlertOptions) {
    return owner.dialog({
      ...options, target: document.querySelector<HTMLElement>(host) || document.body,
      customClass: { container: 'app-alert-layer', popup: 'app-alert', confirmButton: 'button u-btn-primary', cancelButton: 'button u-btn-light' },
      buttonsStyling: false, heightAuto: false, returnFocus: true, allowOutsideClick: false,
    })
  }
  async function acknowledge(text: string, icon: 'success' | 'error') {
    return (await fire({ text, icon, confirmButtonText: 'Ok, got it!' })).isConfirmed
  }
  async function confirmChange(text: string, confirmButtonText: string) {
    return (await fire({ text, icon:'warning', showCancelButton:true, confirmButtonText, cancelButtonText:'No, return' })).isConfirmed
  }
  async function confirmFormCancel() {
    if (await confirmChange('Are you sure you would like to cancel?', 'Yes, cancel it!')) return true
    if (owner.active) await acknowledge('Your form has not been cancelled!.', 'error')
    return false
  }
  return { owner, acknowledge, confirmChange, confirmFormCancel }
}
