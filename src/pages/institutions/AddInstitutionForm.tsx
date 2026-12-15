import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Button } from '../../ui/Button'
import { CityOptions, Field } from '../../ui/Field'
import { fieldA11y, fieldStyles } from '../../ui/fieldProps'
import { HELPED } from '../../world/catalog'
import { useWorld } from '../../world/store'
import {
  DOES_MAX,
  EMPTY_INSTITUTION,
  EXAMPLE_INSTITUTION,
  institutionProblems,
  sameName,
  STORY_MAX,
  toNewInstitution,
  type InstitutionDraft,
} from './institutionDraft'
import { InstitutionCheck } from './InstitutionCheck'
import { useInstitutionCheck } from './useInstitutionCheck'
import styles from './AddInstitutionForm.module.css'

type FieldName = keyof InstitutionDraft
/** Element ids, kept apart from those of the page behind the drawer. */
const id = (name: FieldName) => `add-${name}`

/** Adds an institution on its own, without a cause; `onAdded` gets its id. */
export function AddInstitutionForm({ onAdded }: { onAdded: (id: string) => void }) {
  const institutions = useWorld((s) => s.institutions)
  const cities = useWorld((s) => s.cities)
  const addInstitution = useWorld((s) => s.addInstitution)
  const { search } = useLocation()
  const [draft, setDraft] = useState<InstitutionDraft>(EMPTY_INSTITUTION)
  /** Problems show only once I have tried to add it. */
  const [tried, setTried] = useState(false)
  const problems: Partial<Record<FieldName, ReactNode>> = tried ? institutionProblems(draft, institutions) : {}
  const twin = sameName(draft.name, institutions)
  const checker = useInstitutionCheck()
  const check = checker.of(toNewInstitution(draft))
  if (problems.name && twin) {
    const params = new URLSearchParams(search)
    params.delete('add')
    params.set('institution', twin.id)
    problems.name = (
      <>
        We already have{' '}
        <Link to={{ pathname: '/institutions', search: `?${params.toString().replace(/=(?=&|$)/g, '')}` }}>{twin.name}</Link>; you can
        propose a cause for it from its page.
      </>
    )
  }

  const set = (changes: Partial<InstitutionDraft>) => setDraft({ ...draft, ...changes })
  const text = (name: FieldName, label: ReactNode, props: { type?: string; autoComplete?: string } = {}) => (
    <Field name={id(name)} label={label} problem={problems[name]}>
      <input
        className={fieldStyles.input}
        {...fieldA11y(id(name), problems[name])}
        {...props}
        value={draft[name]}
        onChange={(e) => set({ [name]: e.target.value })}
      />
    </Field>
  )

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const first = Object.keys(institutionProblems(draft, institutions))[0] as FieldName | undefined
    if (first) {
      setTried(true)
      document.getElementById(id(first))?.focus()
      return
    }
    // The first press checks it; once checked, whatever the result, the next one adds it.
    if (!check) return checker.start(toNewInstitution(draft))
    if (check.verification) onAdded(addInstitution({ ...toNewInstitution(draft), verification: check.verification }))
  }
  const fix = (what: string, value: string) => {
    const fixed = { ...draft, [what]: value }
    setDraft(fixed)
    checker.start(toNewInstitution(fixed))
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <div className={styles.intro}>
        <p>Know a nonprofit that helps vulnerable people? Add it, and anyone can propose a cause for it.</p>
        <p className={styles.sample}>
          The institutions are samples, and what you add is visible only in your browser.
        </p>
        <Button variant="secondary" size="sm" onClick={() => setDraft(EXAMPLE_INSTITUTION)}>
          <span aria-hidden="true">✍️</span> Fill in an example
        </Button>
      </div>

      {text('name', 'Name', { autoComplete: 'off' })}
      <Field name={id('helps')} label="Who it helps" problem={problems.helps}>
        <select
          className={fieldStyles.input}
          {...fieldA11y(id('helps'), problems.helps)}
          value={draft.helps}
          onChange={(e) => set({ helps: e.target.value as InstitutionDraft['helps'] })}
        >
          <option value="">Choose…</option>
          {HELPED.map((h) => (
            <option key={h.id} value={h.id}>
              {h.emoji} {h.label}
            </option>
          ))}
        </select>
      </Field>
      <Field name={id('cityId')} label="Its city" problem={problems.cityId}>
        <select className={fieldStyles.input} {...fieldA11y(id('cityId'), problems.cityId)} value={draft.cityId} onChange={(e) => set({ cityId: e.target.value })}>
          <option value="">Choose a city on the map…</option>
          <CityOptions cities={cities} />
        </select>
      </Field>
      {text('does', `What it does (one line, up to ${DOES_MAX} characters)`, { autoComplete: 'off' })}
      <Field name={id('story')} label={`Its story (optional, up to ${STORY_MAX} characters)`} problem={problems.story}>
        <textarea
          className={fieldStyles.input}
          {...fieldA11y(id('story'), problems.story)}
          rows={4}
          placeholder="How it started, and who it helps today"
          value={draft.story}
          onChange={(e) => set({ story: e.target.value })}
        />
      </Field>

      <fieldset className={fieldStyles.group}>
        <legend>Contact (optional)</legend>
        {text('address', 'Address', { autoComplete: 'off' })}
        {text('state', 'State / region', { autoComplete: 'off' })}
        {text('phone', 'Phone', { type: 'tel', autoComplete: 'off' })}
        {text('email', 'Email', { type: 'email', autoComplete: 'off' })}
      </fieldset>

      {check && (
        <InstitutionCheck check={check} name={draft.name.trim()} city={cities.find((c) => c.id === draft.cityId)!.name} onFix={fix} />
      )}
      <Button type="submit" disabled={check !== null && !check.verification}>
        {check ? 'Add the institution' : 'Check the institution'}
      </Button>
    </form>
  )
}
