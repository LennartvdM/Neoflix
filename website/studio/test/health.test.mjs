/**
 * health.test.mjs — the pure Site health checks (views/Health.jsx).
 *
 *   cd website && node --test studio/test/health.test.mjs
 *
 * Health.jsx is a JSX view, so it is bundled for Node with esbuild (already
 * installed with Vite) and its browser-only imports — React, icons, the
 * workspace store, components, CSS — replaced by inert stubs. The checks
 * themselves use only the real site compiler (scripts/lib/compile-docs.mjs).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, relative } from 'node:path';
import { build } from 'esbuild';

const entry = fileURLToPath(new URL('../app/views/Health.jsx', import.meta.url));
const STUB = /(^|\/)(state|components)\/|\/speller\.js$|\.css$|^react(-dom)?(\/|$)|^lucide-react$/;

const bundled = await build({
  entryPoints: [entry],
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
  logLevel: 'silent',
  define: { 'import.meta.env': '{}' },
  plugins: [
    {
      name: 'stub-browser-modules',
      setup(b) {
        b.onResolve({ filter: /.*/ }, (a) =>
          a.kind !== 'entry-point' && !a.importer.includes('node_modules') && STUB.test(a.path) ? { path: a.path, namespace: 'stub' } : undefined,
        );
        b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({
          contents: 'const f = function () {}; module.exports = new Proxy(f, { get: (t, k) => (k === "__esModule" ? false : f) });',
          loader: 'js',
        }));
      },
    },
  ],
});
const H = await import(`data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].text).toString('base64')}`);

const page = (title, body = '', fm = '') => `${fm ? `---\n${fm}\n---\n\n` : ''}# ${title}\n\n${body}\n`;
const filler = 'Video review helps teams learn from real care in a safe and structured way, one recording at a time. '.repeat(3);

function run(pages, opts = {}) {
  return H.checkSite({ pages: Object.entries(pages), assetNames: [], ...opts });
}
const group = (res, id) => res.groups.find((g) => g.id === id);
const ids = (res, id) => group(res, id).items.map((it) => it.rel);

test('broken internal links agree with the build: missing .md, GitBook broken-reference, unresolvable paths', () => {
  const res = run({
    'a.md': page('A', `${filler}\n\nSee [B](b.md), [the section](sec/), [gone](missing.md), [lost](broken-reference) and [nowhere](../nope/) — also [mail](mailto:x@y.z) and [top](#a).`, 'description: A'),
    'b.md': page('B', filler, 'description: B'),
    'sec/README.md': page('Section', filler, 'description: S'),
  });
  const broken = group(res, 'broken-links').items;
  assert.deepEqual(
    broken.map((b) => b.quote?.text),
    ['gone', 'lost', 'nowhere'],
  );
  assert.match(broken[0].detail, /missing/);
  assert.match(broken[1].detail, /GitBook marked this link as broken/);
});

test('content-ref cards and buttons are checked too', () => {
  const res = run({
    'a.md': page('A', `${filler}\n\n{% content-ref url="b.md" %}\n[b.md](b.md)\n{% endcontent-ref %}\n\n{% content-ref url="ghost.md" %}\n[ghost.md](ghost.md)\n{% endcontent-ref %}\n\n<a href="ghost2.md" class="button primary">Go</a>`, 'description: A'),
    'b.md': page('B', filler, 'description: B'),
  });
  const targets = group(res, 'broken-links').items.map((b) => b.target);
  assert.deepEqual(targets.sort(), ['ghost', 'ghost2']);
});

