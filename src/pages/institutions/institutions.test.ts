import { describe, expect, it } from 'vitest'
import { INSTITUTIONS, sampleCauses } from '../../world/data/giving'
import { apply, createSim, ME } from '../../world/engine'
import { institutionCauses, institutionList } from './institutions'

const NOW = Date.UTC(2026, 11, 14, 12)
const causes = sampleCauses(NOW)

describe('institution list', () => {
  it('lists every institution with its open causes, those with open causes first', () => {
    const noneOpen = { ...INSTITUTIONS[0], id: 'none-open' }
    const list = institutionList([noneOpen, ...INSTITUTIONS], causes, null, null)
    expect(list.length).toBe(9)
    expect(list.at(-1)!.institution.id).toBe('none-open')
    expect(list.at(-1)!.open).toBe(0)
    // Farolim has one open and one full cause; its done ones would not count.
    expect(list.find((e) => e.institution.id === 'farolim')!.open).toBe(2)
  })

  it('filters by who institutions help', () => {
    const list = institutionList(INSTITUTIONS, causes, 'hungry', null)
    expect(list.map((e) => e.institution.id).sort()).toEqual(['olla-vecina', 'saffron-pantry'])
  })

  it('includes an institution I add while proposing a cause', () => {
    const sim = apply(createSim(1, NOW), {
      type: 'propose',
      cause: { ...causes[0], id: 'my-cause-1', institutionId: 'my-institution-1', proposedBy: ME, supporters: [] },
      institution: { id: 'my-institution-1', name: 'Corner Shelter', helps: 'homeless', cityId: 'lisbon', does: '', story: '' },
    })
    const mine = institutionList(sim.institutions, sim.causes, 'homeless', null).find((e) => e.institution.id === 'my-institution-1')
    expect(mine?.open).toBe(1)
  })

  it('filters by city, together with who they help', () => {
    const inLisbon = institutionList(INSTITUTIONS, causes, null, 'lisbon').map((e) => e.institution)
    expect(inLisbon.length).toBeGreaterThan(0)
    expect(inLisbon.length).toBeLessThan(INSTITUTIONS.length)
    expect(inLisbon.every((i) => i.cityId === 'lisbon')).toBe(true)
    expect(institutionList(INSTITUTIONS, causes, 'hungry', 'lisbon')).toEqual(
      institutionList(INSTITUTIONS, causes, 'hungry', null).filter((e) => e.institution.cityId === 'lisbon'),
    )
    expect(institutionList(INSTITUTIONS, causes, null, 'nowhere')).toEqual([])
  })

  it('includes an institution I add in my city under my city', () => {
    const sim = apply(createSim(1, NOW), {
      type: 'add-institution',
      institution: { id: 'my-institution-1', name: 'Corner Shelter', helps: 'homeless', cityId: 'lisbon', does: '', story: '' },
    })
    expect(institutionList(sim.institutions, sim.causes, null, 'lisbon').map((e) => e.institution.id)).toContain('my-institution-1')
  })
})

describe('an institution’s causes', () => {
  it('shows done causes newest first', () => {
    const extra = { ...causes.find((c) => c.institutionId === 'olla-vecina' && c.state === 'done')!, id: 'older', date: '2020-01-01' }
    const { done } = institutionCauses([extra, ...causes], 'olla-vecina')
    expect(done.map((c) => c.id)).toEqual(['c14', 'older'])
  })

  it('shows each supporter once, across all its causes', () => {
    const [first, second] = causes.filter((c) => c.institutionId === 'farolim')
    const shared = { ...second, supporters: [...second.supporters, first.supporters[0]] }
    const { supporters } = institutionCauses([first, shared], 'farolim')
    expect(supporters.length).toBe(new Set([...first.supporters, ...second.supporters]).size)
    expect(new Set(supporters).size).toBe(supporters.length)
  })

  it('has nothing done for an institution without done causes', () => {
    expect(institutionCauses(causes, 'farolim').done).toEqual([])
  })
})
