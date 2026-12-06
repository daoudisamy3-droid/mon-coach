import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'
import paquet from './package.json' with { type: 'json' }

export default defineConfig({
  base: '/mon-coach/',
  define: { __VERSION__: JSON.stringify(paquet.version) },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      manifest: {
        name: 'Mon Coach',
        short_name: 'Mon Coach',
        description: 'Séances, eau et sommeil, sur ton téléphone.',
        lang: 'fr',
        display: 'standalone',
        background_color: '#10141a',
        theme_color: '#10141a',
        icons: [
          { src: 'icone-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      // clientsClaim : les photos marchent hors ligne dès la toute première ouverture.
      workbox: { clientsClaim: true, globPatterns: ['**/*.{js,css,html,png,jpg}'] },
    }),
  ],
  test: { include: ['src/**/*.test.ts'] },
})
