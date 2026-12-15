import { NavLink, useLocation } from 'react-router-dom'
import { useWorld } from '../world/store'
import { Button } from './Button'
import styles from './TopNav.module.css'

const linkClass = ({ isActive }: { isActive: boolean }) => (isActive ? `${styles.link} ${styles.active}` : styles.link)

export function TopNav() {
  // Keeps the query, so `?demo` stays in the URL.
  const { search } = useLocation()
  const me = useWorld((s) => s.me)
  const resetProfile = useWorld((s) => s.resetProfile)
  return (
    <header className={styles.nav}>
      <span className={styles.brand}>Agora</span>
      <nav className={styles.links} aria-label="Main">
        <NavLink to={{ pathname: '/square', search }} className={linkClass}>
          Square
        </NavLink>
        <NavLink to={{ pathname: '/institutions', search }} className={linkClass}>
          Institutions
        </NavLink>
        <NavLink to={{ pathname: '/world', search }} className={linkClass}>
          World
        </NavLink>
      </nav>
      {me && (
        <div className={styles.me}>
          <span className={styles.name}>{me.name}</span>
          <Button variant="ghost" size="sm" onClick={resetProfile}>
            <span aria-hidden="true">↺</span> <span className={styles.action}>Start over</span>
          </Button>
        </div>
      )}
    </header>
  )
}
