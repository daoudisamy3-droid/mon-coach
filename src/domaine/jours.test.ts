import { describe, expect, it } from 'vitest'
import { debutSemaine, ecartJours, jourDe, plusJours } from './jours'

describe('jours', () => {
  it('fait commencer la journée à 4 h', () => {
    expect(jourDe(new Date(2026, 11, 12, 3, 59))).toBe('2026-12-11')
    expect(jourDe(new Date(2026, 11, 12, 4, 0))).toBe('2026-12-12')
  })
  it("garde la coupure de 4 h le jour du changement d'heure", () => {
    expect(jourDe(new Date(2027, 2, 28, 3, 59))).toBe('2027-03-27')
    expect(jourDe(new Date(2027, 2, 28, 4, 0))).toBe('2027-03-28')
    expect(jourDe(new Date(2026, 9, 25, 4, 0))).toBe('2026-10-25')
  })
  it('compte les jours sans être gêné par le changement d\'heure', () => {
    expect(ecartJours('2027-03-27', '2027-03-29')).toBe(2)
    expect(plusJours('2026-12-31', 1)).toBe('2027-01-01')
  })
  it('fait commencer la semaine le vendredi', () => {
    expect(debutSemaine('2026-12-11')).toBe('2026-12-11')
    expect(debutSemaine('2026-12-12')).toBe('2026-12-11')
    expect(debutSemaine('2026-12-17')).toBe('2026-12-11')
    expect(debutSemaine('2026-12-18')).toBe('2026-12-18')
  })
})
