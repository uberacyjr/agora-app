import styles from './Chip.module.css'

interface ChipProps {
  label: string
  emoji?: string
  selected?: boolean
  /** Makes the chip a toggle button. */
  onClick?: () => void
}

export function Chip({ label, emoji, selected = false, onClick }: ChipProps) {
  const className = [styles.chip, selected && styles.selected, onClick && styles.clickable].filter(Boolean).join(' ')
  const content = (
    <>
      {emoji && <span aria-hidden="true">{emoji}</span>}
      {label}
    </>
  )
  return onClick ? (
    <button type="button" className={className} aria-pressed={selected} onClick={onClick}>
      {content}
    </button>
  ) : (
    <span className={className}>{content}</span>
  )
}
