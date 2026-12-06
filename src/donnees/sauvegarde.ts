import { EXERCICES, SEANCES } from '../domaine/programme'
import { base } from './base'

const APP = 'mon-coach'
const VERSION = 1

type Objet = Record<string, unknown>
const objet = (v: unknown): v is Objet => typeof v === 'object' && v !== null && !Array.isArray(v)
const nombre = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0
const nul = (f: (v: unknown) => boolean) => (v: unknown) => v === null || f(v)
const liste = (f: (v: unknown) => boolean) => (v: unknown) => Array.isArray(v) && v.every(f)
const jour = (v: unknown) => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false
  const t = Date.parse(`${v}T00:00:00Z`)
  return !Number.isNaN(t) && new Date(t).toISOString().startsWith(v)
}
const heure = (v: unknown) => typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v)
const bool = (v: unknown) => typeof v === 'boolean'

const serie = (v: unknown) => objet(v) && nombre(v.reps) && Number.isInteger(v.reps) && nul(nombre)(v.charge) && bool(v.faite)
const exercice = (v: unknown) => objet(v) && typeof v.id === 'string' && Object.hasOwn(EXERCICES, v.id) && Array.isArray(v.series) && v.series.length > 0 && v.series.every(serie)

const VALIDES: Record<string, (v: unknown) => boolean> = {
  seances: (v) =>
    objet(v) && typeof v.id === 'string' && typeof v.type === 'string' && Object.hasOwn(SEANCES, v.type) && bool(v.court) && jour(v.jour) &&
    nombre(v.debut) && nul(nombre)(v.fin) && nul(nombre)(v.reposFin) &&
    Array.isArray(v.exercices) && v.exercices.every(exercice) && nombre(v.position) && Number.isInteger(v.position) && v.position < v.exercices.length,
  eau: (v) => objet(v) && jour(v.jour) && nombre(v.ml),
  sommeil: (v) => objet(v) && jour(v.jour) && nul(heure)(v.coucher) && nul(heure)(v.lever),
  mesures: (v) => objet(v) && jour(v.jour) && nul(nombre)(v.poids) && nul(nombre)(v.taille),
  reglages: (v) =>
    objet(v) && v.id === 1 && bool(v.accueilFait) && nul(nombre)(v.age) && nul(nombre)(v.hauteur) && nombre(v.gourde) &&
    liste(nombre)(v.halteres) && objet(v.crans) && Object.values(v.crans).every(nombre) && nul(heure)(v.objectifCoucher) && nul(nombre)(v.derniereSauvegarde),
}

export async function exporter(): Promise<string> {
  const tables = await base.transaction('r', base.tables, async () =>
    Object.fromEntries(await Promise.all(base.tables.map(async (t) => [t.name, await t.toArray()] as const))),
  )
  return JSON.stringify({ app: APP, version: VERSION, date: new Date().toISOString(), tables })
}

function lire(texte: string): Record<string, unknown[]> {
  let d: unknown
  try {
    d = JSON.parse(texte)
  } catch {
    throw new Error("Ce fichier n'est pas une sauvegarde lisible.")
  }
  if (!objet(d) || d.app !== APP) throw new Error("Ce fichier n'est pas une sauvegarde de Mon Coach.")
  if (d.version !== VERSION) throw new Error("Cette sauvegarde vient d'une autre version de l'app. Mets l'app à jour.")
  const tables = d.tables
  if (!objet(tables)) throw new Error('Cette sauvegarde est abîmée.')
  for (const [nom, valide] of Object.entries(VALIDES)) {
    const lignes = tables[nom]
    const cles = Array.isArray(lignes) ? new Set(lignes.map((l) => (objet(l) ? (l.id ?? l.jour) : l))) : null
    if (!Array.isArray(lignes) || !lignes.every(valide) || cles?.size !== lignes.length) throw new Error(`Cette sauvegarde est abîmée (${nom}).`)
  }
  return tables as Record<string, unknown[]>
}

/** Remplace toutes les données, ou ne touche à rien si le fichier est mauvais. */
export async function restaurer(texte: string): Promise<void> {
  const tables = lire(texte)
  await base.transaction('rw', base.tables, async () => {
    for (const t of base.tables) {
      await t.clear()
      await t.bulkAdd(tables[t.name] ?? [])
    }
  })
}
