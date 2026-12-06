import { ChampNombre } from '../composants/ChampNombre'
import { ChoixHalteres } from '../composants/ChoixHalteres'
import { BoutonRestaurer, BoutonSauvegarder } from '../composants/Sauvegarde'
import { majReglages, type Reglages as TReglages } from '../donnees/base'

const LIGNE = 'flex items-center justify-between gap-4'

export function Reglages({ reglages: r }: { reglages: TReglages }) {
  return (
    <>
      <h1 className="px-1 text-2xl font-bold">Réglages</h1>
      <section className="carte space-y-4" aria-label="Moi">
        <label className={LIGNE}>
          Âge (ans)
          <ChampNombre entier nom="Âge" className="!w-28 text-right" valeur={r.age} onChange={(age) => void majReglages({ age })} />
        </label>
        <label className={LIGNE}>
          Taille (cm)
          <ChampNombre nom="Taille" className="!w-28 text-right" valeur={r.hauteur} onChange={(hauteur) => void majReglages({ hauteur })} />
        </label>
        <label className={LIGNE}>
          Ma gourde (cl)
          <ChampNombre nom="Gourde en cl" className="!w-28 text-right" valeur={r.gourde / 10} onChange={(cl) => void majReglages({ gourde: Math.round(cl * 10) })} />
        </label>
        <label className={LIGNE}>
          Objectif de coucher
          <input type="time" className="champ !w-36" value={r.objectifCoucher ?? ''} onChange={(e) => void majReglages({ objectifCoucher: e.target.value || null })} />
        </label>
      </section>
      <section className="carte">
        <h2 className="font-semibold">Mes haltères à la maison (kg)</h2>
        <div className="mt-3"><ChoixHalteres valeur={r.halteres} onChange={(halteres) => void majReglages({ halteres })} /></div>
      </section>
      <section className="carte" aria-label="Mes données">
        <h2 className="font-semibold">Mes données</h2>
        <p className="mt-1 mb-4 text-doux">
          Elles sont seulement sur ce téléphone.{' '}
          {r.derniereSauvegarde ? `Dernière copie le ${new Date(r.derniereSauvegarde).toLocaleDateString('fr-FR')}.` : 'Aucune copie pour l’instant.'}
        </p>
        <BoutonSauvegarder />
        <div className="mt-2"><BoutonRestaurer confirmer /></div>
      </section>
      <p className="px-1 text-sm text-doux">Photos des exercices : free-exercise-db, domaine public. Version {__VERSION__}.</p>
    </>
  )
}
