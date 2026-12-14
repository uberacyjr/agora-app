import { NavLink, useLocation } from 'react-router-dom'
import { useNudges } from '../touches/nudges'
import { useWorld } from '../world/store'
import { Button } from './Button'
import { StatusMenu } from './StatusMenu'
import styles from './TopNav.module.css'

const linkClass = ({ isActive }: { isActive: boolean }) => (isActive ? `${styles.link} ${styles.active}` : styles.link)

export function TopNav() {
  // Keeps the query, so `?demo` stays in the URL.
  const { search } = useLocation()
  const me = useWorld((s) => s.me)
  const resetProfile = useWorld((s) => s.resetProfile)
  const muted = useNudges((s) => s.muted)
  const setMuted = useNudges((s) => s.setMuted)
  return (
    <header className={styles.nav}>
      <span className={styles.brand}>Agora</span>
      <nav className={styles.links} aria-label="Main">
        <NavLink to={{ pathname: '/square', search }} className={linkClass}>
          Square
        </NavLink>
        <NavLink to={{ pathname: '/office', search }} className={linkClass}>
          Office
        </NavLink>
        <NavLink to={{ pathname: '/world', search }} className={linkClass}>
          World
        </NavLink>
      </nav>
      {me && (
        <div className={styles.me}>
          <StatusMenu me={me} />
          <span className={styles.name}>{me.name}</span>
          <Button variant="ghost" size="sm" onClick={() => setMuted(!muted)}>
            <span aria-hidden="true">{muted ? '🔕' : '🔔'}</span>{' '}
            <span className={styles.action}>{muted ? 'Unmute nudges' : 'Mute nudges'}</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={resetProfile}>
            <span aria-hidden="true">↺</span> <span className={styles.action}>Start over</span>
          </Button>
        </div>
      )}
    </header>
  )
}
