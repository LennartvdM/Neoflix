/**
 * watch.test.mjs — the Studio's watch (app/lib/watch.js): decision trees
 * over the site's facts, folded and ranked.
 *
 *   cd website && node --test studio/test/watch.test.mjs
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runWatch, decide, ask, say, pulseOf, plausible, nearest, signature } from '../app/lib/watch.js';

const NOW = Date.parse('2026-12-07T12:00:00Z');
const DAY = 86400000;
const LEAD = 'This page explains how a team prepares a recording, from consent to the first review session.';
const page = (slug, extra = {}) => ({ rel: `${slug}.md`, slug, title: slug.split('/').pop().replace(/-/g, ' '), description: '', lead: LEAD, words: 200, ...extra });
const watch = (facts) => runWatch({ now: NOW, pages: [], issues: {}, sitePages: [], papers: [], files: [], traffic: null, known: new Set(), work: { drafts: [], crs: [] }, ...facts });
const byId = (out, id) => out.find((f) => f.id === id);

function traffic({ pages = {}, sources = {}, weekSources = {}, daily = () => 10, length = 42 } = {}) {
  const days = [];
  for (let i = length - 1; i >= 0; i--) days.push({ date: new Date(NOW - i * DAY).toISOString().slice(0, 10), visits: daily(i), views: daily(i) * 2 });
  return { week: { pages: {}, sources: weekSources, days: days.slice(-7) }, wide: { pages, sources, days } };
}

test('a decision tree walks to a leaf and keeps the answers on the way', () => {
  const tree = ask('Big', (x) => x > 10, ask('Huge', (x) => x > 100, say(() => ({ level: 'now' })), say(() => ({ level: 'soon' }))), null);
  assert.deepEqual(decide(tree, 50), { advice: { level: 'soon' }, path: [{ q: 'Big', yes: true }, { q: 'Huge', yes: false }] });
  assert.equal(decide(tree, 5), null, 'a branch with nothing to say says nothing');
});

test('pages without a description fold into one finding, most-read first', () => {
  const out = watch({ pages: [page('a/one'), page('a/two'), page('a/three')], traffic: traffic({ pages: { '/toolbox/a/two': 3 } }) });
  const f = byId(out, 'desc-none');
  assert.equal(f.count, 3);
  assert.match(f.title, /^3 pages without a description/);
  assert.equal(f.items[0].label, 'two');
  assert.match(f.items[0].note, /read 3 times/);
  assert.deepEqual(f.path.map((s) => s.yes), [false, true, false]);
});

test('a most-read page without a description gets its own finding, quoting what Google shows instead', () => {
  const views = { '/toolbox/a/popular': 40 };
  const out = watch({ pages: [page('a/popular'), page('a/quiet')], traffic: traffic({ pages: views }) });
  const f = byId(out, 'desc-top:a/popular.md');
  assert.equal(f.level, 'soon');
  assert.match(f.detail, /This page explains how a team/);
  assert.equal(byId(out, 'desc-none').count, 1);
  assert.ok(out.indexOf(f) < out.indexOf(byId(out, 'desc-none')));
});

test('a description that is only a label, over a short opening, is too thin; a long one is too long', () => {
  const out = watch({ pages: [page('a/label', { description: 'LUMC example', lead: 'Short.' }), page('a/long', { description: 'x '.repeat(100).trim() })] });
  assert.equal(byId(out, 'desc-thin').count, 1);
  assert.equal(byId(out, 'desc-long').count, 1);
  // A label over a good opening paragraph is fine: the site joins the two.
  assert.equal(byId(watch({ pages: [page('a/label', { description: 'LUMC example' })] }), 'desc-thin'), undefined);
});

test('no description and no usable opening: search results get a stock sentence', () => {
  const out = watch({ pages: [page('a/faq', { lead: 'Questions.' })] });
  assert.equal(byId(out, 'desc-generic').count, 1);
});

test('the same snippet on two pages is flagged', () => {
  const same = 'A shared description that is long enough to stand on its own in a search result, easily.';
  const out = watch({ pages: [page('a/x', { description: same }), page('a/y', { description: same })] });
  const f = out.find((x) => x.id.startsWith('same-snippet:'));
  assert.equal(f.items.length, 2);
});

test('titles that run past what search results show, counted with the site suffix', () => {
  const out = watch({ pages: [page('a/t', { title: 'Development of training programs or educational material', description: 'd'.repeat(90) })] });
  assert.match(byId(out, 'title-long').items[0].note, /\d+ characters/);
});

test('broken things come first; tidying is only raised for pages people read', () => {
  const pages = [page('a/b'), page('a/c'), page('a/d')];
  const issues = { 'a/b.md': { broken: 2, other: [] }, 'a/c.md': { broken: 0, other: ['Images without alt text (2)'] }, 'a/d.md': { broken: 0, other: ['Skipped heading levels (1)'] } };
  const out = watch({ pages, issues, known: new Set(pages.map((p) => `/toolbox/${p.slug}`)), traffic: traffic({ pages: { '/toolbox/a/c': 30 } }) });
  assert.equal(out[0].id, 'broken:a/b.md');
  assert.equal(out[0].level, 'now');
  assert.ok(byId(out, 'tidy:a/c.md'));
  assert.equal(byId(out, 'tidy:a/d.md'), undefined);
});

test('addresses visitors reach that do not exist, with the likely page, ignoring robots', () => {
  const known = new Set(['/toolbox/fundamentals/preproduction/beyond-the-procedure', '/publications']);
  const out = watch({ known, traffic: traffic({ pages: { '/toolbox/beyond-the-procedure': 6, '/wp-login.php': 30, '/once': 1, '/publications': 9 } }) });
  const f = byId(out, 'dead-ends');
  assert.equal(f.level, 'now');
  assert.equal(f.items.length, 1);
  assert.match(f.items[0].note, /probably meant \/toolbox\/fundamentals\/preproduction\/beyond-the-procedure/);
  assert.equal(plausible('/wp-admin/setup'), false);
  assert.equal(nearest('/zzz', known), null);
});

test('the pulse: stopped, fallen, doubled — and quiet while young or small', () => {
  const stopped = watch({ traffic: traffic({ daily: (i) => (i < 3 ? 0 : 6) }) });
  assert.equal(byId(stopped, 'pulse-stopped').level, 'now');
  const fell = watch({ traffic: traffic({ daily: (i) => (i < 7 ? 1 : 8) }) });
  assert.match(byId(fell, 'pulse-down').title, /fell 88%/);
  const up = watch({ traffic: traffic({ daily: (i) => (i < 7 ? 30 : 8), weekSources: { 'lumc.nl': 120 }, sources: { 'lumc.nl': 125 } }) });
  assert.equal(byId(up, 'pulse-up').level, 'good');
  assert.match(byId(up, 'pulse-up').detail, /lumc\.nl/);
  assert.equal(pulseOf(traffic({ daily: (i) => (i < 10 ? 5 : 0) })).counting, 10);
  assert.deepEqual(watch({ traffic: traffic({ daily: (i) => (i < 10 ? 5 : 0) }) }).filter((f) => f.id.startsWith('pulse')), []);
  assert.deepEqual(watch({ traffic: traffic({ daily: () => 1 }) }).filter((f) => f.id.startsWith('pulse')), [], 'too few visits to tell');
});

test('a site that starts sending visitors is good news', () => {
  const out = watch({ traffic: traffic({ weekSources: { 'lumc.nl': 4, 'google.com': 9 }, sources: { 'lumc.nl': 4, 'google.com': 60 } }) });
  const f = byId(out, 'new-sources');
  assert.equal(f.level, 'good');
  assert.equal(f.title, 'lumc.nl started sending visitors');
});

test('papers: missing PDF (when the licence allows it), abstract, keywords, licence, final citation', () => {
  const base = { id: 'p', path: '/publications/p', title: 'A paper: with a subtitle', abstract: 'a'.repeat(300), keywords: ['x'], doi: '10.1000/p', pdf: '/papers/p.pdf', licence: 'CC BY', published: '2024-01-10', accepted: '2023-11-01', volume: '1', pages: '1-9' };
  assert.deepEqual(watch({ papers: [base] }), []);
  const out = watch({
    papers: [
      { ...base, id: 'a', pdf: null },
      { ...base, id: 'b', pdf: null, licence: null, abstract: '', keywords: [] },
      { ...base, id: 'c', volume: null, doi: null },
      { ...base, id: 'd', published: null, accepted: '2026-08-01' },
    ],
  });
  assert.equal(byId(out, 'paper-pdf').count, 1, 'no licence: the PDF may not be ours to share');
  assert.equal(byId(out, 'paper-abstract').count, 1);
  assert.equal(byId(out, 'paper-keywords').count, 1);
  assert.equal(byId(out, 'paper-licence').count, 1);
  assert.equal(byId(out, 'paper-doi').count, 1);
  assert.equal(byId(out, 'paper-final').count, 1);
  assert.equal(byId(out, 'paper-inpress').count, 1);
  assert.equal(byId(out, 'paper-pdf').items[0].label, 'A paper');
});

test('files: heavy images on pages, big videos, identical copies; unused files are left to the checks', () => {
  const out = watch({
    pages: [page('a/p', { description: 'd'.repeat(90) })],
    files: [
      { name: 'big.png', size: 3.9e6, sha: '1', usedBy: ['a/p.md'] },
      { name: 'ok.png', size: 300e3, sha: '2', usedBy: ['a/p.md'] },
      { name: 'unused.png', size: 9e6, sha: '3', usedBy: [] },
      { name: 'film.mp4', size: 48e6, sha: '4', usedBy: ['a/p.md'] },
      { name: 'copy (1).png', size: 300e3, sha: '2', usedBy: [] },
    ],
  });
  const heavy = byId(out, 'heavy-images');
  assert.equal(heavy.level, 'soon');
  assert.deepEqual(heavy.items.map((i) => i.label), ['big.png']);
  assert.match(heavy.items[0].note, /3\.9 MB · on “p” · ~8 s on a phone/);
  assert.equal(byId(out, 'heavy-videos').count, 1);
  assert.equal(byId(out, 'duplicate-files').items[0].note, 'same as ok.png');
});

test('work left lying around: old unsaved edits, change requests waiting for review', () => {
  const out = watch({
    work: {
      drafts: [{ path: 'docs-content/a.md', label: 'A', updatedAt: NOW - 9 * DAY }, { path: 'docs-content/b.md', label: 'B', updatedAt: NOW - 3600e3 }],
      crs: [
        { id: '7', title: 'New chapter', status: 'open', createdAt: new Date(NOW - 12 * DAY).toISOString() },
        { id: '8', title: 'Fresh', status: 'open', createdAt: new Date(NOW - 2 * DAY).toISOString() },
        { id: '9', title: 'Done', status: 'merged', createdAt: new Date(NOW - 40 * DAY).toISOString() },
      ],
    },
  });
  assert.equal(byId(out, 'old-drafts').count, 1);
  assert.equal(byId(out, 'old-drafts').level, 'soon');
  assert.equal(byId(out, 'cr:7').title, '“New chapter” has waited 12 days for review');
  assert.equal(byId(out, 'cr:8'), undefined);
});

test('the site pages: descriptions missing, too long, too short; long titles', () => {
  const out = watch({
    sitePages: [
      { path: '/', label: 'Homepage', title: 'Neoflix', description: '' },
      { path: '/neoflix', label: 'Neoflix', title: 'A title that is far too long to fit in any search result at all, really', description: 'd'.repeat(200) },
      { path: '/publications', label: 'Publications', title: 'Publications', description: 'Too short.' },
    ],
  });
  assert.equal(byId(out, 'site-desc-none').level, 'now');
  assert.equal(byId(out, 'site-desc-long').count, 1);
  assert.equal(byId(out, 'site-desc-short').count, 1);
  assert.equal(byId(out, 'site-title-long').count, 1);
});

test('findings are ranked by level, then by how much they are read; signatures change with the count', () => {
  const out = watch({ pages: [page('a/x', { lead: 'Short.' })], issues: { 'a/x.md': { broken: 1, other: [] } } });
  assert.deepEqual(out.map((f) => f.level), ['now', 'later']);
  assert.notEqual(signature({ level: 'soon', count: 2 }), signature({ level: 'soon', count: 3 }));
});
