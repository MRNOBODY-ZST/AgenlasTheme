<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { X } from '@lucide/vue'
import DialogAuthenticator from './DialogAuthenticator.vue'

const props = defineProps<{ title: string; modalId: string; actions?: boolean; userRolePicker?: boolean }>()
const emit = defineEmits<{ close: []; dismiss: []; discard: []; submit: [HTMLFormElement | null] }>()
const element = ref<HTMLDialogElement>()
const layout = computed(() => {
  switch (props.modalId) {
    case 'kt_modal_new_ticket':
    case 'kt_modal_new_target': return 'centered-form'
    case 'kt_modal_view_users':
    case 'kt_modal_users_search':
    case 'kt_modal_customer_search':
    case 'kt_modal_invite_friends': return 'people'
    case 'kt_modal_add_customer':
    case 'kt_modal_update_customer':
    case 'kt_modal_add_address':
    case 'kt_modal_update_address':
    case 'kt_modal_update_details':
    case 'kt_modal_add_product': return 'footer-form'
    case 'kt_modal_add_role': return 'roles'
    case 'kt_modal_update_role': return props.userRolePicker ? 'standard' : 'roles'
    case 'kt_modal_add_user': return 'user'
    default: return 'standard'
  }
})
const bodyTitle = computed(() => ['people','centered-form'].includes(layout.value))
const wide = computed(() => props.modalId === 'kt_modal_new_ticket' || layout.value === 'roles')
const topAligned = computed(() => ['kt_modal_view_users','kt_modal_invite_friends','kt_modal_add_payment'].includes(props.modalId))
onMounted(() => {
  element.value?.showModal()
  element.value?.focus({ preventScroll: true })
})
onBeforeUnmount(() => element.value?.close())
</script>

<template>
  <Teleport to="body">
    <dialog ref="element" tabindex="-1" class="app-modal app-view" :class="[layout, { wide, 'top-aligned': topAligned }]" :data-modal-id="modalId" :aria-label="title"
      @cancel.prevent="!element?.querySelector('.app-alert-layer') && emit('dismiss')" @click.self="emit('dismiss')">
      <div class="app-modal-frame" @click.self="emit('dismiss')">
        <div class="app-modal-surface">
          <header class="app-modal-header" :class="{ quiet: bodyTitle }">
            <h2 v-if="!bodyTitle">{{ title }}</h2>
            <button type="button" class="app-modal-close" aria-label="Close" @click="emit('close')"><X /></button>
          </header>
          <form v-if="layout === 'footer-form'" novalidate @submit.prevent="emit('submit', $event.currentTarget as HTMLFormElement)">
            <div class="app-modal-body"><slot /></div>
            <footer class="app-modal-footer">
              <button type="button" class="button u-btn-light" @click="emit('discard')">Discard</button>
              <button type="submit" class="button u-btn-primary">Submit</button>
            </footer>
          </form>
          <div v-else class="app-modal-body">
            <DialogAuthenticator v-if="modalId === 'kt_modal_add_auth_app'" />
            <slot v-else />
            <footer v-if="actions && modalId !== 'kt_modal_add_auth_app'" class="app-modal-footer">
              <button type="button" class="button u-btn-light" @click="emit('discard')">Discard</button>
              <button type="button" class="button u-btn-primary" @click="emit('submit', element?.querySelector('form') ?? null)">Submit</button>
            </footer>
          </div>
        </div>
      </div>
    </dialog>
  </Teleport>
</template>
