/**
 * travelling-preview.mjs — the travelling interface as one HTML file, to
 * look at outside the site (a shared preview page).
 *
 *   node scripts/travelling-preview.mjs <out.html>
 *
 * Built from the real source, not a copy of it, with three swaps:
 *   - React comes from a CDN instead of the bundle;
 *   - the film stills are data URIs in the file (`window.__FRAMES`);
 *   - there is no router: a <Link> is an ordinary link to the live site.
 * The fonts come from Google here, because the file has no site next to
 * it to serve them. That is for the preview only: the site hosts its own
 * fonts (CLAUDE.md, rule 7).
 *
 * Not part of build.sh; nothing on the site uses it.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { QUESTIONS } from '../travelling/places.js';
import { SITE_URL } from '../shared/routeMeta.js';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = process.argv[2];
if (!out) {
  console.error('usage: node scripts/travelling-preview.mjs <out.html>');
  process.exit(1);
}

const frames = {};
for (const cell of QUESTIONS.flatMap((question) => question.cells)) {
  if (!cell?.film) continue;
  const file = resolve(site, `public/videos/session/${cell.film.frame}.webp`);
  if (!existsSync(file)) throw new Error(`no still for ${cell.film.frame}`);
  frames[cell.film.frame] = `data:image/webp;base64,${readFileSync(file).toString('base64')}`;
}

const STILL = '${import.meta.env.BASE_URL}videos/session/${cell.film.frame}.webp';
const shims = {
  react: 'module.exports = window.React;',
  'react-dom/client': 'module.exports = window.ReactDOM;',
  'react-router-dom': `const React = window.React;
    exports.Link = ({ to, ...rest }) => React.createElement('a', { ...rest, href: ${JSON.stringify(SITE_URL)} + to, target: '_blank', rel: 'noopener' });`,
};

const result = await build({
  stdin: {
    contents: `import React from 'react'; import { createRoot } from 'react-dom/client'; import Travelling from './travelling/Travelling.jsx';
      createRoot(document.getElementById('root')).render(React.createElement(Travelling));`,
    resolveDir: site,
  },
  bundle: true,
  minify: true,
  write: false,
  outdir: 'preview',
  target: 'es2020',
  plugins: [
    {
      name: 'preview',
      setup(b) {
        b.onResolve({ filter: /^react/ }, ({ path }) => {
          if (!shims[path]) return { errors: [{ text: `the preview has no stand-in for "${path}"` }] };
          return { path, namespace: 'shim' };
        });
        b.onLoad({ filter: /.*/, namespace: 'shim' }, ({ path }) => ({ contents: shims[path] }));
        b.onLoad({ filter: /Travelling\.jsx$/ }, ({ path }) => {
          const contents = readFileSync(path, 'utf8').replaceAll(STILL, '${window.__FRAMES[cell.film.frame]}');
          if (contents.includes('import.meta')) throw new Error('Travelling.jsx uses import.meta in a way the preview does not know');
          return { contents, loader: 'jsx' };
        });
      },
    },
  ],
});
const text = (ext) => result.outputFiles.find((file) => file.path.endsWith(ext)).text.trim();
const js = text('.js').replaceAll('</script', '<\\/script');

const page = `<title>Neoflix Travelling</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@400;500;600&display=swap">
<style>
/* One look by design: the interface's own cold palette (website/travelling/travelling.css). */
:root { --page: #cfd9e8; --ink: #16163a; color-scheme: light; }
html, body { height: 100%; }
body { margin: 0; background: var(--page); color: var(--ink); }
${text('.css')}
/* Clear of a screen's rounded corners and notch, where the page runs under them. */
.trv { padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); }
.trv.flow { padding: 0; }
</style>
<div id="root"></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.production.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.production.min.js"></script>
<script>window.__FRAMES = ${JSON.stringify(frames)};</script>
<script>${js}</script>
`;
mkdirSync(dirname(resolve(out)), { recursive: true });
writeFileSync(out, page);
console.log(`travelling-preview: ${out}, ${Math.round(page.length / 1024)} kB, ${Object.keys(frames).length} stills`);
