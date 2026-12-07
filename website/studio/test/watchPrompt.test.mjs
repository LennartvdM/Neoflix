/**
 * watchPrompt.test.mjs — the brief a finding of the watch becomes when
 * the editor hands it to an AI assistant (app/lib/watchPrompt.js).
 *
 *   cd website && node --test studio/test/watchPrompt.test.mjs
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runWatch } from '../app/lib/watch.js';
import { promptFor, canPrompt, kindOf } from '../app/lib/watchPrompt.js';

const NOW = Date.parse('2026-12-07T12:00:00Z');
const DAY = 86400000;
const CTX = { repo: 'owner/site', siteUrl: 'https://example.org', docsRoot: 'docs-content', assetsDir: 'docs-content/.gitbook/assets', date: '2026-12-07' };
const LEAD = 'This page explains how a team prepares a recording, from consent to the first review session.';
const page = (slug, extra = {}) => ({ rel: `${slug}.md`, slug, title: slug.split('/').pop().replace(/-/g, ' '), description: '', lead: LEAD, words: 200, ...extra });

function traffic(pages) {
  const days = [];
  for (let i = 41; i >= 0; i--) days.push({ date: new Date(NOW - i * DAY).toISOString().slice(0, 10), visits: 10, views: 20 });
  return { week: { pages: {}, sources: { 'news.example': 4 }, days: days.slice(-7) }, wide: { pages, sources: { 'news.example': 4 }, days } };
}

// One site with something of every kind wrong.
const pages = [
  page('a/broken'),
  page('a/plain'),
  page('a/long', { title: 'A page whose title is far too long to fit in a search result', description: 'd'.repeat(200) }),
  page('a/twin-one', { description: 'The same words twice over, which makes the two pages look like one.' }),
  page('a/twin-two', { description: 'The same words twice over, which makes the two pages look like one.' }),
];
const known = new Set([...pages.map((p) => `/toolbox/${p.slug}`), '/', '/publications']);
const out = runWatch({
  now: NOW,
  pages,
  issues: { 'a/broken.md': { broken: 1, other: [], problems: [{ link: 'the consent form', problem: 'Goes to “old/consent”, which isn’t a page.' }] } },
  sitePages: [{ path: '/', label: 'Homepage', title: 'Neoflix', description: '' }],
  papers: [{ id: 'rrr', path: '/publications/rrr', title: 'Record, reflect and refine', doi: '10.1/x', abstract: '', keywords: [], licence: null, pdf: null, published: '2024-01-10', volume: '1', pages: '1-9' }],
  files: [
    { name: 'big.png', size: 3.9e6, sha: '1', usedBy: ['a/plain.md'] },
    { name: 'film.mp4', size: 48e6, sha: '2', usedBy: ['a/plain.md'] },
    { name: 'same.png', size: 2e5, sha: '3', usedBy: ['a/plain.md'] },
    { name: 'same (1).png', size: 2e5, sha: '3', usedBy: ['a/long.md'] },
  ],
  traffic: traffic({ '/toolbox/plain': 6, '/toolbox/a/plain': 40 }),
  known,
  work: { drafts: [{ path: 'docs-content/a.md', label: 'A', updatedAt: NOW - 9 * DAY }], crs: [{ id: '7', title: 'New chapter', status: 'open', createdAt: new Date(NOW - 12 * DAY).toISOString() }] },
});
const byKind = (k) => out.find((f) => kindOf(f) === k);

test('every finding an assistant can fix becomes a complete brief; the rest offer none', () => {
  const offered = out.filter(canPrompt).map(kindOf).sort();
  for (const k of ['broken', 'desc-top', 'desc-long', 'same-snippet', 'title-long', 'site-desc-none', 'dead-ends', 'paper-abstract', 'paper-keywords', 'paper-licence', 'heavy-images', 'heavy-videos', 'duplicate-files']) {
    assert.ok(offered.includes(k), `${k} is offered (offered: ${offered.join(', ')})`);
  }
  for (const k of ['old-drafts', 'cr', 'new-sources']) {
    const f = byKind(k);
    assert.ok(f, `${k} is found`);
    assert.equal(canPrompt(f), false, `${k}: nothing in the repository to fix`);
    assert.equal(promptFor(f, CTX), null);
  }
  for (const f of out.filter(canPrompt)) {
    const { markdown, data, filename } = promptFor(f, CTX);
    for (const h of ['## What’s wrong', '## Why it matters', '## Where', '## What to do', '## Rules that apply', '## Done when', '## The facts, as data']) {
      assert.ok(markdown.includes(h), `${f.id}: has ${h}`);
    }
    assert.doesNotMatch(markdown, /undefined|\[object Object\]|NaN/, `${f.id}: nothing leaks`);
    assert.match(markdown, /`owner\/site`/);
    assert.match(markdown, /Read `CLAUDE\.md`/);
    assert.match(markdown, /new branch with a pull request/);
    assert.equal(data.finding, f.id);
    assert.ok(data.subjects.length > 0);
    assert.match(filename, /^[a-z0-9-]+\.md$/);
    // The JSON block parses back to the same facts.
    const json = markdown.split('```json\n')[1].split('\n```')[0];
    assert.deepEqual(JSON.parse(json), data);
  }
});

test('the brief names the real files, and words stay the editor’s', () => {
  const desc = promptFor(byKind('desc-top'), CTX).markdown;
  assert.match(desc, /`docs-content\/a\/plain\.md`: “plain” \(\/toolbox\/a\/plain\), read 40 times/);
  assert.match(desc, /## Leave to the editor/);
  assert.match(desc, /Urgency: \*\*Soon\*\*/);
  assert.match(desc, /- No: Has a description of its own/);

  const broken = promptFor(byKind('broken'), CTX).markdown;
  assert.match(broken, /the link “the consent form”: Goes to “old\/consent”/);
  assert.match(broken, /movedPages\.js/);

  const img = promptFor(byKind('heavy-images'), CTX).markdown;
  assert.match(img, /`docs-content\/\.gitbook\/assets\/big\.png`: 3\.9 MB, used on `docs-content\/a\/plain\.md`/);
  assert.doesNotMatch(img, /## Leave to the editor/, 'nothing editorial about compressing an image');

  const dupe = promptFor(byKind('duplicate-files'), CTX).markdown;
  assert.match(dupe, /same \(1\)\.png` is the same file as `docs-content\/\.gitbook\/assets\/same\.png`/);
});

test('dead ends, papers and site pages point at the files that hold them', () => {
  const dead = promptFor(byKind('dead-ends'), CTX).markdown;
  assert.match(dead, /`\/toolbox\/plain`: reached 6 times; probably meant `\/toolbox\/a\/plain`/);
  assert.match(dead, /MOVED_PAGES/);
  assert.match(dead, /rule 9/);

  const paper = promptFor(byKind('paper-abstract'), CTX).markdown;
  assert.match(paper, /`publicationRecords\['rrr'\]`, “Record, reflect and refine”, DOI 10\.1\/x/);
  assert.match(paper, /Never invent a bibliographic fact/);
  assert.match(paper, /has its abstract recorded/);

  const site = promptFor(byKind('site-desc-none'), CTX).markdown;
  assert.match(site, /`ROUTE_META\['\/'\]`/);
  assert.match(site, /Urgency: \*\*Now\*\*/);
});
