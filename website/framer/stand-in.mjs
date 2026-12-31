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
    b.onLoad({ filter: /NeoflixMedia\.tsx$/ }, ({ path }) => ({ contents: `export default ${JSON.stringify(Object.fromEntries(Object.entries(JSON.parse(readFileSync(resolve(from, 'media.json'), 'utf8'))).map(([file, { name }]) => [file, `/media/${name}`])))}`, loader: 'tsx' }));
  },
}];
const PAGE = `import * as React from 'react'; import Story from './code/NeoflixStory.tsx'; import Scene from './code/NeoflixScene.tsx'; import Figure from './code/NeoflixFigure.tsx'; import Lookup from './code/NeoflixLookup.tsx'; import Specimen from './code/NeoflixSpecimen.tsx'; import { SPECIMENS } from './code/engine/look.tsx';
  const Html = ({ as: As = 'div', html, ...rest }) => <As {...rest} dangerouslySetInnerHTML={{ __html: html }} />;
  const Chrome = ({ tag, children }) => <div className="page"><div className="text">{children}</div><aside>{tag}</aside></div>;
  export function Page({ page, parts, pages, look }) {
    if (look) return <main style={{ '--token-test': '#b04a9a' }}>{SPECIMENS.map(([is, title]) => <section key={is} style={{ maxWidth: 'none', margin: 30, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40 }}><Specimen shows={is} /><Specimen shows={is} lookPeople={{ doctor: 'var(--token-test)' }} lookCorners={{ corners: 0 }} /></section>)}</main>;
    if (pages) return <main><div className="contents"><nav><a href="/">Neoflix</a></nav><h1>Questions about recording and review</h1><div style={{ maxWidth: 680 }}><Lookup /></div>
      {['The story', 'Eight questions', 'Your unit'].map((chapter) => <section key={chapter}><h2>{chapter}</h2><div className="grid">{pages.filter((p) => p.chapter === chapter).map((p) => <a key={p.slug} href={'/questions/' + p.slug}><img src={p.picture} alt="" loading="lazy" /><i>{p.tag}</i><b>{p.title}</b></a>)}</div></section>)}
    </div></main>;
    if (!page) return <main style={{ position: 'fixed', inset: 0 }}><Story style={{ width: '100%', height: '100%' }} /></main>;
    return <main><div className="page"><div className="text">
        <nav><a href="/questions">Contents</a> › {page.tag}</nav><h1>{page.title}</h1>
        <div className="answer"><Html html={page.answer} /><div className="notes"><h3>What we don’t know</h3><Html html={page.unknown} /><h3>Where this is from</h3><Html html={page.sources} /><p>The wording is ours, not the researchers’.</p></div></div>
        {page.units ? <section><h2>The four units, in short</h2><div className="units">{page.units.map((unit, u) => <div key={unit.name}><i>{unit.name}</i><Html html={unit.body} /><Figure page={page.slug} part={-1} unit={u} /></div>)}</div><small>In each unit’s own voice, but paraphrased by us from its page and the papers.</small></section> : null}
        {parts.map((part) => <section key={part.slug} id={part.slug} className={part.kind === 'sheet' ? 'sheet' : ''}>{part.name ? <h2>{part.name}</h2> : null}<div className={part.figure >= 0 && !part.says ? 'beside' : ''}>{part.says ? null : <Html className="body" html={part.body} />}{part.figure >= 0 ? <Figure page={part.page} part={part.figure} /> : null}</div><Html className="from" html={part.from} /></section>)}
      </div>
      <aside><div className="film"><Scene place={page.place} /></div><a className="back" href={page.film}>Back to the film</a><nav>{page.previousTitle ? <a href={'/questions/' + page.previous}><i>Before</i>{page.previousTitle}</a> : null}{page.nextTitle ? <a href={'/questions/' + page.next}><i>Next</i>{page.nextTitle}</a> : null}</nav></aside></div></main>;
  }`;
const common = { bundle: true, format: 'esm', jsx: 'automatic', plugins, define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'error' };
await build({ ...common, stdin: { contents: `import React from 'react'; import { hydrateRoot } from 'react-dom/client'; ${PAGE}
  const props = JSON.parse(document.getElementById('data').textContent); hydrateRoot(document.getElementById('main'), <Page {...props} />, { onRecoverableError: (wrong) => console.error('hydration: ' + wrong.message) });`, resolveDir: from, loader: 'tsx' }, nodePaths: [resolve(here, '../node_modules')], splitting: true, minify: true, outdir: resolve(out, 'code'), entryNames: 'page', target: 'es2020' });
