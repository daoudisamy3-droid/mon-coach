import { describe, expect, it } from 'vitest'
import { plusJours } from './jours'
import { coucherTenu, dureeMinutes, proposerPalier } from './sommeil'

describe('sommeil', () => {
  it("compare les heures autour de minuit", () => {
    expect(coucherTenu('23:30', '01:00')).toBe(true)
    expect(coucherTenu('01:00', '01:00')).toBe(true)
    expect(coucherTenu('01:01', '01:00')).toBe(false)
    expect(coucherTenu('00:45', '00:30')).toBe(false)
  })
  it('calcule la durée', () => {
    expect(dureeMinutes('00:20', '06:30')).toBe(370)
    expect(dureeMinutes('23:00', '07:00')).toBe(480)
  })
  const jour = '2027-01-14'
  const nuits = (semaineAvant: number, derniere: number) =>
    Array.from({ length: 14 }, (_, i) => ({
      jour: plusJours(jour, -i),
      coucher: (i < 7 ? i < derniere : i - 7 < semaineAvant) ? '00:50' : '02:00',
    }))
  it('propose 0 h 30 après deux semaines à 5 nuits sur 7', () => {
    expect(proposerPalier(nuits(5, 5), '01:00', jour)).toBe('00:30')
    expect(proposerPalier(nuits(4, 7), '01:00', jour)).toBeNull()
    expect(proposerPalier(nuits(7, 4), '01:00', jour)).toBeNull()
  })
  it("s'arrête à 0 h 30", () => {
    expect(proposerPalier(nuits(7, 7), '00:30', jour)).toBeNull()
  })
})
