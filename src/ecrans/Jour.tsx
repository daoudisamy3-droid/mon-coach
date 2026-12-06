import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Icone } from '../composants/Icone'
import { BoutonSauvegarder } from '../composants/Sauvegarde'
import { ecartJours, jourDe, jourDeSemaine, type Jour as JourIso } from '../domaine/jours'
import { SEANCES, type TypeSeance } from '../domaine/programme'
import { seancesFaites, type Seance } from '../domaine/seance'
import { bilan, prochaineSeance, SEANCES_PAR_SEMAINE } from '../domaine/semaine'
import { coucherTenu, dureeMinutes, proposerPalier } from '../domaine/sommeil'
import { ajouterEau, base, majReglages, OBJECTIF_EAU, type Reglages, type Sommeil } from '../donnees/base'

export interface PropsOnglet {
  jour: JourIso
  seances: Seance[]
  reglages: Reglages
  enCours: Seance | undefined
  demarrer: (type: TypeSeance, court: boolean) => Promise<void>
  reprendre: (id: string) => void
}

export const dateLongue = (j: JourIso) =>
  new Date(`${j}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
export const titreSeance = (t: TypeSeance) => (t === 'maison' ? SEANCES.maison.nom : `${t}. ${SEANCES[t].nom}`)
const heureFr = (h: string) => `${Number(h.slice(0, 2))} h ${h.slice(3)}`
const litres = (ml: number) => `${(ml / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} L`

export function Jour(p: PropsOnglet) {
  return (
    <>
      <h1 className="px-1 text-2xl font-bold first-letter:uppercase">{dateLongue(p.jour)}</h1>
      <CarteSeance {...p} />
      <CarteSommeil jour={p.jour} objectif={p.reglages.objectifCoucher} />
      <CarteEau jour={p.jour} gourde={p.reglages.gourde} />
      <CarteSauvegarde {...p} />
    </>
  )
}

function CarteSeance({ jour, seances, enCours, demarrer, reprendre }: PropsOnglet) {
  const faites = seancesFaites(seances)
  const b = bilan(faites, jour)
  const prochaine = prochaineSeance(faites, jour)
  const faiteAujourdhui = faites.some((s) => s.jour === jour)
  return (
    <section className="carte" aria-label="Ma semaine">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-5xl font-bold tabular-nums">{b.serie}</p>
          <p className="text-doux">
            {b.serie > 1 ? 'semaines tenues' : 'semaine tenue'}
            {b.record > b.serie && ` · record ${b.record}`}
          </p>
        </div>
        <div className="text-right">
          <div className="flex justify-end gap-2" aria-hidden="true">
            {Array.from({ length: Math.max(SEANCES_PAR_SEMAINE, b.faitesSemaine) }, (_, i) => (
              <span key={i} className={`grid size-9 place-items-center rounded-full ${i < b.faitesSemaine ? 'bg-ok text-encre' : 'border-2 border-trait'}`}>
                {i < b.faitesSemaine && <Icone nom="coche" taille={20} />}
              </span>
            ))}
          </div>
          <p className="mt-2 text-sm text-doux">
            {b.tenue ? 'Semaine tenue, le reste est du bonus' : `${b.faitesSemaine} sur ${SEANCES_PAR_SEMAINE} cette semaine`}
          </p>
        </div>
      </div>
      <div className="mt-5 border-t border-trait pt-5">
        {enCours ? (
          <>
            <p className="text-doux">En cours</p>
            <p className="text-xl font-semibold">{titreSeance(enCours.type)}</p>
            <button className="bouton principal mt-4 w-full" onClick={() => reprendre(enCours.id)}>Reprendre la séance</button>
          </>
        ) : (
          <>
            <p className="text-doux">{faiteAujourdhui ? 'Séance faite aujourd’hui. La prochaine' : 'Prochaine séance'}</p>
            <p className="text-xl font-semibold">{titreSeance(prochaine)}</p>
            <p className="text-doux">{SEANCES[prochaine].detail}</p>
            <div className="mt-4 grid gap-2">
              <button className={`bouton ${faiteAujourdhui ? 'second' : 'principal'}`} onClick={() => void demarrer(prochaine, false)}>Démarrer</button>
              {SEANCES[prochaine].court.length > 0 && (
                <button className="bouton second" onClick={() => void demarrer(prochaine, true)}>Pas la forme ? Version 25 min</button>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  )
}

function CarteSommeil({ jour, objectif }: { jour: JourIso; objectif: string | null }) {
  const nuits = useLiveQuery(() => base.sommeil.orderBy('jour').toArray())
  const [modifier, setModifier] = useState(false)
  if (!nuits) return null
  const nuit = nuits.find((n) => n.jour === jour)
  const notees = nuits.filter((n): n is Sommeil & { coucher: string; lever: string } => n.coucher !== null && n.lever !== null)

  if (modifier || (!nuit && new Date().getHours() >= 5)) {
    return <FormulaireSommeil key={jour} jour={jour} depart={nuit?.coucher ? nuit : notees.at(-1)} onFini={() => setModifier(false)} />
  }
  if (!nuit) return null
  if (nuit.coucher === null || nuit.lever === null) {
    return <button className="min-h-11 px-1 text-doux underline underline-offset-4" onClick={() => setModifier(true)}>Noter ma nuit</button>
  }
  const duree = dureeMinutes(nuit.coucher, nuit.lever)
  const palier = objectif && proposerPalier(notees, objectif, jour)
  const avis = !objectif
    ? 'Choisis un objectif de coucher dans Réglages'
    : coucherTenu(nuit.coucher, objectif) ? `Objectif ${heureFr(objectif)} tenu, bien joué` : `Ce soir, vise ${heureFr(objectif)}`
  return (
    <section className="carte" aria-label="Sommeil">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-doux">Sommeil</p>
          <p className="text-2xl font-semibold tabular-nums text-nuit">{Math.floor(duree / 60)} h {String(duree % 60).padStart(2, '0')}</p>
          <p className="text-sm text-doux">{avis}</p>
        </div>
        <button className="min-h-11 px-3 text-doux underline underline-offset-4" onClick={() => setModifier(true)}>Modifier</button>
      </div>
      {objectif && palier && (
        <div className="mt-4 border-t border-trait pt-4">
          <p>Deux semaines que tu tiens {heureFr(objectif)}. On passe à {heureFr(palier)} ?</p>
          <button className="bouton second mt-3 w-full" onClick={() => void majReglages({ objectifCoucher: palier })}>Oui, {heureFr(palier)}</button>
        </div>
      )}
    </section>
  )
}

function FormulaireSommeil({ jour, depart, onFini }: { jour: JourIso; depart: Sommeil | undefined; onFini: () => void }) {
  const [coucher, setCoucher] = useState(depart?.coucher ?? '')
  const [lever, setLever] = useState(depart?.lever ?? '')
  const noter = async (n: Sommeil) => {
    await base.sommeil.put(n)
    onFini()
  }
  return (
    <section className="carte" aria-label="Sommeil">
      <h2 className="text-xl font-semibold">Ta nuit</h2>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <label className="min-w-0 text-doux">
          Couché à
          <input type="time" className="champ mt-1" value={coucher} onChange={(e) => setCoucher(e.target.value)} />
        </label>
        <label className="min-w-0 text-doux">
          Levé à
          <input type="time" className="champ mt-1" value={lever} onChange={(e) => setLever(e.target.value)} />
        </label>
      </div>
      <div className="mt-4 grid grid-cols-[1fr_2fr] gap-2">
        <button className="bouton text-doux" onClick={() => void (depart?.jour === jour ? onFini() : noter({ jour, coucher: null, lever: null }))}>Passer</button>
        <button className="bouton second" disabled={!coucher || !lever} onClick={() => void noter({ jour, coucher, lever })}>Valider</button>
      </div>
    </section>
  )
}

function CarteEau({ jour, gourde }: { jour: JourIso; gourde: number }) {
  const ml = useLiveQuery(async () => (await base.eau.get(jour))?.ml ?? 0, [jour]) ?? 0
  return (
    <section className="carte" aria-label="Eau">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-doux">Eau, pétillante comprise</p>
          <p className="text-2xl font-semibold tabular-nums">
            <span className="text-eau">{litres(ml)}</span> <span className="text-base font-normal text-doux">sur {litres(OBJECTIF_EAU)}</span>
          </p>
        </div>
        {ml >= OBJECTIF_EAU && (
          <span className="grid size-9 place-items-center rounded-full bg-ok text-encre">
            <Icone nom="coche" taille={20} />
            <span className="sr-only">Objectif atteint</span>
          </span>
        )}
      </div>
      <div className="mt-3 h-3 overflow-hidden rounded-full bg-relief">
        <div className="h-full w-full origin-left bg-eau transition-transform" style={{ transform: `scaleX(${Math.min(1, ml / OBJECTIF_EAU)})` }} />
      </div>
      <div className="mt-4 grid grid-cols-[auto_1fr_1fr_1.4fr] gap-2">
        <button className="bouton second !px-3" aria-label="Enlever 25 cl" disabled={ml === 0} onClick={() => void ajouterEau(jour, -250)}>
          <Icone nom="moins" taille={20} />
        </button>
        <button className="bouton second !px-1" onClick={() => void ajouterEau(jour, 250)}>25 cl</button>
        <button className="bouton second !px-1" onClick={() => void ajouterEau(jour, 500)}>50 cl</button>
        <button className="bouton second !px-1" onClick={() => void ajouterEau(jour, gourde)}>1 gourde</button>
      </div>
    </section>
  )
}

function CarteSauvegarde({ jour, seances, reglages }: PropsOnglet) {
  const premiere = seances.find((s) => s.fin !== null)
  if (!premiere) return null
  const derniere = reglages.derniereSauvegarde ? jourDe(new Date(reglages.derniereSauvegarde)) : null
  const age = ecartJours(derniere ?? premiere.jour, jour)
  const dimanche = jourDeSemaine(jour) === 0 && derniere !== jour
  if (age < 7 && !dimanche) return null
  return (
    <section className="carte" aria-label="Sauvegarde">
      <h2 className="text-lg font-semibold">Garde une copie</h2>
      <p className="mt-1 mb-4 text-doux">Si l’icône est supprimée, tes données partent avec. Enregistre le fichier dans Fichiers.</p>
      <BoutonSauvegarder />
    </section>
  )
}
