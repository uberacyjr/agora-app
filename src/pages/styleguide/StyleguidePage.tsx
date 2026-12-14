import { useState } from 'react'
import { Avatar } from '../../ui/Avatar'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { Chip } from '../../ui/Chip'
import { Drawer } from '../../ui/Drawer'
import { StatusBubble } from '../../ui/StatusBubble'
import { TenureBadge } from '../../ui/TenureBadge'
import { toast } from '../../ui/toast'
import { TopNav } from '../../ui/TopNav'
import { HOBBIES, MOODS, STATUSES, ZONES } from '../../world/catalog'
import { statusOf } from '../../world/status'
import { useWorld } from '../../world/store'
import { monthsAgo } from '../../world/tenure'
import type { ActivityEvent, Person } from '../../world/types'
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
  const [picked, setPicked] = useState<string[]>(['coffee'])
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
            <Button variant="secondary" onClick={() => toast('Mei waved at you', '👋')}>
              Show toast
            </Button>
          </div>
          <div className={styles.row}>
            <Avatar avatar={SAMPLE} name="Sample sm" size="sm" />
            <Avatar avatar={SAMPLE} name="Sample md" size="md" />
            <Avatar avatar={SAMPLE} name="Sample lg" size="lg" />
            <Avatar avatar={SAMPLE} name="Sample xl" size="xl" />
            <StatusBubble>☕ Coffee break, back in 10</StatusBubble>
          </div>
          <Card className={styles.card}>
            <h3>Card</h3>
            <p>A calm surface for grouping things.</p>
          </Card>
          <h3>Tenure badges</h3>
          <div className={styles.row}>
            {[2, 18, 48, 84, 130].map((m) => (
              <TenureBadge key={m} joined={monthsAgo(m)} />
            ))}
          </div>
          <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Drawer">
            <p>Panels slide in from the right. Escape closes them.</p>
          </Drawer>
        </section>

        <section>
          <h2>Statuses</h2>
          <ul>
            {STATUSES.map((s) => (
              <li key={s.id}>
                {s.emoji} <strong>{s.label}</strong>: {s.description} (
                {s.zones.map((id) => ZONES.find((z) => z.id === id)!.label).join(' or ')})
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Hobbies</h2>
          <div className={styles.row}>
            {HOBBIES.map((h) => (
              <Chip key={h.id} label={h.label} emoji={h.emoji} selected={picked.includes(h.id)} onClick={() => toggle(h.id)} />
            ))}
          </div>
        </section>

        <DebugSection />
      </main>
    </>
  )
}

function describe(event: ActivityEvent, people: Person[]) {
  const name = people.find((p) => p.id === event.personId)?.name
  switch (event.type) {
    case 'status':
      return `${name} went from ${statusOf(event.from).label} to ${statusOf(event.status).label}`
    case 'mood':
      return `${name} is now ${MOODS.find((m) => m.id === event.mood)!.label.toLowerCase()}`
    case 'reaction':
      return event.toMe ? `${name} sent me: ${event.reaction}` : `I sent ${name}: ${event.reaction}`
    case 'reply':
      return `${name} ${event.accepted ? 'accepted' : 'postponed'} my coffee invite`
  }
}

function DebugSection() {
  const world = useWorld()
  const [seed, setSeed] = useState(String(world.seed))
  const square = world.people.filter((p) => p.inMySquare)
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
        Clock {new Date(world.clock).toLocaleTimeString('en-GB')} · Global counter{' '}
        <strong>{world.globalCount.toLocaleString('en')}</strong> · Seed {world.seed} · My profile:{' '}
        {world.me ? world.me.name : 'none'}
      </p>
      <div className={styles.columns}>
        <div>
          <h3>My square ({square.length})</h3>
          <ul className={styles.list}>
            {square.map((p) => (
              <li key={p.id}>
                {p.avatar.face} {p.name}: {statusOf(p.status).label}, {ZONES.find((z) => z.id === p.zone)!.label},{' '}
                {MOODS.find((m) => m.id === p.mood)!.emoji}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Activity ({world.events.length})</h3>
          <ol className={styles.list}>
            {world.events.slice(0, 20).map((e) => (
              <li key={e.id}>
                {new Date(e.at).toLocaleTimeString('en-GB')} {describe(e, world.people)}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
