import { useState } from 'react'
import { ecrireNombre } from '../domaine/nombre'
import { EXERCICES, SEANCES, type TypeSeance } from '../domaine/programme'
import type { Seance } from '../domaine/seance'
import { base } from '../donnees/base'
import { dateLongue, titreSeance, type PropsOnglet } from './Jour'

const LIGNE = 'flex min-h-16 cursor-pointer list-none flex-col justify-center [&::-webkit-details-marker]:hidden'

export function Muscu({ seances, enCours, demarrer, reprendre }: PropsOnglet) {
  const finies = seances.filter((s) => s.fin !== null).reverse()
  return (
    <>
      <h1 className="px-1 text-2xl font-bold">Muscu</h1>
      {enCours && <button className="bouton principal w-full" onClick={() => reprendre(enCours.id)}>Reprendre : {titreSeance(enCours.type)}</button>}
      <section className="carte !py-2" aria-label="Programme">
        {(Object.keys(SEANCES) as TypeSeance[]).map((t) => (
          <details key={t} className="border-b border-trait last:border-0">
            <summary className={LIGNE}>
              <span className="text-lg font-semibold">{titreSeance(t)}</span>
              <span className="text-sm text-doux">{SEANCES[t].detail}</span>
            </summary>
            <ul className="space-y-1 pb-3">
              {SEANCES[t].exercices.map((id) => {
                const e = EXERCICES[id]!
                return (
                  <li key={id} className="flex justify-between gap-3">
                    <span>{e.nom}</span>
                    <span className="shrink-0 text-doux">{e.series} × {e.type === 'corps' ? 'max' : '8-12'}</span>
                  </li>
                )
              })}
            </ul>
            {!enCours && (
              <div className="grid gap-2 pb-4">
                <button className="bouton principal" onClick={() => void demarrer(t, false)}>Démarrer</button>
                {SEANCES[t].court.length > 0 && <button className="bouton second" onClick={() => void demarrer(t, true)}>Version 25 min</button>}
              </div>
            )}
          </details>
        ))}
      </section>
      <h2 className="px-1 pt-2 text-xl font-semibold">Séances faites</h2>
      {finies.length === 0 ? (
        <p className="px-1 text-doux">Ta première séance apparaîtra ici.</p>
      ) : (
        <section className="carte !py-2" aria-label="Séances faites">
          {finies.map((s) => <SeanceFaite key={s.id} s={s} />)}
        </section>
      )}
    </>
  )
}

function SeanceFaite({ s }: { s: Seance }) {
  const [confirmer, setConfirmer] = useState(false)
  return (
    <details className="border-b border-trait last:border-0">
      <summary className={LIGNE}>
        <span className="font-semibold">{titreSeance(s.type)}</span>
        <span className="text-sm text-doux">{dateLongue(s.jour)}{s.court && ' · version 25 min'}</span>
      </summary>
      <ul className="space-y-2 pb-3">
        {s.exercices.map((e, i) => {
          const faites = e.series.filter((x) => x.faite)
          if (!faites.length) return null
          return (
            <li key={i}>
              {EXERCICES[e.id]?.nom}
              <span className="block text-sm text-doux">
                {faites.map((x) => (x.charge === null ? `${x.reps} reps` : `${x.reps} × ${ecrireNombre(x.charge)} kg`)).join(' · ')}
              </span>
            </li>
          )
        })}
      </ul>
      {confirmer ? (
        <div className="grid grid-cols-2 gap-2 pb-4">
          <button className="bouton second" onClick={() => setConfirmer(false)}>Garder</button>
          <button className="bouton principal" onClick={() => void base.seances.delete(s.id)}>Supprimer</button>
        </div>
      ) : (
        <button className="min-h-11 pb-2 text-doux underline underline-offset-4" onClick={() => setConfirmer(true)}>Supprimer cette séance</button>
      )}
    </details>
  )
}
