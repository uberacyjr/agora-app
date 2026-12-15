import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Ticker } from '../../touches/Ticker'
import { Button } from '../../ui/Button'
import { Chip } from '../../ui/Chip'
import { Drawer } from '../../ui/Drawer'
import { toast } from '../../ui/toast'
import { HELP_KINDS, HELPED } from '../../world/catalog'
import { COMPANY_NAME } from '../../world/company'
import { DEMO } from '../../world/demo'
import { useWorld } from '../../world/store'
import type { HelpedId } from '../../world/types'
import { filterCauses, NO_FILTERS, orderBoard, type Filters, type Place } from './board'
import { CauseCard } from './CauseCard'
import { CauseDetail } from './CauseDetail'
import { ProposeForm } from './ProposeForm'
import { decodeShared } from './share'
import styles from './SquarePage.module.css'

/**
 * The board of causes. The address says what is open, so it survives a reload and can be shared:
 * `?cause=<id>` a cause's detail, `?propose` the form, `?propose=<institution id>` the form for that institution,
 * `?shared=<cause>` a read-only preview of a cause proposed in someone else's browser, carried in the link.
 */
export function SquarePage() {
  const causes = useWorld((s) => s.causes)
  const institutions = useWorld((s) => s.institutions)
  const cities = useWorld((s) => s.cities)
  const me = useWorld((s) => s.me)!
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)

  const causeId = params.get('cause')
  const cause = causes.find((c) => c.id === causeId)
  const sharedText = params.get('shared')
  const shared = sharedText === null ? null : decodeShared(sharedText)
  const propose = params.get('propose')
  const proposing = propose === '' || institutions.some((i) => i.id === propose)

  /** The address with some parameters set or removed; the rest, like `?demo`, stays. */
  const search = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      if (value === null) next.delete(key)
      else next.set(key, value)
    }
    return next
  }
  const go = (changes: Record<string, string | null>) => setParams(search(changes))
  const closeAll = () => go({ cause: null, propose: null, shared: null })

  const filtered = filters.kind !== NO_FILTERS.kind || filters.helps !== NO_FILTERS.helps || filters.place !== NO_FILTERS.place
  const { open, apart } = orderBoard(filterCauses(causes, filters, institutions, me.cityId))
  const { name: myCity, country: myCountry } = cities.find((c) => c.id === me.cityId)!
  // Remote causes do not count: they are shown everywhere.
  const nothingInMyCountry =
    filters.scope === 'country' &&
    !filterCauses(causes, NO_FILTERS, institutions, me.cityId).some((c) => c.cityId !== null && c.state === 'open')
  const places: [Place, string][] = [
    ['anywhere', 'Anywhere'],
    ['mine', `In ${myCity}`],
    ['remote', 'Remote'],
  ]

  const cards = (list: typeof causes) => (
    <ul className={styles.cards}>
      {list.map((c) => (
        <CauseCard key={c.id} cause={c} to={`?${search({ cause: c.id, propose: null, shared: null })}`} />
      ))}
    </ul>
  )

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>Causes</h1>
          <p className={styles.lead}>
            These are the causes {COMPANY_NAME} supports together, and anyone in the company can lend a hand.
          </p>
        </div>
        <Button onClick={() => go({ cause: null, propose: '' })}>
          <span aria-hidden="true">＋</span> Propose a cause
        </Button>
      </header>
      <p className={styles.sample}>
        <span aria-hidden="true">ⓘ</span> The institutions and causes here are samples. What you add is visible only in
        your browser.
      </p>

      {((causeId !== null && !cause) || (sharedText !== null && !shared)) && (
        <p className={styles.notice} role="status">
          This cause could not be found. Its link may be incomplete, or it was added in someone else’s browser.
          <Button variant="ghost" size="sm" onClick={() => go({ cause: null, shared: null })}>
            Dismiss
          </Button>
        </p>
      )}

      <Ticker />

      <section className={styles.filters} aria-label="Filter causes">
        <div role="group" aria-label="Country" className={styles.chips}>
          <Chip
            label={`My country (${myCountry})`}
            selected={filters.scope === 'country'}
            onClick={() => setFilters({ ...filters, scope: 'country' })}
          />
          <Chip label="Everywhere" selected={filters.scope === 'everywhere'} onClick={() => setFilters({ ...filters, scope: 'everywhere' })} />
        </div>
        <div role="group" aria-label="Kind of help" className={styles.chips}>
          <Chip label="Any help" selected={filters.kind === 'all'} onClick={() => setFilters({ ...filters, kind: 'all' })} />
          {HELP_KINDS.map((k) => (
            <Chip
              key={k.id}
              label={k.label}
              emoji={k.emoji}
              selected={filters.kind === k.id}
              onClick={() => setFilters({ ...filters, kind: k.id })}
            />
          ))}
        </div>
        <div role="group" aria-label="Place" className={styles.chips}>
          {places.map(([place, label]) => (
            <Chip key={place} label={label} selected={filters.place === place} onClick={() => setFilters({ ...filters, place })} />
          ))}
        </div>
        <label className={styles.helps}>
          Who they help
          <select
            value={filters.helps}
            onChange={(e) => setFilters({ ...filters, helps: e.target.value as HelpedId | 'all' })}
          >
            <option value="all">Everyone</option>
            {HELPED.map((h) => (
              <option key={h.id} value={h.id}>
                {h.emoji} {h.label}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section aria-labelledby="open-title">
        <h2 id="open-title" className={styles.sectionTitle}>
          Needing support <span className={styles.count}>{open.length}</span>
        </h2>
        {nothingInMyCountry ? (
          <>
            <div className={styles.empty}>
              <p>
                <span aria-hidden="true">🌱 </span>
                Nothing is open in {myCountry} yet. You can help anywhere in the world, or be the first to propose a cause
                here.
              </p>
              <div className={styles.emptyActions}>
                <Button variant="secondary" onClick={() => setFilters({ ...filters, scope: 'everywhere' })}>
                  See everywhere
                </Button>
                <Button variant="secondary" onClick={() => navigate(`/world${DEMO ? '?demo' : ''}`)}>
                  Open the World Map
                </Button>
                <Button onClick={() => go({ cause: null, propose: '' })}>Propose a cause</Button>
              </div>
            </div>
            {open.length > 0 && cards(open)}
          </>
        ) : open.length > 0 ? (
          cards(open)
        ) : (
          <div className={styles.empty}>
            <p>
              <span aria-hidden="true">🌱 </span>
              {filtered
                ? 'No open cause matches these filters right now.'
                : 'Every cause has the people it needs right now.'}{' '}
              Maybe you know an institution that could use a hand?
            </p>
            <div className={styles.emptyActions}>
              {filtered && (
                <Button variant="secondary" onClick={() => setFilters({ ...NO_FILTERS, scope: filters.scope })}>
                  Clear the filters
                </Button>
              )}
              <Button onClick={() => go({ cause: null, propose: '' })}>Propose a cause</Button>
            </div>
          </div>
        )}
      </section>

      {apart.length > 0 && (
        <section aria-labelledby="apart-title" className={styles.apart}>
          <h2 id="apart-title" className={styles.sectionTitle}>
            Full and done <span className={styles.count}>{apart.length}</span>
          </h2>
          {cards(apart)}
        </section>
      )}

      <Drawer open={proposing} onClose={closeAll} title="Propose a cause">
        <ProposeForm
          key={propose}
          institutionId={propose ?? ''}
          onProposed={(id) => {
            go({ propose: null, cause: id })
            toast('Your cause is on the board, with you as its first supporter.', '🌱')
          }}
        />
      </Drawer>
      <Drawer open={!proposing && cause !== undefined} onClose={closeAll} title={cause?.title ?? ''}>
        {cause && <CauseDetail key={cause.id} cause={cause} />}
      </Drawer>
      <Drawer open={!proposing && !cause && shared !== null} onClose={closeAll} title={shared?.cause.title ?? ''}>
        {shared && <CauseDetail key={sharedText} cause={shared.cause} shared={shared.institution} />}
      </Drawer>
    </main>
  )
}
