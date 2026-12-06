import { describe, expect, it } from 'vitest'
import { actualiserCharge, ajouterSerie, modifierSerie, nouvelleSeance, passages, remplacer, resteAFaire, seancesFaites, terminer, basculerSerie, type Seance, type Contexte } from './seance'

const maintenant = new Date(2026, 11, 12, 10, 0).getTime()
const ctx = (seances: Seance[] = []): Contexte => ({ seances, halteres: [8, 10, 12], crans: {}, maintenant })
const toutValider = (s: Seance) =>
  s.exercices.reduce((acc, e, i) => e.series.reduce((a, _, j) => basculerSerie(modifierSerie(a, i, j, { charge: a.exercices[i]!.series[j]!.charge ?? 20 }), i, j, maintenant), acc), s)

describe('nouvelleSeance', () => {
  it('prépare les séries avec la charge proposée', () => {
    const s = nouvelleSeance('A', false, ctx())
    expect(s).toMatchObject({ type: 'A', jour: '2026-12-12', fin: null, position: 0, reposFin: null })
    expect(s.exercices).toHaveLength(6)
    expect(s.exercices[0]!.series).toEqual(Array(3).fill({ reps: 10, charge: 10, faite: false }))
  })
  it('ne garde que 3 exercices en version courte', () => {
    expect(nouvelleSeance('A', true, ctx()).exercices.map((e) => e.id)).toEqual(['developpe-incline', 'tirage-large', 'triceps-poulie'])
  })
  it('garde 2 séries de pompes à la maison', () => {
    expect(nouvelleSeance('maison', false, ctx()).exercices.at(-1)!.series).toHaveLength(2)
  })
  it("tient compte du cran réglé pour l'exercice", () => {
    const avant = (jour: string): Seance => ({ ...toutValider(nouvelleSeance('A', false, ctx())), id: jour, jour, fin: 1 })
    const reussie = { ...avant('2026-12-05'), exercices: avant('x').exercices.map((e) => ({ ...e, series: e.series.map((x) => ({ ...x, reps: 12 })) })) }
    const seances = [avant('2026-11-21'), avant('2026-11-28'), reussie]
    expect(nouvelleSeance('A', false, { ...ctx(seances), crans: { 'tirage-large': 2.5 } }).exercices[2]!.series[0]!.charge).toBe(32.5)
  })
})

describe('séries', () => {
  it('lance le repos à la validation et le coupe si on annule', () => {
    const s = basculerSerie(nouvelleSeance('A', false, ctx()), 0, 0, maintenant)
    expect(s.exercices[0]!.series[0]!.faite).toBe(true)
    expect(s.reposFin).toBe(maintenant + 120_000)
    expect(basculerSerie(s, 0, 0, maintenant).reposFin).toBeNull()
  })
  it('refuse de valider une série sans charge', () => {
    const s = nouvelleSeance('B', false, ctx())
    expect(basculerSerie(s, 0, 0, maintenant)).toBe(s)
  })
  it('valide sans charge au poids du corps', () => {
    expect(basculerSerie(nouvelleSeance('maison', false, ctx()), 3, 0, maintenant).exercices[3]!.series[0]!.faite).toBe(true)
  })
  it('ne lance pas de repos après la toute dernière série', () => {
    const s = toutValider(nouvelleSeance('A', false, ctx()))
    expect(s.reposFin).toBeNull()
    expect(resteAFaire(s)).toBe(0)
  })
  it('reporte une nouvelle charge sur les séries suivantes non faites', () => {
    let s = basculerSerie(nouvelleSeance('A', false, ctx()), 0, 0, maintenant)
    s = modifierSerie(s, 0, 1, { charge: 12.5 })
    expect(s.exercices[0]!.series.map((x) => x.charge)).toEqual([10, 12.5, 12.5])
  })
  it('applique une nouvelle proposition aux seules séries non faites et non modifiées', () => {
    let s = basculerSerie(nouvelleSeance('A', false, ctx()), 0, 0, maintenant)
    s = modifierSerie(s, 0, 2, { charge: 14 })
    expect(actualiserCharge(s, 0, 10, 11).exercices[0]!.series.map((x) => x.charge)).toEqual([10, 11, 14])
  })
  it('ajoute une série copiée sur la dernière', () => {
    expect(ajouterSerie(nouvelleSeance('A', false, ctx()), 0).exercices[0]!.series).toHaveLength(4)
  })
  it('remplace un exercice sans perdre les séries déjà faites', () => {
    const s = nouvelleSeance('A', false, ctx())
    expect(remplacer(s, 1, 'pec-deck', ctx()).exercices[1]!.id).toBe('pec-deck')
    const entamee = remplacer(basculerSerie(s, 0, 0, maintenant), 0, 'incline-machine', ctx())
    expect(entamee.exercices.slice(0, 2).map((e) => [e.id, e.series.length])).toEqual([['developpe-incline', 1], ['incline-machine', 2]])
    expect(entamee.position).toBe(1)
  })
})

describe('historique', () => {
  it('ne retient que les séries validées des séances terminées', () => {
    const s = basculerSerie(nouvelleSeance('A', false, ctx()), 0, 0, maintenant)
    expect(passages([s], 'developpe-incline')).toEqual([])
    const finie = terminer(s, maintenant)!
    expect(passages([finie], 'developpe-incline')).toEqual([{ jour: '2026-12-12', series: [{ reps: 10, charge: 10 }] }])
    expect(passages([finie], 'developpe-couche')).toEqual([])
    expect(seancesFaites([s, finie])).toEqual([{ type: 'A', jour: '2026-12-12' }])
  })
  it('ne garde pas une séance vide', () => {
    expect(terminer(nouvelleSeance('A', false, ctx()), maintenant)).toBeNull()
  })
})
