import { useState } from 'react'
import { Avatar } from '../../ui/Avatar'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { Chip } from '../../ui/Chip'
import { Drawer } from '../../ui/Drawer'
import { toast } from '../../ui/toast'
import { TopNav } from '../../ui/TopNav'
import { VerificationMark } from '../../ui/VerificationBadge'
import { HELP_KINDS, HELPED } from '../../world/catalog'
import { useWorld } from '../../world/store'
import { VERIFICATION_LABELS } from '../../world/verify'
import styles from './StyleguidePage.module.css'

const PALETTE = [
  ['Marble', '--marble'],
  ['Marble white', '--marble-white'],
  ['Marble shade', '--marble-shade'],
  ['Stone', '--stone'],
  ['Navy', '--navy'],
  ['Navy night (map)', '--navy-night'],
  ['Ink muted', '--ink-muted'],
  ['Terracotta', '--terracotta'],
  ['Terracotta soft', '--terracotta-soft'],
  ['Olive', '--olive'],
  ['Olive soft', '--olive-soft'],
  ['Soft gold', '--gold'],
  ['Gold deep', '--gold-deep'],
  ['Gold soft', '--gold-soft'],
  ['Night text', '--night-text'],
  ['Night muted', '--night-muted'],
]

const TYPE_SCALE = ['--text-3xl', '--text-2xl', '--text-xl', '--text-lg', '--text-md', '--text-sm', '--text-xs']

const SAMPLE = { face: '🧑🏽', color: '#e9d9a6' }

export function StyleguidePage() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [picked, setPicked] = useState<string[]>(['hands'])
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))

  return (
    <>
      <TopNav />
      <main className={styles.page}>
        <h1>Styleguide</h1>

        <section>
          <h2>Palette</h2>
          <div className={styles.grid}>
            {PALETTE.map(([name, token]) => (
              <div key={token} className={styles.swatch}>
                <div className={styles.color} style={{ background: `var(${token})` }} />
                <strong>{name}</strong>
                <code>{token}</code>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2>Type</h2>
          {TYPE_SCALE.map((token, i) => (
            <p key={token} style={{ fontSize: `var(${token})`, fontFamily: i < 3 ? 'var(--font-display)' : undefined }}>
              {i < 3 ? 'Cormorant Garamond' : 'Source Sans 3'} · <code>{token}</code>
            </p>
          ))}
        </section>

        <section>
          <h2>Primitives</h2>
          <div className={styles.row}>
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button size="sm">Small</Button>
            <Button variant="secondary" onClick={() => setDrawerOpen(true)}>
              Open drawer
            </Button>
            <Button variant="secondary" onClick={() => toast('Thank you for supporting this cause', '💛')}>
              Show toast
            </Button>
          </div>
          <div className={styles.row}>
            <Avatar avatar={SAMPLE} name="Sample sm" size="sm" />
            <Avatar avatar={SAMPLE} name="Sample md" size="md" />
            <Avatar avatar={SAMPLE} name="Sample lg" size="lg" />
            <Avatar avatar={SAMPLE} name="Sample xl" size="xl" />
          </div>
          <Card className={styles.card}>
            <h3>Card</h3>
            <p>A calm surface for grouping things.</p>
          </Card>
          <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Drawer">
            <p>Panels slide in from the right. Escape closes them.</p>
          </Drawer>
        </section>

        <section>
          <h2>Who institutions help</h2>
          <ul>
            {HELPED.map((h) => (
              <li key={h.id}>
                {h.emoji} {h.label}
              </li>
            ))}
          </ul>
          <h2>Kinds of help</h2>
          <div className={styles.row}>
            {HELP_KINDS.map((h) => (
              <Chip key={h.id} label={h.label} emoji={h.emoji} selected={picked.includes(h.id)} onClick={() => toggle(h.id)} />
            ))}
          </div>
        </section>

        <section>
          <h2>Verification</h2>
          <div className={styles.row}>
            {(Object.keys(VERIFICATION_LABELS) as (keyof typeof VERIFICATION_LABELS)[]).map((status) => (
              <span key={status} className={styles.row}>
                <VerificationMark status={status} />
                <VerificationMark status={status} compact />
              </span>
            ))}
          </div>
        </section>

        <DebugSection />
      </main>
    </>
  )
}

function DebugSection() {
  const world = useWorld()
  const [seed, setSeed] = useState(String(world.seed))
  return (
    <section>
      <h2>Debug: simulated world</h2>
      <div className={styles.row}>
        <Button variant="secondary" onClick={() => world.setPaused(!world.paused)}>
          {world.paused ? 'Resume' : 'Pause'}
        </Button>
        {[1, 10].map((s) => (
          <Chip key={s} label={`${s}x`} selected={world.speed === s} onClick={() => world.setSpeed(s)} />
        ))}
        <label>
          Seed <input value={seed} onChange={(e) => setSeed(e.target.value)} size={10} />
        </label>
        <Button variant="secondary" onClick={() => world.reseed(Number(seed) || 0)}>
          Restart with seed
        </Button>
        <Button variant="ghost" onClick={world.resetProfile} disabled={!world.me}>
          Reset my profile
        </Button>
      </div>
      <p>
        Clock {new Date(world.clock).toLocaleTimeString('en-GB')} · Seed {world.seed} · My profile:{' '}
        {world.me ? world.me.name : 'none'}
      </p>
      <div className={styles.columns}>
        <div>
          <h3>Causes ({world.causes.length})</h3>
          <ul className={styles.list}>
            {world.causes.map((c) => (
              <li key={c.id}>
                {c.title}: {c.state}, {c.supporters.length} of {c.needed}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Activity ({world.events.length})</h3>
          <ol className={styles.list}>
            {world.events.slice(0, 20).map((e) => (
              <li key={e.id}>
                {new Date(e.at).toLocaleTimeString('en-GB')} {world.people.find((p) => p.id === e.personId)!.name} supports {world.causes.find((c) => c.id === e.causeId)!.title}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
