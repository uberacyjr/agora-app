import { Button } from '../../ui/Button'
import { Chip } from '../../ui/Chip'
import { HOBBIES } from '../../world/catalog'
import type { HobbyId } from '../../world/types'
import styles from './HobbyHighlight.module.css'
import { hobbyList, hobbyOf } from './square'

interface HobbyHighlightProps {
  mine: HobbyId[]
  chosen: HobbyId | null
  /** People in the square who have the chosen hobby. */
  count: number
  onChoose: (hobby: HobbyId | null) => void
}

export function HobbyHighlight({ mine, chosen, count, onChoose }: HobbyHighlightProps) {
  return (
    <div className={styles.control} role="group" aria-label="Highlight a hobby">
      <div className={styles.row}>
        <span>Who here loves</span>
        {mine.map((id) => (
          <Chip
            key={id}
            label={hobbyOf(id).label}
            emoji={hobbyOf(id).emoji}
            selected={chosen === id}
            onClick={() => onChoose(chosen === id ? null : id)}
          />
        ))}
        <select
          className={styles.select}
          aria-label="Any hobby"
          value={chosen ?? ''}
          onChange={(e) => onChoose((e.target.value as HobbyId) || null)}
        >
          <option value="">Any hobby…</option>
          {HOBBIES.map((h) => (
            <option key={h.id} value={h.id}>
              {h.emoji} {h.label}
            </option>
          ))}
        </select>
      </div>
      <div className={`${styles.row} ${styles.result}`}>
        <strong role="status">
          {chosen &&
            (count === 0
              ? `Nobody here loves ${hobbyList([chosen])} right now`
              : `${count} ${count === 1 ? 'person here loves' : 'people here love'} ${hobbyList([chosen])}`)}
        </strong>
        {chosen && (
          <Button variant="ghost" size="sm" onClick={() => onChoose(null)}>
            Clear
          </Button>
        )}
      </div>
    </div>
  )
}
