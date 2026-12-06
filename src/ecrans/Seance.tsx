import { useEffect, useRef, useState } from 'react'
import { ChampNombre } from '../composants/ChampNombre'
import { Icone } from '../composants/Icone'
import { preparerSon, sonner, useEcranAllume, useMaintenant } from '../composants/temps'
import { ecrireNombre } from '../domaine/nombre'
import { EXERCICES, remplacants } from '../domaine/programme'
import {
  actualiserCharge, ajouterSerie, basculerSerie, modifierSerie, passages, proposition, remplacer, resteAFaire, seancesFaites, terminer,
  type Contexte, type Seance,
} from '../domaine/seance'
import { bilan, SEANCES_PAR_SEMAINE } from '../domaine/semaine'
import { base, majReglages, majSeance } from '../donnees/base'
import { titreSeance } from './Jour'

interface Props {
  seance: Seance
  contexte: Omit<Contexte, 'maintenant'>
  onFermer: () => void
}

const CRANS = [1, 2, 2.5, 5, 10]

export function EcranSeance(p: Props) {
  return p.seance.fin === null ? <EnCours {...p} /> : <Resume {...p} />
}

function EnCours({ seance: s, contexte, onFermer }: Props) {
  useEcranAllume()
  const [quitter, setQuitter] = useState(false)
  const [manque, setManque] = useState(false)
  const position = Math.min(s.position, s.exercices.length - 1)
  useEffect(() => {
    scrollTo(0, 0)
    setManque(false)
  }, [position])

  const courant = s.exercices[position]!
  const exo = EXERCICES[courant.id]!
  const ctx: Contexte = { ...contexte, maintenant: s.debut }
  const { charge, raison } = proposition(exo.id, ctx)
  const dernier = passages(contexte.seances, exo.id).at(-1)
  const auCorps = exo.type === 'corps'
  const reste = resteAFaire(s)
  const entamee = terminer(s, 0) !== null
  const exoFini = courant.series.every((x) => x.faite)

  const maj = (f: (x: Seance) => Seance) => void majSeance(s.id, f)
  const aller = (n: number) => maj((x) => ({ ...x, position: n }))
  const changerReps = (j: number, pas: number) =>
    maj((x) => {
      const reps = x.exercices[position]!.series[j]!.reps + pas
      return modifierSerie(x, position, j, { reps: Math.min(99, Math.max(1, reps)) })
    })
  const changerCran = (c: number) => {
    const crans = { ...contexte.crans, [exo.id]: c }
    void majReglages({ crans })
    maj((x) => actualiserCharge(x, position, charge, proposition(exo.id, { ...ctx, crans }).charge))
  }
  const finir = async () => {
    if (entamee) return majSeance(s.id, (x) => terminer(x, Date.now()) ?? x)
    onFermer()
    await base.seances.delete(s.id)
  }
  const demanderFin = () => {
    if (!reste) return void finir()
    setQuitter(true)
    scrollTo(0, 0)
  }

  return (
    <main className="mx-auto min-h-dvh max-w-md px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[calc(11rem+env(safe-area-inset-bottom))]">
      <header className="flex items-center justify-between">
        <button className="-ml-2 grid size-11 place-items-center" aria-label="Revenir à l’accueil, la séance reste en cours" onClick={onFermer}>
          <Icone nom="fermer" />
        </button>
        <p className="font-semibold">{titreSeance(s.type)}</p>
        <button className="min-h-11 px-1 text-feu" onClick={demanderFin}>Terminer</button>
      </header>
      <div className="mt-1 flex gap-1.5">
        {s.exercices.map((e, i) => (
          <button key={i} className="flex h-11 flex-1 items-center" aria-label={`Exercice ${i + 1}, ${EXERCICES[e.id]!.nom}`} aria-current={i === position ? 'step' : undefined} onClick={() => aller(i)}>
            <span className={`h-1.5 w-full rounded-full ${e.series.every((x) => x.faite) ? 'bg-ok' : i === position ? 'bg-feu' : 'bg-trait'}`} />
          </button>
        ))}
      </div>

      {quitter && (
        <section className="carte mb-3" role="alertdialog" aria-label="Terminer la séance">
          <p>{entamee ? `Il reste ${reste} série${reste > 1 ? 's' : ''}. Ce que tu as fait compte quand même.` : 'Aucune série validée : la séance sera effacée.'}</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button className="bouton second" onClick={() => setQuitter(false)}>Continuer</button>
            <button className="bouton principal" onClick={() => void finir()}>{entamee ? 'Arrêter là' : 'Effacer'}</button>
          </div>
        </section>
      )}

      <div className="relative aspect-[2/1] overflow-hidden rounded-3xl bg-white">
        {[0, 1].map((n) => (
          <img
            key={`${exo.photo}-${n}`}
            src={`${import.meta.env.BASE_URL}exercices/${exo.photo}-${n}.jpg`}
            alt={n ? '' : `Mouvement : ${exo.nom}`}
            className={`absolute inset-0 size-full object-contain ${n ? 'photo-fin bg-white' : ''}`}
          />
        ))}
      </div>
      <h1 className="mt-4 text-2xl leading-tight font-bold">{exo.nom}</h1>
      <p className="mt-1 text-doux">{exo.conseil}</p>

      <div className="my-4">
        {charge !== null && (
          <p className="text-xl font-semibold text-feu">
            {ecrireNombre(charge)} kg{exo.type === 'haltere' && ' par haltère'}{exo.type === 'barre' && ', barre comprise'}
          </p>
        )}
        <p>{raison}</p>
        {dernier && (
          <p className="text-sm text-doux">
            Dernière fois : {dernier.series.map((x) => (x.charge === null ? `${x.reps} reps` : `${x.reps} × ${ecrireNombre(x.charge)} kg`)).join(' · ')}
          </p>
        )}
      </div>

      <div className="space-y-2">
        {courant.series.map((x, j) => (
          <div key={`${exo.id}-${position}-${j}`} role="group" aria-label={`Série ${j + 1}`} className={`flex items-center gap-2 rounded-2xl p-2 ${x.faite ? 'bg-ok/15' : 'bg-carte'}`}>
            <span className="w-4 text-center font-semibold text-doux">{j + 1}</span>
            {!auCorps && (
              <span className="flex min-w-0 flex-1 items-center gap-1.5">
                <ChampNombre
                  nom="Charge en kg"
                  valeur={x.charge}
                  disabled={x.faite}
                  className={`!px-1 text-center tabular-nums ${manque && x.charge === null ? '!border-feu' : ''}`}
                  onChange={(n) => maj((y) => modifierSerie(y, position, j, { charge: n }))}
                />
                <span className="hidden text-doux min-[375px]:inline">kg</span>
              </span>
            )}
            <span className={`flex items-center ${auCorps ? 'flex-1 justify-center' : ''}`}>
              <button className="grid size-11 place-items-center rounded-xl bg-relief" aria-label="Une rep de moins" disabled={x.faite || x.reps <= 1} onClick={() => changerReps(j, -1)}>
                <Icone nom="moins" taille={18} />
              </button>
              <span className="w-11 text-center leading-tight">
                <b className="block text-lg tabular-nums">{x.reps}</b>
                <span className="block text-xs text-doux">reps</span>
              </span>
              <button className="grid size-11 place-items-center rounded-xl bg-relief" aria-label="Une rep de plus" disabled={x.faite || x.reps >= 99} onClick={() => changerReps(j, 1)}>
                <Icone nom="plus" taille={18} />
              </button>
            </span>
            <button
              className={`grid size-12 shrink-0 place-items-center rounded-xl ${x.faite ? 'bg-ok text-encre' : 'border-2 border-trait'}`}
              aria-label="Série faite"
              aria-pressed={x.faite}
              onClick={() => {
                preparerSon()
                setManque(!x.faite && x.charge === null && !auCorps)
                maj((y) => basculerSerie(y, position, j, Date.now()))
              }}
            >
              <Icone nom="coche" />
            </button>
          </div>
        ))}
      </div>
      {manque && <p role="alert" className="mt-2 text-feu">Indique d’abord ta charge.</p>}
      <button className="mt-1 min-h-11 text-doux underline underline-offset-4" onClick={() => maj((x) => ajouterSerie(x, position))}>Ajouter une série</button>

      {exo.lieu === 'salle' && (
        <details key={`${position}-${exo.id}`} className="carte mt-3 !py-1">
          <summary className="flex min-h-12 cursor-pointer items-center font-medium">Machine prise ?</summary>
          <div className="space-y-2 pb-4">
            {remplacants(exo.id).map((r) => (
              <button key={r.id} className="bouton second w-full !justify-start py-2 text-left" onClick={() => maj((x) => remplacer(x, position, r.id, ctx))}>{r.nom}</button>
            ))}
            <p className="pt-3 text-doux">Quand je progresse ici, j’ajoute (kg)</p>
            <div className="grid grid-cols-5 gap-2">
              {CRANS.map((c) => (
                <button
                  key={c}
                  aria-pressed={(contexte.crans[exo.id] ?? exo.cran) === c}
                  className="bouton second !px-0 aria-pressed:bg-feu aria-pressed:text-encre"
                  onClick={() => changerCran(c)}
                >
                  {ecrireNombre(c)}
                </button>
              ))}
            </div>
          </div>
        </details>
      )}

      <footer className="fixed inset-x-0 bottom-0 border-t border-relief bg-fond/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto max-w-md space-y-2 p-3">
          {s.reposFin !== null && <Repos key={s.reposFin} fin={s.reposFin} onChange={(reposFin) => maj((x) => ({ ...x, reposFin }))} />}
          <div className="grid grid-cols-[1fr_2fr] gap-2">
            <button className="bouton second" disabled={position === 0} onClick={() => aller(position - 1)}>Avant</button>
            {position === s.exercices.length - 1 ? (
              <button className={`bouton ${exoFini ? 'principal' : 'second'}`} onClick={demanderFin}>Terminer la séance</button>
            ) : (
              <button className={`bouton ${exoFini ? 'principal' : 'second'}`} onClick={() => aller(position + 1)}>Exercice suivant</button>
            )}
          </div>
        </div>
      </footer>
    </main>
  )
}

