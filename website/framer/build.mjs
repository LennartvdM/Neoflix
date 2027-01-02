/**
 * build.mjs — everything Framer needs, made out of the site's own source. One command, again whenever the site has a newer version:
 *
 *   node framer/build.mjs [--no-footage] [--no-mail]
 *
 * It copies nothing by hand and forks nothing: esbuild reads the source in website/travelling and website/wider, with these swaps, and each says so
 * loudly when the source no longer looks the way it expects:
 *   react, react-dom   whoever loads the engine hands them over (Framer's own React; never a second one)
 *   assetUrl           from an address on Framer's own servers (media.json, filled by push.mjs)
 *   (Page.jsx          is not swapped any more: a page opens beside the film as on the site, at /?read=<slug>, the way the site itself does it where it has no addresses.
 *                      The same page is also Framer's own, at /questions/<slug>.)
 *   the scroll        of a page is the window's (engine/page.js), for the figures one reads along with
 *   Link               an ordinary link: to a page here, or for the rest to the old site (OLD in content.mjs)
 *   broll.js           only with --no-footage: then no person of flesh and blood is shown, fetched or uploaded
 *
 * Out, in framer/out/ (not in git):
 *   code/        the code files, as they go into the project
 *   media/       the pictures, letters and videos that the code files ask for
 *   content.json the pages as data: what goes into Framer's CMS (content.mjs)
 *   report.json  how large everything is
 */
import { PICTURES } from '../travelling/reel/moments.js';
import { SESSION_SHEET } from '../system/content/films.js';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, relative, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { QUESTIONS, STORY } from '../travelling/places.js';
import { SITE_URL } from '../shared/routeMeta.js';
import { content } from './content.mjs';
import { anchorOf } from './engine/anchors.js';
import { TOOLS } from '../wider/content/tools.js';
import { PLACES } from '../wider/content/places.js';
import { SHEETS } from '../wider/content/sheets.js';
import { GROUPS, LOOK } from '../travelling/look.js';
import { WORD } from '../wider/content/own-sheets.js';
import { PDF } from '../wider/content/sources.js';

const here = dirname(fileURLToPath(import.meta.url));
const site = resolve(here, '..');
const out = resolve(here, 'out');
/** Where the Framer version lives. */
const HERE = 'https://neoflix.care';
const footage = !process.argv.includes('--no-footage');
rmSync(out, { recursive: true, force: true });
for (const dir of ['code', 'media']) mkdirSync(resolve(out, dir), { recursive: true });

// MEDIA. What the code may ask for, under its path on the site; a file's name in Framer says what it is and which version.
const media = {};
const take = (path) => {
  const file = resolve(site, 'public', path);
  if (!existsSync(file)) throw new Error(`not in public/: ${path}`);
  const sha = createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 10);
  const name = `${path.replace(/[^\w.]+/g, '-').replace(/\.(\w+)$/, '')}-${sha}.${path.split('.').pop()}`;
  copyFileSync(file, resolve(out, 'media', name));
  media[path] = { name, sha, size: statSync(file).size };
};
for (const name of ['phone', 'wide']) take(`videos/opening/${name}.webm`);
for (const name of readdirSync(resolve(site, 'public/travelling/places'))) take(`travelling/places/${name}`);
for (const name of readdirSync(resolve(site, 'public/travelling/clips'))) take(`travelling/clips/${name}`);
for (const from of readdirSync(resolve(site, 'public/wider'))) for (const name of readdirSync(resolve(site, 'public/wider', from))) take(`wider/${from}/${name}`);
for (const id of WORD) take(`sheets/${id}.docx`);
for (const file of Object.values(PDF)) take(file.slice(1)); // (the papers we may hand out)
for (const name of ['inter-latin', 'space-grotesk-latin']) take(`fonts/${name}.woff2`);
if (footage) {
  for (const name of readdirSync(resolve(site, 'public/videos/broll'))) take(`videos/broll/${name}`);
  for (const [, still] of readFileSync(resolve(site, 'travelling/film/broll.js'), 'utf8').matchAll(/still: '([^']+)'/g)) take(`${still}.webp`);
  [...STORY, ...QUESTIONS.flatMap((question) => question.cells)].forEach((cell) => cell?.film && take(`videos/session/${cell.film.frame}.webp`));
  [...PICTURES, SESSION_SHEET.file].forEach(take); // (the film itself is at an address of its own: SESSION_FILE)
}

