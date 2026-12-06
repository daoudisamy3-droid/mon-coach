/** Lit un nombre positif tapé avec une virgule ou un point ; null si la saisie n'a pas de sens. */
export function lireNombre(texte: string): number | null {
  const t = texte.trim().replace(',', '.')
  if (!/^\d{1,3}(\.\d{0,2})?$/.test(t)) return null
  return Number(t)
}

export const ecrireNombre = (n: number | null) => (n === null ? '' : String(n).replace('.', ','))
