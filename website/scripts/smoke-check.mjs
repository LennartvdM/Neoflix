#!/usr/bin/env node
/**
 * smoke-check.mjs — post-build sanity assertions.
 *
 * Runs against the build output and fails loudly if the site is
 * structurally broken in ways a compile can't catch. The missing
 * og-preview.png shipped for months precisely because nothing asserted
 * it existed; each check here encodes one such lesson.
 *
 * Usage: node scripts/smoke-check.mjs [--out ../dist]
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROUTE_META, SITE_URL } from '../shared/routeMeta.js';
import { QUESTIONS, SOURCES, STORY, TOOLBOX_TREE, UNITS } from '../travelling/places.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outArg = process.argv.indexOf('--out');
const OUT = path.resolve(
  path.join(__dirname, '..'),
  outArg !== -1 ? process.argv[outArg + 1] : '../dist'
);

let failures = 0;
async function check(label, fn) {
  try {
    await fn();
    console.log(`  ok  ${label}`);
  } catch (err) {
    failures += 1;
    console.error(`FAIL  ${label}: ${err.message}`);
  }
}

async function mustExist(rel, minBytes = 1) {
  const p = path.join(OUT, rel);
  const st = await fs.stat(p).catch(() => null);
  if (!st) throw new Error(`${rel} missing`);
  if (st.size < minBytes) throw new Error(`${rel} is ${st.size} bytes (< ${minBytes})`);
  return p;
}

console.log(`[smoke-check] ${OUT}`);

await check('og-preview.png exists (every route head points at it)', () =>
  mustExist('og-preview.png', 10_000)
);

await check('every ROUTE_META route emitted an HTML file', async () => {
  for (const route of Object.keys(ROUTE_META)) {
    const rel = route === '/' ? 'index.html' : `${route.slice(1)}/index.html`;
    await mustExist(rel, 500);
  }
});

await check('every film and path of the library emitted an HTML file', async () => {
  const { libraryRoutePaths } = await import('../shared/routeMeta.js');
  for (const route of libraryRoutePaths()) await mustExist(`${route.slice(1)}/index.html`, 500);
});

await check('every paper has its own page', async () => {
  const { papersWithPages, paperPath } = await import('../pages/publications/records.js');
  for (const id of papersWithPages()) await mustExist(`${paperPath(id).slice(1)}/index.html`, 500);
});

await check('every source and way on of the travelling interface has a page', async () => {
  const named = QUESTIONS.flatMap(({ under, cells }) => [...under.map(([name]) => name), ...cells.flatMap((cell) => cell?.from || [])]);
  for (const name of named.filter((n) => n !== 'own')) {
    if (!SOURCES[name]?.to && !SOURCES[name]?.doi) throw new Error(`no address for "${name}"`);
  }
  const pages = [...Object.values(SOURCES), ...TOOLBOX_TREE, ...STORY.map((beat) => beat.leads), ...UNITS.map((unit) => ({ to: unit.page }))].map((x) => x?.to).filter(Boolean);
  for (const to of pages) await mustExist(`${to.slice(1).split(/[?#]/)[0]}/index.html`);
});

await check('every page behind the story is there, and so is what it leads to', async () => {
  const { GROUPS, LINKS, NAMES, PLACES, cut, paragraphs } = await import('../wider/content/places.js');
  const { SHEETS } = await import('../wider/content/sheets.js');
  const { MORE } = await import('../wider/content/more.js');
  for (const [page, part] of QUESTIONS.flatMap((q) => q.parts)) if (!MORE[page]?.some((x) => x.name === part)) throw new Error(`the film leads to "${part}" on ${page}, and there is no part of that name`);
  const listed = GROUPS.flatMap((g) => g.places);
  for (const slug of new Set([...listed, ...Object.keys(PLACES), ...QUESTIONS.map((q) => q.slug)])) {
    if (!PLACES[slug] || !listed.includes(slug)) throw new Error(`"${slug}" has no text, or is in no group`);
    await mustExist(`questions/${slug}/index.html`, 500);
    for (const name of PLACES[slug].from) {
      const to = LINKS[name] || SOURCES[name]?.to;
      if (!to) throw new Error(`${slug}: no address for "${name}"`);
      if (!NAMES[name] && !SOURCES[name]?.title) throw new Error(`${slug}: "${name}" has no name`);
      if (to.startsWith('/')) await mustExist(`${to.slice(1).split(/[?#]/)[0]}/index.html`);
    }
    for (const bit of paragraphs(PLACES[slug].text).flatMap(cut)) {
      if (typeof bit === 'string' && /\]\(/.test(bit)) throw new Error(`${slug}: a link that isn't one, in "${bit.slice(0, 60)}"`);
      if (bit.to?.startsWith('/')) await mustExist(`${bit.to.slice(1).split("#")[0]}/index.html`);
    }
    for (const m of PLACES[slug].moments || []) await mustExist(`videos/session/${m.still}.webp`, 500);
    for (const id of PLACES[slug].sheets || []) if (!SHEETS[id]) throw new Error(`${slug}: no sheet "${id}"`);
  }
  const { CHANGED, OTHERS } = await import('../wider/content/what-changed.js');
  for (const bit of [...CHANGED, ...OTHERS.units].flatMap((x) => cut(x.text))) if (bit.to?.startsWith('/')) await mustExist(`${bit.to.slice(1).split("#")[0]}/index.html`);
  for (const id of Object.keys(SHEETS)) await mustExist(`sheets/${id}/index.html`, 500);
  // Every page of the old toolbox leads on to one of them (or says why not).
  const { NOW } = await import('../wider/content/from-toolbox.js');
  const { pages } = JSON.parse(await fs.readFile(new URL('../generated/docs-manifest.json', import.meta.url), 'utf8'));
  const slugs = (Array.isArray(pages) ? pages.map((p) => p.slug) : Object.keys(pages));
  for (const slug of slugs) if (NOW[slug] === undefined) throw new Error(`the toolbox page "${slug}" leads nowhere (wider/content/from-toolbox.js)`);
  for (const [slug, to] of Object.entries(NOW)) {
    if (!slugs.includes(slug)) throw new Error(`from-toolbox.js names "${slug}", which is not in the toolbox`);
    if (to && !PLACES[to]) throw new Error(`"${slug}" leads to "${to}", which isn't there`);
  }
});

await check('sitemap.xml exists and lists this site', async () => {
  const p = await mustExist('sitemap.xml', 200);
  const xml = await fs.readFile(p, 'utf8');
  if (!xml.includes(SITE_URL)) throw new Error(`no ${SITE_URL} URLs in sitemap`);
  const count = (xml.match(/<loc>/g) || []).length;
  if (count < 50) throw new Error(`only ${count} URLs — toolbox pages missing?`);
});

await check('404.html and _redirects emitted', async () => {
  await mustExist('404.html', 500);
  const p = await mustExist('_redirects', 100);
  const txt = await fs.readFile(p, 'utf8');
  if (!txt.includes('301')) throw new Error('no 301 rules in _redirects');
});

await check('robots.txt and llms.txt emitted', async () => {
  await mustExist('robots.txt', 20);
  await mustExist('llms.txt', 200);
});

await check('self-hosted fonts shipped', async () => {
  await mustExist('fonts/inter-latin.woff2', 10_000);
  await mustExist('fonts/montserrat-latin.woff2', 10_000);
});

await check('no unexpected HTML references Google Fonts', async () => {
  const html = await fs.readFile(path.join(OUT, 'index.html'), 'utf8');
  if (html.includes('fonts.googleapis.com')) throw new Error('index.html still hot-links Google Fonts');
});

if (failures > 0) {
  console.error(`[smoke-check] ${failures} check(s) failed`);
  process.exit(1);
}
console.log('[smoke-check] all good');