test('missing files, images without alt text, images from other sites, unused files', () => {
  const res = run(
    {
      'x/a.md': page(
        'A',
        `${filler}\n\n![](<../.gitbook/assets/photo (1).png>)\n\n![A described chart](../.gitbook/assets/chart.png)\n\n{% file src="../.gitbook/assets/gone.pdf" %}\n\n<figure><img src="https://example.org/x.png" alt=""><figcaption></figcaption></figure>`,
        'description: A',
      ),
    },
    { assetNames: ['photo (1).png', 'chart.png', 'spare.mp4'] },
  );
  assert.deepEqual(group(res, 'missing-files').items.map((i) => i.asset), ['gone.pdf']);
  assert.deepEqual(group(res, 'alt-text').items.map((i) => i.detail), ['photo (1).png', 'x.png']);
  assert.equal(group(res, 'alt-text').items[0].asset, 'photo (1).png');
  assert.deepEqual(group(res, 'external-images').items.map((i) => i.detail), ['Stands on example.org.']);
  assert.deepEqual(group(res, 'unused-files').items.map((i) => i.asset), ['spare.mp4']);
});

test('a usage map, when given, decides which files are unused', () => {
  const res = run({ 'a.md': page('A', filler, 'description: A') }, { assetNames: ['one.png', 'two.png'], usage: new Map([['one.png', new Set(['a.md'])]]) });
  assert.deepEqual(group(res, 'unused-files').items.map((i) => i.asset), ['two.png']);
});

test('descriptions, duplicate titles, http links', () => {
  const res = run({
    'a.md': page('Same', `${filler} [old](http://example.com/a) [new](https://example.com/b)`),
    'b.md': page('same ', filler, 'description: Has one'),
  });
  assert.deepEqual(ids(res, 'descriptions'), ['a.md']);
  assert.deepEqual(ids(res, 'duplicate-titles').sort(), ['a.md', 'b.md']);
  assert.deepEqual(group(res, 'insecure-links').items.map((i) => i.target), ['http://example.com/a']);
});

test('a number typed into a title is flagged: the toolbox counts them itself', () => {
  const res = run({
    'a.md': page('5. Preparation and Consent', filler, 'description: A'),
    'b.md': page('5.1 Obtain Consent', filler, 'description: B'),
    'c.md': page('LEVEL 2: In action', filler, 'description: C'),
    'd.md': page('Preparation and Consent', filler, 'description: D'),
    'e.md': page('3D printing', filler, 'description: E'),
    'f.md': page('24/7 recording', filler, 'description: F'),
    'g.md': page('Levelling up', filler, 'description: G'),
  });
  assert.deepEqual(ids(res, 'typed-numbers'), ['a.md', 'b.md', 'c.md']);
  const quoted = group(res, 'typed-numbers').items.map((i) => i.quote.text.slice(i.quote.start, i.quote.end));
  assert.deepEqual(quoted, ['5.', '5.1', 'LEVEL 2:']);
});

test('heading levels: a skip is flagged, stepping back up is fine', () => {
  const res = run({
    'a.md': page('A', `## Two\n\n${filler}\n\n#### Four\n\ntext\n\n## Two again\n\n### Three`, 'description: A'),
    'b.md': page('B', `### Starts at three\n\n${filler}`, 'description: B'),
  });
  const items = group(res, 'headings').items;
  assert.deepEqual(items.map((i) => [i.rel, i.quote.text]), [['a.md', 'Four'], ['b.md', 'Starts at three']]);
  assert.match(items[1].detail, /page title straight to Heading 3/);
});

test('stray formatting: literal markers as GitBook exports leave them, without false alarms', () => {
  const res = run({
    'buy-in.md': page(
      'Gaining team buy-in',
      `## **Introducing **_**Neoflix**_**: your NICU's learning and improvement hub** <a href="#x" id="x"></a>\n\n## Creatin**g your neoflix d**ream team\n\n${filler} Some **bold ** text. {% swagger %}\n\nFine: **real bold**, _real italic_, 5 * 3 = 15, snake_case_name, https://example.com/a_b_c and \`**code**\`. Plural **API**s are fine.`,
      'description: A',
    ),
  });
  const items = group(res, 'formatting').items;
  const quoted = items.map((i) => i.quote.text.slice(i.quote.start, i.quote.end));
  assert.ok(quoted.includes('_Neoflix_'), quoted.join(' | '));
  assert.ok(quoted.includes('**g your neoflix d**'), quoted.join(' | '));
  assert.ok(quoted.includes('**bold **'), quoted.join(' | '));
  assert.ok(quoted.includes('{% swagger %}'), quoted.join(' | '));
  assert.equal(items.length, 4, quoted.join(' | '));
});

