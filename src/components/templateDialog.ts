import { nextTick, shallowRef } from 'vue'

export type DialogValues = Record<string, FormDataEntryValue | FormDataEntryValue[]>
type SubmissionHandler = (values: DialogValues) => void

export const templateDialog = shallowRef<{ name: string; onSubmit?: SubmissionHandler; opener: HTMLElement | null }>()

export function openTemplateDialog(name: string, onSubmit?: SubmissionHandler, focusAfterClose?: HTMLElement | null) {
  const active = document.activeElement
  templateDialog.value = { name, onSubmit, opener: focusAfterClose ?? (active instanceof HTMLElement ? active : null) }
}

export async function dismissTemplateDialog() {
  const opener = templateDialog.value?.opener
  templateDialog.value = undefined
  await nextTick()
  if (opener?.isConnected && opener.getClientRects().length && !document.querySelector('dialog[open]'))
    opener.focus({ preventScroll: true })
}
