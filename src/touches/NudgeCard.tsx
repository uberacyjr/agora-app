import { Button } from '../ui/Button'
import { useWorld } from '../world/store'
import styles from './NudgeCard.module.css'
import { NUDGES, useNudges } from './nudges'

export function NudgeCard() {
  const id = useNudges((s) => s.nudge)
  const dismiss = useNudges((s) => s.dismiss)
  const updateProfile = useWorld((s) => s.updateProfile)
  const nudge = id && NUDGES[id]
  return (
    <div role="status">
      {nudge && (
        <div key={id} className={styles.card}>
          <p>
            <span aria-hidden="true">{nudge.emoji}</span> {nudge.message}
          </p>
          <div className={styles.actions}>
            {/* Walking there also closes the nudge, see startNudges. */}
            <Button size="sm" onClick={() => updateProfile({ zone: nudge.zone })}>
              {nudge.action}
            </Button>
            <Button size="sm" variant="ghost" onClick={dismiss}>
              Not now
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