test('findStrayFormatting on plain strings', () => {
  assert.deepEqual(H.findStrayFormatting('a _word_ here').map((s) => s.match), ['_word_']);
  assert.deepEqual(H.findStrayFormatting('an *odd* one').map((s) => s.match), ['*odd*']);
  assert.deepEqual(H.findStrayFormatting('file_name_here and 2*3*4 and me@x_y.org'), []);
});

test('empty and very short pages, unless they carry media', () => {
  const res = run({
    'empty.md': page('Empty', '', 'description: E'),
    'short.md': page('Short', 'Just a few words here.', 'description: S'),
    'cards.md': page('Cards', '{% embed url="https://vimeo.com/1" %}', 'description: C'),
    'long.md': page('Long', filler, 'description: L'),
  });
  assert.deepEqual(group(res, 'thin').items.map((i) => [i.rel, i.kind]), [['empty.md', 'Empty'], ['short.md', 'Very short']]);
});

test('table of contents: orphans and entries without a page', () => {
  const res = run(
    { 'a.md': page('A', filler, 'description: A'), 'b.md': page('B', filler, 'description: B') },
    { toc: { listed: new Set(['a.md', 'gone.md']), entries: [{ title: 'A', path: 'a.md' }, { title: 'Gone', path: 'gone.md' }] } },
  );
  assert.deepEqual(group(res, 'toc').items.map((i) => [i.rel, i.fix]), [['b.md', 'add-to-toc']]);
  assert.ok(group(res, 'broken-links').items.some((i) => i.key === 'toc:gone.md'));
  assert.equal(group(res, 'toc').skipped, false);
  assert.equal(group(run({ 'a.md': page('A', filler) }), 'toc').skipped, true);
});

test('score: 100 when clean, lower with issues; totals add up', () => {
  const clean = run({ 'a.md': page('A', filler, 'description: A') }, { toc: { listed: new Set(['a.md']), entries: [] } });
  assert.equal(clean.score, 100);
  assert.equal(clean.totals.issues, 0);
  assert.equal(clean.totals.passed, clean.totals.checks);
  const messy = run({ 'a.md': page('A', `${filler} [x](gone.md)`) });
  assert.ok(messy.score < 100);
  assert.equal(messy.totals.issues, messy.groups.reduce((a, g) => a + g.items.length, 0));
  assert.equal(messy.totals.error, 1);
});

test('classifyRef mirrors how the site resolves references', () => {
  const ctx = { pageSlugs: new Set(['', 'a', 'sec']), assets: new Set(['x.png']) };
  assert.equal(H.classifyRef('/toolbox/a#h', ctx).type, 'page');
  assert.equal(H.classifyRef('/toolbox/', ctx).type, 'page');
  assert.equal(H.classifyRef('/toolbox/zzz', ctx).type, 'missing-page');
  assert.equal(H.classifyRef('../../.gitbook/assets/x.png', ctx).type, 'asset');
  assert.equal(H.classifyRef('<../.gitbook/assets/y%20z.png>', ctx).name, 'y z.png');
  assert.equal(H.classifyRef('http://a.b', ctx).type, 'insecure');
  assert.equal(H.classifyRef('https://a.b', ctx).type, 'external');
  assert.equal(H.classifyRef('/privacy', ctx).type, 'site');
  assert.equal(H.classifyRef('/file.pdf', ctx).type, 'site');
  const off = { ...ctx, closed: new Set(['/privacy']) };
  assert.equal(H.classifyRef('/privacy#who', off).type, 'closed-page');
  assert.equal(H.classifyRef('/privacy/part', off).type, 'closed-page');
  assert.equal(H.classifyRef('/no-such-page', ctx).type, 'missing-page');
  assert.equal(H.classifyRef('broken-reference/', ctx).type, 'gitbook-broken');
  assert.equal(H.classifyRef('https://app.gitbook.com/s/abc/page', ctx).type, 'gitbook-door');
  assert.equal(H.classifyRef('https://app.gitbook.community/x', ctx).type, 'external');
  assert.equal(H.classifyRef('mailto:x@y', ctx).type, 'other');
  assert.equal(H.classifyRef('#top', ctx).type, 'anchor');
  assert.equal(H.classifyRef('nope/', ctx).type, 'unresolved');
});

