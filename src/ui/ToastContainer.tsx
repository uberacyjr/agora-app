import styles from './ToastContainer.module.css'
import { useToasts } from './toast'

export function ToastContainer() {
  const toasts = useToasts((s) => s.toasts)
  return (
    <div className={styles.container} role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={styles.toast}>
          {t.emoji && <span aria-hidden="true">{t.emoji}</span>}
          {t.message}
        </div>
      ))}
    </div>
  )
}
