import { expect, it } from 'vitest'
import { ecrireNombre, lireNombre } from './nombre'

it('lit les nombres tapés à la française', () => {
  expect(lireNombre('12,5')).toBe(12.5)
  expect(lireNombre(' 80 ')).toBe(80)
  expect(lireNombre('12.5')).toBe(12.5)
})
it('refuse le vide, le négatif, le texte et les valeurs absurdes', () => {
  for (const t of ['', '  ', '-5', 'abc', '1,2,3', '12kg', '1000']) expect(lireNombre(t), t).toBeNull()
})
it('écrit avec une virgule', () => {
  expect(ecrireNombre(12.5)).toBe('12,5')
  expect(ecrireNombre(null)).toBe('')
})
