import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'

const SAMEDI = new Date('2026-12-12T10:00:00+01:00')
const DIMANCHE = new Date('2026-12-13T10:00:00+01:00')

async function ouvrir(page: Page, date = SAMEDI) {
  await page.clock.install({ time: date })
  await page.goto('./')
  await page.getByLabel('Objectif de coucher').fill('01:00')
  await page.getByRole('button', { name: 'C’est parti' }).click()
  await expect(page.getByRole('heading', { name: 'samedi 12 décembre' })).toBeVisible()
}
const serie = (page: Page, n: number) => page.getByRole('group', { name: `Série ${n}`, exact: true })
const valider = async (page: Page, n: number) => {
  const b = serie(page, n).getByRole('button', { name: 'Série faite' })
  await b.click()
  await expect(b).toHaveAttribute('aria-pressed', 'true')
}
const demarrer = (page: Page) => page.getByRole('button', { name: 'Démarrer' }).click()

test('une séance A entière, puis la séance B le lendemain', async ({ page }) => {
  await ouvrir(page)
  await page.screenshot({ path: 'test-results/vues/jour.png', fullPage: true })
  await demarrer(page)
  for (let i = 0; i < 6; i++) {
    await expect(page.getByRole('button', { name: `Exercice ${i + 1},` })).toHaveAttribute('aria-current', 'step')
    for (const n of [1, 2, 3]) {
      const charge = serie(page, n).getByLabel('Charge en kg')
      if ((await charge.inputValue()) === '') await charge.fill('20')
      await valider(page, n)
    }
    if (i === 0) await page.screenshot({ path: 'test-results/vues/seance.png' })
    await page.getByRole('button', { name: i < 5 ? 'Exercice suivant' : 'Terminer la séance' }).click()
  }
  await expect(page.getByText('18 séries validées')).toBeVisible()
  await page.screenshot({ path: 'test-results/vues/resume.png' })
  await page.getByRole('button', { name: 'Retour à ma journée' }).click()
  await expect(page.getByText('1 sur 2 cette semaine')).toBeVisible()

  await page.clock.setSystemTime(DIMANCHE)
  await page.reload()
  await expect(page.getByText('B. Jambes et épaules')).toBeVisible()
  await expect(page.getByRole('region', { name: 'Sauvegarde' })).toBeVisible()
  await page.getByRole('button', { name: 'Pas la forme ? Version 25 min' }).click()
  await serie(page, 1).getByRole('button', { name: 'Série faite' }).click()
  await expect(page.getByRole('alert')).toHaveText('Indique d’abord ta charge.')
  await serie(page, 1).getByLabel('Charge en kg').fill('60')
  await expect(serie(page, 3).getByLabel('Charge en kg')).toHaveValue('60')
  await valider(page, 1)
  await page.getByRole('button', { name: 'Terminer', exact: true }).click()
  await page.getByRole('button', { name: 'Arrêter là' }).click()
  await expect(page.getByRole('heading', { name: 'Semaine tenue.' })).toBeVisible()
})

test("l'app fermée en plein repos reprend au bon endroit", async ({ page }) => {
  await ouvrir(page)
  await demarrer(page)
  await page.getByRole('button', { name: 'Exercice suivant' }).click()
  await expect(page.getByRole('heading', { name: 'Développé couché haltères' })).toBeVisible()
  await valider(page, 1)
  await expect(page.getByRole('timer')).toContainText(/2:00|1:5\d/)
  await page.clock.setSystemTime(new Date(SAMEDI.getTime() + 60_000))
  await page.reload()
  await page.getByRole('button', { name: 'Reprendre la séance' }).click()
  await expect(page.getByRole('heading', { name: 'Développé couché haltères' })).toBeVisible()
  await expect(serie(page, 1).getByRole('button', { name: 'Série faite' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('timer')).toContainText(/1:0\d|0:5\d/)
})

test('charge à virgule, saisie invalide et exercice remplacé', async ({ page }) => {
  await ouvrir(page)
  await demarrer(page)
  const charge = serie(page, 1).getByLabel('Charge en kg')
  await charge.fill('12,5')
  await expect(serie(page, 2).getByLabel('Charge en kg')).toHaveValue('12,5')
  await charge.blur()
  await charge.fill('-3')
  await charge.blur()
  await expect(charge).toHaveValue('12,5')
  await charge.click()
  await charge.press('End')
  for (let i = 0; i < 4; i++) await charge.press('Backspace')
  await charge.blur()
  await expect(charge).toHaveValue('12,5')
  await expect(serie(page, 2).getByLabel('Charge en kg')).toHaveValue('12,5')
  await page.getByText('Machine prise ?').click()
  await page.getByRole('button', { name: 'Développé incliné machine' }).click()
  await expect(page.getByRole('heading', { name: 'Développé incliné machine' })).toBeVisible()
  await expect(serie(page, 1).getByLabel('Charge en kg')).toHaveValue('')
})

test('eau et sommeil', async ({ page }) => {
  await ouvrir(page)
  const eau = page.getByRole('region', { name: 'Eau' })
  await eau.getByRole('button', { name: '1 gourde' }).dblclick()
  await expect(eau).toContainText('1,5 L sur 1,5 L')
  await expect(eau.getByText('Objectif atteint')).toBeAttached()
  await page.getByLabel('Couché à').fill('00:45')
  await page.getByLabel('Levé à').fill('08:00')
  await page.getByRole('button', { name: 'Valider' }).click()
  const sommeil = page.getByRole('region', { name: 'Sommeil' })
  await expect(sommeil).toContainText('7 h 15')
  await expect(sommeil).toContainText('Objectif 1 h 00 tenu')
})

test("l'app s'ouvre sans réseau, photos comprises", async ({ page, context }) => {
  await page.goto('./')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  // Sans recharger : iOS garde la toute première page en mémoire jusqu'à la salle.
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
  await context.setOffline(true)
  await page.getByRole('button', { name: 'C’est parti' }).click()
  await demarrer(page)
  const photo = page.getByRole('img', { name: /Mouvement/ })
  await expect.poll(() => photo.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0)
  await page.reload()
  await expect(page.getByRole('button', { name: 'Reprendre la séance' })).toBeVisible()
})

test('un partage refusé devient un téléchargement', async ({ page }) => {
  await ouvrir(page)
  await page.getByRole('button', { name: 'Réglages' }).click()
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'canShare', { value: () => true })
    Object.defineProperty(navigator, 'share', { value: () => Promise.reject(new DOMException('non', 'NotAllowedError')) })
  })
  const [fichier] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Sauvegarder mes données' }).click()])
  expect(fichier.suggestedFilename()).toBe('mon-coach-2026-12-12.json')
})

