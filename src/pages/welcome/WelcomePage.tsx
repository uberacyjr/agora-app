import { useRef, useState, type FormEvent } from 'react'
import { Avatar } from '../../ui/Avatar'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { Chip } from '../../ui/Chip'
import { TenureBadge } from '../../ui/TenureBadge'
import { AVATAR_COLORS, AVATAR_FACES, HOBBIES } from '../../world/catalog'
import { COMPANY_NAME } from '../../world/company'
import { PEOPLE } from '../../world/data/people'
import { useWorld } from '../../world/store'
import type { HobbyId } from '../../world/types'
import { CityPicker } from './CityPicker'
import { MAX_HOBBIES, problemWith, STEPS, type Draft, type Step } from './onboarding'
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

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
const THIS_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: 50 }, (_, i) => THIS_YEAR - i)

const TASK_MAX = 80
const TASK_IDEAS = [
  'Saying hello to everyone',
  'Sketching ideas over a coffee',
  'Untangling a curious little bug',
  'Preparing a workshop with friends',
]

const HINTS: Record<Step, string> = {
  name: 'The name your coworkers use for you is perfect.',
  avatar: 'This is how coworkers will spot you in the square.',
  city: 'It will light up on the map, next to everyone else’s.',
  joined: 'You’ll wear a small badge for the time you’ve shared with us.',
  task: 'A few words, so people know what’s on your mind. You can leave it empty.',
  hobbies: `They help coworkers find what you have in common. Pick up to ${MAX_HOBBIES}, or none at all.`,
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
    month: null,
    year: null,
    task: '',
    hobbies: [],
  })
  const taskInput = useRef<HTMLInputElement>(null)

  if (stepIndex < 0) return <Intro onStart={() => setStepIndex(0)} />

  const step = STEPS[stepIndex]
  const isLast = stepIndex === STEPS.length - 1
  const { month, year } = draft
  const name = draft.name.trim()
  const titles: Record<Step, string> = {
    name: 'What should we call you?',
    avatar: `Lovely to meet you, ${name}. Which one feels like you?`,
    city: 'Where in the world are you?',
    joined: `When did you join ${COMPANY_NAME}?`,
    task: 'What are you working on today?',
    hobbies: 'And what do you love doing?',
  }

  const update = (changes: Partial<Draft>) => {
    const next = { ...draft, ...changes }
    setDraft(next)
    // A future month is answered right away, in place of the badge; the rest waits for Continue.
    setMessage(step === 'joined' && next.month && next.year ? problemWith(step, next) : null)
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
      // With a profile stored, the /welcome route sends the visitor to /square.
      setProfile({
        name,
        avatar: draft.avatar,
        cityId: draft.cityId!,
        task: draft.task.trim(),
        hobbies: draft.hobbies,
        joined: { month: month!, year: year! },
        zone: 'cafe',
      })
    } else {
      goTo(stepIndex + 1)
    }
  }

  const toggleHobby = (id: HobbyId) => {
    if (draft.hobbies.includes(id)) update({ hobbies: draft.hobbies.filter((h) => h !== id) })
    else if (draft.hobbies.length < MAX_HOBBIES) update({ hobbies: [...draft.hobbies, id] })
    else setMessage(`The limit is ${MAX_HOBBIES}. Let one go if you’d like to add another.`)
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

          {step === 'joined' && (
            <>
              <div className={styles.dates}>
                <select
                  className={styles.input}
                  aria-label="Month you joined"
                  aria-describedby={describedBy}
                  aria-invalid={message !== null}
                  autoFocus
                  value={month ?? ''}
                  onChange={(e) => update({ month: Number(e.target.value) })}
                >
                  <option value="" disabled>
                    Month
                  </option>
                  {MONTHS.map((label, i) => (
                    <option key={label} value={i + 1}>
                      {label}
                    </option>
                  ))}
                </select>
                <select
                  className={styles.input}
                  aria-label="Year you joined"
                  aria-describedby={describedBy}
                  aria-invalid={message !== null}
                  value={year ?? ''}
                  onChange={(e) => update({ year: Number(e.target.value) })}
                >
                  <option value="" disabled>
                    Year
                  </option>
                  {YEARS.map((y) => (
                    <option key={y}>{y}</option>
                  ))}
                </select>
              </div>
              <p className={styles.note} role="status">
                {month && year && !problemWith(step, draft) && (
                  <>
                    Your badge: <TenureBadge joined={{ month, year }} />
                  </>
                )}
              </p>
            </>
          )}

          {step === 'task' && (
            <>
              <input
                ref={taskInput}
                className={styles.input}
                aria-labelledby="step-title"
                aria-describedby="step-hint"
                autoComplete="off"
                autoFocus
                maxLength={TASK_MAX}
                value={draft.task}
                onChange={(e) => update({ task: e.target.value })}
              />
              <p className={styles.count}>
                {draft.task.length}/{TASK_MAX}
              </p>
              <div className={styles.chips} role="group" aria-label="A few ideas">
                {TASK_IDEAS.map((idea) => (
                  <Chip
                    key={idea}
                    label={idea}
                    selected={draft.task === idea}
                    onClick={() => {
                      update({ task: idea })
                      taskInput.current?.focus()
                    }}
                  />
                ))}
              </div>
            </>
          )}

          {step === 'hobbies' && (
            <>
              {/* Checkboxes rather than toggle buttons: Space picks and Enter finishes from any of them. */}
              <div className={styles.chips} role="group" aria-labelledby="step-title" aria-describedby={describedBy}>
                {HOBBIES.map((h, i) => (
                  <label key={h.id} className={styles.option}>
                    <input
                      type="checkbox"
                      autoFocus={i === 0}
                      checked={draft.hobbies.includes(h.id)}
                      onChange={() => toggleHobby(h.id)}
                    />
                    <Chip label={h.label} emoji={h.emoji} selected={draft.hobbies.includes(h.id)} />
                  </label>
                ))}
              </div>
              <p className={styles.count}>
                {draft.hobbies.length} of {MAX_HOBBIES} · Space to pick, Enter to step in
              </p>
            </>
          )}

          <p id="step-message" role="alert" className={styles.message}>
            {message}
          </p>
          <div className={styles.actions}>
            <Button variant="ghost" onClick={() => goTo(stepIndex - 1)}>
              Back
            </Button>
            <Button type="submit">{isLast ? 'Enter the square' : 'Continue'}</Button>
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
      <h1>Feel part of something bigger</h1>
      <p className={styles.lead}>
        This is {COMPANY_NAME}’s own square: wherever you are today, your coworkers are right here beside you. There’s a
        place waiting for you.
      </p>
      <Button autoFocus onClick={onStart}>
        Step into the square
      </Button>
    </main>
  )
}
