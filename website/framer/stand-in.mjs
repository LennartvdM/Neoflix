/**
 * stand-in.mjs — Framer's part, played by us: to see the code files work before there is a project, and after every build.
 *
 *   node framer/stand-in.mjs [folder]        makes framer/out/site: the code files bundled the way Framer does it (its React 18 shared, `framer` there),
 *                                            every page rendered on a server first and then taken over in the browser
 *
 * What it is not: Framer. It shows that the files are sound, that nothing touches the window on a server, and that React is there once.
 */
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const here = dirname(fileURLToPath(import.meta.url));
const from = resolve(here, 'out');
const out = resolve(process.argv[2] || resolve(from, 'site'));
rmSync(out, { recursive: true, force: true });
mkdirSync(resolve(out, 'media'), { recursive: true });
for (const name of readdirSync(resolve(from, 'media'))) copyFileSync(resolve(from, 'media', name), resolve(out, 'media', name));
const { pages, parts } = JSON.parse(readFileSync(resolve(from, 'content.json'), 'utf8'));

const FRAMER = `import React from 'react';
  export const ControlType = new Proxy({}, { get: (_, name) => name }); export const addPropertyControls = (it, controls) => { it.propertyControls = controls; };
  export const useIsStaticRenderer = () => globalThis.__CANVAS === true; export const RenderTarget = { current: () => 'PREVIEW', canvas: 'CANVAS', preview: 'PREVIEW' };`;
const plugins = [{
  name: 'stand-in',
  setup(b) {
    b.onResolve({ filter: /^framer$/ }, () => ({ path: 'framer', namespace: 'given' }));
    b.onLoad({ filter: /.*/, namespace: 'given' }, () => ({ contents: FRAMER, resolveDir: here }));
    b.onLoad({ filter: /NeoflixMedia\.tsx$/ }, ({ path }) => ({ contents: readFileSync(path, 'utf8').replaceAll('__MEDIA__/', '/media/'), loader: 'tsx' }));
  },
}];
const PAGE = `import * as React from 'react'; import Story from './code/NeoflixStory.tsx'; import Scene from './code/NeoflixScene.tsx'; import Figure from './code/NeoflixFigure.tsx';
  const Html = ({ as: As = 'div', html, ...rest }) => <As {...rest} dangerouslySetInnerHTML={{ __html: html }} />;
  export function Page({ page, parts }) {
    if (!page) return <main style={{ position: 'fixed', inset: 0 }}><Story style={{ width: '100%', height: '100%' }} /></main>;
    return <main>
      <div className="film"><Scene place={page.place} /></div>
      <article><nav><a href="/">Neoflix</a> › {page.tag}</nav><h1>{page.title}</h1><Html html={page.answer} />
        {parts.map((part) => <section key={part.slug} id={part.slug}>{part.name ? <h2>{part.name}</h2> : null}{part.figure >= 0 ? <Figure page={part.page} part={part.figure} /> : null}{part.says ? null : <Html html={part.body} />}<Html as="small" html={part.from} /></section>)}
        <h2>What we don’t know</h2><Html html={page.unknown} /><h2>Where this is from</h2><Html html={page.sources} />
      </article></main>;
  }`;
const common = { bundle: true, format: 'esm', jsx: 'automatic', plugins, define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'error' };
await build({ ...common, stdin: { contents: `import React from 'react'; import { hydrateRoot } from 'react-dom/client'; ${PAGE}
  const { page, parts } = JSON.parse(document.getElementById('data').textContent); hydrateRoot(document.getElementById('main'), <Page page={page} parts={parts} />, { onRecoverableError: (wrong) => console.error('hydration: ' + wrong.message) });`, resolveDir: from, loader: 'tsx' }, nodePaths: [resolve(here, '../node_modules')], splitting: true, minify: true, outdir: resolve(out, 'code'), entryNames: 'page', target: 'es2020' });
await build({ ...common, stdin: { contents: `import React from 'react'; import { renderToString } from 'react-dom/server'; ${PAGE}
  export const render = (props) => renderToString(<Page {...props} />);`, resolveDir: from, loader: 'tsx' }, nodePaths: [resolve(here, '../node_modules')], platform: 'node', splitting: true, outdir: resolve(out, '../server'), entryNames: 'server', outExtension: { '.js': '.mjs' }, banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" } });
const { render } = await import(pathToFileURL(resolve(out, '../server/server.mjs')));
const CSS = `body{margin:0;background:#eef3fb;color:#16163a;font:17px/1.6 Inter,system-ui} .film{position:sticky;top:0;height:38vh;z-index:2} article{max-width:760px;margin:0 auto;padding:40px 24px 120px} h1{font:500 48px/1.05 'Space Grotesk',Inter;color:#1c1c6e;letter-spacing:-.02em} h2{font:500 28px/1.15 'Space Grotesk',Inter;color:#1c1c6e;margin-top:64px} table{border-collapse:collapse;font-size:14px} td,th{border-top:1px solid #cfd9e8;padding:8px;text-align:left;vertical-align:top} a{color:#3b5bdb} small{color:#5c6084}`;
const put = (path, props) => {
  mkdirSync(dirname(resolve(out, path)), { recursive: true });
  writeFileSync(resolve(out, path), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${props.page?.title || 'Neoflix'}</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>${CSS}</style></head><body><div id="main">${render(props)}</div><script type="application/json" id="data">${JSON.stringify(props).replace(/</g, '\\u003c')}</script><script type="module" src="/code/page.js"></script></body></html>`);
};
put('index.html', { page: null, parts: [] });
for (const page of pages) put(`questions/${page.slug}/index.html`, { page, parts: parts.filter((part) => part.page === page.slug) });
console.log(`stand-in: ${out}, ${pages.length + 1} pages, rendered on a server first`);
