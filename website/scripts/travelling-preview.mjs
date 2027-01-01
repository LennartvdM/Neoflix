/**
 * travelling-preview.mjs — the travelling interface as a small site of its own, to
 * look at outside the site (a shared preview page).
 *
 *   node scripts/travelling-preview.mjs <folder> [--perf] [--film <file>]
 *
 * --perf: with what it costs at the top of it, as `/travelling?perf` has on the site (film/perf.js).
 *
 * --film <file>: the session film for travelling/reel/, as a file beside the page (32 MB at most). Without it the stand-in, that only says which second
 * it is: so the player can be tried.
 *
 * Built from the real source, not a copy of it. Two swaps: files are found beside
 * the page, not at the root; and there is no router: a <Link> is an ordinary link to the live site.
 *
 * It was one file with everything in it, 3.3 MB, and showed nothing before all of that was there: more than five
 * seconds on a slow phone, before anything the film does. Now it is loaded as the site itself is: a small page, the
 * video it opens with, its code, and then the film. Everything in the folder is published together; the
 * last line it prints is the list.
 *
 * Not part of build.sh; nothing on the site uses it.
 */
import { PICTURES } from '../travelling/reel/moments.js';
import { SESSION_SHEET } from '../system/content/films.js';
import { FIRST } from '../travelling/first.js';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { QUESTIONS, STORY } from '../travelling/places.js';
import { SITE_URL } from '../shared/routeMeta.js';
import { PLACES } from '../wider/content/places.js';
import { MORE } from '../wider/content/more.js';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const perf = process.argv.includes('--perf');
const real = process.argv.includes('--film') ? resolve(process.argv[process.argv.indexOf('--film') + 1]) : null;
const to = process.argv.slice(2).find((a, n, all) => !a.startsWith('--') && all[n - 1] !== '--film');
if (!to || /\.html$/.test(to)) {
  console.error('usage: node scripts/travelling-preview.mjs <folder>');
  process.exit(1);
}
const out = resolve(to);
const MADE = ['index.html', 'code', 'fonts', 'videos', 'wider', 'travelling']; // what it puts there, and so may take away
for (const name of MADE) rmSync(resolve(out, name), { recursive: true, force: true });

