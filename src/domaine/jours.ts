/** Jour « vécu » au format AAAA-MM-JJ : il va de 4 h à 4 h. */
export type Jour = string

const HEURE_DE_COUPURE = 4
const MS_PAR_JOUR = 86_400_000

const deuxChiffres = (n: number) => String(n).padStart(2, '0')
const enUtc = (j: Jour) => Date.parse(`${j}T00:00:00Z`)

export function jourDe(d: Date): Jour {
  const veille = d.getHours() < HEURE_DE_COUPURE ? 1 : 0
  const j = new Date(d.getFullYear(), d.getMonth(), d.getDate() - veille, 12)
  return `${j.getFullYear()}-${deuxChiffres(j.getMonth() + 1)}-${deuxChiffres(j.getDate())}`
}

export function plusJours(j: Jour, n: number): Jour {
  return new Date(enUtc(j) + n * MS_PAR_JOUR).toISOString().slice(0, 10)
}

/** Nombre de jours de `a` à `b`. */
export function ecartJours(a: Jour, b: Jour): number {
  return (enUtc(b) - enUtc(a)) / MS_PAR_JOUR
}

/** 0 = dimanche … 6 = samedi. */
export function jourDeSemaine(j: Jour): number {
  return new Date(enUtc(j)).getUTCDay()
}

/** La semaine de sport va du vendredi au jeudi. */
export function debutSemaine(j: Jour): Jour {
  return plusJours(j, -((jourDeSemaine(j) + 2) % 7))
}
