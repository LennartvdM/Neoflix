// The line of news a page has (pages/toolbox/news.js): how it is kept, how
// long it is shown, that the build hands it on, and how a change says it.
//
//   node --test studio/test/page-news.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isFresh, newsOf, writeNews } from '../../pages/toolbox/news.js';
import { assembleToolbox } from '../../scripts/lib/assemble-toolbox.mjs';
import { kindsWithPage, latestSent } from '../../scripts/lib/latest-sent.mjs';
import { whosePage } from '../core/describedPage.js';
import { summarize } from '../core/changeSummary.js';
import { parsePage } from '../core/gitbook/parse.js';
import { serializePage } from '../core/gitbook/serialize.js';

const page = (header, body = 'We record on the ward.') => `---\n${header}---\n\n# Ward A\n\n${body}\n`;

test('news is a sentence and a day; without a sentence there is none', () => {
  assert.deepEqual(newsOf({ news: ' A new camera ', newsOn: '2026-12-18' }), { text: 'A new camera', on: '2026-12-18' });
  assert.deepEqual(newsOf({ news: 2027, newsOn: 'soon' }), { text: '2027', on: null });
  for (const h of [undefined, {}, { news: ' ' }, { news: {}, newsOn: '2026-12-18' }]) assert.equal(newsOf(h), null);
});

test('it is shown for a year', () => {
  const on = (day) => ({ text: 'x', on: day });
  assert.ok(isFresh(on('2026-12-18'), '2027-12-18'));
  assert.ok(!isFresh(on('2026-12-18'), '2027-12-19'));
  assert.ok(isFresh(on('2028-02-29'), '2028-12-01'));
  assert.ok(isFresh(on(null), '2030-01-01'));
  assert.ok(!isFresh(null, '2026-12-18'));
});

test('typing gives it today’s day, and back to what it was gives that day back', () => {
  const first = { news: 'A new camera', newsOn: '2026-10-01' };
  assert.deepEqual(writeNews('Two cameras', first, '2026-12-22'), { news: 'Two cameras', newsOn: '2026-12-22' });
  assert.deepEqual(writeNews('A new camera', first, '2026-12-22'), first);
  assert.equal(writeNews(' ', first, '2026-12-22').newsOn, null);
  // Written into a page and taken out again, the page is what it was.
  const src = page('description: Two sessions a month.\n');
  const put = (text, header) => { const p = parsePage(text); return serializePage(p, { doc: p.doc, title: p.title, titleAnchor: p.titleAnchor, frontmatter: { ...p.frontmatter.data, ...header } }); };
  const out = put(src, writeNews('First session: 12 January', {}, '2026-12-22'));
  assert.deepEqual(newsOf(parsePage(out).frontmatter.data), { text: 'First session: 12 January', on: '2026-12-22' });
  assert.equal(put(out, { news: null, newsOn: null }), src);
});

test('the toolbox hands it on beside the description', () => {
  const files = new Map([
    ['SUMMARY.md', '# Table of contents\n\n* [Wards](wards/README.md)\n  * [Ward A](wards/a.md)\n  * [Ward B](wards/b.md)\n'],
    ['wards/README.md', '# Wards\n\n{% pages %}\n'],
    ['wards/a.md', page('news: A new camera\nnewsOn: 2026-12-18\n')],
    ['wards/b.md', '# Ward B\n\nNothing yet.\n'],
  ]);
  const { pages } = assembleToolbox({ files, assetMap: new Map() }).manifest;
  assert.deepEqual(pages['wards/a'].news, { text: 'A new camera', on: '2026-12-18' });
  assert.ok(!('news' in pages['wards/b']));
});

test('a change says the news in full, and doesn’t count its words', () => {
  const say = (before, after) => summarize([{ path: 'docs-content/wards/a.md', before, after }]).summary;
  const none = page('description: Two sessions a month.\n');
  const some = page('description: Two sessions a month.\nnews: A new camera\nnewsOn: 2026-12-22\n');
  assert.match(say(none, some), /Edited Ward A: what’s new: “A new camera”$/m);
  assert.match(say(some, none), /Edited Ward A: its news taken off$/m);
  assert.match(say(page('news: Old\n'), page('news: New\nnewsOn: 2026-12-22\n', 'We record on the ward every day.')), /what’s new: “New”; \+2 \/ −0 words/);
});

test('what someone sent in is named beside their page: the newest, also after the page moved', () => {
  const src = "export const LIST = [{ id: 'a', on: '2026-11-01', title: 'Old', page: 'wards/a' }, { id: 'b', on: '2026-12-01', title: 'New', page: 'was/a' }, { id: 'c', on: '2026-12-02', title: 'Nobody’s' }, { id: 'd', title: 'Undated', page: 'wards/b' }];\n";
  const kinds = [{ on: true, at: '/lessons', one: 'lesson', file: 'x.js', list: 'LIST', title: 'title' }];
  const latest = latestSent((f) => (f === 'x.js' ? src : undefined), kinds, { 'was/a': 'wards/a' });
  assert.deepEqual(latest, {
    'wards/a': { one: 'lesson', title: 'New', to: '/lessons#b', on: '2026-12-01' },
    'wards/b': { one: 'lesson', title: 'Undated', to: '/lessons#d', on: null },
  });
  assert.deepEqual(latestSent(() => 'export const LIST = [', kinds, {}), {});
  assert.deepEqual(kindsWithPage([{ on: false, at: '/x' }, { on: true, answers: 'x' }]), []);
  const files = new Map([['wards/a.md', '# Ward A\n']]);
  assert.equal(assembleToolbox({ files, latest }).manifest.pages['wards/a'].latest.title, 'New');
});

test('whose it is follows from the name they gave', () => {
  const kind = { fields: [{ at: 'centre', byline: true }, { at: 'by', byline: true }, { at: 'text' }] };
  const pages = [{ slug: 'h/city', title: 'City Hospital' }, { slug: 'h/north', title: 'North City Hospital, Veldmark' }, { slug: 'h/a', title: 'A' }];
  assert.equal(whosePage(kind, { centre: 'north city hospital, obstetrics' }, pages), 'h/north');
  assert.equal(whosePage(kind, { centre: 'City Hospital' }, pages), 'h/city');
  assert.equal(whosePage(kind, { centre: 'Elsewhere', text: 'City Hospital' }, pages), null);
});
