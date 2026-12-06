import { jourDe, type Jour } from './jours'
import { EXERCICES, SEANCES, type Exercice, type TypeSeance } from './programme'
import { proposer, type Passage, type Proposition } from './progression'
import { semainesActives, type SeanceFaite } from './semaine'

export interface SerieSeance { reps: number; charge: number | null; faite: boolean }
export interface ExerciceSeance { id: string; series: SerieSeance[] }
export interface Seance {
  id: string
  type: TypeSeance
  court: boolean
  jour: Jour
  debut: number
  fin: number | null
  /** Exercice affiché. */
  position: number
  /** Heure de fin du repos en cours : reste juste si l'iPhone se verrouille. */
  reposFin: number | null
  exercices: ExerciceSeance[]
}
export interface Contexte {
  seances: Seance[]
  halteres: number[]
  /** Pas d'augmentation personnalisés, par exercice. */
  crans: Record<string, number>
  maintenant: number
}

const REPS_AFFICHEES = 10

export const seancesFaites = (seances: Seance[]): SeanceFaite[] =>
  seances.filter((s) => s.fin !== null).map(({ type, jour }) => ({ type, jour }))

/** Passages d'un exercice, du plus ancien au plus récent. */
export function passages(seances: Seance[], exoId: string): Passage[] {
  return seances
    .filter((s) => s.fin !== null)
    .sort((a, b) => a.debut - b.debut)
    .flatMap((s) => {
      const series = s.exercices
        .filter((e) => e.id === exoId)
        .flatMap((e) => e.series.filter((x) => x.faite).map(({ reps, charge }) => ({ reps, charge })))
      return series.length ? [{ jour: s.jour, series }] : []
    })
}

const exercice = (id: string): Exercice => {
  const e = EXERCICES[id]
  if (!e) throw new Error(`Exercice inconnu : ${id}`)
  return e
}

export function proposition(id: string, ctx: Contexte): Proposition {
  const e = exercice(id)
  const jour = jourDe(new Date(ctx.maintenant))
  return proposer({ ...e, cran: ctx.crans[id] ?? e.cran }, passages(ctx.seances, id), {
    jour,
    halteres: ctx.halteres,
    semainesActives: semainesActives(seancesFaites(ctx.seances), jour),
  })
}

function preparer(id: string, ctx: Contexte, nbSeries = exercice(id).series): ExerciceSeance {
  const { charge } = proposition(id, ctx)
  return { id, series: Array.from({ length: nbSeries }, () => ({ reps: REPS_AFFICHEES, charge, faite: false })) }
}

export function nouvelleSeance(type: TypeSeance, court: boolean, ctx: Contexte): Seance {
  const modele = SEANCES[type]
  const ids = court && modele.court.length ? modele.court : modele.exercices
  return {
    id: crypto.randomUUID(),
    type,
    court,
    jour: jourDe(new Date(ctx.maintenant)),
    debut: ctx.maintenant,
    fin: null,
    position: 0,
    reposFin: null,
    exercices: ids.map((id) => preparer(id, ctx)),
  }
}

const majSeries = (s: Seance, i: number, f: (series: SerieSeance[]) => SerieSeance[]): Seance => ({
  ...s,
  exercices: s.exercices.map((e, n) => (n === i ? { ...e, series: f(e.series) } : e)),
})

export const resteAFaire = (s: Seance) => s.exercices.flatMap((e) => e.series).filter((x) => !x.faite).length

/** Valide ou annule une série. Sans charge (hors poids du corps), rien ne change. */
export function basculerSerie(s: Seance, i: number, j: number, maintenant: number): Seance {
  const e = s.exercices[i]
  const serie = e?.series[j]
  if (!e || !serie) return s
  const exo = exercice(e.id)
  if (!serie.faite && serie.charge === null && exo.type !== 'corps') return s
  const suite = majSeries(s, i, (series) => series.map((x, n) => (n === j ? { ...x, faite: !x.faite } : x)))
  return { ...suite, reposFin: !serie.faite && resteAFaire(suite) > 0 ? maintenant + exo.repos * 1000 : null }
}

/** Une nouvelle charge s'applique aussi aux séries suivantes pas encore faites. */
export function modifierSerie(s: Seance, i: number, j: number, m: { reps?: number; charge?: number }): Seance {
  return majSeries(s, i, (series) =>
    series.map((x, n) => {
      if (n === j) return { ...x, ...m }
      return n > j && !x.faite && m.charge !== undefined ? { ...x, charge: m.charge } : x
    }),
  )
}

/** Après un changement de proposition : ne touche ni aux séries faites, ni à celles modifiées à la main. */
export const actualiserCharge = (s: Seance, i: number, avant: number | null, apres: number | null): Seance =>
  majSeries(s, i, (series) => series.map((x) => (!x.faite && x.charge === avant ? { ...x, charge: apres } : x)))

export function ajouterSerie(s: Seance, i: number): Seance {
  return majSeries(s, i, (series) => {
    const derniere = series.at(-1)
    return derniere ? [...series, { ...derniere, faite: false }] : series
  })
}

/** Les séries déjà faites restent sur l'ancien exercice, le nouveau prend celles qui restent. */
export function remplacer(s: Seance, i: number, id: string, ctx: Contexte): Seance {
  const ancien = s.exercices[i]
  if (!ancien) return s
  const faites = ancien.series.filter((x) => x.faite)
  const nouveau = preparer(id, ctx, Math.max(1, ancien.series.length - faites.length))
  const bloc = faites.length ? [{ ...ancien, series: faites }, nouveau] : [nouveau]
  return { ...s, exercices: s.exercices.toSpliced(i, 1, ...bloc), position: i + bloc.length - 1 }
}

/** Null si aucune série n'a été faite : la séance ne compte pas. */
export function terminer(s: Seance, maintenant: number): Seance | null {
  return s.exercices.some((e) => e.series.some((x) => x.faite)) ? { ...s, fin: maintenant, reposFin: null } : null
}
