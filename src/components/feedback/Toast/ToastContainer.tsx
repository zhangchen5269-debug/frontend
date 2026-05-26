import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useToastStore } from '@/store/useToastStore'
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Z_INDEX, ANIMATION, prefersReducedMotion } from '@/lib/design-system'
import { ToastPortal } from '@/components/portal'
import type { Notification } from '@/types'

const toastIcons = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
}

const toastStyles = {
  success: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',
  error: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',
  warning: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800',
  info: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800',
}

const toastIconColors = {
  success: 'text-green-500 dark:text-green-400',
  error: 'text-red-500 dark:text-red-400',
  warning: 'text-yellow-500 dark:text-yellow-400',
  info: 'text-blue-500 dark:text-blue-400',
}

const toastTextColors = {
  success: 'text-green-800 dark:text-green-200',
  error: 'text-red-800 dark:text-red-200',
  warning: 'text-yellow-800 dark:text-yellow-200',
  info: 'text-blue-800 dark:text-blue-200',
}

interface ToastItemProps {
  toast: Notification
  onClose: () => void
}

function ToastItem({ toast, onClose }: ToastItemProps) {
  const Icon = toastIcons[toast.type]
  const shouldAnimate = !prefersReducedMotion()
  const transitionDuration = shouldAnimate ? ANIMATION.FAST : 0

  // Auto-remove toast
  useEffect(() => {
    if (!toast.persistent) {
      const timeout = setTimeout(onClose, toast.duration || 5000)
      return () => clearTimeout(timeout)
    }
  }, [toast.duration, toast.persistent, onClose])

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.95 }}
      transition={{ duration: transitionDuration / 1000 }}
      className={cn(
        'flex items-start gap-3 p-4 rounded-lg border shadow-lg backdrop-blur-sm',
        toastStyles[toast.type]
      )}
    >
      <Icon className={cn('h-5 w-5 shrink-0 mt-0.5', toastIconColors[toast.type])} />

      <div className="flex-1 min-w-0">
        <p className={cn('font-medium text-sm', toastTextColors[toast.type])}>
          {toast.title}
        </p>
        {toast.message && (
          <p className={cn('mt-1 text-sm opacity-80', toastTextColors[toast.type])}>
            {toast.message}
          </p>
        )}
      </div>

      <button
        onClick={onClose}
        className={cn(
          'shrink-0 p-1 rounded hover:opacity-70 transition-opacity',
          toastTextColors[toast.type]
        )}
        aria-label="Close"
      >
        <X className="h-4 w-4" />
      </button>
    </motion.div>
  )
}

interface ToastContainerProps {
  position?:
    | 'top-right'
    | 'top-left'
    | 'top-center'
    | 'bottom-right'
    | 'bottom-left'
    | 'bottom-center'
}

const positionClasses = {
  'top-right': 'top-4 right-4',
  'top-left': 'top-4 left-4',
  'top-center': 'top-4 left-1/2 -translate-x-1/2',
  'bottom-right': 'bottom-4 right-4',
  'bottom-left': 'bottom-4 left-4',
  'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2',
}

export function ToastContainer({ position = 'top-right' }: ToastContainerProps) {
  const { toasts, removeToast } = useToastStore()

  return (
    <ToastPortal>
      <div
        className={cn(
          `fixed z-[${Z_INDEX.TOAST}] flex flex-col gap-2 pointer-events-none w-full max-w-sm`,
          positionClasses[position]
        )}
        aria-live="polite"
        aria-label="Notifications"
      >
        <AnimatePresence mode="popLayout">
          {toasts.map((toast) => (
            <div key={toast.id} className="pointer-events-auto">
              <ToastItem toast={toast} onClose={() => removeToast(toast.id)} />
            </div>
          ))}
        </AnimatePresence>
      </div>
    </ToastPortal>
  )
}
