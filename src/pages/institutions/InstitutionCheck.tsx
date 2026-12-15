import { Button } from '../../ui/Button'
import { VerificationMark } from '../../ui/VerificationBadge'
import { checkSteps, type Check } from './useInstitutionCheck'
import styles from './InstitutionCheck.module.css'

/** The check's steps, then its result: what is doubtful and why, with a one-click fix when the check knows the value. */
export function InstitutionCheck({
  check,
  name,
  city,
  onFix,
}: {
  check: Check
  name: string
  city: string
  onFix: (what: string, value: string) => void
}) {
  const { verification } = check
  const flagged = verification?.checks.filter((c) => c.result !== 'ok') ?? []
  return (
    <section className={styles.check} aria-label="Check of the institution">
      <p className={styles.simulated}>
        In this preview the check is simulated: it applies a few rules to what you typed. Agora will confirm institutions in
        public registries.
      </p>
      <ol className={styles.steps}>
        {checkSteps(name, city)
          .slice(0, check.step)
          .map((text, i) => (
            <li key={text}>
              <span aria-hidden="true">{verification || i < check.step - 1 ? '✓' : '…'}</span> {text}
            </li>
          ))}
      </ol>
      <div role="status">
        {verification && (
          <>
            <p>
              <VerificationMark status={verification.status} />{' '}
              {verification.status === 'verified'
                ? 'Everything checked out.'
                : 'Fix what is marked, or go on as it is: it will show this mark.'}
            </p>
            {flagged.length > 0 && (
              <ul className={styles.flagged}>
                {flagged.map((c) => (
                  <li key={c.what}>
                    <strong>{c.what[0].toUpperCase() + c.what.slice(1)}</strong>: {c.reason}
                    {c.found && (
                      <span className={styles.fix}>
                        Suggested: {c.found}
                        <Button variant="secondary" size="sm" onClick={() => onFix(c.what, c.found!)}>
                          Use this
                        </Button>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </section>
  )
}
