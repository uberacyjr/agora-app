import { NavLink } from 'react-router-dom'
import { useWorld } from '../world/store'
import { Avatar } from './Avatar'
import { Button } from './Button'
import styles from './TopNav.module.css'

const linkClass = ({ isActive }: { isActive: boolean }) => (isActive ? `${styles.link} ${styles.active}` : styles.link)

export function TopNav() {
  const me = useWorld((s) => s.me)
  const resetProfile = useWorld((s) => s.resetProfile)
  return (
    <header className={styles.nav}>
      <span className={styles.brand}>Agora</span>
      <nav className={styles.links} aria-label="Main">
        <NavLink to="/square" className={linkClass}>
          Square
        </NavLink>
        <NavLink to="/world" className={linkClass}>
          World
        </NavLink>
      </nav>
      {me && (
        <div className={styles.me}>
          <Avatar avatar={me.avatar} name={me.name} size="sm" />
          <span>{me.name}</span>
          <Button variant="ghost" size="sm" onClick={resetProfile}>
            Start over
          </Button>
        </div>
      )}
    </header>
  )
}
