import { ecartJours, type Jour } from './jours'
import type { Exercice } from './programme'

export const REPS_MIN = 8
export const REPS_MAX = 12
const PAUSE_LONGUE = 28
const SEMAINES_DE_REPRISE = 2

export interface Serie { reps: number; charge: number | null }
/** Un exercice fait un jour donné, séries validées seulement. */
export interface Passage { jour: Jour; series: Serie[] }
export interface Contexte {
  jour: Jour
  semainesActives: number
  /** Haltères possédés à la maison, en kg. */
  halteres: number[]
}
export interface Proposition { charge: number | null; raison: string }

function decaler(exo: Exercice, charge: number, sens: 1 | -1, halteres: number[]): number {
  if (exo.lieu === 'maison') {
    const tries = [...halteres].sort((a, b) => a - b)
    const suivant = sens === 1 ? tries.find((h) => h > charge) : tries.findLast((h) => h < charge)
    return suivant ?? charge
  }
  const cible = charge + sens * exo.cran
  return cible > 0 ? cible : charge
}

const chargeDe = (p: Passage) => p.series.at(-1)?.charge ?? null
const enReps = (p: Passage) => p.series.map((s) => s.reps).join('-')
const tropDur = (p: Passage) => p.series.some((s) => s.reps < REPS_MIN)

/** `historique` va du plus ancien au plus récent. */
export function proposer(exo: Exercice, historique: Passage[], ctx: Contexte): Proposition {
  if (exo.type === 'corps') return { charge: null, raison: 'Au poids du corps, autant que tu peux proprement.' }

  const dernier = historique.at(-1)
  const charge = dernier ? chargeDe(dernier) : null
  if (!dernier || charge === null) {
    return exo.depart === null
      ? { charge: null, raison: 'Première fois : choisis léger, avec 2 à 3 reps en réserve.' }
      : { charge: exo.depart, raison: 'Charge de reprise, garde 2 à 3 reps en réserve.' }
  }
  if (ecartJours(dernier.jour, ctx.jour) > PAUSE_LONGUE) {
    return { charge: decaler(exo, charge, -1, ctx.halteres), raison: "Plus de 4 semaines sans cet exercice : on reprend en douceur." }
  }
  if (ctx.semainesActives <= SEMAINES_DE_REPRISE) {
    return { charge, raison: 'Semaine de reprise : même charge, 2 à 3 reps en réserve.' }
  }
  const aCetteCharge = dernier.series.filter((s) => s.charge !== null && s.charge >= charge)
  if (aCetteCharge.length >= exo.series && aCetteCharge.every((s) => s.reps >= REPS_MAX)) {
    const plus = decaler(exo, charge, 1, ctx.halteres)
    return plus > charge
      ? { charge: plus, raison: `${enReps(dernier)} la dernière fois : on monte.` }
      : { charge, raison: 'Ton haltère le plus lourd : ralentis la descente ou ajoute des reps.' }
  }
  const avant = historique.at(-2)
  if (avant && chargeDe(avant) === charge && tropDur(avant) && tropDur(dernier)) {
    return { charge: decaler(exo, charge, -1, ctx.halteres), raison: 'Deux fois sous 8 reps : on allège pour mieux repartir.' }
  }
  return { charge, raison: `${enReps(dernier)} la dernière fois : vise ${REPS_MAX} partout pour monter.` }
}
