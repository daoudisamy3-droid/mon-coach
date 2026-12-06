const HALTERES = [2, 4, 5, 6, 8, 10, 12, 14, 15, 16, 18, 20]

export function ChoixHalteres({ valeur, onChange }: { valeur: number[]; onChange: (h: number[]) => void }) {
  return (
    <div role="group" aria-label="Haltères à la maison" className="grid grid-cols-4 gap-2">
      {HALTERES.map((h) => {
        const possede = valeur.includes(h)
        return (
          <button
            key={h}
            aria-pressed={possede}
            className="bouton second !px-0 aria-pressed:bg-feu aria-pressed:text-encre"
            onClick={() => onChange(possede ? valeur.filter((x) => x !== h) : [...valeur, h].sort((a, b) => a - b))}
          >
            {h}
          </button>
        )
      })}
    </div>
  )
}
