import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { STATUSES } from '../world/catalog'
import { statusOf } from '../world/status'
import { ME, useWorld } from '../world/store'
import type { MyProfile } from '../world/types'
import { Avatar } from './Avatar'
import styles from './StatusMenu.module.css'

/** My avatar with my status on it; opens the menu that changes the status. */
export function StatusMenu({ me }: { me: MyProfile }) {
  const setStatus = useWorld((s) => s.setStatus)
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const current = statusOf(me.status)

  useEffect(() => {
    if (open) menuRef.current!.querySelector<HTMLElement>('[aria-checked="true"]')!.focus()
  }, [open])

  const close = () => {
    buttonRef.current!.focus()
    setOpen(false)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (!open) return
    if (e.key === 'Escape') {
      // Only the menu closes, not the map's city panel too.
      e.stopPropagation()
      close()
      return
    }
    const items = [...menuRef.current!.querySelectorAll('button')]
    const at = items.indexOf(document.activeElement as HTMLButtonElement)
    const to = {
      ArrowDown: (at + 1) % items.length,
      ArrowUp: at > 0 ? at - 1 : items.length - 1,
      Home: 0,
      End: items.length - 1,
    }[e.key]
    if (to === undefined) return
    e.preventDefault()
    items[to].focus()
  }

  return (
    <div
      className={styles.wrapper}
      // Safari doesn't focus a clicked button; this keeps the focus in here, so the menu stays until the click.
      tabIndex={-1}
      onKeyDown={onKeyDown}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className={styles.button}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Your status: ${current.label}. Change it`}
        onClick={() => setOpen(!open)}
      >
        <Avatar avatar={me.avatar} name={me.name} size="sm" />
        <span className={styles.badge}>{current.emoji}</span>
      </button>
      {open && (
        <div ref={menuRef} className={styles.menu} role="menu" aria-label="Your status">
          {STATUSES.map((s) => (
            <button
              key={s.id}
              type="button"
              role="menuitemradio"
              aria-checked={s.id === me.status}
              tabIndex={-1}
              className={styles.item}
              onClick={() => {
                setStatus(ME, s.id)
                close()
              }}
            >
              <span aria-hidden="true">{s.emoji}</span>
              <span>
                <strong>{s.label}</strong>
                <span className={styles.meaning}>{s.description}</span>
              </span>
              <span className={styles.check} aria-hidden="true">
                {s.id === me.status && '✓'}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
