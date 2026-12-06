import { debutSemaine, ecartJours, plusJours, type Jour } from './jours'
import type { TypeSeance } from './programme'

export interface SeanceFaite { type: TypeSeance; jour: Jour }

export interface Bilan {
  serie: number
  record: number
  /** Jours différents avec séance cette semaine. */
  faitesSemaine: number
  tenue: boolean
  /** Joker dépensé sur les 4 dernières semaines. */
  jokerUtilise: boolean
}

export const SEANCES_PAR_SEMAINE = 2
const SEMAINES_PAR_JOKER = 4

const dansSemaine = (faites: SeanceFaite[], debut: Jour) => faites.filter((s) => debutSemaine(s.jour) === debut)

export function prochaineSeance(faites: SeanceFaite[], jour: Jour): TypeSeance {
  const debut = debutSemaine(jour)
  const types = (d: Jour) => new Set(dansSemaine(faites, d).map((s) => s.type))
  const avant = types(plusJours(debut, -7))
  const ordre: TypeSeance[] = avant.has('A') && !avant.has('B') ? ['B', 'A', 'C'] : ['A', 'B', 'C']
  const cetteSemaine = types(debut)
  return ordre.find((t) => !cetteSemaine.has(t)) ?? 'maison'
}

export function bilan(faites: SeanceFaite[], jour: Jour): Bilan {
  const joursParSemaine = new Map<Jour, Set<Jour>>()
  for (const s of faites) {
    const d = debutSemaine(s.jour)
    joursParSemaine.set(d, (joursParSemaine.get(d) ?? new Set()).add(s.jour))
  }
  const courante = debutSemaine(jour)
  const nb = (d: Jour) => joursParSemaine.get(d)?.size ?? 0
  const premiere = [...joursParSemaine.keys()].sort()[0] ?? courante

  let serie = 0
  let record = 0
  let dernierJoker: Jour | null = null
  const jokerRecent = (d: Jour) => dernierJoker !== null && ecartJours(dernierJoker, d) < SEMAINES_PAR_JOKER * 7

  for (let d = premiere; d <= courante; d = plusJours(d, 7)) {
    if (nb(d) >= SEANCES_PAR_SEMAINE) record = Math.max(record, ++serie)
    else if (d === courante || serie === 0) continue
    else if (jokerRecent(d)) serie = 0
    else dernierJoker = d
  }
  const faitesSemaine = nb(courante)
  return { serie, record, faitesSemaine, tenue: faitesSemaine >= SEANCES_PAR_SEMAINE, jokerUtilise: jokerRecent(courante) }
}

/** Semaines avec au moins une séance, en comptant toujours celle en cours. */
export function semainesActives(faites: SeanceFaite[], jour: Jour): number {
  return new Set([...faites.map((s) => debutSemaine(s.jour)), debutSemaine(jour)]).size
}
