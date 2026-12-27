/**
 * join.mjs — lays the wider site (and the story, as it is on this branch) on the Studio's version of the site.
 *   node website/wider/join/join.mjs <a checkout of the Studio's branch>
 *
 * A rehearsal, made to be run again: what it changes there is all in here, each change is looked for before it is made, and it stops at
 * the first that no longer fits. It never commits. See TOGETHER.md for what is decided and what isn't.
 * Not in here: the Studio's own changes to the story (24 places in 8 files, 5c58c3b). After this the story can't be edited in the Studio until those are taken over.
 */
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const from = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const to = process.argv[2] && join(resolve(process.argv[2]), 'website');
if (!to || to === from) throw new Error('usage: join.mjs <a checkout of the Studio’s branch>');
const edit = (file, ...changes) => {
  let s = readFileSync(join(to, file), 'utf8');
  for (const [a, b] of changes) {
    if (s.split(a).length !== 2) throw new Error(`${file}: "${a.slice(0, 70)}" is there ${s.split(a).length - 1} times`);
    s = s.replace(a, () => b);
  }
  writeFileSync(join(to, file), s);
};
const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]));

// 1. The folders.
for (const dir of ['travelling', 'wider', 'public/wider', 'public/videos/session', 'public/videos/broll', 'public/videos/opening', 'public/travelling']) {
  rmSync(join(to, dir), { recursive: true, force: true });
  cpSync(join(from, dir), join(to, dir), { recursive: true, filter: (p) => !/wider\/(out|join)$/.test(p) });
}
cpSync(join(from, 'public/travelling-start.js'), join(to, 'public/travelling-start.js'));
const scripts = readdirSync(join(from, 'scripts')).filter((f) => /^(wider|travelling)-|^film-strip/.test(f));
scripts.forEach((f) => cpSync(join(from, 'scripts', f), join(to, 'scripts', f)));

// What the passages are held to (scripts/wider-more.mjs): the four open papers, and the film's subtitles.
mkdirSync(join(to, 'wider/sources'), { recursive: true });
for (const f of ['readings/narrative.json', 'readings/practicalguidance.json', 'readings/drivingresearch.json', 'readings/internationalcollab.json', 'session-film.js']) cpSync(join(from, 'system/content', f), join(to, 'wider/sources', f.split('/').pop()));
// On a phone their menu stands at the foot, where the way back from a source is with us: it stands above it.
const card = join(to, 'travelling/walk-card.css');
writeFileSync(card, `${readFileSync(card, 'utf8').trimEnd()}\n@media (max-width: 599px) {\n  .walk-card { bottom: calc(84px + env(safe-area-inset-bottom)); }\n  .walk-card__back { padding-bottom: 11px; border-radius: 16px; }\n}\n`);

// 2. The toolbox's pages have moved (2026-12-05).
const { MOVED_PAGES } = await import(pathToFileURL(join(to, 'pages/toolbox/movedPages.js')));
const old = Object.keys(MOVED_PAGES).sort((a, b) => b.length - a.length);
for (const file of [...files(join(to, 'wider/content')), join(to, 'travelling/places.js')]) {
  const s = readFileSync(file, 'utf8');
  const moved = old.reduce((t, a) => t.replaceAll(`/toolbox/${a}`, `/toolbox/${MOVED_PAGES[a]}`).replaceAll(`'${a}'`, `'${MOVED_PAGES[a]}'`), s);
  if (moved !== s) writeFileSync(file, moved);
}
const { NOW } = await import(pathToFileURL(join(from, 'wider/content/from-toolbox.js')));
const now = Object.entries(NOW).map(([slug, place]) => `  ${JSON.stringify(MOVED_PAGES[slug] ?? slug)}: ${JSON.stringify(place)},`);
edit('wider/content/from-toolbox.js', [readFileSync(join(to, 'wider/content/from-toolbox.js'), 'utf8').match(/const F = [\s\S]*$/)[0], `export const NOW = {\n${now.join('\n')}\n};\n`]);

// 3. Their addresses, titles and look.
const css = readFileSync(join(from, 'shared/fonts.css'), 'utf8');
writeFileSync(join(to, 'shared/fonts.css'), `${readFileSync(join(to, 'shared/fonts.css'), 'utf8').trimEnd()}\n\n${css.match(/\/\* Space Grotesk[\s\S]*?\*\/\n(@font-face \{[^}]*\}\n?){2}/)[0]}`);
['space-grotesk-latin.woff2', 'space-grotesk-latin-ext.woff2'].forEach((f) => cpSync(join(from, 'public/fonts', f), join(to, 'public/fonts', f)));
edit('shared/routeMeta.js', ["import { SITE_NAME } from '../site.config.js';\n", `import { SITE_NAME } from '../site.config.js';
import { PLACES, WELCOME, bare, paragraphs } from '../wider/content/places.js';
import { SHEETS } from '../wider/content/sheets.js';

/** Pages whose title and description come from their own text, so that the Studio doesn't ask for them: the pages behind the story, and their sheets. */
const page = (title, text) => ({ title: \`\${title} | \${SITE_NAME}\`, description: text, canonicalPath: '/' });
export const MORE_ROUTES = {
  '/questions': page(WELCOME.title, paragraphs(WELCOME.text)[0]),
  ...Object.fromEntries(Object.entries(PLACES).map(([slug, x]) => [\`/questions/\${slug}\`, page(x.title, bare(paragraphs(x.text)[0] || ''))])),
  ...Object.fromEntries(Object.entries(SHEETS).map(([id, x]) => [\`/sheets/\${id}\`, page(x.title, x.use)])),
};
`]);
const none = '\n/** Pages whose title and description come from their own text; a site may have some. */\nexport const MORE_ROUTES = {};\n';
const starter = join(to, '../starter/website/shared/routeMeta.js');
writeFileSync(starter, readFileSync(starter, 'utf8') + none);
edit('shared/pageMeta.js',
  ["import { OG_IMAGE_ALT, ROUTE_META } from './routeMeta.js';", "import { MORE_ROUTES, OG_IMAGE_ALT, ROUTE_META } from './routeMeta.js';"],
  ['  // A page of the site\'s own, made in the Studio.\n', '  if (MORE_ROUTES[path]) return withDefaults(MORE_ROUTES[path], path);\n\n  // A page of the site\'s own, made in the Studio.\n'],
  ['return Object.keys(ROUTE_META).filter(', 'return [...Object.keys(ROUTE_META), ...Object.keys(MORE_ROUTES)].filter(']);
