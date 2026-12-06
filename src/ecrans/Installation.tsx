import { Icone } from '../composants/Icone'

export const aInstaller = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) && !matchMedia('(display-mode: standalone)').matches

export function Installation({ onContinuer }: { onContinuer: () => void }) {
  const etapes = [
    <>Touche <span className="inline-flex translate-y-1 text-feu"><Icone nom="partager" taille={22} /></span> <b>Partager</b> dans Safari. S’il n’est pas visible, il est dans le menu <b>···</b>.</>,
    <>Choisis <b>Sur l’écran d’accueil</b>, puis <b>Ajouter</b>.</>,
    <>Ouvre <b>Mon Coach</b> depuis sa nouvelle icône.</>,
  ]
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 p-6">
      <img src={`${import.meta.env.BASE_URL}icone-192.png`} alt="" width={80} height={80} className="rounded-[18px]" />
      <h1 className="text-3xl font-bold">Installe l’app d’abord</h1>
      <ol className="carte space-y-5">
        {etapes.map((e, i) => (
          <li key={i} className="flex gap-4">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-relief font-semibold">{i + 1}</span>
            <span className="pt-0.5">{e}</span>
          </li>
        ))}
      </ol>
      <p className="text-doux">Commence bien depuis l’icône : ce que tu notes dans Safari ne suit pas dans l’app.</p>
      <button className="bouton text-doux" onClick={onContinuer}>Continuer dans Safari</button>
    </main>
  )
}
