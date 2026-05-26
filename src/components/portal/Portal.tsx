import { createPortal } from 'react-dom'
import { useEffect, useState, type ReactNode } from 'react'

interface PortalProps {
  children: ReactNode
  containerId?: string
}

/**
 * Portal component - renders children to a DOM node outside the parent hierarchy
 * Perfect for modals, toasts, and other overlay components
 */
export function Portal({ children, containerId = 'portal-root' }: PortalProps) {
  const [container, setContainer] = useState<HTMLElement | null>(null)

  useEffect(() => {
    // Find or create the portal container
    let portalContainer = document.getElementById(containerId)
    
    if (!portalContainer) {
      portalContainer = document.createElement('div')
      portalContainer.id = containerId
      document.body.appendChild(portalContainer)
    }

    setContainer(portalContainer)

    // Cleanup - only remove if we created it
    return () => {
      const currentContainer = document.getElementById(containerId)
      if (currentContainer && !currentContainer.childNodes.length) {
        currentContainer.remove()
      }
    }
  }, [containerId])

  if (!container) return null

  return createPortal(children, container)
}

/**
 * Modal Portal - specifically for modal layers
 */
export function ModalPortal({ children }: { children: ReactNode }) {
  return <Portal containerId="modal-root">{children}</Portal>
}

/**
 * Toast Portal - specifically for toast layers
 */
export function ToastPortal({ children }: { children: ReactNode }) {
  return <Portal containerId="toast-root">{children}</Portal>
}
