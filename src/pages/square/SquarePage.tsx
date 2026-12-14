import { useWorld } from '../../world/store'
import styles from './SquarePage.module.css'

// Placeholder: the Square work order replaces this page.
export function SquarePage() {
  const inSquare = useWorld((s) => s.people.filter((p) => p.inMySquare && p.zone !== 'away').length)
  return (
    <main className={styles.page}>
      <h1>Your square</h1>
      <p>{inSquare} coworkers are in the square right now.</p>
    </main>
  )
}
