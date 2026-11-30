import type { SweetAlertOptions, SweetAlertResult } from 'sweetalert2'

export interface AlertOwner {
  readonly active: boolean
  dialog(options: SweetAlertOptions): Promise<SweetAlertResult>
  close(): void
}

const dismissed: SweetAlertResult = { isConfirmed: false, isDenied: false, isDismissed: true }

export function createAlertOwner(): AlertOwner {
  let active = true
  let dismissPopup: (() => void) | undefined

  return {
    get active() { return active },
    async dialog(options) {
      if (!active) return dismissed
      const { default: Swal } = await import('sweetalert2')
      if (!active) return dismissed
      const response = Swal.fire(options)
      const popup = Swal.getPopup()
      dismissPopup = () => {
        if (!popup || Swal.getPopup() !== popup) return
        Swal.close()
        // Route changes remove the host before its closing animation can finish.
        // Let SweetAlert restore body scrolling, focus handling and aria-hidden first.
        if (popup.isConnected) popup.dispatchEvent(new Event('animationend'))
      }
      const result = await response
      return active ? result : dismissed
    },
    close() {
      active = false
      dismissPopup?.()
      dismissPopup = undefined
    },
  }
}
