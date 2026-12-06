import Dexie, { type EntityTable } from 'dexie'
import type { Jour } from '../domaine/jours'
import type { Seance } from '../domaine/seance'
import type { Heure } from '../domaine/sommeil'

export interface Eau { jour: Jour; ml: number }
/** Heures nulles = question ignorée ce jour-là. */
export interface Sommeil { jour: Jour; coucher: Heure | null; lever: Heure | null }
/** Poids en kg, tour de taille en cm. */
export interface Mesure { jour: Jour; poids: number | null; taille: number | null }
export interface Reglages {
  id: 1
  accueilFait: boolean
  age: number | null
  /** Taille en cm. */
  hauteur: number | null
  /** Contenance de la gourde en ml. */
  gourde: number
  halteres: number[]
  crans: Record<string, number>
  objectifCoucher: Heure | null
  derniereSauvegarde: number | null
}

export const OBJECTIF_EAU = 1500

export const REGLAGES_DEPART: Reglages = {
  id: 1,
  accueilFait: false,
  age: null,
  hauteur: null,
  gourde: 750,
  halteres: [],
  crans: {},
  objectifCoucher: null,
  derniereSauvegarde: null,
}

class Base extends Dexie {
  seances!: EntityTable<Seance, 'id'>
  eau!: EntityTable<Eau, 'jour'>
  sommeil!: EntityTable<Sommeil, 'jour'>
  mesures!: EntityTable<Mesure, 'jour'>
  reglages!: EntityTable<Reglages, 'id'>
  constructor() {
    super('mon-coach')
    this.version(1).stores({ seances: 'id, debut', eau: 'jour', sommeil: 'jour', mesures: 'jour', reglages: 'id' })
  }
}

export const base = new Base()

export const lireReglages = async (): Promise<Reglages> => ({ ...REGLAGES_DEPART, ...(await base.reglages.get(1)) })

export const majReglages = (m: Partial<Reglages>) =>
  base.transaction('rw', base.reglages, async () => base.reglages.put({ ...(await lireReglages()), ...m, id: 1 }))

/** Lecture et écriture dans la même transaction : deux appuis rapides ne s'écrasent pas. */
export const majSeance = (id: string, f: (s: Seance) => Seance) =>
  base.transaction('rw', base.seances, async () => {
    const s = await base.seances.get(id)
    if (s) await base.seances.put(f(s))
  })

export const ajouterEau = (jour: Jour, ml: number) =>
  base.transaction('rw', base.eau, async () => {
    const avant = (await base.eau.get(jour))?.ml ?? 0
    await base.eau.put({ jour, ml: Math.max(0, avant + ml) })
  })
