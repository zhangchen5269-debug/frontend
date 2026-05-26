import { create } from 'zustand'
import type { Toast, ToastStore } from '@/types/toast'

export const useToastStore = create<ToastStore>((set, get) => ({
  toasts: [],

  addToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    const newToast: Toast = { 
      ...toast, 
      id,
      createdAt: Date.now(),
    }

    set((state) => ({
      toasts: [...state.toasts, newToast],
    }))

    const duration = toast.duration ?? 5000
    if (duration > 0) {
      setTimeout(() => {
        get().removeToast(id)
      }, duration)
    }

    return id
  },

  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),

  clearToasts: () => set({ toasts: [] }),
}))

export { useToastStore as default }
