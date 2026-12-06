const TRACES = {
  jour: 'M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z',
  muscu: 'M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12',
  reglages: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.8v4.4M9 14.8v4.4',
  coche: 'm5 12.5 4.5 4.5L19 7.5',
  fermer: 'M6 6l12 12M18 6 6 18',
  partager: 'M12 15V4m0 0L8 8m4-4 4 4M6 12v7h12v-7',
  plus: 'M12 5v14M5 12h14',
  moins: 'M5 12h14',
} as const

export function Icone({ nom, taille = 24 }: { nom: keyof typeof TRACES; taille?: number }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={TRACES[nom]} />
    </svg>
  )
}
