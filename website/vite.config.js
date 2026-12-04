import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { studioDevApi } from './studio/server/devApi.js'

export default defineConfig({
  base: process.env.VITE_BASE || '/',
  // studioDevApi only exists under `vite serve` (npm run dev / npm run studio):
  // it lets the Studio at /studio/ read and commit this checkout with git.
  plugins: [react(), studioDevApi()],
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