test('notes to oneself and gaps are named, ordinary writing is not', () => {
  const found = (t, whole) => H.findLeftovers(t, whole).map((f) => `${f.label}: ${f.quote.text.slice(f.quote.start, f.quote.end)}`);
  assert.deepEqual(found('Questionnaire for users to fill in???'), ['Question marks: ???']);
  assert.deepEqual(found('[worldmap]', true), ['Still to fill in: [worldmap]']);
  assert.deepEqual(found('Ask the ward [insert phone number] first. TODO check this'), ['Still to fill in: [insert phone number]', 'Still to do: TODO']);
  assert.deepEqual(found('[TODO]', true), ['Still to fill in: [TODO]']);
  for (const t of ['Is this for you? Yes!', 'Dear [name of the parent], we film here.', 'As shown earlier [1], and again [2].', '[1]', '[2-4]', 'Your to-do list', 'See https://x.example/?a=??&b=TODO']) assert.deepEqual(found(t, true), [], t);
});

test('a text in another language than the site is listed, a page in two languages is left alone', () => {
  const nl = 'Dit is een overzicht van wat er door de afdelingen is ingestuurd en nog niet op de site staat.';
  const res = run({
    'a.md': page('A', `${filler}\n\n${nl}`),
    'b.md': page('B', filler.repeat(3)),
    'c.md': page('C', filler.repeat(3)),
  });
  assert.deepEqual(group(res, 'leftovers').items.map((i) => [i.rel, i.kind]), [['a.md', 'In Dutch · Text']]);
  const both = run({ 'a.md': page('A', `${filler}\n\n${[1, 2, 3, 4].map((k) => `${nl} (${k})`).join('\n\n')}`), 'b.md': page('B', `${filler}\n\n`.repeat(12)) });
  assert.deepEqual(group(both, 'leftovers').items, []);
  const noted = run({ 'a.md': page('A', `${filler}\n\n${nl.replace('.', '???')}`), 'b.md': page('B', filler.repeat(3)) });
  assert.equal(group(noted, 'leftovers').items.length, 1, 'one line for one text');
});

test('a link to a heading that was renamed is named; one that finds its heading is not', () => {
  const res = run({
    'a.md': page('A', `${filler}\n\n## Safe storage\n\n[ok](b.md#who-may-see-it) [gone](b.md#who-can-see-it) [here](#safe-storage) [not here](#storage) [page](b.md) [away](https://x.example/#y)`),
    'b.md': page('B', `${filler}\n\n## Who may see it?\n\n${filler}`),
  });
  const items = group(res, 'lost-headings').items;
  assert.deepEqual(items.map((i) => i.target), ['who-can-see-it', 'storage']);
  assert.match(items[0].detail, /“who can see it” on “B”/);
  assert.match(items[1].detail, /on this page/);
  assert.deepEqual(group(res, 'broken-links').items, []);
});

