import { ecartJours, type Jour } from './jours'

/** Heure au format HH:MM. */
export type Heure = string
export interface Nuit { jour: Jour; coucher: Heure }

const PALIER_FINAL: Heure = '00:30'
const NUITS_TENUES = 5
const JOUR_EN_MINUTES = 1440

const minutes = (h: Heure) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5))
/** Minutes depuis midi, pour que 23:30 vienne avant 00:30. */
const depuisMidi = (h: Heure) => (minutes(h) + JOUR_EN_MINUTES / 2) % JOUR_EN_MINUTES

export const coucherTenu = (coucher: Heure, objectif: Heure) => depuisMidi(coucher) <= depuisMidi(objectif)

export const dureeMinutes = (coucher: Heure, lever: Heure) =>
  (minutes(lever) - minutes(coucher) + JOUR_EN_MINUTES) % JOUR_EN_MINUTES

/** Nouvel objectif de coucher si l'actuel est tenu 5 nuits sur 7 pendant 2 semaines. */
export function proposerPalier(nuits: Nuit[], objectif: Heure, jour: Jour): Heure | null {
  if (coucherTenu(objectif, PALIER_FINAL)) return null
  const tenues = (de: number, a: number) =>
    nuits.filter((n) => {
      const age = ecartJours(n.jour, jour)
      return age >= de && age < a && coucherTenu(n.coucher, objectif)
    }).length
  return tenues(0, 7) >= NUITS_TENUES && tenues(7, 14) >= NUITS_TENUES ? PALIER_FINAL : null
}
