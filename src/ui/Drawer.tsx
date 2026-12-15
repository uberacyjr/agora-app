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
  const drawerRef = useRef<HTMLDivElement>(null)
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
      // From the last control, or from anywhere outside, Tab comes back in.
      const controls = [
        ...drawerRef.current!.querySelectorAll<HTMLElement>('button, a[href], input, select, textarea'),
      ].filter((el) => !(el as HTMLButtonElement).disabled)
      const [from, to] = e.shiftKey ? [controls[0], controls.at(-1)!] : [controls.at(-1)!, controls[0]]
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
      <div
        ref={drawerRef}
        className={styles.drawer}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <header className={styles.header}>
          <h2>{title}</h2>
          <button ref={closeRef} type="button" className={styles.close} aria-label="Close" onClick={onClose}>
            ×
          </button>
        </header>
        {children}
      </div>
    </div>
  )
}