// The real toolbox: no crash, and the file-usage the checks compute matches
// what the build publishes (an asset is "used" exactly when the build copies it).
const DOCS = fileURLToPath(new URL('../../../docs-content/', import.meta.url));
test('runs over the real toolbox and agrees with the build on which files are used', { skip: !existsSync(DOCS) && 'no docs-content/' }, async () => {
  const { compilePage, pageSlugFromRelPath, slugifyAssetName } = await import('../../scripts/lib/compile-docs.mjs');
  const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.name.startsWith('.') ? [] : e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.md') ? [relative(DOCS, join(d, e.name))] : []));
  const rels = walk(DOCS).filter((r) => r.toLowerCase() !== 'summary.md');
  const assetsDir = join(DOCS, '.gitbook/assets');
  const assetNames = existsSync(assetsDir) ? readdirSync(assetsDir) : [];
  const pages = rels.map((r) => [r, readFileSync(join(DOCS, r), 'utf8')]);
  const res = H.checkSite({ pages, assetNames });
  assert.equal(res.totals.pages, rels.length);

  const assetMap = new Map(assetNames.map((n) => [n, slugifyAssetName(n)]));
  const pageSlugs = new Set(rels.map(pageSlugFromRelPath));
  const published = new Set();
  for (const [rel, raw] of pages) compilePage(raw, rel, { assetMap, pageSlugs, usedAssets: published });
  const unused = group(res, 'unused-files').items.map((i) => i.asset).sort();
  assert.deepEqual(unused, assetNames.filter((n) => !published.has(n)).sort());
});

test('a page checked more than a year ago is named, one without a date is not', () => {
  const res = H.checkSite({ pages: [['a.md', page('A', filler, 'checked: 2025-12-01')], ['b.md', page('B', filler, 'checked: 2026-12-01')], ['c.md', page('C', filler)]], today: '2026-12-23' });
  assert.deepEqual(ids(res, 'recheck'), ['a.md']);
  assert.equal(group(res, 'recheck').items[0].detail, 'Last checked on 1 December 2025.');
});

test('typos are looked for once the dictionaries are there, and only in English', () => {
  const speller = { correct: (w) => !/^(wheter|zeifde)$/.test(w), suggest: (w) => (w === 'wheter' ? ['whether'] : ['zelfde']) };
  const pages = { 'a.md': page('A', `${filler}\n\nWe ask wheter it helps the team.`, 'description: A') };
  assert.equal(group(run(pages), 'typos').skipped, true);
  const [it] = group(run(pages, { speller }), 'typos').items;
  assert.deepEqual([it.rel, it.typo, it.detail], ['a.md', { word: 'wheter', better: 'whether', here: true }, 'Should it be “whether”?']);
  const dutch = { 'a.md': page('A', 'Dit is de zeifde tekst, en die is niet voor het team maar voor een van de ouders. '.repeat(3)) };
  assert.equal(group(run(dutch, { speller }), 'typos').skipped, true);
});

test('the site’s own pages: a link to a part that is off, a dead one, a picture without words', () => {
  const site = [{ id: 'home', title: 'Homepage', refs: [{ url: '/stories', text: 'stories' }, { url: '/nowhere', text: '' }, { url: '/toolbox/a', text: '' }], pictures: ['/home/a.jpg'] }];
  const res = run({ 'a.md': page('A', filler) }, { site, closed: new Set(['/stories']) });
  const items = (id) => res.groups.find((g) => g.id === id).items.filter((it) => it.site === 'home');
  assert.deepEqual(items('broken-links').map((it) => it.target), ['/nowhere', '/stories'].sort((a, b) => (a < b ? 1 : -1)));
  assert.equal(items('alt-text').length, 1);
});

test('files on a page for which nobody wrote down whose they are', () => {
  const all = { 'one.png': { whose: 'own', people: 'none', size: 10 }, 'two.png': { whose: 'own', people: 'unsure', size: 10 } };
  const opts = { assetNames: ['one.png', 'two.png', 'three.png', 'spare.png'], usage: new Map(['one.png', 'two.png', 'three.png'].map((n) => [n, new Set(['a.md'])])) };
  const files = opts.assetNames.map((name) => ({ name, size: 10 }));
  const found = group(run({ 'a.md': page('A', filler) }, { ...opts, whose: { all, files } }), 'whose');
  assert.deepEqual(found.items.map((i) => [i.title, i.kind]).sort(), [['three.png', null], ['two.png', 'To settle']]);
  assert.equal(group(run({ 'a.md': page('A', filler) }, opts), 'whose').skipped, true);
});
