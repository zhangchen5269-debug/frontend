export type ToastType = 'success' | 'error' | 'warning' | 'info'

export interface Toast {
  id: string
  type: ToastType
  title: string
  message?: string
  duration?: number
  createdAt: number
}

export interface ToastOptions {
  type?: ToastType
  title: string
  message?: string
  duration?: number
}

export interface ToastState {
  toasts: Toast[]
}

export interface ToastActions {
  addToast: (toast: Omit<Toast, 'id' | 'createdAt'>) => string
  removeToast: (id: string) => void
  clearToasts: () => void
}

export type ToastStore = ToastState & ToastActions
