import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Avatar } from '../../ui/Avatar'
import { Button } from '../../ui/Button'
import { Chip } from '../../ui/Chip'
import { Drawer } from '../../ui/Drawer'
import { toast } from '../../ui/toast'
import { VerificationBadge } from '../../ui/VerificationBadge'
import { HELPED } from '../../world/catalog'
import { ME, useWorld } from '../../world/store'
import type { Where } from '../causes/board'
import type { HelpedId, Institution, VerificationCheck } from '../../world/types'
import { useVerification } from '../../world/verify'
import { AddInstitutionForm } from './AddInstitutionForm'
import { institutionCauses, institutionList, resultCount } from './institutions'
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

const CHECK_RESULTS: Record<VerificationCheck['result'], string> = {
  ok: 'Confirmed',
  wrong: 'Does not match',
  unknown: 'Not confirmed',
}

const SAMPLES = 'These institutions, stories, and causes are samples (invented names).'

/** `?institution=<id>` shows one institution; `?add` opens the form to add one, over either. */
export function InstitutionsPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const id = params.get('institution')
  const institutions = useWorld((s) => s.institutions)
  const institution = id ? institutions.find((i) => i.id === id) : undefined
  /** Keeps the other parameters, such as `?demo`; a bare `?add` stays bare. */
  const go = (changes: Record<string, string | null>, state?: { added: true }) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      if (value === null) next.delete(key)
      else next.set(key, value)
    }
    navigate({ search: next.size ? `?${next.toString().replace(/=(?=&|$)/g, '')}` : '' }, { state })
  }
  return (
    <>
      {institution ? (
        <InstitutionDetail institution={institution} />
      ) : (
        <InstitutionList unknown={id !== null} onAdd={() => go({ add: '' })} />
      )}
      <Drawer open={params.has('add')} onClose={() => go({ add: null })} title="Add an institution">
        <AddInstitutionForm
          onAdded={(added) => {
            go({ add: null, institution: added }, { added: true })
            toast('Thank you! It is on the list, ready for its first cause.', '🌱')
          }}
        />
      </Drawer>
    </>
  )
}

