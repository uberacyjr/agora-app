import { useWorld } from '../../world/store'
import styles from './WorldPage.module.css'

// Placeholder: the World Map work order replaces this page.
export function WorldPage() {
  const globalCount = useWorld((s) => s.globalCount)
  return (
    <main className={styles.page}>
      <h1>Around the world</h1>
      <p>{globalCount.toLocaleString('en')} coworkers are working right now.</p>
    </main>
  )
}
