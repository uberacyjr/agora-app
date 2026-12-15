import { describe, expect, it } from 'vitest'
import { INSTITUTIONS, sampleCauses } from '../../world/data/giving'
import type { Cause, Institution } from '../../world/types'
import { decodeShared, encodeShared, SHARED_ID, shareLink, shareMessage } from './share'

const sample = sampleCauses(Date.UTC(2026, 11, 14, 12))[0]
const sampleInstitution = INSTITUTIONS.find((i) => i.id === sample.institutionId)!

const mine: Cause = {
  id: 'my-cause-1',
  institutionId: 'my-institution-1',
  title: 'Pintar el refugio de Lomas — “sábado” & café?',
  description: 'Ação de pintura: crianças, 🎨 & 50% / +=?#',
  cityId: null,
  date: '2026-12-19',
  kind: 'hands',
  needed: 6,
  proposedBy: 'me',
  supporters: ['me'],
  state: 'open',
}
const myInstitution: Institution = {
  id: 'my-institution-1',
  name: 'Refugio Lomas Ñandú',
  does: 'Gives shelter to dogs and cats.',
  helps: 'homeless',
  cityId: sampleInstitution.cityId,
  story: 'Not carried.',
  phone: '+351 000',
}

describe('encoding a shared cause', () => {
  it('round-trips a cause and its own institution, accents and symbols included', () => {
    const shared = decodeShared(encodeShared(mine, myInstitution))!
    expect(shared.cause).toEqual({ ...mine, id: SHARED_ID, institutionId: SHARED_ID, proposedBy: '', supporters: [] })
    expect(shared.institution).toEqual({
      id: SHARED_ID,
      name: myInstitution.name,
      does: myInstitution.does,
      helps: myInstitution.helps,
      cityId: myInstitution.cityId,
      story: '',
    })
  })

  it('carries a sample institution by its id', () => {
    const shared = decodeShared(encodeShared({ ...mine, institutionId: sampleInstitution.id }, sampleInstitution))!
    expect(shared.institution).toBe(sampleInstitution)
    expect(shared.cause.institutionId).toBe(sampleInstitution.id)
  })

  it('is URL-safe', () => {
    expect(encodeShared(mine, myInstitution)).toMatch(/^[A-Za-z0-9_-]+$/)
  })

  it.each([
    ['empty', ''],
    ['not base64', '%%%'],
    ['cut short', encodeShared(mine, myInstitution).slice(0, 30)],
    ['not JSON', btoa('hello')],
    ['the wrong shape', btoa(JSON.stringify({ title: 'x' }))],
    ['an unknown city', btoa(JSON.stringify(['T', 'D', 'atlantis', '2026-12-19', 'hands', 2, 'x']))],
    ['an unknown institution', btoa(JSON.stringify(['T', 'D', null, '2026-12-19', 'hands', 2, 'nowhere']))],
    ['an unknown kind', btoa(JSON.stringify(['T', 'D', null, '2026-12-19', 'money', 2, sampleInstitution.id]))],
    ['an impossible date', btoa(JSON.stringify(['T', 'D', null, '2026-13-45', 'hands', 2, sampleInstitution.id]))],
    ['no people needed', btoa(JSON.stringify(['T', 'D', null, '2026-12-19', 'hands', 0, sampleInstitution.id]))],
  ])('rejects a damaged payload: %s', (_, text) => {
    expect(decodeShared(text)).toBeNull()
  })
})

describe('the link and message', () => {
  const origin = 'https://example.github.io'

  it('links a sample cause by its address, under the base', () => {
    expect(shareLink(sample, sampleInstitution, false, false, origin, '/agora-app/')).toBe(
      `${origin}/agora-app/causes?cause=${sample.id}`,
    )
  })

  it('carries my own cause inside the link and keeps ?demo', () => {
    const link = shareLink(mine, myInstitution, true, true, origin, '/agora-app/')
    const url = new URL(link)
    expect(url.pathname).toBe('/agora-app/causes')
    expect(url.searchParams.has('demo')).toBe(true)
    expect(decodeShared(url.searchParams.get('shared')!)!.cause.title).toBe(mine.title)
  })

  it('names the cause, the institution, the place and the day, then the link', () => {
    const message = shareMessage(mine, myInstitution, 'LINK')
    expect(message).toContain(mine.title)
    expect(message).toContain(myInstitution.name)
    expect(message).toContain('remotely')
    expect(message).toContain('19 Dec 2026')
    expect(message.endsWith('\nLINK')).toBe(true)
    expect(message.split('\n')).toHaveLength(2)
  })
})
