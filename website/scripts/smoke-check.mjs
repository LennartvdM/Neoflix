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
import { readFileSync } from 'node:fs';
import legacySlugMap from '../pages/toolbox/legacySlugMap.js';
import { pathOf } from '../pages/toolbox/address.js';
import { MOVED_PAGES } from '../pages/toolbox/movedPages.js';
import { staticRoutePaths } from '../shared/pageMeta.js';
import { SITE_NAME, SITE_URL } from '../site.config.js';
import { publicationRecords } from '../pages/publications/records.js';
import { papersWithPages, paperPath } from '../pages/publications/paper.js';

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
  for (const route of staticRoutePaths()) {
    const rel = route === '/' ? 'index.html' : `${route.slice(1)}/index.html`;
    await mustExist(rel, 500);
  }
});

await check('sitemap.xml exists and lists this site', async () => {
  const p = await mustExist('sitemap.xml', 200);
  const xml = await fs.readFile(p, 'utf8');
  if (!xml.includes(SITE_URL)) throw new Error(`no ${SITE_URL} URLs in sitemap`);
  const pages = Object.keys(JSON.parse(readFileSync(path.join(__dirname, '../generated/docs-manifest.json'), 'utf8')).pages);
  if (!pages.length) throw new Error('the toolbox has no pages');
  const missing = pages.filter((slug) => slug && !xml.includes(`${pathOf(slug)}</loc>`));
  if (missing.length) throw new Error(`${missing.length} toolbox page(s) not listed, ${missing[0]} first`);
});

await check('404.html and _redirects emitted', async () => {
  await mustExist('404.html', 500);
  await mustExist('_redirects', 1);
});

// Old toolbox addresses are on printed QR codes. A redirect is only as
// good as the file it lands on — and Netlify never lets one shadow a
// file that exists, so a rule sitting on a live page does nothing.
await check('every redirect lands on a page that was built, and none sits on one', async () => {
  const txt = await fs.readFile(path.join(OUT, '_redirects'), 'utf8');
  const rules = txt.split('\n').filter(Boolean).map((line) => line.split(/\s+/));
  const built = (route) =>
    fs.stat(path.join(OUT, decodeURI(route).replace(/^\//, ''), 'index.html')).then(() => true, () => false);
  for (const [from, to, status] of rules) {
    if (status !== '301') throw new Error(`${from}: expected a 301, found "${status}"`);
    if (!(await built(to))) throw new Error(`${from} → ${to}: nothing was built there`);
    if (await built(from)) throw new Error(`${from}: a page was built at the address being redirected`);
  }
  const ruled = new Set(rules.map(([from]) => from.toLowerCase()));
  const lost = [...Object.keys(MOVED_PAGES), ...Object.keys(legacySlugMap)].filter((old) => !ruled.has(pathOf(old).toLowerCase()));
  if (lost.length) throw new Error(`${lost.length} old address(es) not redirected, ${lost[0]} first`);
});

await check('the installable-app manifest carries the site’s name', async () => {
  const app = JSON.parse(await fs.readFile(await mustExist('site.webmanifest'), 'utf8'));
  if (app.name !== SITE_NAME) throw new Error(`it says “${app.name}”`);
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

await check('Studio emitted at /studio/, noindex, out of robots and sitemap', async () => {
  const html = await fs.readFile(await mustExist('studio/index.html', 300), 'utf8');
  if (!/<meta name="robots" content="noindex/.test(html)) throw new Error('studio/index.html lacks a noindex meta');
  const robots = await fs.readFile(path.join(OUT, 'robots.txt'), 'utf8');
  if (!robots.includes('Disallow: /studio/')) throw new Error('robots.txt does not disallow /studio/');
  const xml = await fs.readFile(path.join(OUT, 'sitemap.xml'), 'utf8');
  if (xml.includes('/studio')) throw new Error('sitemap lists the Studio');
  if (!('commit' in JSON.parse(await fs.readFile(await mustExist('studio/version.json', 20), 'utf8')))) throw new Error('studio/version.json does not say which version this is');
});

// The Studio (editor, TipTap, git plumbing) is its own entry. If a shared
// chunk ever pulls it into what the public pages load up front, every
// visitor pays for an editor they can't use. The marker is the key the
// Studio keeps its settings under (studio/app/state/settings.js); it has to
// turn up in the Studio's own files, or this check would be looking for
// something that no longer exists.
const STUDIO_MARK = 'neoflix-studio-settings';
await check("public pages don't load Studio code up front", async () => {
  const html = await fs.readFile(path.join(OUT, 'index.html'), 'utf8');
  const refs = [...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.js)"/g)].map((m) => m[1]);
  if (!refs.length) throw new Error('index.html references no scripts?');
  for (const rel of refs) {
    const js = await fs.readFile(path.join(OUT, rel), 'utf8');
    if (js.includes(STUDIO_MARK)) throw new Error(`${rel} contains Studio code`);
  }
  const chunks = (await fs.readdir(path.join(OUT, 'assets'))).filter((f) => f.endsWith('.js'));
  const texts = await Promise.all(chunks.map((f) => fs.readFile(path.join(OUT, 'assets', f), 'utf8')));
  if (!texts.some((js) => js.includes(STUDIO_MARK))) throw new Error(`no file contains ${STUDIO_MARK}: pick a new marker`);
});

await check('every paper has its page, with Scholar tags, JSON-LD and its PDF', async () => {
  for (const id of papersWithPages()) {
    const record = publicationRecords[id];
    const p = await mustExist(`${paperPath(id).slice(1)}/index.html`, 500);
    const html = await fs.readFile(p, 'utf8');
    // Only for what the paper has. One without a DOI yet is no reason to keep
    // the whole site from its visitors; the Studio's Site health names it.
    const has = { citation_title: record.title, citation_author: record.authors?.length, citation_publication_date: record.published, citation_journal_title: record.journal, citation_doi: record.doi };
    for (const tag of Object.keys(has).filter((t) => has[t])) {
      if (!html.includes(`name="${tag}"`)) throw new Error(`${paperPath(id)} has no ${tag}`);
    }
    if (!html.includes('"ScholarlyArticle"')) throw new Error(`${paperPath(id)} has no ScholarlyArticle JSON-LD`);
    if (!html.includes('<link rel="canonical" href="' + SITE_URL + paperPath(id) + '"')) throw new Error(`${paperPath(id)} canonical isn't itself`);
    if (record.pdf) {
      const pdf = await fs.readFile(await mustExist(record.pdf.slice(1), 100));
      if (!pdf.subarray(0, 1024).includes('%PDF-')) throw new Error(`${record.pdf} isn't a PDF`);
    }
  }
});

if (failures > 0) {
  console.error(`[smoke-check] ${failures} check(s) failed`);
  process.exit(1);
}
console.log('[smoke-check] all good');
