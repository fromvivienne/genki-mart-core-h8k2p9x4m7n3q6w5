// composables/useConfirm.ts
import { ref } from 'vue'

interface ConfirmDialog {
  id: number
  title: string
  message: string
  confirmText: string
  cancelText: string
  type: 'danger' | 'warning' | 'info'
  resolve: (value: boolean) => void
}

const dialogs = ref<ConfirmDialog[]>([])
let dialogId = 0

export const useConfirm = () => {
  const confirm = (
    message: string,
    title: string = '確認',
    options: {
      confirmText?: string
      cancelText?: string
      type?: 'danger' | 'warning' | 'info'
    } = {}
  ): Promise<boolean> => {
    return new Promise((resolve) => {
      const id = dialogId++
      dialogs.value.push({
        id,
        title,
        message,
        confirmText: options.confirmText || '確認',
        cancelText: options.cancelText || 'キャンセル',
        type: options.type || 'danger',
        resolve,
      })
    })
  }

  const respond = (id: number, confirmed: boolean) => {
    const dialog = dialogs.value.find(d => d.id === id)
    if (dialog) {
      dialog.resolve(confirmed)
      dialogs.value = dialogs.value.filter(d => d.id !== id)
    }
  }

  return {
    dialogs,
    confirm,
    respond,
  }
}