await build({ ...common, stdin: { contents: `import React from 'react'; import { renderToString } from 'react-dom/server'; ${PAGE}
  export const render = (props) => renderToString(<Page {...props} />);`, resolveDir: from, loader: 'tsx' }, nodePaths: [resolve(here, '../node_modules')], platform: 'node', splitting: true, outdir: resolve(out, '../server'), entryNames: 'server', outExtension: { '.js': '.mjs' }, banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" } });
const { render } = await import(pathToFileURL(resolve(out, '../server/server.mjs')));
// The layout as it is to be made in Framer, with Framer's own frames and text styles (README.md, "The pages in Framer").
const CSS = `body{margin:0;background:#dfe7f3;color:#16163a;font:17px/1.7 Inter,system-ui} a{color:#3b5bdb;text-underline-offset:3px} nav{font-size:15px;color:#454a6c} nav a{color:#454a6c;text-decoration:none}
.page{display:grid;grid-template-columns:minmax(0,1fr) 340px} .text{background:linear-gradient(#f7f9fd,#edf2fa);border-radius:0 24px 24px 0;padding:22px 52px 140px} .page>aside{position:sticky;top:0;height:100vh;box-sizing:border-box;padding:0 22px;display:flex;flex-direction:column;gap:18px}
.film{height:340px;margin:0 -22px} .back{align-self:start;padding:8px 14px;border-radius:99px;background:#c3d0ea;color:#1c1c6e;font:600 14px Inter;text-decoration:none} .page>aside>nav{display:grid;gap:14px} .page>aside>nav a{font:500 18px/1.3 'Space Grotesk',Inter;color:#1c1c6e;border-top:1px solid #c3cee4;padding-top:10px}
i{display:block;font:600 12px/1.6 Inter;letter-spacing:.12em;text-transform:uppercase;color:#0c6a70}
h1{font:500 58px/1.05 'Space Grotesk',Inter;color:#1c1c6e;letter-spacing:-.02em;margin:60px 0 30px;max-width:16em} h2{font:500 30px/1.15 'Space Grotesk',Inter;color:#1c1c6e;margin:0 0 24px} h3{font:600 17px/1.4 Inter;color:#1c1c6e;margin:20px 0 4px} section{margin-top:110px;max-width:1000px}
.answer{display:grid;grid-template-columns:minmax(0,660px) 230px;gap:0 90px;max-width:1000px} .notes{font-size:13px;line-height:1.5;color:#454a6c;border-left:1px solid #c3cee4;padding-left:20px} .notes h3{font-size:13px;margin-top:0} .notes ul{list-style:none;padding:0} .notes p{margin:4px 0 18px}
.units{display:grid;grid-template-columns:repeat(4,1fr);gap:14px} .units>div{background:#fff;border-radius:16px;padding:16px 18px;display:flex;flex-direction:column;font-size:15px;line-height:1.6} .units>div>:last-child{margin-top:auto}
.beside{display:grid;grid-template-columns:minmax(0,600px) minmax(0,1fr);gap:50px;align-items:center} .body{max-width:680px} .from,small{display:block;font-size:14px;color:#454a6c;margin-top:16px;max-width:680px} .sheet{background:#fff;border-radius:18px;padding:30px 34px;box-sizing:border-box}
table{border-collapse:collapse;font-size:15px;line-height:1.5} td,th{border-top:1px solid #cfd9e8;padding:10px 14px 10px 0;text-align:left;vertical-align:top} blockquote{margin:0;font:500 22px/1.5 'Space Grotesk',Inter;color:#1c1c6e}
.contents{max-width:1180px;margin:0 auto;padding:22px 40px 120px} .contents section{margin-top:70px;max-width:none} .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:34px 20px} .grid a{text-decoration:none} .grid img{width:100%;border-radius:14px;display:block;margin-bottom:10px;aspect-ratio:640/412;object-fit:cover} .grid b{font:500 19px/1.25 'Space Grotesk',Inter;color:#1c1c6e}`;
const put = (path, props) => {
  mkdirSync(dirname(resolve(out, path)), { recursive: true });
  writeFileSync(resolve(out, path), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${props.page?.title || 'Neoflix'}</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>${CSS}</style></head><body><div id="main">${render(props)}</div><script type="application/json" id="data">${JSON.stringify(props).replace(/</g, '\\u003c')}</script><script type="module" src="/code/page.js"></script></body></html>`);
};
put('index.html', { page: null, parts: [] });
put('look/index.html', { look: true });
const media = JSON.parse(readFileSync(resolve(from, 'media.json'), 'utf8'));
put('questions/index.html', { pages: pages.map(({ slug, title: name, tag, chapter, still }) => ({ slug, title: name, tag, chapter, picture: `/media/${media[still].name}` })) });
for (const page of pages) put(`questions/${page.slug}/index.html`, { page, parts: parts.filter((part) => part.page === page.slug) });
console.log(`stand-in: ${out}, ${pages.length + 2} pages, rendered on a server first`);
