import { describe, expect, it } from 'vitest'
import { INSTITUTIONS } from './data/giving'
import type { Institution } from './types'
import { EXAMPLE_INSTITUTION, toNewInstitution } from '../pages/institutions/institutionDraft'
import { checkInstitution, verifyInstitution } from './verify'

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

describe('simulated check of an added institution', () => {
  const lisbon = { name: 'Casa do Farol', cityId: 'lisbon', address: 'Rua do Farol 3', phone: '+351 210 000 000', email: 'ola@casadofarol.example.org' }
  const check = (changes: object, what: string) => checkInstitution({ ...lisbon, ...changes }).checks.find((c) => c.what === what)
  /** Flagged with a reason only: the check cannot know the right value. */
  const noFix = { result: 'wrong', reason: expect.any(String), found: undefined }

  it('verifies the example institution, and a complete, plausible one', () => {
    expect(checkInstitution(toNewInstitution(EXAMPLE_INSTITUTION)).status).toBe('verified')
    expect(checkInstitution(lisbon).status).toBe('verified')
  })

  it('suggests the city’s country code for a phone with another country’s', () => {
    const phone = check({ phone: '+34 912 345 678' }, 'phone')!
    expect(phone).toMatchObject({ result: 'wrong', found: '+351 912 345 678' })
    expect(phone.reason).toContain('+351')
    expect(checkInstitution({ ...lisbon, phone: '+34 912 345 678' }).status).toBe('needs-fixes')
    expect(check({ phone: '+44 20 7946 0000' }, 'phone')!.found).toBe('+351 20 7946 0000')
    expect(check({ phone: phone.found }, 'phone')!.result).toBe('ok')
  })

  it('adds the country code to a phone written without one, also after 00', () => {
    expect(check({ phone: '021 000 0000' }, 'phone')).toMatchObject({ result: 'wrong', found: '+351 21 000 0000' })
    expect(check({ phone: '00351 210 000 000' }, 'phone')!.result).toBe('ok')
  })

  it('flags a phone or email that is not well formed, with no fix', () => {
    for (const phone of ['+351 12', '+351 abc 000 000', '+351 1234567890123456']) expect(check({ phone }, 'phone')).toEqual({ what: expect.any(String), ...noFix })
    expect(check({ email: 'ola@casadofarol' }, 'email')).toEqual({ what: expect.any(String), ...noFix })
  })

  it('flags a free-mail email, and one whose domain has nothing to do with the name, with no fix', () => {
    for (const email of ['casadofarol@gmail.com', 'farol@hotmail.pt', 'farol@yahoo.co.uk']) {
      const c = check({ email }, 'email')!
      expect(c, email).toEqual({ what: expect.any(String), ...noFix })
      expect(c.reason, email).toContain('free-mail')
    }
    const other = check({ email: 'info@acme-widgets.com' }, 'email')!
    expect(other).toEqual({ what: expect.any(String), ...noFix })
    expect(other.reason).toContain('nothing to do')
    expect(check({ name: 'Lar Bem-Te-Vi', email: 'ola@lbtv.org' }, 'email')!.result).toBe('ok')
  })

  it('cannot confirm one with no address and no contact, and names what is missing', () => {
    const v = checkInstitution({ name: 'Casa do Farol', cityId: 'lisbon' })
    expect(v.status).toBe('unconfirmed')
    expect(v.checks.map((c) => [c.what, c.result])).toEqual([['address', 'unknown'], ['contact', 'unknown']])
  })

  it('gives the same result for the same data', () => {
    const odd = { ...lisbon, phone: '+34 912 345 678', email: 'x@gmail.com' }
    expect({ ...checkInstitution(odd), checkedAt: null }).toEqual({ ...checkInstitution({ ...odd }), checkedAt: null })
  })

  it('keeps the record an added institution was given when it was added', async () => {
    const verification = checkInstitution(lisbon)
    expect(await verifyInstitution({ ...lisbon, phone: '+34 1', verification })).toBe(verification)
  })
})