function InstitutionList({ unknown, onAdd }: { unknown: boolean; onAdd: () => void }) {
  const institutions = useWorld((s) => s.institutions)
  const causes = useWorld((s) => s.causes)
  const cities = useWorld((s) => s.cities)
  const me = useWorld((s) => s.me)!
  const [helps, setHelps] = useState<HelpedId | null>(null)
  const [where, setWhere] = useState<Exclude<Where, 'remote'>>('country')
  const [search, setSearch] = useState('')
  const linkTo = useLinkTo()
  const myCityEntry = cities.find((c) => c.id === me.cityId)!
  const myCountry = myCityEntry.country
  const myCity = myCityEntry.name
  const list = institutionList(institutions, causes, helps, where, me.cityId, search)
  /** Where the list is looking, for the empty message. */
  const place = { city: myCity, country: myCountry, everywhere: 'the world' }[where]

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <div>
            <h1>Institutions</h1>
            <p>Nonprofits that help vulnerable people, and what they need from us.</p>
            <p className={styles.samples}>{SAMPLES}</p>
          </div>
          <Button onClick={onAdd}>
            <span aria-hidden="true">＋</span> Add an institution
          </Button>
        </div>
      </header>
      {unknown && (
        <p className={styles.notice} role="status">
          That institution could not be found, so here is the list.
        </p>
      )}
      <div className={styles.panel}>
        <div className={styles.filters}>
          <span id="location-label" className={styles.filterLabel}>
            Location:
          </span>
          <div className={styles.chips} role="group" aria-labelledby="location-label">
            <Chip label={`In ${myCity}`} selected={where === 'city'} onClick={() => setWhere('city')} />
            <Chip label={`In ${myCountry}`} selected={where === 'country'} onClick={() => setWhere('country')} />
            <Chip label="Everywhere" selected={where === 'everywhere'} onClick={() => setWhere('everywhere')} />
          </div>
          <span id="supporting-label" className={styles.filterLabel}>
            Supporting:
          </span>
          <div className={styles.chips} role="group" aria-labelledby="supporting-label">
            <Chip label="Everyone" selected={helps === null} onClick={() => setHelps(null)} />
            {HELPED.map((h) => (
              <Chip key={h.id} label={h.label} emoji={h.emoji} selected={helps === h.id} onClick={() => setHelps(h.id)} />
            ))}
          </div>
        </div>
        <div className={styles.search}>
          <label htmlFor="institution-search" className="visually-hidden">
            Search institutions
          </label>
          <span className={styles.searchBox}>
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <circle cx="7" cy="7" r="5" />
              <path d="M10.6 10.6L14.5 14.5" />
            </svg>
            <input
              id="institution-search"
              type="search"
              placeholder="Search institutions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </span>
          <p className={styles.count} role="status">
            {resultCount(list.length)}
          </p>
        </div>
      </div>
      <hr className={styles.divider} />
      {list.length === 0 && search.trim() !== '' && (
        <div className={styles.none}>
          <p>
            <span aria-hidden="true">🔍 </span>No institution matches “{search.trim()}”.
          </p>
          <div className={styles.noneActions}>
            <Button variant="secondary" onClick={() => setSearch('')}>
              Clear the search
            </Button>
          </div>
        </div>
      )}
      {list.length === 0 && search.trim() === '' && (
        <div className={styles.none}>
          <p>
            <span aria-hidden="true">🌱 </span>
            {helps ? `No institution in ${place} helps them yet.` : `No institution in ${place} is here yet.`} You
            can help anywhere in the world, or add one by proposing a cause.
          </p>
          <div className={styles.noneActions}>
            {where === 'city' ? (
              <Button variant="secondary" onClick={() => setWhere('country')}>
                See all of {myCountry}
              </Button>
            ) : (
              where === 'country' && (
                <Button variant="secondary" onClick={() => setWhere('everywhere')}>
                  See everywhere
                </Button>
              )
            )}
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
          const city = cities.find((c) => c.id === institution.cityId)!
          return (
            <li key={institution.id}>
              <Link to={linkTo('/institutions', 'institution', institution.id)} className={styles.institutionCard}>
                <span className={styles.about}>
                  <span className={styles.title}>
                    <strong>{institution.name}</strong>
                    <VerificationBadge institution={institution} />
                  </span>
                  <span className={styles.meta}>
                    <span aria-hidden="true">{helped.emoji}</span> {helped.label} <span aria-hidden="true">•</span>{' '}
                    {city.name}, {city.country}
                  </span>
                  {institution.does && <span className={styles.does}>{institution.does}</span>}
                </span>
                <span className={styles.side}>
                  <span className={open ? styles.open : styles.idle}>
                    <span aria-hidden="true">● </span>
                    {open === 0 ? 'No active causes' : `${open} active ${open === 1 ? 'cause' : 'causes'}`}
                  </span>
                  <span className={styles.action}>
                    {open ? 'Support' : 'View institution'} <span aria-hidden="true">→</span>
                  </span>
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
  const { state } = useLocation()
  const heading = useRef<HTMLHeadingElement>(null)
  // Just added: the form's drawer has closed, so the focus starts here.
  useEffect(() => {
    if ((state as { added?: boolean } | null)?.added) heading.current?.focus()
  }, [state])
  const { open, done, supporters } = institutionCauses(causes, institution.id)
  const verification = useVerification(institution)
  const helped = HELPED.find((h) => h.id === institution.helps)!
  const city = cities.find((c) => c.id === institution.cityId)!
  const supporterList = supporters.flatMap((id) => {
    if (id === ME) return me ? [{ id, name: `${me.name} (you)`, avatar: me.avatar }] : []
    const person = people.find((p) => p.id === id)
    return person ? [person] : []
  })

  const copy = async (what: 'phone' | 'email', value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      toast(`${what === 'phone' ? 'Phone' : 'Email'} copied.`, '📋')
    } catch {
      toast(`Copying isn’t available here. Select the ${what} to copy it by hand.`, '📋')
    }
  }
  const where = [institution.address, city.name, institution.state].filter(Boolean).join(', ')

  return (
    <main className={`${styles.page} ${styles.detail}`}>
      <Link to={linkTo('/institutions')} className={styles.back}>
        ← All institutions
      </Link>
      <div className={styles.columns}>
        <header className={`${styles.header} ${styles.title}`}>
          <h1 ref={heading} tabIndex={-1}>
            {institution.name}
          </h1>
          <div className={styles.badges}>
            <VerificationBadge institution={institution} />
            <span className={styles.tag}>
              <span aria-hidden="true">{helped.emoji}</span> {helped.label} • {city.name}, {city.country}
            </span>
          </div>
        </header>

        <aside className={styles.card} aria-labelledby="contact">
          <Link to={linkTo('/causes', 'propose', institution.id)} className={`${styles.propose} ${styles.start}`}>
            + Start a cause for {institution.name}
          </Link>
          <h2 id="contact">Contact info</h2>
          {institution.address || institution.state || institution.phone || institution.email ? (
            <>
              <ul className={styles.contact}>
                {(institution.address || institution.state) && (
                  <li className={styles.address}>
                    <svg viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M8 15s5-4.6 5-8.5a5 5 0 10-10 0C3 10.4 8 15 8 15z" />
                      <circle cx="8" cy="6.5" r="1.8" />
                    </svg>
                    <span>
                      {where} — {city.country}
                    </span>
                  </li>
                )}
                {institution.phone && (
                  <li>
                    <a href={`tel:${institution.phone.replace(/[^\d+]/g, '')}`}>{institution.phone}</a>
                    <CopyButton label="Copy phone" onClick={() => copy('phone', institution.phone!)} />
                  </li>
                )}
                {institution.email && (
                  <li>
                    <a href={`mailto:${institution.email}`}>{institution.email}</a>
                    <CopyButton label="Copy email" onClick={() => copy('email', institution.email!)} />
                  </li>
                )}
              </ul>
              <p className={styles.helper}>Contact this institution to coordinate volunteer efforts or donations.</p>
            </>
          ) : (
            <p className={styles.empty}>No contact details yet.</p>
          )}
        </aside>

        <div className={styles.body}>
          {institution.does ? (
            <section className={styles.section} aria-labelledby="does">
              <h2 id="does">What it does</h2>
              <p className={styles.lead}>{institution.does}</p>
              {institution.story && <p>{institution.story}</p>}
            </section>
          ) : (
            <p className={styles.notice}>A coworker added this institution by name; its story is still to be told.</p>
          )}

          <section className={styles.checked} aria-labelledby="checked">
            <div className={styles.checkedHead}>
              <h2 id="checked">What we checked</h2>
              {verification.checkedAt !== null && (
                <span>
                  Checked on{' '}
                  <time dateTime={verification.checkedAt}>
                    {new Date(verification.checkedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </time>
                </span>
              )}
            </div>
            {verification.checkedAt === null ? (
              <p className={styles.empty} role="status">
                Checking it now…
              </p>
            ) : (
              <ul className={styles.checks}>
                {verification.checks.map((check) => (
                  <li key={check.what}>
                    <strong>{check.what[0].toUpperCase() + check.what.slice(1)}</strong>
                    <span className={`${styles.result} ${styles[check.result]}`}>
                      {check.result === 'ok' && '✓ '}
                      {CHECK_RESULTS[check.result]}
                    </span>
                    <span className={styles.reason}>{check.reason}</span>
                    {check.found && <span className={styles.reason}>Found: {check.found}</span>}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {open.length + done.length === 0 ? (
            <section className={styles.section} aria-labelledby="open">
              <h2 id="open">Causes</h2>
              <p className={styles.empty}>No causes yet. What could {institution.name} use a hand with?</p>
            </section>
          ) : (
            <>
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
                        {cause.photo && <img className={styles.thumb} src={cause.photo.src} alt={cause.photo.alt} />}
                        <strong>{cause.title}</strong>
                        <span>{cause.date}</span>
                        <span>{cause.achieved}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          )}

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
        </div>
      </div>
      <p className={styles.preview}>Preview mode: sample institution details, contacts, and verification checks.</p>
    </main>
  )
}

function CopyButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className={styles.copy} aria-label={label} title={label} onClick={onClick}>
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <rect x="5" y="5" width="9" height="9" rx="1.5" />
        <path d="M11 5V3.5A1.5 1.5 0 009.5 2h-6A1.5 1.5 0 002 3.5v6A1.5 1.5 0 003.5 11H5" />
      </svg>
    </button>
  )
}
