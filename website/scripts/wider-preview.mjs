/**
 * wider-preview.mjs — the whole wider site as one HTML file, for the shared preview. Its own pages are walked by hash (#does-it-work,
 * #sheet-chair, # for the contents).
 *   node scripts/wider-preview.mjs <out.html>
 * As travelling-preview.mjs: built from the source, React from a CDN, pictures in the file, links to the live site.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { PLACES } from '../wider/content/places.js';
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
Object.values(PLACES).forEach((x) => x.moments?.forEach((m) => take(`/videos/session/${m.still}.webp`)));
const shims = {
  react: 'module.exports = window.React;',
  'react-dom/client': 'module.exports = window.ReactDOM;',
  'react-router-dom': `const React = window.React;
    const hashOf = (to) => (to === '/questions' ? '#all' : /^\\/questions\\//.test(to) ? '#' + to.slice(11) : /^\\/sheets\\//.test(to) ? '#sheet-' + to.slice(8) : null);
    const pathOf = () => { const h = location.hash.slice(1); return !h || h === 'all' ? '/questions' : h.startsWith('sheet-') ? '/sheets/' + h.slice(6) : '/questions/' + h; };
    exports.Link = ({ to, ...rest }) => React.createElement('a', { ...rest, ...(hashOf(to) ? { href: hashOf(to) } : { href: ${JSON.stringify(SITE_URL)} + to, target: '_blank', rel: 'noopener' }) });
    exports.useLocation = () => { const [pathname, set] = React.useState(pathOf); React.useEffect(() => { const f = () => set(pathOf()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []); return { pathname, search: '' }; };`,
};
const result = await build({
  stdin: { contents: `import React from 'react'; import { createRoot } from 'react-dom/client'; import Page from './wider/Wider.jsx'; createRoot(document.getElementById('root')).render(React.createElement(Page));`, resolveDir: site },
  bundle: true, minify: true, write: false, outdir: 'preview', target: 'es2020', jsx: 'transform',
  define: { 'import.meta.env.BASE_URL': '"/"' },
  plugins: [{ name: 'preview', setup(b) {
    b.onResolve({ filter: /^react/ }, ({ path }) => ({ path, namespace: 'shim' }));
    b.onLoad({ filter: /.*/, namespace: 'shim' }, ({ path }) => ({ contents: shims[path] }));
    b.onLoad({ filter: /NotFoundPage\.jsx$/ }, () => ({ contents: 'export default () => null;' }));
    b.onLoad({ filter: /utils\/assetUrl\.js$/ }, () => ({ contents: "export const assetUrl = (path) => { if (!window.__MEDIA[path]) throw new Error('not packed: ' + path); return window.__MEDIA[path]; };" }));
  } }],
});
const text = (ext) => result.outputFiles.find((file) => file.path.endsWith(ext)).text.trim();
writeFileSync(out, `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Neoflix wider site</title>
<meta name="claude:search" content="The pages behind the Neoflix story: nineteen questions about recording and reviewing care, each answered in a few paragraphs with its sources and what is not known, and four one-page sheets to take along. One page has small round figures without faces that act it out.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600&display=swap">
<style>:root{color-scheme:light}body{margin:0;background:#e6edf7}
${text('.css')}</style></head><body><p style="margin:0;padding:9px 16px;background:#1c1c6e;color:#fff;font:14px/1.4 Inter,sans-serif">Draft. <a style="color:#fff" href="all-text.html">All text on one page, with the rough storyboards</a></p><div id="root"></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.production.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.production.min.js"></script>
<script>window.__MEDIA = ${JSON.stringify(media)};</script>
<script>${text('.js').replaceAll('</script', '<\\/script')}</script></body></html>
`);
console.log(`wider-preview: ${out}, ${Object.keys(media).length} pictures`);
