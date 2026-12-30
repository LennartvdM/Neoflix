/**
 * wider-overview.mjs — all the pages under the story, with their drawings, to look through and judge without the film: the overview this session shows the owner.
 *
 *   node scripts/wider-overview.mjs <folder>
 *
 * It is the site's own page (travelling/Page.jsx) with a bar over it to go from one to the next, built from the same source: what one sees here is what the site has,
 * words, figures and living drawings. (Until 2026-12-28 the overview was set apart, by wider-content.mjs, words only; the owner: “The overview needs the illustrations to
 * be able to judge the content, it's out of date”.) Everything in the folder is published together; the last line it prints is the list. Not part of build.sh.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { SITE_URL } from '../shared/routeMeta.js';
import { PLACES } from '../wider/content/places.js';
import { MORE } from '../wider/content/more.js';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
if (!process.argv[2]) { console.error('usage: node scripts/wider-overview.mjs <folder>'); process.exit(1); }
const out = resolve(process.argv[2]);
const MADE = ['index.html', 'code', 'fonts', 'videos', 'wider', 'travelling', 'docs-assets']; // what it puts there, and so may take away
for (const name of MADE) rmSync(resolve(out, name), { recursive: true, force: true });

const media = new Set();
const take = (path) => {
  mkdirSync(dirname(resolve(out, path)), { recursive: true });
  copyFileSync(resolve(site, 'public', path), resolve(out, path));
  media.add(path);
};
const parts = Object.values(MORE).flat();
Object.values(PLACES).forEach((x) => x.moments?.forEach((m) => take(`videos/session/${m.still}.webp`)));
parts.flatMap((part) => [part.draw, ...(part.steps || []).map((step) => step.draw)]).filter(Boolean).forEach((draw) => ['', '-start'].forEach((which) => take(`wider/${draw}${which}.webp`)));
for (const dir of ['travelling/clips', 'travelling/places']) for (const name of readdirSync(resolve(site, 'public', dir))) take(`${dir}/${name}`);
for (const clip of parts.flatMap((part) => (part.kind === 'clip' ? part.clips || [part] : []))) { // (a clip that is too heavy for here is its picture: Page.jsx sees to that)
  const [path, file] = [clip.src.replace(/^\//, ''), resolve(site, 'public', clip.src.replace(/^\//, ''))];
  if (existsSync(file) && statSync(file).size < 20e6) take(path);
}
for (const name of ['inter-latin', 'space-grotesk-latin']) take(`fonts/${name}.woff2`);

const day = new Date().toLocaleString('en-GB', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Amsterdam' });
// Everything the page can tell the film, by name, out of the page's own code.
const TOLD = [...new Set(['Page', 'Column'].flatMap((f) => (readFileSync(resolve(site, `travelling/${f}.jsx`), 'utf8').match(/\bon[A-Z][a-z]+\b/g) || [])))].filter((name) => name !== 'onAlong');
const { metafile } = await build({
  stdin: {
    contents: `import React, { useEffect, useState } from 'react'; import { createRoot } from 'react-dom/client';
      import './travelling/travelling.css'; import './travelling/page.css'; import Page from './travelling/Page.jsx'; import { besidePage } from './travelling/captions.js'; // (in this order: the figures' own styles come last, as on the site)
      import { CONTENTS_PAGE, ORDER } from './travelling/site.js'; import { PLACES } from './wider/content/places.js';
      const all = [CONTENTS_PAGE, ...ORDER];
      // #a-mistake is a page, #sheet-agreement a sheet on its page.
      const here = () => { const h = location.hash.slice(1); const with_ = h.startsWith('sheet-') && ORDER.find((s) => PLACES[s].sheets?.includes(h.slice(6))); return with_ ? { slug: with_, anchor: h } : { slug: all.includes(h) ? h : CONTENTS_PAGE, anchor: null }; };
      function Overview() {
        const [at, go] = useState(here);
        useEffect(() => { const f = () => go((now) => { const to = here(); return now.slug === to.slug && !to.anchor ? now : to; }); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
        const read = (slug, anchor = null) => { go({ slug, anchor }); if (location.hash.slice(1) !== slug) location.hash = slug; };
        const n = all.indexOf(at.slug);
        // Whatever else the page tells the film: there is no film here, so nobody listens. (Also to what is new since; it broke on that once.)
        const quiet = (does) => ({ ...Object.fromEntries(${JSON.stringify(TOLD)}.map((name) => [name, () => {}])), ...does });
        // The column beside the text, with where else it is about this, as wide as on the site; only the film over it isn't here (\`foot\`: the bar at the top, and the air under it).
        const wide = () => { try { return besidePage(null, 0, innerWidth, innerHeight).side; } catch { return innerWidth >= 760 && innerHeight >= 560 ? Math.round(Math.min(340, Math.max(224, innerWidth * 0.27))) : 0; } };
        const [side, setSide] = useState(wide);
        useEffect(() => { const f = () => setSide(wide()); addEventListener('resize', f); return () => removeEventListener('resize', f); }, []);
        return (<>
          <header className="ov">
            <button type="button" disabled={!n} onClick={() => read(all[n - 1])} aria-label="The page before">‹</button>
            <select id="ov-page" aria-label="Which page" value={at.slug} onChange={(e) => read(e.target.value)}>
              {all.map((slug, k) => <option key={slug} value={slug}>{k ? k + '. ' + PLACES[slug].title : 'All the pages'}</option>)}
            </select>
            <button type="button" disabled={n === all.length - 1} onClick={() => read(all[n + 1])} aria-label="The next page">›</button>
            <span>As it was on ${day}</span>
          </header>
          <div className="trv"><Page slug={at.slug} anchor={at.anchor} band={0} side={side} foot={side ? 80 : 0} said={{ tag: '', h: '' }} is={{ s: null, q: null, u: null, slug: null }}
            does={quiet({ onRead: read, onShut: (to) => read(CONTENTS_PAGE), onWalk: (axis, d) => { const to = all[n + d]; if (to) read(to); }, onFollow: (lead) => read(lead.page, lead.sheet ? 'sheet-' + lead.sheet : { part: lead.part }) })} /></div>
        </>);
      }
      createRoot(document.getElementById('root')).render(<Overview />);`,
    resolveDir: site, loader: 'jsx',
  },
  bundle: true, minify: true, format: 'esm', splitting: true, metafile: true, target: 'es2020',
  outdir: resolve(out, 'code'), entryNames: 'page', chunkNames: '[name]-[hash]',
  define: { 'process.env.NODE_ENV': '"production"' },
  plugins: [{
    name: 'overview',
    setup(b) {
      b.onResolve({ filter: /^react-router-dom$/ }, ({ path }) => ({ path, namespace: 'shim' }));
      b.onLoad({ filter: /.*/, namespace: 'shim' }, () => ({ contents: `import React from 'react'; export const Link = ({ to, onClick, ...rest }) => React.createElement('a', { ...rest, href: ${JSON.stringify(SITE_URL)} + to, target: '_blank', rel: 'noopener' });`, resolveDir: site }));
      b.onLoad({ filter: /utils\/assetUrl\.js$/ }, () => ({ contents: `const HAS = new Set(${JSON.stringify([...media])}); export const assetUrl = (from) => { const path = from.replace(/^\\//, ""); if (!HAS.has(path)) throw new Error("not in the overview: " + path); return new URL(path, document.baseURI).href; };` }));
    },
  }],
});
// Its styles go into the page itself, so that nothing is ever there without them.
const sheets = Object.keys(metafile.outputs).filter((path) => path.endsWith('.css')).map((path) => resolve(path));
const styles = sheets.map((path) => readFileSync(path, 'utf8')).join('\n');
sheets.forEach((path) => rmSync(path));
const FACES = [['Inter', 'inter-latin'], ['Space Grotesk', 'space-grotesk-latin']].flatMap(([family, file]) => [400, 500, 600].map((weight) => `@font-face { font-family: '${family}'; font-weight: ${weight}; font-display: swap; src: url(fonts/${file}.woff2) format('woff2'); }`)).join('\n');
writeFileSync(resolve(out, 'index.html'), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Neoflix wider site</title>
<meta name="claude:search" content="All the pages behind the Neoflix story in one place, with their drawings: twenty-one questions about recording care and looking back at it together, each with its answer, moving illustrations, tables, sheets to take along and sources. Pick a page in the bar at the top, or start from the contents in pictures.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
${FACES}
:root { --page: #cfd9e8; --ink: #16163a; color-scheme: light; }
html, body { height: 100%; }
body { margin: 0; background: var(--page); color: var(--ink); }
${styles}
.ov { position: fixed; inset: 0 0 auto; height: 52px; z-index: 90; display: flex; align-items: center; gap: 6px; padding: 0 clamp(10px, 5vw, 64px); box-sizing: border-box; background: #16163a; color: #e9eef8; font: 500 15px/1.3 Inter, sans-serif; }
.ov button, .ov select { height: 44px; border: 0; border-radius: 10px; background: transparent; color: inherit; font: inherit; cursor: pointer; }
.ov button { width: 44px; font-size: 24px; }
.ov button:disabled { opacity: 0.3; cursor: default; }
.ov select { min-width: 0; max-width: 340px; padding: 0 8px; font-size: 16px; }
.ov option { color: #16163a; background: #fff; }
.ov :is(button, select):is(:hover:not(:disabled), :focus-visible) { background: #2c2c63; }
.ov span { margin-left: auto; font-weight: 400; font-size: 13px; color: #b9c4e2; }
@media (max-width: 620px) { .ov span { display: none; } .ov select { flex: 1; } }
.trv-pg { top: 52px; }
.trv-pg__film, .trv-pg__sheet header button, .trv-pg__band > :is(.trv-pg__back, .trv-pg__said, .trv-pg__marks, em) { display: none !important; } /* there is no film here, and an artifact cannot print */
.trv-pg.column .trv-col { top: 30px; bottom: 20px; } .trv-pg.column .trv-pg__band::after { inset: 0; background: #e3ebf8; }
</style>
</head>
<body>
<div id="root"></div>
<script type="module" src="code/page.js"></script>
</body>
</html>
`);
const files = [];
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(resolve(dir, e.name)) : files.push(resolve(dir, e.name))));
MADE.forEach((name) => (name === 'index.html' ? files.push(resolve(out, name)) : existsSync(resolve(out, name)) && walk(resolve(out, name))));
console.log(`wider-overview: ${files.length} files, ${Math.round(files.reduce((sum, path) => sum + statSync(path).size, 0) / 1024)} kB`);
console.log(JSON.stringify(files.map((path) => ({ as: relative(out, path), path }))));
