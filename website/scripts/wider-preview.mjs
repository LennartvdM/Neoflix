/**
 * wider-preview.mjs — a page of the wider site as one HTML file, for the shared preview.
 *   node scripts/wider-preview.mjs <out.html>
 * As travelling-preview.mjs: built from the source, React from a CDN, pictures in the file, links to the live site.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { SITE_URL } from '../shared/routeMeta.js';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = process.argv[2];
if (!out) throw new Error('usage: node scripts/wider-preview.mjs <out.html>');
const media = {};
const take = (path) => {
  const file = resolve(site, 'public', path.slice(1));
  if (!existsSync(file)) throw new Error(`not in public/: ${path}`);
  media[path] = `data:image/webp;base64,${readFileSync(file).toString('base64')}`;
};
readdirSync(resolve(site, 'public/wider/changed')).forEach((name) => take(`/wider/changed/${name}`));
take('/videos/session/p131.webp');
const shims = {
  react: 'module.exports = window.React;',
  'react-dom/client': 'module.exports = window.ReactDOM;',
  'react-router-dom': `const React = window.React; exports.Link = ({ to, ...rest }) => React.createElement('a', { ...rest, href: ${JSON.stringify(SITE_URL)} + to, target: '_blank', rel: 'noopener' });`,
};
const result = await build({
  stdin: { contents: `import React from 'react'; import { createRoot } from 'react-dom/client'; import Page from './wider/pages/WhatChanged.jsx'; createRoot(document.getElementById('root')).render(React.createElement(Page));`, resolveDir: site },
  bundle: true, minify: true, write: false, outdir: 'preview', target: 'es2020', jsx: 'transform',
  define: { 'import.meta.env.BASE_URL': '"/"' },
  plugins: [{ name: 'preview', setup(b) {
    b.onResolve({ filter: /^react/ }, ({ path }) => ({ path, namespace: 'shim' }));
    b.onLoad({ filter: /.*/, namespace: 'shim' }, ({ path }) => ({ contents: shims[path] }));
    b.onLoad({ filter: /utils\/assetUrl\.js$/ }, () => ({ contents: "export const assetUrl = (path) => { if (!window.__MEDIA[path]) throw new Error('not packed: ' + path); return window.__MEDIA[path]; };" }));
  } }],
});
const text = (ext) => result.outputFiles.find((file) => file.path.endsWith(ext)).text.trim();
writeFileSync(out, `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Neoflix wider site</title>
<meta name="claude:search" content="A page of the Neoflix site that answers one question: what changed because a neonatal unit watched its own recordings. It reads like a page of a comic, with small round figures without faces that act out each part between the text.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600&display=swap">
<style>:root{color-scheme:light}body{margin:0;background:#e6edf7}
${text('.css')}</style></head><body><div id="root"></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.production.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.production.min.js"></script>
<script>window.__MEDIA = ${JSON.stringify(media)};</script>
<script>${text('.js').replaceAll('</script', '<\\/script')}</script></body></html>
`);
console.log(`wider-preview: ${out}, ${Object.keys(media).length} pictures`);
