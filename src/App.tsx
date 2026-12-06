import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { Icone } from './composants/Icone'
import { preparerSon, useMaintenant } from './composants/temps'
import { jourDe } from './domaine/jours'
import type { TypeSeance } from './domaine/programme'
import { nouvelleSeance } from './domaine/seance'
import { base, lireReglages } from './donnees/base'
import { Accueil } from './ecrans/Accueil'
import { aInstaller, Installation } from './ecrans/Installation'
import { Jour } from './ecrans/Jour'
import { Muscu } from './ecrans/Muscu'
import { Reglages } from './ecrans/Reglages'
import { EcranSeance } from './ecrans/Seance'

const ONGLETS = [
  ['jour', 'Jour'],
  ['muscu', 'Muscu'],
  ['reglages', 'Réglages'],
] as const

export function App() {
  const [installer, setInstaller] = useState(aInstaller)
  const [onglet, setOnglet] = useState<(typeof ONGLETS)[number][0]>('jour')
  const [seanceOuverte, setSeanceOuverte] = useState<string | null>(null)
  const jour = jourDe(new Date(useMaintenant(30_000)))
  const reglages = useLiveQuery(lireReglages)
  const seances = useLiveQuery(() => base.seances.orderBy('debut').toArray())
  const {
    needRefresh: [majPrete],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, r) {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && navigator.onLine) r?.update().catch(() => {})
      })
    },
  })

  useEffect(() => {
    void navigator.storage?.persist?.()
  }, [])
  useEffect(() => {
    // Accolades voulues : scrollTo renvoie une promesse dans les navigateurs récents.
    void scrollTo(0, 0)
  }, [onglet, seanceOuverte])

  if (installer) return <Installation onContinuer={() => setInstaller(false)} />
  if (!reglages || !seances) return null
  if (!reglages.accueilFait) return <Accueil />

  const enCours = seances.findLast((s) => s.fin === null)
  const contexte = { seances, halteres: reglages.halteres, crans: reglages.crans }
  const ouverte = seances.find((s) => s.id === seanceOuverte)
  if (ouverte) return <EcranSeance key={ouverte.id} seance={ouverte} contexte={contexte} onFermer={() => setSeanceOuverte(null)} />

  const demarrer = async (type: TypeSeance, court: boolean) => {
    preparerSon()
    const id = await base.transaction('rw', base.seances, async () => {
      const deja = await base.seances.filter((s) => s.fin === null).last()
      if (deja) return deja.id
      const s = nouvelleSeance(type, court, { ...contexte, maintenant: Date.now() })
      await base.seances.add(s)
      return s.id
    })
    setSeanceOuverte(id)
  }
  const reprendre = (id: string) => {
    preparerSon()
    setSeanceOuverte(id)
  }
  const mettreAJour = () => {
    // Recharge aussi depuis la toute première page, que le module ne considère pas comme une mise à jour.
    navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true })
    void updateServiceWorker(true)
  }
  const props = { jour, seances, reglages, enCours, demarrer, reprendre }

  return (
    <>
      <main className="mx-auto max-w-md space-y-4 px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[calc(6.5rem+env(safe-area-inset-bottom))]">
        {majPrete && !enCours && (
          <button className="bouton second w-full" onClick={mettreAJour}>Nouvelle version : mettre à jour</button>
        )}
        {onglet === 'jour' && <Jour {...props} />}
        {onglet === 'muscu' && <Muscu {...props} />}
        {onglet === 'reglages' && <Reglages reglages={reglages} />}
      </main>
      <nav aria-label="Onglets" className="fixed inset-x-0 bottom-0 border-t border-relief bg-fond/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto grid max-w-md grid-cols-3">
          {ONGLETS.map(([cle, nom]) => (
            <button
              key={cle}
              aria-current={onglet === cle ? 'page' : undefined}
              onClick={() => setOnglet(cle)}
              className={`flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium ${onglet === cle ? 'text-feu' : 'text-doux'}`}
            >
              <Icone nom={cle} />
              {nom}
            </button>
          ))}
        </div>
      </nav>
    </>
  )
}
