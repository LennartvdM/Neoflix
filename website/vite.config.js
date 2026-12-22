import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { studioDevApi } from './studio/server/devApi.js'
import { SITE_NAME, SITE_URL, STUDIO_NAME } from './site.config.js'

// The two HTML shells take the site's name and address from site.config.js.
const names = { SITE_NAME, SITE_URL, STUDIO_NAME }
const siteNames = () => ({
  name: 'site-names',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) => html.replace(/%(SITE_NAME|SITE_URL|STUDIO_NAME)%/g, (_, k) => names[k]),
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
