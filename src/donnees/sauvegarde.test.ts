import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { nouvelleSeance } from '../domaine/seance'
import { base, lireReglages, REGLAGES_DEPART } from './base'
import { exporter, restaurer } from './sauvegarde'

const maintenant = new Date(2026, 11, 12, 10).getTime()
const seance = () => nouvelleSeance('A', false, { seances: [], halteres: [8], crans: {}, maintenant })
const contenu = async () => Promise.all(base.tables.map((t) => t.toArray()))

beforeEach(async () => {
  await Promise.all(base.tables.map((t) => t.clear()))
  await base.seances.add(seance())
  await base.eau.put({ jour: '2026-12-12', ml: 750 })
  await base.sommeil.put({ jour: '2026-12-12', coucher: '00:40', lever: '08:00' })
  await base.sommeil.put({ jour: '2026-12-13', coucher: null, lever: null })
  await base.mesures.put({ jour: '2026-12-12', poids: 80, taille: null })
  await base.reglages.put({ ...REGLAGES_DEPART, gourde: 600 })
})

describe('sauvegarde', () => {
  it('restaure exactement ce qui a été exporté', async () => {
    const avant = await contenu()
    const texte = await exporter()
    await Promise.all(base.tables.map((t) => t.clear()))
    await restaurer(texte)
    expect(await contenu()).toEqual(avant)
    expect((await lireReglages()).gourde).toBe(600)
  })
  it('refuse un mauvais fichier sans toucher aux données', async () => {
    const avant = await contenu()
    const bon = JSON.parse(await exporter())
    const abime = structuredClone(bon)
    abime.tables.seances[0].exercices[0].series[0].reps = 'dix'
    const inconnu = structuredClone(bon)
    inconnu.tables.seances[0].exercices[0].id = 'inexistant'
    const variante = (f: (s: Record<string, unknown>) => void) => {
      const c = structuredClone(bon)
      f(c.tables.seances[0])
      return JSON.stringify(c)
    }
    const doublon = structuredClone(bon)
    doublon.tables.seances.push(doublon.tables.seances[0])
    const mauvais = [
      variante((s) => (s.jour = '2026-13-45')), variante((s) => (s.exercices = [])), variante((s) => (s.position = 0.5)),
      variante((s) => (s.position = 99)), JSON.stringify(doublon), '{', 'null', '[]', '{"app":"autre"}', JSON.stringify({ ...bon, version: 99 }), JSON.stringify({ ...bon, tables: {} }), JSON.stringify(abime), JSON.stringify(inconnu),
    ]
    for (const t of mauvais) await expect(restaurer(t), t.slice(0, 40)).rejects.toThrow(/^(Cette sauvegarde|Ce fichier)/)
    expect(await contenu()).toEqual(avant)
  })
})
