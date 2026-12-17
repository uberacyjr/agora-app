import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Avatar } from '../../ui/Avatar'
import { Button } from '../../ui/Button'
import { toast } from '../../ui/toast'
import { VerificationBadge } from '../../ui/VerificationBadge'
import { HELP_KINDS, HELPED } from '../../world/catalog'
import { DEMO } from '../../world/demo'
import { ME, useWorld } from '../../world/store'
import type { Cause, Institution } from '../../world/types'
import { formatDay } from './board'
import { Burst } from './Burst'
import styles from './CauseDetail.module.css'
import { shareLink, shareMessage } from './share'

/**
 * Everything about a cause, and what I can do with it right now. Lives in a Drawer.
 * With `shared`, its institution, it is a read-only preview of a cause someone shared, not on my board.
 */
export function CauseDetail({ cause, shared }: { cause: Cause; shared?: Institution }) {
  const institutions = useWorld((s) => s.institutions)
  const cities = useWorld((s) => s.cities)
  const people = useWorld((s) => s.people)
  const me = useWorld((s) => s.me)!
  const supportCause = useWorld((s) => s.supportCause)
  const stopSupporting = useWorld((s) => s.stopSupporting)
  const markDone = useWorld((s) => s.markDone)
  /** Counts the celebrations, so each one plays anew. */
  const [cheers, setCheers] = useState(0)
  const [achieved, setAchieved] = useState('')
  const [problem, setProblem] = useState<string | null>(null)
  const thanksRef = useRef<HTMLDivElement>(null)
  /** What to copy by hand when the clipboard is not available. */
  const [toCopy, setToCopy] = useState<string | null>(null)

  const institution = shared ?? institutions.find((i) => i.id === cause.institutionId)!
  const onBoard = institutions.some((i) => i.id === institution.id)
  const helped = HELPED.find((h) => h.id === institution.helps)!
  const kind = HELP_KINDS.find((k) => k.id === cause.kind)!
  const cityName = (id: string) => cities.find((c) => c.id === id)!.name
  const supporting = cause.supporters.includes(ME)
  const supporters = cause.supporters.map((id) => (id === ME ? { id, ...me, name: `${me.name} (you)` } : people.find((p) => p.id === id)!))
  const others = cause.supporters.length - (supporting ? 1 : 0)

  const toggle = () => {
    if (supporting) {
      stopSupporting(cause.id)
      toast('You stepped back. Thanks for letting the others know.', '🌿')
    } else {
      supportCause(cause.id)
      setCheers((n) => n + 1)
      toast(`You’re in! ${institution.name} is grateful.`, '🧡')
    }
  }

  const copy = async (what: 'link' | 'message') => {
    const link = shareLink(cause, institution, cause.proposedBy === ME, DEMO, location.origin, import.meta.env.BASE_URL)
    const text = what === 'link' ? link : shareMessage(cause, institution, link)
    try {
      await navigator.clipboard.writeText(text)
      setToCopy(null)
      toast(what === 'link' ? 'Link copied. Paste it where your coworkers talk.' : 'Message copied, link included. Paste it in a chat.', '🔗')
    } catch {
      setToCopy(text)
    }
  }

  const finish = (e: FormEvent) => {
    e.preventDefault()
    if (!achieved.trim()) {
      setProblem('Write one line on what it achieved.')
      return
    }
    markDone(cause.id, achieved.trim())
    setCheers((n) => n + 1)
    toast('Done! Thank you to everyone who made it happen.', '🎉')
    // The form is gone; the thank-you takes the focus.
    requestAnimationFrame(() => thanksRef.current?.focus())
  }

  return (
    <div className={styles.detail}>
      {shared && (
        <p className={styles.shared}>
          <span aria-hidden="true">🔗</span> Shared with you. It’s a preview: this cause was proposed in someone else’s
          browser, so it isn’t on your board.
        </p>
      )}
      <p className={styles.tags}>
        <span>
          <span aria-hidden="true">{kind.emoji}</span> {kind.label}: {kind.description.toLowerCase()}
        </span>
        <span>
          <span aria-hidden="true">📍</span> {cause.cityId ? cityName(cause.cityId) : 'Remote'}
        </span>
        <span>
          <span aria-hidden="true">📅</span> {formatDay(cause.date)}
        </span>
      </p>
      <p>{cause.description}</p>

      <section className={styles.institution} aria-labelledby="detail-institution">
        <h3 id="detail-institution">{institution.name}</h3>
        <VerificationBadge institution={institution} />
        <p className={styles.muted}>
          <span aria-hidden="true">{helped.emoji}</span> Helps {helped.label.toLowerCase()} in {cityName(institution.cityId)}
        </p>
        {institution.does && <p>{institution.does}</p>}
        {onBoard && <Link to={`/institutions?institution=${institution.id}${DEMO ? '&demo' : ''}`}>More about {institution.name}</Link>}
      </section>

      {shared ? (
        <p className={styles.count}>
          Needs {cause.needed} {cause.needed === 1 ? 'person' : 'people'}
        </p>
      ) : (
        <>
          <section aria-labelledby="detail-supporters">
            <h3 id="detail-supporters" className={styles.count}>
              {cause.supporters.length} of {cause.needed} {cause.state === 'done' ? 'helped' : 'supporting'}
              {cheers > 0 && <Burst key={cheers} emoji={cause.state === 'done' ? ['🎉', '✨', '🌟', '🎊', '✨', '🎉'] : ['🧡', '✨', '💛', '🧡', '✨', '💛']} />}
            </h3>
            <span className={styles.bar} aria-hidden="true">
              <span style={{ width: `${(cause.supporters.length / cause.needed) * 100}%` }} />
            </span>
            {supporters.length === 0 ? (
              <p className={styles.muted}>Nobody yet. You could be the first.</p>
            ) : (
              <ul className={styles.people}>
                {supporters.map((p) => (
                  <li key={p.id}>
                    <Avatar avatar={p.avatar} name={p.name} size="sm" />
                    {p.name}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {cause.state === 'done' ? (
            <div ref={thanksRef} tabIndex={-1} className={styles.thanks}>
              {cause.photo && <img className={styles.photo} src={cause.photo.src} alt={cause.photo.alt} />}
              <p className={styles.achieved}>
                <span aria-hidden="true">✨</span> {cause.achieved}
              </p>
              <p>
                Thank you to {cause.supporters.length === 1 ? 'the person' : `all ${cause.supporters.length} people`} who
                supported it{supporting && (others ? ', you among them' : ': you')}. It already happened, so it takes no more
                support.
              </p>
            </div>
          ) : (
            <div className={styles.actions}>
              {cause.state === 'full' && !supporting && (
                <p className={styles.muted}>
                  All {cause.needed} places are taken, so it can’t take more support. If someone steps back, a place opens
                  again.
                </p>
              )}
              {supporting && <p className={styles.muted}>You’re supporting it. If plans change, you can step back.</p>}
              {(cause.state === 'open' || supporting) && (
                <Button variant={supporting ? 'secondary' : 'primary'} onClick={toggle}>
                  {supporting ? 'Stop supporting' : 'I’ll support it'}
                </Button>
              )}
              {cause.proposedBy === ME && (
                <form className={styles.finish} onSubmit={finish} noValidate>
                  <label htmlFor="achieved">You proposed it. Once it has happened, what did it achieve? One line.</label>
                  <input
                    id="achieved"
                    className={styles.input}
                    maxLength={140}
                    placeholder="Like “Twelve children heard a story”"
                    aria-invalid={problem !== null}
                    aria-describedby="achieved-error"
                    value={achieved}
                    onChange={(e) => {
                      setAchieved(e.target.value)
                      setProblem(null)
                    }}
                  />
                  <p id="achieved-error" className={styles.error}>
                    {problem}
                  </p>
                  <Button type="submit" variant="secondary">
                    Mark as done
                  </Button>
                </form>
              )}
            </div>
          )}

          <section className={styles.share} aria-labelledby="detail-share">
            <h3 id="detail-share">Share it with coworkers</h3>
            <div className={styles.shareButtons}>
              <Button variant="secondary" size="sm" onClick={() => copy('link')}>
                Copy link
              </Button>
              <Button variant="secondary" size="sm" onClick={() => copy('message')}>
                Copy message
              </Button>
            </div>
            {toCopy !== null && (
              <>
                <label htmlFor="share-text" className={styles.muted}>
                  Copying isn’t available here. It’s selected below: copy it by hand.
                </label>
                <textarea
                  id="share-text"
                  className={styles.input}
                  readOnly
                  rows={4}
                  value={toCopy}
                  autoFocus
                  onFocus={(e) => e.currentTarget.select()}
                />
              </>
            )}
          </section>
        </>
      )}
    </div>
  )
}
