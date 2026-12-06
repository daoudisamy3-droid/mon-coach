import { Component, type ReactNode } from 'react'
import { BoutonRestaurer, BoutonSauvegarder } from './Sauvegarde'

/** Remplace l'écran vide en cas d'erreur, en laissant sortir ou remettre les données. */
export class Secours extends Component<{ children: ReactNode }, { erreur: boolean }> {
  override state = { erreur: false }
  static getDerivedStateFromError() {
    return { erreur: true }
  }
  override render() {
    if (!this.state.erreur) return this.props.children
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 p-6">
        <h1 className="text-3xl font-bold">L’app a un souci</h1>
        <p className="text-doux">Tes données sont toujours sur le téléphone. Relance l’app ; si ça continue, garde une copie avant tout.</p>
        <button className="bouton principal" onClick={() => location.reload()}>Relancer</button>
        <BoutonSauvegarder />
        <BoutonRestaurer confirmer />
      </main>
    )
  }
}