// What is on Framer's servers already, by its contents: only what changed or is new has to go up. A sheet to write in is so small that it stands in the code itself.
const there = JSON.parse(readFileSync(resolve(here, 'on-framer.json'), 'utf8'));
const addressIn = (path) => (path.endsWith('.docx') ? `data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,${readFileSync(resolve(out, 'media', media[path].name)).toString('base64')}` : there[path]?.sha === media[path].sha ? there[path].url : `__MEDIA__/${media[path].name}`);

// THE ENGINE.
const GIVEN = { react: 'React', 'react-dom': 'ReactDOM', 'react/jsx-runtime': 'jsx' };
const NAMES = { // what the source takes from them by name; a name that is missing here is an error of esbuild's, not a surprise in the browser
  React: ['Children', 'Component', 'Fragment', 'PureComponent', 'Suspense', 'cloneElement', 'createContext', 'createElement', 'createRef', 'forwardRef', 'isValidElement', 'lazy', 'memo', 'startTransition', 'useCallback', 'useContext', 'useDeferredValue', 'useEffect', 'useId', 'useImperativeHandle', 'useInsertionEffect', 'useLayoutEffect', 'useMemo', 'useReducer', 'useRef', 'useState', 'useSyncExternalStore', 'useTransition'],
  ReactDOM: ['createPortal', 'flushSync'],
  jsx: ['Fragment', 'jsx', 'jsxs'],
};
const swapped = new Set();
/** A swap of a line in the source: it has to be there, exactly once. */
const swap = (file, from, to) => {
  const text = readFileSync(resolve(site, file), 'utf8');
  if (text.split(from).length !== 2) throw new Error(`${file} no longer has, once: ${from}`);
  swapped.add(file);
  return { contents: text.replace(from, () => to), resolveDir: dirname(resolve(site, file)), loader: file.endsWith('x') ? 'jsx' : 'js' };
};
// What the owner has on hold doesn't go live by accident: held.patch puts the wording that is live back (README.md). It has to be in the source while this runs, and out of it again afterwards.
const held = resolve(here, 'held.patch');
if (existsSync(held) && spawnSync('git', ['apply', '--check', '-R', held], { cwd: resolve(site, '..') }).status) throw new Error('something is on hold for neoflix.care: from the root of the repository, git apply website/framer/held.patch, build, and git apply -R it when the release is done');
const result = await build({
  entryPoints: { engine: resolve(here, 'engine/index.js') },
  bundle: true,
  minify: true,
  charset: 'utf8',
  format: 'esm',
  splitting: true,
  jsx: 'automatic',
  outdir: resolve(out, 'raw'),
  chunkNames: '[name]-[hash]',
  metafile: true,
  legalComments: 'none',
  target: 'es2020',
  define: { 'process.env.NODE_ENV': '"production"' },
  plugins: [{
    name: 'framer',
    setup(b) {
      b.onResolve({ filter: /^(react|react-dom|react\/jsx-runtime|react-router-dom)$/ }, ({ path }) => ({ path, namespace: 'given' }));
      b.onLoad({ filter: /.*/, namespace: 'given' }, ({ path }) => {
        if (path === 'react-router-dom') {
          return { resolveDir: site, loader: 'jsx', contents: `import React from 'react'; import { placeOf } from ${JSON.stringify(resolve(here, 'engine/anchors.js'))};
            export const Link = ({ to, ...rest }) => { const ours = /^\\/(questions|sheets)(\\/|$)/.test(to); return <a {...rest} href={ours ? placeOf(to) : ${JSON.stringify(SITE_URL)} + to} {...(ours ? {} : { target: '_blank', rel: 'noopener' })} />; };` };
        }
        const given = GIVEN[path];
        return { contents: `const it = globalThis.__NEOFLIX.${given}; export default it; ${NAMES[given].map((name) => `export const ${name} = it.${name};`).join(' ')}` };
      });
      b.onLoad({ filter: /utils\/assetUrl\.js$/ }, () => ({
        contents: `const NOT = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'; // (nothing to be seen: what isn't here in this version)
          export const assetUrl = (from) => { const path = from.replace(/^\\//, ''); const it = globalThis.__NEOFLIX.media[path]; if (!it) (globalThis.__NEOFLIX.lacks ||= new Set()).add(path); return it || NOT; };
          export const paleOf = (src) => { const { media } = globalThis.__NEOFLIX; const path = Object.keys(media).find((one) => media[one] === src && !one.includes('-pale')); return path ? assetUrl(path.replace('.webp', '-pale.webp')) : NOT; };`,
      }));
      // The pale one of a picture is found by its name on the site; on Framer's servers a file has another name (assetUrl, `paleOf`).
      b.onLoad({ filter: /travelling\/Picture\.jsx$/ }, () => { const it = swap('travelling/Picture.jsx', "src.replace('.webp', '-pale.webp')", 'paleOf(src)'); return { ...it, contents: `import { paleOf } from '../lib/utils/assetUrl.js';\n${it.contents}` }; });
      // The address under a page on paper is the one it has here.
      b.onLoad({ filter: /travelling\/Page\.jsx$/ }, () => swap('travelling/Page.jsx', "import { SITE_URL, resolveRouteMeta } from '../shared/routeMeta.js';", `import { resolveRouteMeta } from '../shared/routeMeta.js'; const SITE_URL = ${JSON.stringify(HERE)};`));
      // What is read along with moves the page: here that is the window (engine/page.js).
      b.onLoad({ filter: /wider\/figures\/(Walk|along)\.jsx$/ }, ({ path }) => {
        const text = readFileSync(path, 'utf8');
        const [from, to] = [/([\w.]+)\.closest\('\.trv-pg__scroll'\)/g, "($1.closest('.trv-pg__scroll') || pageScroll())"];
        if (!from.test(text)) throw new Error(`${path} no longer looks for the scroll of the page the way it did`);
        return { contents: `import { pageScroll } from ${JSON.stringify(resolve(here, 'engine/page.js'))};\n${text.replace(from, to)}`, resolveDir: dirname(path), loader: 'jsx' };
      });
      // The film's own address: there is a player only in the story's interface (content.mjs, `filmHere`).
      b.onLoad({ filter: /wider\/content\/places\.js$/ }, () => swap('wider/content/places.js', '`/questions/a-session?film=${Math.floor(at)}`', '`/?read=a-session&film=${Math.floor(at)}`'));
      // The whole page is at /?read=<slug>; what is at /questions/<slug> is Framer's own, with other names for its parts.
      b.onLoad({ filter: /travelling\/site\.js$/ }, () => {
        const it = swap('travelling/site.js', 'export const linkTo = (slug) => pageAddress(slug);', 'export const linkTo = (slug) => `/?read=${slug}`;');
        return { ...it, contents: it.contents.replace("'/travelling/?look'", "'/?look'") };
      });
      // (Its address at Vimeo belongs to the site from before.)
      b.onLoad({ filter: /system\/content\/films\.js$/ }, () => swap('system/content/films.js', "'https://player.vimeo.com/video/1031329353?h=055dbf5101&dnt=1'", 'null'));
      if (!footage) b.onLoad({ filter: /film\/broll\.js$/ }, () => swap('travelling/film/broll.js', 'export const real = { k: 1 };', 'export const real = { get k() { return 0; }, set k(k) {} };'));
    },
  }],
});
if (!footage && !swapped.has('travelling/film/broll.js')) throw new Error('the footage is not switched off');

