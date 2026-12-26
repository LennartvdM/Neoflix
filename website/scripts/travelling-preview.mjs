/**
 * travelling-preview.mjs — the travelling interface as one HTML file, to
 * look at outside the site (a shared preview page).
 *
 *   node scripts/travelling-preview.mjs <out.html> [--perf]
 *
 * --perf: with what it costs at the top of it, as `/travelling?perf` has on the site (film/perf.js).
 *
 * Built from the real source, not a copy of it, with three swaps:
 *   - React comes from a CDN instead of the bundle;
 *   - the stills and the clip are data URIs in the file (`window.__MEDIA`);
 *   - there is no router: a <Link> is an ordinary link to the live site.
 * The fonts come from Google here, because the file has no site next to
 * it to serve them. That is for the preview only: the site hosts its own
 * fonts (CLAUDE.md, rule 7).
 *
 * Beside it, and to be published with it, goes opening/ (film/Opening.jsx): in the file itself
 * those videos would hold up what they are there to shorten. The page asks for the one it needs before anything else.
 *
 * Not part of build.sh; nothing on the site uses it.
 */
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { QUESTIONS, STORY } from '../travelling/places.js';
import { SITE_URL } from '../shared/routeMeta.js';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const perf = process.argv.includes('--perf');
const out = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (!out) {
  console.error('usage: node scripts/travelling-preview.mjs <out.html>');
  process.exit(1);
}

// Everything it shows from public/, as data URIs under its path.
const TYPES = { '.webp': 'image/webp', '.mp4': 'video/mp4' };
const media = {};
const take = (path) => {
  const file = resolve(site, 'public', path);
  if (!existsSync(file)) throw new Error(`not in public/: ${path}`);
  media[path] = `data:${TYPES[extname(path)]};base64,${readFileSync(file).toString('base64')}`;
};
[...STORY, ...QUESTIONS.flatMap((question) => question.cells)].forEach((cell) => cell?.film && take(`videos/session/${cell.film.frame}.webp`));
for (const name of readdirSync(resolve(site, 'public/videos/broll'))) take(`videos/broll/${name}`); // people of flesh and blood (film/broll.js)
const OPENING = ['phone', 'wide'];
for (const name of OPENING) media[`videos/opening/${name}.webm`] = `opening/${name}.webm`; // the first seconds of the film (film/Opening.jsx)
// And those of the photographs that it takes from the session film.
for (const [, still] of readFileSync(resolve(site, 'travelling/film/broll.js'), 'utf8').matchAll(/still: '([^']+)'/g)) take(`${still}.webp`);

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
        b.onLoad({ filter: /utils\/assetUrl\.js$/ }, () => ({
          contents: "export const assetUrl = (path) => { if (!window.__MEDIA[path]) throw new Error('not packed: ' + path); return window.__MEDIA[path]; };",
        }));
        b.onLoad({ filter: /Travelling\.jsx$/ }, ({ path }) => {
          const contents = readFileSync(path, 'utf8');
          if (contents.includes('import.meta')) throw new Error('Travelling.jsx uses import.meta in a way the preview does not know');
          return { contents, loader: 'jsx' };
        });
      },
    },
  ],
});
const text = (ext) => result.outputFiles.find((file) => file.path.endsWith(ext)).text.trim();
const js = text('.js').replaceAll('</script', '<\\/script');

const page = `<title>Neoflix Travelling${perf ? ', measured' : ''}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="claude:viewport-fit-sides" content="cover">
<script>
{
  const name = matchMedia('(pointer: coarse)').matches ? 'phone' : 'wide';
  fetch('opening/' + name + '.webm').then((r) => (r.ok ? r.blob() : null)).then((blob) => {
    if (!blob) return;
    window.__OPENING = { ['videos/opening/' + name + '.webm']: URL.createObjectURL(blob) };
    if (window.__MEDIA) Object.assign(window.__MEDIA, window.__OPENING);
  }).catch(() => {});
}
</script>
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
<script>${perf ? 'window.__PERF = true; ' : ''}window.__MEDIA = Object.assign(${JSON.stringify(media)}, window.__OPENING);</script>
<script>${js}</script>
`;
mkdirSync(dirname(resolve(out)), { recursive: true });
writeFileSync(out, page);
mkdirSync(resolve(dirname(resolve(out)), 'opening'), { recursive: true });
for (const name of OPENING) copyFileSync(resolve(site, `public/videos/opening/${name}.webm`), resolve(dirname(resolve(out)), `opening/${name}.webm`));
console.log(`travelling-preview: ${out}, ${Math.round(page.length / 1024)} kB, ${Object.keys(media).length} images and clips`);
