import { useState, type FormEvent, type ReactNode } from 'react'
import { Button } from '../../ui/Button'
import { HELP_KINDS, HELPED } from '../../world/catalog'
import { useWorld } from '../../world/store'
import type { City, HelpedId, HelpKind } from '../../world/types'
import { EMPTY_DRAFT, exampleDraft, NEW_INSTITUTION, problemsWith, REMOTE, today, type CauseDraft } from './board'
import styles from './ProposeForm.module.css'

type FieldName = keyof CauseDraft

/** The cities the map knows, by continent. */
function CityOptions({ cities }: { cities: City[] }) {
  const continents = [...new Set(cities.map((c) => c.continent))].sort()
  return continents.map((continent) => (
    <optgroup key={continent} label={continent}>
      {cities
        .filter((c) => c.continent === continent)
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}, {c.country}
          </option>
        ))}
    </optgroup>
  ))
}

/** Proposes a cause, with me as its first supporter; `institutionId` comes chosen. */
export function ProposeForm({ institutionId = '', onProposed }: { institutionId?: string; onProposed: (causeId: string) => void }) {
  const institutions = useWorld((s) => s.institutions)
  const cities = useWorld((s) => s.cities)
  const proposeCause = useWorld((s) => s.proposeCause)
  const supportCause = useWorld((s) => s.supportCause)
  const [draft, setDraft] = useState<CauseDraft>({ ...EMPTY_DRAFT, institutionId })
  /** Problems show only once I have tried to propose. */
  const [tried, setTried] = useState(false)
  const todayDate = today()
  const problems = tried ? problemsWith(draft, todayDate) : {}

  const set = (changes: Partial<CauseDraft>) => setDraft({ ...draft, ...changes })
  const a11y = (name: FieldName) => ({
    id: name,
    'aria-invalid': Boolean(problems[name]),
    'aria-describedby': `${name}-error`,
  })
  const field = (name: FieldName, label: ReactNode, control: ReactNode) => (
    <div className={styles.field}>
      <label htmlFor={name}>{label}</label>
      {control}
      <p id={`${name}-error`} className={styles.error}>
        {problems[name]}
      </p>
    </div>
  )

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const found = problemsWith(draft, todayDate)
    const first = Object.keys(found)[0]
    if (first) {
      setTried(true)
      document.getElementById(first)?.focus()
      return
    }
    const id = proposeCause(
      {
        title: draft.title.trim(),
        description: draft.description.trim(),
        cityId: draft.cityId === REMOTE ? null : draft.cityId,
        date: draft.date,
        kind: draft.kind as HelpKind,
        needed: Number(draft.needed),
      },
      draft.institutionId === NEW_INSTITUTION
        ? {
            name: draft.newName.trim(),
            helps: draft.newHelps as HelpedId,
            cityId: draft.newCityId,
            address: draft.newAddress.trim() || undefined,
            state: draft.newState.trim() || undefined,
            phone: draft.newPhone.trim() || undefined,
            email: draft.newEmail.trim() || undefined,
          }
        : draft.institutionId,
    )
    supportCause(id)
    onProposed(id)
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <div className={styles.intro}>
        <p>
          Know an institution that needs hands? Ask the whole company. You’ll be its first supporter.
        </p>
        <p className={styles.sample}>
          The institutions are samples, and what you propose is visible only in your browser.
        </p>
        <Button variant="secondary" size="sm" onClick={() =>
            setDraft(
              exampleDraft(
                todayDate,
                draft.institutionId === NEW_INSTITUTION
                  ? { id: NEW_INSTITUTION, cityId: 'lima' }
                  : institutions.find((i) => i.id === draft.institutionId),
              ),
            )
          }>
          <span aria-hidden="true">✍️</span> Fill in an example
        </Button>
      </div>

      {field(
        'institutionId',
        'Institution',
        <select className={styles.input} {...a11y('institutionId')} value={draft.institutionId} onChange={(e) => set({ institutionId: e.target.value })}>
          <option value="">Choose one…</option>
          {[...institutions]
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          <option value={NEW_INSTITUTION}>＋ A new institution</option>
        </select>,
      )}

      {draft.institutionId === NEW_INSTITUTION && (
        <fieldset className={styles.group}>
          <legend>The new institution</legend>
          {field(
            'newName',
            'Name',
            <input className={styles.input} {...a11y('newName')} value={draft.newName} onChange={(e) => set({ newName: e.target.value })} />,
          )}
          {field(
            'newHelps',
            'Who it helps',
            <select className={styles.input} {...a11y('newHelps')} value={draft.newHelps} onChange={(e) => set({ newHelps: e.target.value as CauseDraft['newHelps'] })}>
              <option value="">Choose…</option>
              {HELPED.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.emoji} {h.label}
                </option>
              ))}
            </select>,
          )}
          {field(
            'newCityId',
            'Its city',
            <select className={styles.input} {...a11y('newCityId')} value={draft.newCityId} onChange={(e) => set({ newCityId: e.target.value })}>
              <option value="">Choose a city on the map…</option>
              <CityOptions cities={cities} />
            </select>,
          )}
          {field(
            'newAddress',
            'Address (optional)',
            <input className={styles.input} {...a11y('newAddress')} autoComplete="off" value={draft.newAddress} onChange={(e) => set({ newAddress: e.target.value })} />,
          )}
          {field(
            'newState',
            'State / region (optional)',
            <input className={styles.input} {...a11y('newState')} autoComplete="off" value={draft.newState} onChange={(e) => set({ newState: e.target.value })} />,
          )}
          {field(
            'newPhone',
            'Phone (optional)',
            <input type="tel" className={styles.input} {...a11y('newPhone')} autoComplete="off" value={draft.newPhone} onChange={(e) => set({ newPhone: e.target.value })} />,
          )}
          {field(
            'newEmail',
            'Email (optional)',
            <input type="email" className={styles.input} {...a11y('newEmail')} autoComplete="off" value={draft.newEmail} onChange={(e) => set({ newEmail: e.target.value })} />,
          )}
        </fieldset>
      )}

      {field(
        'title',
        'Title',
        <input
          className={styles.input}
          {...a11y('title')}
          maxLength={80}
          placeholder="Like “Saturday community kitchen”"
          value={draft.title}
          onChange={(e) => set({ title: e.target.value })}
        />,
      )}
      {field(
        'description',
        'What is needed',
        <textarea
          className={styles.input}
          {...a11y('description')}
          rows={4}
          placeholder="What people will do, and what it achieves"
          value={draft.description}
          onChange={(e) => set({ description: e.target.value })}
        />,
      )}

      <fieldset className={styles.group} aria-describedby="kind-error">
        <legend>Kind of help</legend>
        <div className={styles.kinds}>
          {HELP_KINDS.map((k, i) => (
            <label key={k.id} className={styles.kind}>
              <input
                type="radio"
                name="kind"
                id={i === 0 ? 'kind' : undefined}
                aria-invalid={Boolean(problems.kind)}
                checked={draft.kind === k.id}
                onChange={() => set({ kind: k.id })}
              />
              <span>
                <span aria-hidden="true">{k.emoji}</span> <strong>{k.label}</strong>
                <small>{k.description}</small>
              </span>
            </label>
          ))}
        </div>
        <p id="kind-error" className={styles.error}>
          {problems.kind}
        </p>
      </fieldset>

      {field(
        'cityId',
        'Where',
        <select className={styles.input} {...a11y('cityId')} value={draft.cityId} onChange={(e) => set({ cityId: e.target.value })}>
          <option value="">Choose a city, or remote…</option>
          <option value={REMOTE}>Remote, from anywhere</option>
          <CityOptions cities={cities} />
        </select>,
      )}
      <div className={styles.row}>
        {field(
          'date',
          'Day',
          <input type="date" className={styles.input} {...a11y('date')} min={todayDate} value={draft.date} onChange={(e) => set({ date: e.target.value })} />,
        )}
        {field(
          'needed',
          'People needed',
          <input
            type="number"
            inputMode="numeric"
            className={styles.input}
            {...a11y('needed')}
            min={2}
            max={50}
            placeholder="2 to 50"
            value={draft.needed}
            onChange={(e) => set({ needed: e.target.value })}
          />,
        )}
      </div>

      <Button type="submit">Propose it to everyone</Button>
    </form>
  )
}
