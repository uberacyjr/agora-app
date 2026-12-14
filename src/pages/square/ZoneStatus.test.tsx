import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { PEOPLE } from '../../world/data/people'
import { withStatus } from '../../world/status'
import { useWorld } from '../../world/store'
import type { StatusId } from '../../world/types'
import { ZoneStatus } from './ZoneStatus'

/** What the card says about someone who took this status 3 min 12 s ago. */
function render(status: StatusId, showTime?: boolean) {
  // Server rendering reads the store's initial state.
  const zoneSince = useWorld.getInitialState().clock - 192_000
  const person = withStatus({ ...PEOPLE[0], zone: 'cafe', status, zoneSince }, status)
  return renderToStaticMarkup(<ZoneStatus person={person} showTime={showTime} />)
}

describe('zone status', () => {
  it('shows the zone and the time in it', () => {
    expect(render('working')).toContain('Focus Hall · 3 min 12 s')
  })

  it('leaves the zone and the time out when asked to', () => {
    const html = render('working', false)
    expect(html).toContain('💻 Working')
    expect(html).not.toContain('Focus Hall')
    expect(html).not.toContain('3 min 12 s')
  })

  it('shows no zone or duration for someone who is Away', () => {
    const html = render('away')
    expect(html).toContain('🌙 Away')
    expect(html).not.toContain('Away ·')
    expect(html).not.toContain('3 min 12 s')
  })
})
