import { describe, expect, it } from 'vitest'
import { plusJours } from './jours'
import type { TypeSeance } from './programme'
import { bilan, prochaineSeance, semainesActives, type SeanceFaite } from './semaine'

const S1 = '2026-12-11' // un vendredi
const f = (type: TypeSeance, jour: string): SeanceFaite => ({ type, jour })
/** Semaine n (0 = S1) tenue : A samedi, B dimanche. */
const tenue = (n: number) => [f('A', plusJours(S1, n * 7 + 1)), f('B', plusJours(S1, n * 7 + 2))]

describe('prochaineSeance', () => {
  it('enchaîne A, B, C puis maison', () => {
    expect(prochaineSeance([], '2026-12-12')).toBe('A')
    expect(prochaineSeance([f('A', '2026-12-11')], '2026-12-12')).toBe('B')
    expect(prochaineSeance([f('A', '2026-12-11'), f('B', '2026-12-12')], '2026-12-13')).toBe('C')
    expect(prochaineSeance([f('A', '2026-12-11'), f('B', '2026-12-12'), f('C', '2026-12-13')], '2026-12-15')).toBe('maison')
  })
  it('repart de A la semaine suivante', () => {
    expect(prochaineSeance(tenue(0), '2026-12-19')).toBe('A')
  })
  it('commence par B si elle a manqué la semaine précédente', () => {
    const avant = [f('A', '2026-12-13')]
    expect(prochaineSeance(avant, '2026-12-19')).toBe('B')
    expect(prochaineSeance([...avant, f('B', '2026-12-19')], '2026-12-20')).toBe('A')
  })
})

describe('bilan', () => {
  it('part de zéro', () => {
    expect(bilan([], '2026-12-12')).toEqual({ serie: 0, record: 0, faitesSemaine: 0, tenue: false, jokerUtilise: false })
  })
  it("compte les semaines tenues, celle en cours comprise dès qu'elle est tenue", () => {
    const b = bilan([...tenue(0), ...tenue(1), ...tenue(2)], plusJours(S1, 16))
    expect(b).toMatchObject({ serie: 3, record: 3, faitesSemaine: 2, tenue: true })
  })
  it('ne casse rien quand la semaine en cours est incomplète', () => {
    expect(bilan([...tenue(0), ...tenue(1)], plusJours(S1, 14))).toMatchObject({ serie: 2, tenue: false })
  })
  it('utilise un joker pour une semaine ratée', () => {
    expect(bilan([...tenue(0), ...tenue(2)], plusJours(S1, 16))).toMatchObject({ serie: 2, jokerUtilise: true })
  })
  it('repart de zéro au deuxième raté en moins de 4 semaines, en gardant le record', () => {
    const s = [...tenue(0), ...tenue(1), ...tenue(3)]
    expect(bilan(s, plusJours(S1, 35))).toMatchObject({ serie: 0, record: 3 })
  })
  it('rend le joker au bout de 4 semaines', () => {
    const s = [...tenue(0), ...tenue(2), ...tenue(3), ...tenue(4)]
    expect(bilan(s, plusJours(S1, 42))).toMatchObject({ serie: 4 })
  })
  it('demande deux jours différents', () => {
    expect(bilan([f('A', '2026-12-12'), f('B', '2026-12-12')], '2026-12-12')).toMatchObject({ faitesSemaine: 1, tenue: false })
  })
  it('compte le bonus maison', () => {
    expect(bilan([f('A', '2026-12-12'), f('maison', '2026-12-15')], '2026-12-15').tenue).toBe(true)
  })
})

describe('semainesActives', () => {
  it('compte la semaine en cours et les semaines avec séance', () => {
    expect(semainesActives([], '2026-12-12')).toBe(1)
    expect(semainesActives(tenue(0), '2026-12-13')).toBe(1)
    expect(semainesActives(tenue(0), '2026-12-19')).toBe(2)
    expect(semainesActives([...tenue(0), ...tenue(1)], '2026-12-26')).toBe(3)
  })
})
