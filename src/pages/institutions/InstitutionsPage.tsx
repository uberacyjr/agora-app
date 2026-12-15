import { useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { Avatar } from '../../ui/Avatar'
import { Button } from '../../ui/Button'
import { Chip } from '../../ui/Chip'
import { HELPED } from '../../world/catalog'
import { ME, useWorld } from '../../world/store'
import type { HelpedId, Institution } from '../../world/types'
import { institutionCauses, institutionList } from './institutions'
import styles from './InstitutionsPage.module.css'

/** An address on this site; keeps `?demo` and drops the institution being shown. */
function useLinkTo() {
  const { search } = useLocation()
  return (pathname: string, key?: string, value?: string) => {
    const params = new URLSearchParams(search)
    params.delete('institution')
    if (key && value !== undefined) params.set(key, value)
    return { pathname, search: params.size ? `?${params}` : '' }
  }
}

const SAMPLES = 'These institutions, their stories and causes are samples: names are invented.'

export function InstitutionsPage() {
  const [params] = useSearchParams()
  const id = params.get('institution')
  const institutions = useWorld((s) => s.institutions)
  const institution = id ? institutions.find((i) => i.id === id) : undefined
  return institution ? (
    <InstitutionDetail institution={institution} />
  ) : (
    <InstitutionList unknown={id !== null} />
  )
}

function InstitutionList({ unknown }: { unknown: boolean }) {
  const institutions = useWorld((s) => s.institutions)
  const causes = useWorld((s) => s.causes)
  const cities = useWorld((s) => s.cities)
  const me = useWorld((s) => s.me)!
  const [helps, setHelps] = useState<HelpedId | null>(null)
  const [everywhere, setEverywhere] = useState(false)
  const linkTo = useLinkTo()
  const myCountry = cities.find((c) => c.id === me.cityId)!.country
  const list = institutionList(institutions, causes, helps, everywhere ? null : myCountry)

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1>Institutions</h1>
        <p>Nonprofits that help vulnerable people, and what they need from us.</p>
        <p className={styles.samples}>{SAMPLES}</p>
      </header>
      {unknown && (
        <p className={styles.notice} role="status">
          That institution could not be found, so here is the list.
        </p>
      )}
      <div className={styles.filters} role="group" aria-label="Country">
        <Chip label={`My country (${myCountry})`} selected={!everywhere} onClick={() => setEverywhere(false)} />
        <Chip label="Everywhere" selected={everywhere} onClick={() => setEverywhere(true)} />
      </div>
      <div className={styles.filters} role="group" aria-label="Who they help">
        <Chip label="Everyone" selected={helps === null} onClick={() => setHelps(null)} />
        {HELPED.map((h) => (
          <Chip key={h.id} label={h.label} emoji={h.emoji} selected={helps === h.id} onClick={() => setHelps(h.id)} />
        ))}
      </div>
      {list.length === 0 && (
        <div className={styles.none}>
          <p>
            <span aria-hidden="true">🌱 </span>
            {helps ? `No institution in ${myCountry} helps them yet.` : `No institution in ${myCountry} is here yet.`} You
            can help anywhere in the world, or add one by proposing a cause.
          </p>
          <div className={styles.noneActions}>
            <Button variant="secondary" onClick={() => setEverywhere(true)}>
              See everywhere
            </Button>
            <Link to={linkTo('/world')} className={styles.back}>
              Open the World Map
            </Link>
            <Link to={linkTo('/causes', 'propose', '')} className={styles.propose}>
              Propose a cause
            </Link>
          </div>
        </div>
      )}
      <ul className={styles.list}>
        {list.map(({ institution, open }) => {
          const helped = HELPED.find((h) => h.id === institution.helps)!
          return (
            <li key={institution.id}>
              <Link to={linkTo('/institutions', 'institution', institution.id)} className={styles.item}>
                <strong>{institution.name}</strong>
                <span>
                  <span aria-hidden="true">{helped.emoji}</span> {helped.label} ·{' '}
                  {cities.find((c) => c.id === institution.cityId)!.name}
                </span>
                <span className={open ? styles.open : undefined}>
                  {open === 0 ? 'Nothing in progress' : `${open} ${open === 1 ? 'cause' : 'causes'} in progress`}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </main>
  )
}

function InstitutionDetail({ institution }: { institution: Institution }) {
  const causes = useWorld((s) => s.causes)
  const cities = useWorld((s) => s.cities)
  const people = useWorld((s) => s.people)
  const me = useWorld((s) => s.me)
  const linkTo = useLinkTo()
  const { open, done, supporters } = institutionCauses(causes, institution.id)
  const helped = HELPED.find((h) => h.id === institution.helps)!
  const city = cities.find((c) => c.id === institution.cityId)!
  const supporterList = supporters.flatMap((id) => {
    if (id === ME) return me ? [{ id, name: `${me.name} (you)`, avatar: me.avatar }] : []
    const person = people.find((p) => p.id === id)
    return person ? [person] : []
  })

  return (
    <main className={styles.page}>
      <Link to={linkTo('/institutions')} className={styles.back}>
        ← All institutions
      </Link>
      <header className={styles.header}>
        <h1>{institution.name}</h1>
        <p>
          <span aria-hidden="true">{helped.emoji}</span> {helped.label} · {city.name}, {city.country}
        </p>
        <p className={styles.samples}>{SAMPLES}</p>
      </header>

      {institution.does ? (
        <section className={styles.section} aria-labelledby="does">
          <h2 id="does">What it does</h2>
          <p>{institution.does}</p>
          <p className={styles.story}>{institution.story}</p>
        </section>
      ) : (
        <p className={styles.notice}>A coworker added this institution by name; its story is still to be told.</p>
      )}

      <section className={styles.section} aria-labelledby="contact">
        <h2 id="contact">Contact</h2>
        {institution.address || institution.state || institution.phone || institution.email ? (
          <>
            <p className={styles.samples}>
              {institution.does
                ? 'A sample contact: it is invented and reaches nobody.'
                : 'A sample contact, as a coworker gave it; it stays in this browser.'}
            </p>
            <dl className={styles.contact}>
              {institution.address && (
                <>
                  <dt>Address</dt>
                  <dd>{institution.address}</dd>
                </>
              )}
              <dt>City</dt>
              <dd>{city.name}</dd>
              {institution.state && (
                <>
                  <dt>State / region</dt>
                  <dd>{institution.state}</dd>
                </>
              )}
              <dt>Country</dt>
              <dd>{city.country}</dd>
              {institution.phone && (
                <>
                  <dt>Phone</dt>
                  <dd>
                    <a href={`tel:${institution.phone.replace(/[^\d+]/g, '')}`}>{institution.phone}</a>
                  </dd>
                </>
              )}
              {institution.email && (
                <>
                  <dt>Email</dt>
                  <dd>
                    <a href={`mailto:${institution.email}`}>{institution.email}</a>
                  </dd>
                </>
              )}
            </dl>
          </>
        ) : (
          <p className={styles.empty}>No contact details yet.</p>
        )}
      </section>

      <Link to={linkTo('/causes', 'propose', institution.id)} className={styles.propose}>
        Propose a cause for this institution
      </Link>

      <section className={styles.section} aria-labelledby="open">
        <h2 id="open">Causes in progress</h2>
        {open.length === 0 ? (
          <p className={styles.empty}>Nothing open right now. It may need something you could propose.</p>
        ) : (
          <ul className={styles.causes}>
            {open.map((cause) => (
              <li key={cause.id}>
                <Link to={linkTo('/causes', 'cause', cause.id)} className={styles.item}>
                  <strong>{cause.title}</strong>
                  <span>{cause.date}</span>
                  <span>
                    {cause.supporters.length} of {cause.needed} people
                    {cause.state === 'full' && ' · Full'}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={styles.section} aria-labelledby="done">
        <h2 id="done">What we have done together</h2>
        {done.length === 0 ? (
          <p className={styles.empty}>
            Nothing done with {institution.name} yet. The first cause together is still ahead of us.
          </p>
        ) : (
          <ul className={styles.causes}>
            {done.map((cause) => (
              <li key={cause.id} className={styles.done}>
                <strong>{cause.title}</strong>
                <span>{cause.date}</span>
                <span>{cause.achieved}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={styles.section} aria-labelledby="supporters">
        <h2 id="supporters">People who have supported it</h2>
        {supporterList.length === 0 ? (
          <p className={styles.empty}>No one yet. You could be the first.</p>
        ) : (
          <ul className={styles.people}>
            {supporterList.map((p) => (
              <li key={p.id}>
                <span aria-hidden="true">
                  <Avatar avatar={p.avatar} name={p.name} size="sm" />
                </span>
                {p.name}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