test("une erreur d'affichage laisse sauvegarder au lieu d'un écran vide", async ({ page }) => {
  await ouvrir(page)
  await page.evaluate(
    () =>
      new Promise<void>((fini) => {
        const r = indexedDB.open('mon-coach')
        r.onsuccess = () => {
          const t = r.result.transaction('seances', 'readwrite')
          t.objectStore('seances').put({ id: 'x', type: 'A', jour: 'abîmé', debut: 1, fin: 2, exercices: [] })
          t.oncomplete = () => (r.result.close(), fini())
        }
      }),
  )
  await page.reload()
  await expect(page.getByRole('heading', { name: 'L’app a un souci' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Sauvegarder mes données' })).toBeVisible()
})

test('sauvegarder, tout perdre, restaurer', async ({ page, browser }) => {
  await ouvrir(page)
  await page.getByRole('region', { name: 'Eau' }).getByRole('button', { name: '50 cl' }).click()
  await page.getByRole('button', { name: 'Réglages' }).click()
  await page.screenshot({ path: 'test-results/vues/reglages.png', fullPage: true })
  // Force le téléchargement : la feuille de partage du système ne se pilote pas.
  await page.evaluate(() => Object.defineProperty(navigator, 'canShare', { value: () => false }))
  const [fichier] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Sauvegarder mes données' }).click()])
  const contenu = await readFile(await fichier.path())

  const neuf = await (await browser.newContext({ locale: 'fr-FR', timezoneId: 'Europe/Paris' })).newPage()
  await neuf.clock.install({ time: SAMEDI })
  await neuf.goto('http://localhost:4391/mon-coach/')
  const champ = neuf.getByLabel('Fichier de sauvegarde')
  await champ.setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"app":"autre"}') })
  await expect(neuf.getByRole('status')).toContainText("n'est pas une sauvegarde de Mon Coach")
  await champ.setInputFiles({ name: 'ok.json', mimeType: 'application/json', buffer: contenu })
  await expect(neuf.getByRole('region', { name: 'Eau' })).toContainText('0,5 L')
  await neuf.context().close()
})

test("dans Safari sur iPhone, l'app explique l'installation", async ({ browser }) => {
  const c = await browser.newContext({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1', viewport: { width: 390, height: 844 } })
  const page = await c.newPage()
  await page.goto('http://localhost:4391/mon-coach/')
  await expect(page.getByRole('heading', { name: 'Installe l’app d’abord' })).toBeVisible()
  await page.screenshot({ path: 'test-results/vues/installation.png' })
  await c.close()
})

test('rien ne déborde sur un petit écran', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await ouvrir(page)
  const deborde = () => page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
  for (const o of ['Muscu', 'Réglages', 'Jour']) {
    await page.getByRole('button', { name: o, exact: true }).click()
    expect(await deborde(), o).toBe(false)
  }
  await demarrer(page)
  await expect(serie(page, 1)).toBeVisible()
  expect(await deborde(), 'séance').toBe(false)
  expect((await serie(page, 1).getByLabel('Charge en kg').boundingBox())!.width).toBeGreaterThan(44)
})
