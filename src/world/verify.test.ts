import { describe, expect, it } from 'vitest'
import { INSTITUTIONS } from './data/giving'
import type { Institution } from './types'
import { verifyInstitution } from './verify'

describe('sample verification records', () => {
  it('gives every sample institution a checked record with existence, address, phone and email', () => {
    for (const i of INSTITUTIONS) {
      const v = i.verification!
      expect(v.status, i.name).not.toBe('checking')
      expect(Date.parse(v.checkedAt!), i.name).not.toBeNaN()
      expect(v.checks.map((c) => c.what), i.name).toEqual(['existence', 'address', 'phone', 'email'])
      for (const c of v.checks) expect(c.reason, i.name).not.toBe('')
    }
  })

  it('shows every status but checking, most of them verified', () => {
    const statuses = INSTITUTIONS.map((i) => i.verification!.status)
    expect(new Set(statuses)).toEqual(new Set(['verified', 'needs-fixes', 'unconfirmed']))
    expect(statuses.filter((s) => s === 'verified').length).toBeGreaterThan(INSTITUTIONS.length / 2)
  })

  it('matches each status to its checks, and a mismatch says what was found', () => {
    for (const { name, verification: v } of INSTITUTIONS) {
      const results = v!.checks.map((c) => c.result)
      if (v!.status === 'verified') expect(results.every((r) => r === 'ok'), name).toBe(true)
      if (v!.status === 'needs-fixes') expect(results, name).toContain('wrong')
      if (v!.status === 'unconfirmed') expect(results, name).toContain('unknown')
      for (const c of v!.checks) expect(c.result === 'wrong', name).toBe(c.found !== undefined)
    }
  })
})

describe('verifier', () => {
  const added: Institution = { id: 'my-institution-1', name: 'Corner Pantry', helps: 'hungry', cityId: 'lisbon', does: '', story: '' }

  it('returns a sample institution’s own record', async () => {
    expect(await verifyInstitution(INSTITUTIONS[0])).toBe(INSTITUTIONS[0].verification)
  })

  it('checks an added institution from its data alone, with the same result each time', async () => {
    const first = await verifyInstitution(added)
    const again = await verifyInstitution({ ...added })
    expect(first.status).not.toBe('checking')
    expect(first.checks.length).toBeGreaterThan(0)
    expect(Date.parse(first.checkedAt!)).not.toBeNaN()
    expect({ ...again, checkedAt: null }).toEqual({ ...first, checkedAt: null })
  })
})
