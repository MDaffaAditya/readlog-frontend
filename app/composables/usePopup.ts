import { ref } from 'vue'

type PopupType = 'success' | 'error' | 'confirm'

const show = ref(false)
const message = ref('')
const type = ref<PopupType>('success')
const confirmAction = ref<null | (() => void)>(null)

const open = (
  msg: string,
  popupType: PopupType = 'success',
  onConfirm?: () => void
) => {
  message.value = msg
  type.value = popupType
  confirmAction.value = onConfirm || null
  show.value = true
}

const close = () => {
  show.value = false
  confirmAction.value = null
}

export const usePopup = () => ({
  show,
  message,
  type,
  open,
  confirmAction,
  close
})
