import { Ticker } from '../../touches/Ticker'
import { HELP_KINDS } from '../../world/catalog'
import { useWorld } from '../../world/store'
import styles from './SquarePage.module.css'

export function SquarePage() {
  const causes = useWorld((s) => s.causes)
  const institutions = useWorld((s) => s.institutions)
  const cities = useWorld((s) => s.cities)
  const open = causes.filter((c) => c.state !== 'done')

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1>The Agora Square</h1>
        <p>
          {open.length} {open.length === 1 ? 'cause needs' : 'causes need'} the company’s help.
        </p>
      </header>
      <Ticker />
      <ul className={styles.causes}>
        {open.map((cause) => {
          const kind = HELP_KINDS.find((k) => k.id === cause.kind)!
          return (
            <li key={cause.id}>
              <strong>{cause.title}</strong>
              <span>
                {institutions.find((i) => i.id === cause.institutionId)!.name} ·{' '}
                {cause.cityId ? cities.find((c) => c.id === cause.cityId)!.name : 'Remote'} · {cause.date}
              </span>
              <span>
                {kind.emoji} {kind.label} · {cause.supporters.length} of {cause.needed} people
                {cause.state === 'full' && ' · Full'}
              </span>
            </li>
          )
        })}
      </ul>
    </main>
  )
}
