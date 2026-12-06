import { useRef, useState } from 'react'
import { jourDe } from '../domaine/jours'
import { majReglages } from '../donnees/base'
import { exporter, restaurer } from '../donnees/sauvegarde'
import { Icone } from './Icone'

async function partager(): Promise<boolean> {
  const fichier = new File([await exporter()], `mon-coach-${jourDe(new Date())}.json`, { type: 'application/json' })
  if (navigator.canShare?.({ files: [fichier] })) {
    try {
      await navigator.share({ files: [fichier] })
      return true
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return false
      // Partage refusé par le système : on passe au téléchargement.
    }
  }
  const url = URL.createObjectURL(fichier)
  const a = document.createElement('a')
  a.href = url
  a.download = fichier.name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
  return true
}

export function BoutonSauvegarder() {
  const [erreur, setErreur] = useState('')
  return (
    <>
      <button
        className="bouton second w-full"
        onClick={async () => {
          setErreur('')
          try {
            if (await partager()) await majReglages({ derniereSauvegarde: Date.now() })
          } catch {
            setErreur("La sauvegarde n'a pas pu être créée. Réessaie.")
          }
        }}
      >
        <Icone nom="partager" /> Sauvegarder mes données
      </button>
      {erreur && <p role="alert" className="mt-2 text-feu">{erreur}</p>}
    </>
  )
}

export function BoutonRestaurer({ confirmer }: { confirmer: boolean }) {
  const champ = useRef<HTMLInputElement>(null)
  const [attente, setAttente] = useState<File | null>(null)
  const [message, setMessage] = useState('')
  const lancer = async (f: File) => {
    setAttente(null)
    try {
      await restaurer(await f.text())
      setMessage('Données restaurées.')
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'La restauration a échoué.')
    }
  }
  return (
    <>
      <input
        ref={champ}
        type="file"
        accept=".json,application/json"
        className="hidden"
        aria-label="Fichier de sauvegarde"
        onChange={(e) => {
          const f = e.target.files?.[0]
          e.target.value = ''
          setMessage('')
          if (f) confirmer ? setAttente(f) : void lancer(f)
        }}
      />
      {attente ? (
        <div className="rounded-2xl bg-relief p-4">
          <p>Les données actuelles seront remplacées par celles du fichier.</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button className="bouton second border border-trait" onClick={() => setAttente(null)}>Annuler</button>
            <button className="bouton principal" onClick={() => void lancer(attente)}>Remplacer</button>
          </div>
        </div>
      ) : (
        <button className="bouton w-full text-doux" onClick={() => champ.current?.click()}>Restaurer une sauvegarde</button>
      )}
      {message && <p role="status" className="mt-2 text-center">{message}</p>}
    </>
  )
}
