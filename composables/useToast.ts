import { ref } from 'vue'

export interface Toast {
  id: number
  message: string
  type: 'success' | 'error' | 'info' | 'warning'
  duration: number
}

const toasts = ref<Toast[]>([])
let toastId = 0

export const useToast = () => {
  const show = (message: string, type: Toast['type'] = 'info', duration: number = 3000) => {
    const id = ++toastId
    const toast: Toast = {
      id,
      message,
      type,
      duration
    }
    
    toasts.value.push(toast)
    
    // 自動的に削除
    setTimeout(() => {
      remove(id)
    }, duration)
    
    return id
  }
  
  const remove = (id: number) => {
    const index = toasts.value.findIndex(t => t.id === id)
    if (index > -1) {
      toasts.value.splice(index, 1)
    }
  }
  
  const success = (message: string, duration?: number) => {
    return show(message, 'success', duration)
  }
  
  const error = (message: string, duration?: number) => {
    return show(message, 'error', duration)
  }
  
  const info = (message: string, duration?: number) => {
    return show(message, 'info', duration)
  }
  
  const warning = (message: string, duration?: number) => {
    return show(message, 'warning', duration)
  }
  
  return {
    toasts,
    show,
    remove,
    success,
    error,
    info,
    warning
  }
}

