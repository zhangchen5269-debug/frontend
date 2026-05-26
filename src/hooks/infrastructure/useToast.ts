import { useToastStore } from '@/store/useToastStore'
import type { ToastOptions } from '@/types/toast'

export function useToast() {
  const { addToast, removeToast, clearToasts } = useToastStore()

  const toast = {
    success: (options: ToastOptions) => {
      return addToast({ type: 'success', ...options })
    },
    error: (options: ToastOptions) => {
      return addToast({ type: 'error', ...options })
    },
    warning: (options: ToastOptions) => {
      return addToast({ type: 'warning', ...options })
    },
    info: (options: ToastOptions) => {
      return addToast({ type: 'info', ...options })
    },
  }

  return {
    toast,
    dismiss: removeToast,
    dismissAll: clearToasts,
  }
}
