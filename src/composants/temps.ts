import { useEffect, useState } from 'react'

/** Heure actuelle, remise à jour régulièrement et au retour dans l'app. */
export function useMaintenant(intervalle: number): number {
  const [t, setT] = useState(Date.now)
  useEffect(() => {
    const maj = () => setT(Date.now())
    const id = setInterval(maj, intervalle)
    document.addEventListener('visibilitychange', maj)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', maj)
    }
  }, [intervalle])
  return t
}

/** Garde l'écran allumé quand le téléphone le permet. */
export function useEcranAllume() {
  useEffect(() => {
    let verrou: WakeLockSentinel | undefined
    let fini = false
    const demander = async () => {
      if (document.visibilityState !== 'visible' || !('wakeLock' in navigator)) return
      try {
        const v = await navigator.wakeLock.request('screen')
        if (fini) void v.release()
        else verrou = v
      } catch {
        // Refusé (batterie faible par exemple) : la séance marche quand même.
      }
    }
    void demander()
    document.addEventListener('visibilitychange', demander)
    return () => {
      fini = true
      document.removeEventListener('visibilitychange', demander)
      void verrou?.release()
    }
  }, [])
}

let audio: AudioContext | undefined
/** iOS n'autorise le son qu'après un appui : à appeler quand une série est validée. */
export function preparerSon() {
  audio ??= new AudioContext()
  void audio.resume()
}
export function sonner() {
  if (audio?.state !== 'running') return
  for (const decalage of [0, 0.25]) {
    const o = audio.createOscillator()
    const g = audio.createGain()
    const t = audio.currentTime + decalage
    o.frequency.value = 880
    g.gain.setValueAtTime(0.25, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.2)
    o.connect(g).connect(audio.destination)
    o.start(t)
    o.stop(t + 0.2)
  }
}
