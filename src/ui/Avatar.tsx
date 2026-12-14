import type { AvatarSpec } from '../world/types'
import styles from './Avatar.module.css'

interface AvatarProps {
  avatar: AvatarSpec
  /** Used as the accessible label. */
  name: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

export function Avatar({ avatar, name, size = 'md' }: AvatarProps) {
  return (
    <span
      role="img"
      aria-label={name}
      title={name}
      className={`${styles.avatar} ${styles[size]}`}
      style={{ background: avatar.color }}
    >
      <span aria-hidden="true">{avatar.face}</span>
    </span>
  )
}
