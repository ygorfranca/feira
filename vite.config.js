import {defineConfig} from 'vite'
import {VitePWA} from 'vite-plugin-pwa'

export default defineConfig({
  base: './',
  plugins: [VitePWA({
    manifest: {
      name: 'Feira — Lista de compras',
      short_name: 'Feira',
      lang: 'pt-BR',
      start_url: './',
      scope: './',
      display: 'standalone',
      theme_color: '#098457',
      background_color: '#f7f9f8',
      icons: [192, 512].map(size=>({
        src: 'icon-'+size+'.png', sizes: size+'x'+size, type:'image/png'
      }))
    },
    workbox: {
      globPatterns: ['**/*.{js,css,html,woff2,png,svg,webmanifest}'],
      cleanupOutdatedCaches: true
    }
  })]
})
