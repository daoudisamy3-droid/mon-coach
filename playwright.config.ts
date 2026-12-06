import { defineConfig, devices } from '@playwright/test'

// Chromium à la taille d'un iPhone : sous Windows, le vrai Safari d'iOS n'existe pas.
const { viewport, deviceScaleFactor, isMobile, hasTouch } = devices['iPhone 13']

export default defineConfig({
  testDir: 'tests',
  forbidOnly: !!process.env.CI,
  use: {
    baseURL: 'http://localhost:4391/mon-coach/',
    viewport, deviceScaleFactor, isMobile, hasTouch,
    locale: 'fr-FR',
    timezoneId: 'Europe/Paris',
  },
  webServer: { command: 'npm run build && npm run preview', url: 'http://localhost:4391/mon-coach/', timeout: 120_000 },
})