// Everything it shows from public/, under the same path.
const media = new Set();
const take = (path) => {
  const file = resolve(site, 'public', path);
  if (!existsSync(file)) throw new Error(`not in public/: ${path}`);
  mkdirSync(dirname(resolve(out, path)), { recursive: true });
  copyFileSync(file, resolve(out, path));
  media.add(path);
};
[...STORY, ...QUESTIONS.flatMap((question) => question.cells)].forEach((cell) => cell?.film && take(`videos/session/${cell.film.frame}.webp`));
[...PICTURES, ...(real ? [SESSION_SHEET.file] : [])].forEach(take); // (the stand-in has no pictures to show)
Object.values(PLACES).forEach((x) => x.moments?.forEach((m) => take(`videos/session/${m.still}.webp`))); // the pages under the story (travelling/Page.jsx)
Object.values(MORE).flat().flatMap((part) => [part.draw, ...(part.steps || []).map((step) => step.draw)]).filter(Boolean).forEach((draw) => ['', '-start'].forEach((which) => take(`wider/${draw}${which}.webp`))); // and their small drawings
for (const name of readdirSync(resolve(site, 'public/travelling/clips'))) take(`travelling/clips/${name}`); // the pictures of the toolbox's clips
// (The clips themselves where they are light enough for a preview; Page.jsx shows the picture for the others.)
for (const clip of Object.values(MORE).flat().flatMap((part) => (part.kind === 'clip' ? part.clips || [part] : []))) { const path = clip.src.replace(/^\//, ''); if (existsSync(resolve(site, 'public', path)) && statSync(resolve(site, 'public', path)).size < 20e6) take(path); }
for (const name of readdirSync(resolve(site, 'public/travelling/places'))) take(`travelling/places/${name}`); // the story's places as pictures, in the contents
for (const name of readdirSync(resolve(site, 'public/wider/made'))) take(`wider/made/${name}`); // the third slide twice (figures/made.jsx)
for (const name of readdirSync(resolve(site, 'public/videos/broll'))) take(`videos/broll/${name}`); // people of flesh and blood (film/broll.js)
for (const name of ['phone', 'wide']) take(`videos/opening/${name}.webm`); // the first seconds of the film (film/Opening.jsx)
for (const name of ['inter-latin', 'space-grotesk-latin']) take(`fonts/${name}.woff2`);

const shims = {
  'react-router-dom': `import React from 'react';
    export const Link = ({ to, ...rest }) => React.createElement('a', { ...rest, href: ${JSON.stringify(SITE_URL)} + to, target: '_blank', rel: 'noopener' });`,
};

const result = await build({
  stdin: {
    contents: `import React from 'react'; import { createRoot } from 'react-dom/client'; import Travelling from './travelling/Travelling.jsx';
      createRoot(document.getElementById('root')).render(React.createElement(Travelling));`,
    resolveDir: site,
  },
  bundle: true,
  minify: true,
  format: 'esm',
  splitting: true, // the film in files of its own, as on the site
  outdir: resolve(out, 'code'),
  entryNames: 'page',
  chunkNames: '[name]-[hash]',
  metafile: true,
  target: 'es2020',
  define: { 'process.env.NODE_ENV': '"production"' },
  plugins: [
    {
      name: 'preview',
      setup(b) {
        b.onResolve({ filter: /^react-router-dom$/ }, ({ path }) => {
          if (!shims[path]) return { errors: [{ text: `the preview has no stand-in for "${path}"` }] };
          return { path, namespace: 'shim' };
        });
        b.onLoad({ filter: /.*/, namespace: 'shim' }, ({ path }) => ({ contents: shims[path], resolveDir: site }));
        b.onLoad({ filter: /utils\/assetUrl\.js$/ }, () => ({
          contents: `const HAS = new Set(${JSON.stringify([...media])}); export const assetUrl = (from) => { const path = from.replace(/^\\//, ""); if (!HAS.has(path)) throw new Error("not in the preview: " + path); return new URL(path, document.baseURI).href; };`,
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
const code = Object.entries(result.metafile.outputs).map(([path, { entryPoint, imports }]) => ({ path: relative(out, resolve(path)), entryPoint, imports }));
// Everything's styles are in the first sheet, also those of what comes later (which gets one of its own as well).
const sheet = resolve(out, code.find(({ path }) => basename(path) === 'page.css').path);
const styles = readFileSync(sheet, 'utf8').trim();
rmSync(sheet);
const page = code.find(({ path }) => basename(path) === 'page.js');
const named = (kind) => page.imports.filter((i) => i.kind === kind).map((i) => relative(out, resolve(i.path)));
// What the page needs, and then the film, with everything that needs in turn (and not the measuring panel: only who asks for it).
const film = new Set(named('dynamic-import').filter((path) => !basename(path).startsWith('perf-')));
film.forEach((path) => code.find((c) => c.path === path).imports.forEach((i) => i.kind === 'import-statement' && film.add(relative(out, resolve(i.path)))));
const early = [page.path, ...named('import-statement')];
early.forEach((path) => film.delete(path));

// The session film. (The stand-in goes along in a script: then one can go to any second of it, whatever the page is served by.)
if (real) { mkdirSync(resolve(out, 'videos/session'), { recursive: true }); copyFileSync(real, resolve(out, 'videos/session/film.mp4')); }
const reel = real ? 'videos/session/film.mp4' : `data:video/mp4;base64,${readFileSync(resolve(site, 'scripts/stand-in-film.mp4')).toString('base64')}`;
// (To go to any second of a file, a server has to give a part of it. Where this one can't, the whole film is fetched first, and then it plays from memory.)
const inParts = `(() => {
  const own = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'src');
  let whole = null;
  const from = (file) => (whole ??= fetch(file, { headers: { Range: 'bytes=0-1' } }).then((r) => { if (r.status !== 206) return r.blob().then((b) => URL.createObjectURL(new Blob([b], { type: 'video/mp4' }))); return file; }).catch(() => file));
  Object.defineProperty(HTMLMediaElement.prototype, 'src', { configurable: true, get() { return own.get.call(this); }, set(to) {
    const [file, at] = String(to).split('#');
    if (file !== window.NEOFLIX_FILM) { own.set.call(this, to); return; }
    from(file).then((there) => { own.set.call(this, there + '#' + at); return this.play(); }).catch(() => this.dispatchEvent(new Event('error')));
  } });
})();\n`;
writeFileSync(resolve(out, 'code/film.js'), `window.NEOFLIX_FILM = ${JSON.stringify(reel)};\n${real ? inParts : 'window.NEOFLIX_SHEET = false;\n'}`);

const FACES = [['Inter', 'inter-latin', [400, 500, 600]], ['Space Grotesk', 'space-grotesk-latin', [400, 500, 600]]];
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Neoflix Travelling${perf ? ', measured' : ''}</title>
<meta name="claude:search" content="An animated walk through how four hospital teams record and review their own work: a short cartoon story about a doctor with a camera on the head, and then eight questions that each team answers in its own room. Scroll or swipe to walk on.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="claude:viewport-fit-sides" content="cover">
<script data-base="./">${readFileSync(resolve(site, 'public/travelling-start.js'), 'utf8').trim()}</script>
${FACES.map(([, file]) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="fonts/${file}.woff2">`).join('\n')}
${early.map((path) => `<link rel="modulepreload" href="${path}">`).join('\n')}
${[...film].map((path) => `<link rel="modulepreload" fetchpriority="low" href="${path}">`).join('\n')}
<style>
${FACES.flatMap(([family, file, weights]) => weights.map((weight) => `@font-face { font-family: '${family}'; font-weight: ${weight}; font-display: swap; src: url(fonts/${file}.woff2) format('woff2'); }`)).join('\n')}
/* One look by design: the interface's own cold palette (website/travelling/travelling.css). */
:root { --page: #cfd9e8; --ink: #16163a; color-scheme: light; }
html, body { height: 100%; }
body { margin: 0; background: var(--page); color: var(--ink); }
${styles}
/* Clear of a screen's rounded corners and notch, where the page runs under them. */
.trv { padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); }
.trv.flow { padding: 0; }
</style>
${FIRST.head}
</head>
<body>
${FIRST.ground}
<div id="root"></div>
${FIRST.words}${perf ? '\n<script>window.__PERF = true;</script>' : ''}
<script defer src="code/film.js"></script>
<script type="module" src="${page.path}"></script>
</body>
</html>
`;
writeFileSync(resolve(out, 'index.html'), html);
const files = [];
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(resolve(dir, e.name)) : files.push(resolve(dir, e.name))));
MADE.forEach((name) => (name === 'index.html' ? files.push(resolve(out, name)) : walk(resolve(out, name))));
const kB = (list) => Math.round(list.reduce((sum, path) => sum + statSync(path).size, 0) / 1024);
console.log(`travelling-preview: ${out}, ${files.length} files, ${kB(files)} kB; the page ${kB([resolve(out, 'index.html'), ...early.map((path) => resolve(out, path))])} kB, the film ${kB([...film].map((path) => resolve(out, path)))} kB`);
console.log(JSON.stringify(files.map((path) => ({ as: relative(out, path), path }))));
