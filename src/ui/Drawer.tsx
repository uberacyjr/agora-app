import { useEffect, useRef, type ReactNode } from 'react'
import styles from './Drawer.module.css'

interface DrawerProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
}

/** Side panel sliding in from the right; Escape or the backdrop closes it. Keeps the focus inside while open. */
export function Drawer({ open, onClose, title, children }: DrawerProps) {
  const drawerRef = useRef<HTMLElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const opener = document.activeElement as HTMLElement | null
    closeRef.current!.focus()
    return () => opener?.focus()
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key !== 'Tab') return
      // Buttons are the only controls drawers hold. From anywhere outside, Tab comes back in.
      const buttons = [...drawerRef.current!.querySelectorAll('button')]
      const [from, to] = e.shiftKey ? [buttons[0], buttons.at(-1)!] : [buttons.at(-1)!, buttons[0]]
      if (document.activeElement !== from && drawerRef.current!.contains(document.activeElement)) return
      e.preventDefault()
      to.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className={styles.backdrop} onClick={onClose}>
      <aside
        ref={drawerRef}
        className={styles.drawer}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <header className={styles.header}>
          <h3>{title}</h3>
          <button ref={closeRef} type="button" className={styles.close} aria-label="Close" onClick={onClose}>
            ×
          </button>
        </header>
        {children}
      </aside>
    </div>
  )
}
