import { useEffect, useRef, useState } from 'react'
import { ecrireNombre, lireNombre } from '../domaine/nombre'

interface Props {
  valeur: number | null
  onChange: (n: number) => void
  nom: string
  className?: string
  disabled?: boolean
  entier?: boolean
}

/** Enregistre dès que la saisie est valable ; une saisie laissée invalide rend la valeur de départ. */
export function ChampNombre({ valeur, onChange, nom, className = '', disabled, entier }: Props) {
  const [texte, setTexte] = useState(ecrireNombre(valeur))
  const actif = useRef(false)
  const depart = useRef(valeur)
  const valable = (t: string) => {
    const n = lireNombre(t)
    return n !== null && n > 0 && (!entier || Number.isInteger(n)) ? n : null
  }
  useEffect(() => {
    if (!actif.current) setTexte(ecrireNombre(valeur))
  }, [valeur])
  return (
    <input
      className={`champ ${className}`}
      inputMode={entier ? 'numeric' : 'decimal'}
      autoComplete="off"
      aria-label={nom}
      disabled={disabled}
      value={texte}
      onFocus={(e) => {
        actif.current = true
        depart.current = valeur
        e.target.select()
      }}
      onBlur={() => {
        actif.current = false
        // Champ vidé chiffre par chiffre : on rend la valeur d'avant, pas le dernier chiffre restant.
        const retour = valable(texte) === null ? depart.current : valeur
        if (retour !== null && retour !== valeur) onChange(retour)
        setTexte(ecrireNombre(retour ?? valeur))
      }}
      onChange={(e) => {
        setTexte(e.target.value)
        const n = valable(e.target.value)
        if (n !== null) onChange(n)
      }}
    />
  )
}
