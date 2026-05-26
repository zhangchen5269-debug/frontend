import { useToastStore } from '@/store/useToastStore'
import type { Notification } from '@/types'

type ToastType = 'success' | 'error' | 'warning' | 'info'

interface ToastOptions {
  title: string
  message?: string
  duration?: number
}

export function useToast() {
  const { addToast, removeToast, clearToasts } = useToastStore()

  const toast = {
    success: (options: ToastOptions) => {
      addToast({ type: 'success', ...options })
    },
    error: (options: ToastOptions) => {
      addToast({ type: 'error', ...options })
    },
    warning: (options: ToastOptions) => {
      addToast({ type: 'warning', ...options })
    },
    info: (options: ToastOptions) => {
      addToast({ type: 'info', ...options })
    },
    custom: (notification: Omit<Notification, 'id'>) => {
      addToast(notification)
    },
  }

  return {
    toast,
    dismiss: removeToast,
    dismissAll: clearToasts,
  }
}
