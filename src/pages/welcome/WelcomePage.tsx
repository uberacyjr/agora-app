import { useState, type FormEvent } from 'react'
import { Avatar } from '../../ui/Avatar'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { AVATAR_COLORS, AVATAR_FACES } from '../../world/catalog'
import { COMPANY_NAME } from '../../world/company'
import { PEOPLE } from '../../world/data/people'
import { useWorld } from '../../world/store'
import { CityPicker } from './CityPicker'
import { problemWith, STEPS, type Draft, type Step } from './onboarding'
import styles from './WelcomePage.module.css'

const AVATARS = (
  [
    [1, 'Person with short hair'],
    [4, 'Woman with dark hair'],
    [5, 'Man with short hair'],
    [15, 'Woman with a headscarf'],
    [8, 'Woman with curly hair'],
    [7, 'Man with short dark hair'],
    [17, 'Woman with blond hair'],
    [14, 'Person with a beard'],
    [12, 'Woman with white hair'],
    [16, 'Person with a turban'],
    [11, 'Man with red hair'],
    [2, 'Person with short dark hair'],
  ] as const
).map(([face, label], i) => ({
  label,
  spec: { face: AVATAR_FACES[face], color: AVATAR_COLORS[i % AVATAR_COLORS.length] },
}))

const HINTS: Record<Step, string> = {
  name: 'The name your coworkers use for you is perfect.',
  avatar: 'This is how coworkers will see you beside the causes you support.',
  city: 'So you can find the causes near you.',
}

export function WelcomePage() {
  const setProfile = useWorld((s) => s.setProfile)
  /** Index in STEPS; -1 is the opening screen. */
  const [stepIndex, setStepIndex] = useState(-1)
  const [message, setMessage] = useState<string | null>(null)
  const [draft, setDraft] = useState<Draft>({
    name: '',
    avatar: AVATARS[0].spec,
    cityQuery: '',
    cityId: null,
  })

  if (stepIndex < 0) return <Intro onStart={() => setStepIndex(0)} />

  const step = STEPS[stepIndex]
  const isLast = stepIndex === STEPS.length - 1
  const name = draft.name.trim()
  const titles: Record<Step, string> = {
    name: 'What should we call you?',
    avatar: `Lovely to meet you, ${name}. Which one feels like you?`,
    city: 'Where in the world are you?',
  }

  const update = (changes: Partial<Draft>) => {
    setDraft({ ...draft, ...changes })
    setMessage(null)
  }

  const goTo = (index: number) => {
    setMessage(null)
    setStepIndex(index)
  }

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const problem = problemWith(step, draft)
    if (problem) {
      setMessage(problem)
      e.currentTarget.querySelector<HTMLElement>('input, select')?.focus()
    } else if (isLast) {
      // With a profile stored, the /welcome route sends the visitor to /causes.
      setProfile({ name, avatar: draft.avatar, cityId: draft.cityId! })
    } else {
      goTo(stepIndex + 1)
    }
  }

  const describedBy = 'step-hint step-message'

  return (
    <main className={styles.page}>
      <div className={styles.progress}>
        <span>
          Step {stepIndex + 1} of {STEPS.length}
        </span>
        <span className={styles.dots} aria-hidden="true">
          {STEPS.map((s, i) => (
            <span key={s} className={i <= stepIndex ? `${styles.dot} ${styles.dotDone}` : styles.dot} />
          ))}
        </span>
      </div>
      <Card>
        {/* Keyed by step so each one mounts fresh and autoFocus lands on its first field. */}
        <form key={step} className={styles.form} onSubmit={onSubmit} noValidate>
          <h1 id="step-title" className={styles.title}>
            {titles[step]}
          </h1>
          <p id="step-hint" className={styles.hint}>
            {HINTS[step]}
          </p>

          {step === 'name' && (
            <input
              className={styles.input}
              aria-labelledby="step-title"
              aria-describedby={describedBy}
              aria-invalid={message !== null}
              autoComplete="name"
              autoFocus
              value={draft.name}
              onChange={(e) => update({ name: e.target.value })}
            />
          )}

          {step === 'avatar' && (
            <div role="radiogroup" aria-labelledby="step-title" aria-describedby="step-hint" className={styles.avatars}>
              {AVATARS.map(({ label, spec }) => (
                <label key={spec.face} className={styles.option}>
                  <input
                    type="radio"
                    name="avatar"
                    autoFocus={spec.face === draft.avatar.face}
                    checked={spec.face === draft.avatar.face}
                    onChange={() => update({ avatar: spec })}
                  />
                  <Avatar avatar={spec} name={label} size="lg" />
                </label>
              ))}
            </div>
          )}

          {step === 'city' && (
            <CityPicker
              query={draft.cityQuery}
              cityId={draft.cityId}
              invalid={message !== null}
              onChange={(cityQuery, cityId) => update({ cityQuery, cityId })}
            />
          )}

          <p id="step-message" role="alert" className={styles.message}>
            {message}
          </p>
          <div className={styles.actions}>
            <Button variant="ghost" onClick={() => goTo(stepIndex - 1)}>
              Back
            </Button>
            <Button type="submit">{isLast ? 'See the causes' : 'Continue'}</Button>
          </div>
        </form>
      </Card>
    </main>
  )
}

function Intro({ onStart }: { onStart: () => void }) {
  const [a, b, c, d] = PEOPLE
  return (
    <main className={`${styles.page} ${styles.intro}`}>
      {/* A colonnade with coworkers under its arches; the lit one in the middle is waiting for the visitor. */}
      <div className={styles.arcade} aria-hidden="true">
        {[a, b, null, c, d].map((person) => (
          <div key={person?.id ?? 'you'} className={person ? styles.arch : `${styles.arch} ${styles.litArch}`}>
            {person && <Avatar avatar={person.avatar} name={person.name} size="lg" />}
          </div>
        ))}
      </div>
      <p className={styles.brand}>Agora</p>
      <h1>Give back, together</h1>
      <p className={styles.lead}>
        Agora is where {COMPANY_NAME} supports ONGs and nonprofits that help vulnerable people. Find a cause that needs
        a hand and support it, or propose one for an institution you know, and watch the World Map light up where we give
        back.
      </p>
      <Button autoFocus onClick={onStart}>
        Find a cause
      </Button>
    </main>
  )
}
