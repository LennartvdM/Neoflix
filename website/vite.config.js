import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { studioDevApi } from './studio/server/devApi.js'
import { SITE_NAME, SITE_URL, STUDIO_NAME } from './site.config.js'
import { OG_IMAGE_ALT, ROUTE_META } from './shared/routeMeta.js'
import { LANG } from './shared/say.js'

// The two HTML shells take the site's name and address from site.config.js,
// and the homepage's title and description from shared/routeMeta.js.
const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const names = {
  SITE_NAME,
  SITE_URL,
  STUDIO_NAME,
  HOME_TITLE: ROUTE_META['/'].title,
  HOME_DESCRIPTION: ROUTE_META['/'].description,
  OG_IMAGE_ALT,
  LANG,
  OG_LOCALE: { en: 'en_US', nl: 'nl_NL' }[LANG] || LANG,
}
const siteNames = () => ({
  name: 'site-names',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) => html.replace(/%([A-Z_]+)%/g, (all, k) => (k in names ? escape(names[k]) : all)),
  },
})

export default defineConfig({
  base: process.env.VITE_BASE || '/',
  // studioDevApi only exists under `vite serve` (npm run dev / npm run studio):
  // it lets the Studio at /studio/ read and commit this checkout with git.
  plugins: [siteNames(), react(), studioDevApi()],
  // The Studio's Crossref lookups go through /studio-api/crossref/ (a
  // Netlify proxy in production, netlify.toml); this is the same under
  // `vite serve`.
  server: {
    proxy: {
      '/studio-api/crossref': {
        target: 'https://api.crossref.org',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/studio-api\/crossref/, ''),
      },
    },
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    emptyOutDir: true,
    minify: 'terser',
    sourcemap: false,
    rollupOptions: {
      // Two pages: the site, and the Studio (the CMS) at /studio/.
      input: {
        main: resolve(__dirname, 'index.html'),
        studio: resolve(__dirname, 'studio/index.html'),
      },
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
})
