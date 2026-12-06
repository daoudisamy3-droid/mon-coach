import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { EXERCICES, SEANCES, remplacants } from './programme'

const salle = ['A', 'B', 'C'] as const

describe('programme', () => {
  it('a 6 exercices par séance de salle et 4 à la maison', () => {
    for (const t of salle) expect(SEANCES[t].exercices).toHaveLength(6)
    expect(SEANCES.maison.exercices).toHaveLength(4)
  })
  it('garde 3 exercices en version 25 min', () => {
    for (const t of salle) {
      expect(SEANCES[t].court).toHaveLength(3)
      for (const id of SEANCES[t].court) expect(SEANCES[t].exercices).toContain(id)
    }
  })
  it('ne cite que des exercices connus', () => {
    for (const s of Object.values(SEANCES)) for (const id of s.exercices) expect(EXERCICES[id]?.id).toBe(id)
  })
  it('a deux photos pour chaque exercice', () => {
    for (const e of Object.values(EXERCICES))
      for (const n of [0, 1]) expect(existsSync(`public/exercices/${e.photo}-${n}.jpg`), `${e.photo}-${n}`).toBe(true)
  })
  it('propose un remplaçant du même muscle pour chaque exercice de salle du programme', () => {
    for (const t of salle)
      for (const id of SEANCES[t].exercices) {
        const r = remplacants(id)
        expect(r.length, id).toBeGreaterThan(0)
        for (const e of r) {
          expect(e.id).not.toBe(id)
          expect(e.groupe).toBe(EXERCICES[id]!.groupe)
          expect(e.lieu).toBe('salle')
        }
      }
  })
  it('part des charges de reprise prévues', () => {
    expect(EXERCICES['developpe-incline']!.depart).toBe(10)
    expect(EXERCICES['developpe-couche']!.depart).toBe(12)
    expect(EXERCICES['tirage-large']!.depart).toBe(30)
    expect(EXERCICES['presse']!.depart).toBeNull()
    expect(EXERCICES['crunch-machine']!.cran).toBe(2.5)
  })
})