edit('pages/toolbox/address.js', ["'index', 'home', '404']", "'index', 'home', '404', 'wider', 'questions', 'sheets']"]);
edit('travelling/Words.jsx', ["import { ROUTE_META } from '../shared/routeMeta.js';", "import { MORE_ROUTES } from '../shared/routeMeta.js';"], ['(ROUTE_META[`/questions/', '(MORE_ROUTES[`/questions/']);
edit('wider/content/places.js', ['/** What stands above them all', "import { CONTACT_EMAIL } from '../../site.config.js';\n\n/** What stands above them all"], ["mail: 'info@neoflix.care'", 'mail: CONTACT_EMAIL']);
edit('travelling/Page.jsx', ["import { resolveRouteMeta } from '../shared/routeMeta.js';", "import { resolveRouteMeta } from '../shared/pageMeta.js';"]);
// A page of the site is the story with that page open under its film (ONE-SITE.md); only the sheets have a page of their own.
edit('App.jsx',
  ['const TRAVELLING_ROUTE = /^\\/travelling\\/?$/;', "// One page to print of what goes with a question (website/wider).\nconst Wider = lazy(() => import('./wider/Wider'));\nconst WIDER_ROUTE = /^\\/sheets(?:\\/|$)/;\n// A page under the story (/questions/…) is the story with that page open under its film, so that going between them mounts nothing anew.\nconst TRAVELLING_ROUTE = /^\\/(?:travelling\\/?$|questions(?:\\/|$))/;"],
  ["<Suspense fallback={<div style={{ position: 'fixed', inset: 0, background: '#cfd9e8' }} />}>", "<Suspense fallback={document.getElementById('trv-first') ? null : <div style={{ position: 'fixed', inset: 0, background: '#cfd9e8' }} />}>"],
  ['  if (TRAVELLING_ROUTE.test(location.pathname)) {', `  if (WIDER_ROUTE.test(location.pathname)) {
    return (
      <main id="main-content" ref={mainRef} tabIndex={-1} style={{ outline: 'none' }}>
        <ErrorBoundary>
          <Suspense fallback={null}>
            <Wider />
          </Suspense>
        </ErrorBoundary>
      </main>
    );
  }

  if (TRAVELLING_ROUTE.test(location.pathname)) {`]);
// The first sentence in the page itself, and its chunks beside each other: taken from our own build script as it stands.
const ours = readFileSync(join(from, 'scripts/build-route-html.mjs'), 'utf8');
const piece = (what, found) => { if (!found) throw new Error(`build-route-html.mjs: ${what} isn't there any more`); return found[0]; };
edit('scripts/build-route-html.mjs',
  ["import { say } from '../shared/say.js';\n", "import { say } from '../shared/say.js';\nimport { FIRST } from '../travelling/first.js';\n"],
  ['\nasync function main() {', `\n${piece('filmLinks', ours.match(/\/\* ── The film of \/travelling[\s\S]*?\n}\n/))}\nasync function main() {`],
  ['  for (const routePath of routePaths) {\n', '  const film = await filmLinks(outDir, template);\n  for (const routePath of routePaths) {\n'],
  ["    if (routePath === '/') {\n", `${piece('its use', ours.match(/    if \(routePath === '\/travelling'\)[^\n]*\n    if \([^\n]*questions[^\n]*\n/))}    if (routePath === '/') {\n`]);

for (const f of ['wider-content.mjs', 'wider-preview.mjs']) edit(`scripts/${f}`, ["import { SITE_URL } from '../shared/routeMeta.js'", "import { SITE_URL } from '../site.config.js'"]);

// 4. A new site doesn't get them.
const mine = scripts.filter((f) => !readFileSync(join(to, 'scripts/lib/site-files.mjs'), 'utf8').includes(f)).map((f) => `  'website/scripts/${f}',\n`);
edit('scripts/lib/site-files.mjs', ["export const NEOFLIX = [\n", `export const NEOFLIX = [\n  'website/wider/',\n${mine.join('')}`]);
console.log('joined; now: npm ci, npm run test:studio, bash build.sh');
