import { loadCatalog } from '@/i18n'
import { beforeAll, describe, expect, it } from 'vitest'
import { getSavingsEntryLabel, getSavingsEntryNote } from './labels'

const december = {
  type: 'BUDGET' as const,
  year: 2026,
  month: 12,
  incomeNames: ['Prime', 'Salaire'],
}

beforeAll(() => loadCatalog('fr'))

describe('savings labels', () => {
  it('names the incomes behind the savings of a month under a short label', () => {
    expect(getSavingsEntryLabel(december, 'fr')).toBe(
      'Épargne de décembre 2026'
    )
    expect(getSavingsEntryNote({ details: december })).toBe(
      'Grâce à : Prime + Salaire'
    )
  })

  it('keeps the note of the other entries', () => {
    const details = { type: 'DEBT' as const, contactName: 'Ami' }

    expect(getSavingsEntryNote({ details, note: 'Frigo' })).toBe('Frigo')
    expect(getSavingsEntryNote({ details })).toBeUndefined()
  })

  it('names a withdrawal after its reason, with the precision below', () => {
    const charge = {
      type: 'CHARGE' as const,
      recurringChargeId: 'c',
      chargeName: 'Imprévus',
      label: 'Casque',
    }
    const transfer = {
      type: 'TRANSFER' as const,
      from: 'cash' as const,
      to: 'bank' as const,
    }

    expect(getSavingsEntryLabel(charge, 'fr')).toBe('Imprévus')
    expect(getSavingsEntryNote({ details: charge })).toBe('Casque')
    expect(getSavingsEntryLabel(transfer, 'fr')).toBe(
      'Transfert espèces → banque'
    )
    expect(getSavingsEntryNote({ details: transfer })).toBeUndefined()
  })
})
