/**
 * The toolbox's search (pages/toolbox/searchIndex.js) and the names it gives
 * unnamed links (blocks/linkTitle.js). Both run in the browser with no
 * server behind them; both are plain JS, tested here against the real pages.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembleToolbox } from '../../scripts/lib/assemble-toolbox.mjs';
import { compilePage } from '../../scripts/lib/compile-docs.mjs';
import { buildIndex, fold, highlight, search, textOf, tokensOf } from '../../pages/toolbox/searchIndex.js';
import { hostOf, titleFromUrl } from '../../pages/toolbox/blocks/linkTitle.js';

const DOCS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../docs-content');
const ctx = () => ({ assetMap: new Map(), pageSlugs: new Set(), usedAssets: new Set() });
const page = (slug, title, md, extra = {}) => ({ slug, title, trail: '', description: '', ast: compilePage(md, `${slug || 'README'}.md`, ctx()).ast, ...extra });

const PAGES = [
  page('consent', 'Preparation and Consent', '# Preparation and Consent\n\nIntro words about planning.\n\n## Who to ask\n\nAsk the parents and the providers.\n\n## Storage\n\nKeep recordings on the hospital server.\n'),
  page('cameras', 'Recording equipment', '# Recording equipment\n\nA GoPro works.\n\n## Consent stickers\n\nPut a sticker on the door.\n'),
  page('cafe', 'Café rules', '# Café rules\n\nNo recordings in the café.\n'),
  { slug: 'unloaded', title: 'Consent forms', trail: 'Level 9', description: 'Templates to print.', ast: null },
];
const index = buildIndex(PAGES);
const slugs = (q) => search(index, q).map((r) => r.slug);

test('a page is cut at its headings, and a hit links to the heading it was found under', () => {
  const [hit] = search(index, 'hospital server');
  assert.equal(hit.slug, 'consent');
  assert.equal(hit.heading, 'Storage');
  assert.ok(hit.id, 'the heading has an id to link to');
  assert.match(hit.snippet, /hospital server/);
});

test('title beats heading beats text, and a page is listed once', () => {
  const found = slugs('consent');
  assert.deepEqual(found.slice(0, 2).sort(), ['consent', 'unloaded'], 'the two pages named for it come first');
  assert.equal(found[2], 'cameras', 'then the page with a heading about it');
  assert.equal(new Set(found).size, found.length);
});

test('every word has to be there; their order and case do not matter', () => {
  assert.deepEqual(slugs('SERVER recordings'), ['consent']);
  assert.deepEqual(slugs('recordings zebra'), []);
  assert.deepEqual(slugs('   '), []);
});

test('accents are ignored both ways, and the highlight still lands on the word', () => {
  assert.deepEqual(slugs('cafe'), ['cafe']);
  assert.deepEqual(slugs('CAFÉ'), ['cafe']);
  assert.equal(fold('Café'), 'cafe');
  assert.deepEqual(highlight('Café rules', 'cafe'), [{ text: 'Café', hit: true }, { text: ' rules', hit: false }]);
  assert.deepEqual(highlight('Nothing here', 'cafe'), [{ text: 'Nothing here', hit: false }]);
});

test('before the pages have loaded, titles and descriptions already search', () => {
  const titlesOnly = buildIndex(PAGES.map((p) => ({ ...p, ast: null })));
  assert.deepEqual(search(titlesOnly, 'templates').map((r) => r.slug), ['unloaded']);
  assert.deepEqual(search(titlesOnly, 'equipment').map((r) => r.slug), ['cameras']);
  assert.deepEqual(search(titlesOnly, 'gopro'), [], 'body text is not there yet');
});

test('a title-only hit belongs to the page, not to its first section', () => {
  const [hit] = search(index, 'equipment');
  assert.equal(hit.slug, 'cameras');
  assert.equal(hit.heading, '');
  assert.equal(hit.id, '');
});

test('one-letter noise is dropped unless it is the whole query', () => {
  assert.deepEqual(tokensOf('a GoPro'), ['gopro']);
  assert.deepEqual(tokensOf('a'), ['a']);
});

test('the words inside every kind of block are searchable', () => {
  const md = [
    '# Blocks',
    '',
    '{% hint style="info" %}\nhintword\n{% endhint %}',
    '',
    '{% tabs %}\n{% tab title="tabtitleword" %}\ntabbodyword\n{% endtab %}\n{% endtabs %}',
    '',
    '<details>\n\n<summary>summaryword</summary>\n\ndetailsword\n\n</details>',
    '',
    '<table data-view="cards"><thead><tr><th></th></tr></thead><tbody><tr><td>cardword</td></tr></tbody></table>',
    '',
    '* [ ] taskword',
  ].join('\n');
  const text = fold(textOf(compilePage(md, 'blocks.md', ctx()).ast));
  for (const w of ['hintword', 'tabtitleword', 'tabbodyword', 'summaryword', 'detailsword', 'cardword', 'taskword']) assert.ok(text.includes(w), w);
});

test('{% pages %} knows which page it stands on, also when it fronts a folder', () => {
  const of = (rel) => compilePage('# X\n\nBefore\n\n{% pages %}\n\nAfter', rel, ctx()).ast.children.map((n) => (n.type === 'pageList' ? n.of : n.type));
  assert.deepEqual(of('hospitals/README.md'), ['paragraph', 'hospitals', 'paragraph']);
  assert.deepEqual(of('a/b.md'), ['paragraph', 'a/b', 'paragraph']);
});

test('a page’s cover is known to whatever lists it, and its file is kept', () => {
  const files = new Map([['a.md', '---\ncover: .gitbook/assets/valley.svg\n---\n\n# A'], ['b.md', '---\ncover: .gitbook/assets/gone.png\n---\n\n# B'], ['c.md', '# C']]);
  const { manifest, usedAssets } = assembleToolbox({ files, assetMap: new Map([['valley.svg', 'valley.svg']]) });
  assert.deepEqual(['a', 'b', 'c'].map((s) => manifest.pages[s].cover), ['/docs-assets/valley.svg', undefined, undefined]);
  assert.deepEqual([...usedAssets], ['valley.svg']);
});

test('the real toolbox: every page is indexed and can be found by its own title', () => {
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name.startsWith('.') ? [] : walk(path.join(dir, e.name))) : e.name.endsWith('.md') && e.name !== 'SUMMARY.md' ? [path.join(dir, e.name)] : []));
  const pages = walk(DOCS).map((file) => {
    const rel = path.relative(DOCS, file);
    const { slug, title, ast } = compilePage(fs.readFileSync(file, 'utf8'), rel, ctx());
    return { slug, title, trail: '', description: '', ast };
  });
  assert.ok(pages.length > 60, `found ${pages.length} pages`);
  const real = buildIndex(pages);
  assert.ok(real.length > pages.length, 'pages with headings give more than one entry');
  for (const p of pages) {
    if (!tokensOf(p.title).length) continue;
    assert.ok(search(real, p.title, 100).some((r) => r.slug === p.slug), `"${p.title}" does not find its own page`);
  }
  assert.ok(search(real, 'consent').length >= 5);
});

test('an unnamed link is called by the words in its address, or not at all', () => {
  assert.equal(
    titleFromUrl('https://www.cambridge.org/core/journals/canadian-journal-of-emergency-medicine/article/analysis-of-eyetracking-behaviours-in-a-pediatric-trauma-simulation/004E673BC9C6AE7B4093EEA04D19C90C'),
    'Analysis of eyetracking behaviours in a pediatric trauma simulation',
  );
  assert.equal(titleFromUrl('https://publications.aap.org/pediatrics/article-abstract/106/4/654/65773/Video-Recording-as-a-Means-of-Evaluating-Neonatal'), 'Video Recording as a Means of Evaluating Neonatal');
  assert.equal(titleFromUrl('https://doi.org/10.1038/s41390-024-03083-w'), 'doi:10.1038/s41390-024-03083-w');
  assert.equal(titleFromUrl('https://www.frontiersin.org/articles/10.3389/fped.2019.00294/full'), null, 'numbers and codes are not a title');
  assert.equal(titleFromUrl('https://breathe.ersjournals.com/content/13/4/327'), null);
  assert.equal(titleFromUrl('not a url'), null);
  assert.equal(hostOf('https://www.surgjournal.com/article/x'), 'surgjournal.com');
});