// Its files as code files. Framer's names: letters and figures; one that is asked for by another is asked for by that name.
const files = readdirSync(resolve(out, 'raw')).filter((name) => name.endsWith('.js'));
const called = Object.fromEntries(files.map((name) => [name, name === 'engine.js' ? 'NeoflixEngine.tsx' : `engine/${name.replace(/\.js$/, '').replace(/[^\w]/g, '_')}.tsx`]));
const NOTE = '// Made by website/framer/build.mjs out of the source of neoflix.care. Change it there, not here.\n// @ts-nocheck\n';
// One sheet, each of the source's own in it once (esbuild gives every door a copy of what they share), in the order the source asks for them.
// In the order the site itself loads them: with equal weight the later one wins (2026-12-31: page.css came after column.css, and a line in the column lay over a button).
const STYLES = ['look', 'logo', 'travelling', 'autoplay', 'into', 'page', 'figures', 'stage', 'column', 'layout', 'reel', 'peek', 'tells', 'walk-card', 'wider', 'board'];
const rank = (path) => { const at = STYLES.indexOf(path.split('/').pop().replace('.css', '')); if (at < 0) throw new Error(`a stylesheet whose place in the order nobody has said: ${path} (STYLES)`); return at; };
const sheets = [...new Set(Object.values(result.metafile.outputs).flatMap(({ inputs }) => Object.keys(inputs)).filter((path) => path.endsWith('.css')))].sort((a, b) => rank(a) - rank(b)).map((path) => resolve(path));
const { outputFiles: [{ text: css }] } = await build({ stdin: { contents: sheets.map((path) => `@import ${JSON.stringify(path)};`).join('\n'), loader: 'css', resolveDir: site }, bundle: true, minify: true, write: false });
const put = (name, text) => { mkdirSync(dirname(resolve(out, 'code', name)), { recursive: true }); writeFileSync(resolve(out, 'code', name), text); };
for (const name of files) {
  const text = readFileSync(resolve(out, 'raw', name), 'utf8').replace(/(["'])\.\/([\w.-]+\.js)\1/g, (all, quote, to) => {
    if (!called[to]) return all;
    const path = relative(dirname(`/${called[name]}`), `/${called[to]}`);
    return `${quote}${path.startsWith('.') ? path : `./${path}`}${quote}`;
  });
  put(called[name], NOTE + text);
}
// The look (travelling/look.js) as controls for Framer: a group each, on every component of ours, so that they can all hang on the same colour styles.
const BOARD = readFileSync(resolve(site, 'travelling/Board.jsx'), 'utf8');
const specimens = [...BOARD.slice(BOARD.indexOf('export const SPECIMENS')).matchAll(/\{ is: '([\w-]+)', title: '((?:[^'\\]|\\.)+)', says: '((?:[^'\\]|\\.)+)'/g)].map((m) => m.slice(1));
if (specimens.length < 12) throw new Error(`the pattern sheet has only ${specimens.length} things that this can read`);
put('engine/look.tsx', `${NOTE}const GROUPS = ${JSON.stringify(GROUPS)};
const LOOK = ${JSON.stringify(LOOK.map(({ along, ...it }) => it), null, 1)};
export const SPECIMENS = ${JSON.stringify(specimens)};
const key = (name) => name.replace(/-(\\w)/g, (_, c) => c.toUpperCase());
const group = (name) => "look" + name;
/** A control for each, in the groups of the list. */
export const lookControls = (T) => Object.fromEntries(Object.keys(GROUPS).map((name) => [group(name), { type: T.Object, title: name, description: GROUPS[name], controls: Object.fromEntries(LOOK.filter((it) => it.group === name).map((it) => [key(it.name),
  it.type === "color" ? { type: T.Color, title: it.title, defaultValue: it.value, description: it.says }
  : it.type === "number" ? { type: T.Number, title: it.title, defaultValue: it.value, min: it.min, max: it.max, step: it.step, unit: it.unit, description: it.says }
  : { type: T.Enum, title: it.title, defaultValue: it.value, options: Object.values(it.options), optionTitles: Object.keys(it.options), description: it.says }])) }]));
/** And back: { name: value }, as look.js wants it. */
export const lookFrom = (props) => Object.fromEntries(LOOK.map((it) => [it.name, props[group(it.group)]?.[key(it.name)]]).filter(([, value]) => value != null));
`);
// What there is to use, by what it is called on the contents: the address of that very part (code/NeoflixUse.tsx).
const sheetPage = (id) => Object.keys(PLACES).find((slug) => PLACES[slug].sheets?.includes(id));
put('engine/tools.tsx', `${NOTE}export default ${JSON.stringify(Object.fromEntries(TOOLS.flatMap(({ of }) => of).map(({ page, part, sheet, as }) => {
  const on = page || sheetPage(sheet);
  const at = anchorOf(on, sheet ? `sheet-${sheet}` : { part });
  if (!at) throw new Error(`"What there is to use" would lead nowhere: ${part || sheet}`);
  return [as || part || SHEETS[sheet].title, `/questions/${on}#${at}`];
})), null, 1)};\n`);
put('engine/styles.tsx', `${NOTE}export default ${JSON.stringify(css)};\n`);
put('NeoflixMedia.tsx', `${NOTE}// Where each file is on Framer's servers (on-framer.json; push.mjs fills in what is new).\nexport default ${JSON.stringify(Object.fromEntries(Object.keys(media).map((path) => [path, addressIn(path)])), null, 1)};\n`);
for (const name of readdirSync(resolve(here, 'code'))) {
  const text = readFileSync(resolve(here, 'code', name), 'utf8');
  put(name, footage ? text.replace(/^\.trv-words__film .*\n/m, '') : text);
}
rmSync(resolve(out, 'raw'), { recursive: true });