function Repos({ fin, onChange }: { fin: number; onChange: (fin: number | null) => void }) {
  const maintenant = useMaintenant(250)
  const reste = Math.max(0, Math.ceil((fin - maintenant) / 1000))
  const sonne = useRef(false)
  useEffect(() => {
    if (sonne.current || maintenant < fin) return
    sonne.current = true
    // Pas de son en retard si l'app était fermée à la fin du repos.
    if (maintenant - fin < 3000) sonner()
  }, [maintenant, fin])
  return (
    <div className="flex items-center gap-2" role="timer" aria-label="Repos">
      <p className={`flex-1 text-2xl font-bold tabular-nums ${reste ? '' : 'text-ok'}`}>
        {reste ? `${Math.floor(reste / 60)}:${String(reste % 60).padStart(2, '0')}` : 'C’est reparti'}
      </p>
      {reste > 0 && <button className="bouton second !px-4" onClick={() => onChange(fin + 15_000)}>+15 s</button>}
      <button className="bouton second !px-4" onClick={() => onChange(null)}>{reste ? 'Passer' : 'OK'}</button>
    </div>
  )
}

function Resume({ seance: s, contexte, onFermer }: Props) {
  const b = bilan(seancesFaites(contexte.seances), s.jour)
  const series = s.exercices.flatMap((e) => e.series).filter((x) => x.faite).length
  const manquantes = SEANCES_PAR_SEMAINE - b.faitesSemaine
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 p-6">
      <span className="grid size-20 place-items-center rounded-full bg-ok text-encre"><Icone nom="coche" taille={44} /></span>
      <h1 className="text-4xl font-bold">{b.tenue ? 'Semaine tenue.' : 'Séance faite.'}</h1>
      <p className="text-xl">
        {series} série{series > 1 && 's'} validée{series > 1 && 's'}.{' '}
        {b.tenue ? `Ça fait ${b.serie} semaine${b.serie > 1 ? 's' : ''}.` : `Encore ${manquantes} séance un autre jour et ta semaine est tenue.`}
      </p>
      <button className="bouton principal" onClick={onFermer}>Retour à ma journée</button>
    </main>
  )
}
