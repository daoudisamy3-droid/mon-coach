import { describe, expect, it } from 'vitest'
import { EXERCICES } from './programme'
import { proposer, type Contexte, type Passage } from './progression'

const ctx: Contexte = { jour: '2027-01-16', semainesActives: 3, halteres: [8, 10, 12] }
const p = (jour: string, charge: number | null, ...reps: number[]): Passage => ({ jour, series: reps.map((r) => ({ reps: r, charge })) })
const incline = EXERCICES['developpe-incline']!
const tirage = EXERCICES['tirage-large']!
const marteauMaison = EXERCICES['marteau-maison']!

describe('proposer', () => {
  it('donne la charge de départ, ou laisse choisir', () => {
    expect(proposer(incline, [], ctx).charge).toBe(10)
    expect(proposer(EXERCICES['presse']!, [], ctx).charge).toBeNull()
  })
  it("monte d'un cran après 12 reps partout", () => {
    const r = proposer(incline, [p('2027-01-09', 10, 12, 12, 12)], ctx)
    expect(r.charge).toBe(12)
    expect(r.raison).toContain('12-12-12')
    expect(proposer(tirage, [p('2027-01-09', 30, 13, 12, 12)], ctx).charge).toBe(35)
  })
  it('ne monte pas si une série manque ou est sous 12', () => {
    expect(proposer(incline, [p('2027-01-09', 10, 12, 12, 11)], ctx).charge).toBe(10)
    expect(proposer(incline, [p('2027-01-09', 10, 12, 12)], ctx).charge).toBe(10)
  })
  it('ne monte pas depuis une charge faite sur la seule dernière série', () => {
    const mixte: Passage = { jour: '2027-01-09', series: [{ reps: 12, charge: 10 }, { reps: 12, charge: 10 }, { reps: 12, charge: 12 }] }
    expect(proposer(incline, [mixte], ctx).charge).toBe(12)
  })
  it('reste stable les deux premières semaines', () => {
    expect(proposer(incline, [p('2027-01-09', 10, 12, 12, 12)], { ...ctx, semainesActives: 2 }).charge).toBe(10)
  })
  it('descend après deux passages sous 8 reps à la même charge', () => {
    const dur = p('2027-01-09', 12, 8, 7, 6)
    expect(proposer(incline, [p('2027-01-02', 12, 8, 8, 7), dur], ctx).charge).toBe(10)
    expect(proposer(incline, [dur], ctx).charge).toBe(12)
    expect(proposer(incline, [p('2027-01-02', 10, 8, 8, 7), dur], ctx).charge).toBe(12)
  })
  it("enlève un seul cran après plus de 28 jours, même si tout était réussi", () => {
    expect(proposer(incline, [p('2026-12-18', 12, 12, 12, 12)], ctx).charge).toBe(10)
    expect(proposer(incline, [p('2026-12-19', 12, 10, 10, 10)], ctx).charge).toBe(12)
  })
  it("suit les haltères possédés à la maison", () => {
    expect(proposer(marteauMaison, [p('2027-01-09', 8, 12, 12, 12)], ctx).charge).toBe(10)
    expect(proposer(marteauMaison, [p('2027-01-09', 12, 12, 12, 12)], ctx).charge).toBe(12)
    expect(proposer(marteauMaison, [p('2027-01-09', 10, 12, 12, 12)], { ...ctx, halteres: [10, 16] }).charge).toBe(16)
  })
  it('ne descend jamais à zéro', () => {
    expect(proposer(incline, [p('2026-12-01', 2, 8, 8, 8)], ctx).charge).toBe(2)
  })
  it('ne propose pas de charge au poids du corps', () => {
    expect(proposer(EXERCICES['pompes-diamant']!, [p('2027-01-09', null, 12, 12)], ctx).charge).toBeNull()
  })
})