writeFileSync(resolve(out, 'media.json'), JSON.stringify(media, null, 1));
const pages = content({ mail: !process.argv.includes('--no-mail') });
writeFileSync(resolve(out, 'content.json'), JSON.stringify(pages, null, 1));
const all = [];
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(resolve(dir, e.name)) : all.push([relative(out, resolve(dir, e.name)), statSync(resolve(dir, e.name)).size])));
walk(resolve(out, 'code')); walk(resolve(out, 'media'));
all.sort((a, b) => b[1] - a[1]);
// Nobody is sent to the site from before, to Vimeo, or to an address that is no more (the owner, 2027-01-02).
const stale = all.filter(([name]) => /\.(tsx?|json|js)$/.test(name) && /vimeo\.com|netlify\.app|gitbook|docs\.neoflix|story\.neoflix/i.test(readFileSync(resolve(out, name), 'utf8'))).map(([name]) => name);
if (stale.length) throw new Error(`an old address is in ${stale.join(', ')}`);
const sum = (from) => Math.round(all.filter(([name]) => name.startsWith(from)).reduce((n, [, size]) => n + size, 0) / 1024);
const report = { footage, code: { files: all.filter(([n]) => n.startsWith('code/')).length, kB: sum('code/') }, media: { files: Object.keys(media).length, kB: sum('media/') }, pages: pages.pages.length, parts: pages.parts.length, held: pages.held, largest: all.slice(0, 8).map(([name, size]) => `${name} ${Math.round(size / 1024)} kB`) };
writeFileSync(resolve(out, 'report.json'), JSON.stringify(report, null, 1));
console.log(report);
