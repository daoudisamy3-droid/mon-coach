import { useState } from 'react'
import { ChampNombre } from '../composants/ChampNombre'
import { ChoixHalteres } from '../composants/ChoixHalteres'
import { BoutonRestaurer } from '../composants/Sauvegarde'
import { jourDe } from '../domaine/jours'
import { base, majReglages } from '../donnees/base'

const CHAMPS = [
  ['age', 'Âge', 'ans'],
  ['hauteur', 'Taille', 'cm'],
  ['poids', 'Poids', 'kg'],
  ['taille', 'Tour de taille, au nombril', 'cm'],
] as const

export function Accueil() {
  const [v, setV] = useState<Record<(typeof CHAMPS)[number][0], number | null>>({ age: null, hauteur: null, poids: null, taille: null })
  const [objectif, setObjectif] = useState('')
  const [halteres, setHalteres] = useState<number[]>([])
  const commencer = () =>
    base.transaction('rw', base.reglages, base.mesures, async () => {
      if (v.poids !== null || v.taille !== null) await base.mesures.put({ jour: jourDe(new Date()), poids: v.poids, taille: v.taille })
      await majReglages({ age: v.age, hauteur: v.hauteur, objectifCoucher: objectif || null, halteres, accueilFait: true })
    })
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <div>
        <h1 className="text-3xl font-bold">Ton point de départ</h1>
        <p className="mt-2 text-doux">Pour mesurer le chemin plus tard. Tout reste sur ce téléphone, et tu peux laisser vide.</p>
      </div>
      <div className="carte space-y-4">
        {CHAMPS.map(([cle, nom, unite]) => (
          <label key={cle} className="flex items-center justify-between gap-4">
            <span>{nom}</span>
            <span className="flex items-center gap-2">
              <ChampNombre className="!w-24 text-right" nom={nom} valeur={v[cle]} onChange={(n) => setV((a) => ({ ...a, [cle]: n }))} />
              <span className="w-8 text-doux">{unite}</span>
            </span>
          </label>
        ))}
        <label className="flex items-center justify-between gap-4">
          Objectif de coucher
          <input type="time" className="champ !w-34" value={objectif} onChange={(e) => setObjectif(e.target.value)} />
        </label>
        <div>
          <p className="mb-3">Mes haltères à la maison (kg)</p>
          <ChoixHalteres valeur={halteres} onChange={setHalteres} />
        </div>
      </div>
      <button className="bouton principal" onClick={() => void commencer()}>C’est parti</button>
      <BoutonRestaurer confirmer={false} />
    </main>
  )
}
