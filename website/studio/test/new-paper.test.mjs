// Adding a paper to /publications (core/newPaper.js): what a DOI may look
// like, what is needed, and that the files get it as one thing, by an edit
// the sign-in gate lets through and that can be taken back to the letter.
//
//   node --test studio/test/new-paper.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { doiIn, idFor, missingFor, newRecord, paperWithDoi, putRecord, putSection, slugFor, takeRecord, takeSection } from '../core/newPaper.js';
import { getField, setField } from '../core/jsfields.js';
import { onlyWords } from '../core/onlyWords.js';
import { summarize } from '../core/changeSummary.js';

const RECORDS = 'website/pages/publications/records.js';
const CONTENT = 'website/pages/publications/content.js';
const read = (p) => readFileSync(new URL(`../../../${p}`, import.meta.url), 'utf8');
const records = read(RECORDS);
const content = read(CONTENT);
const all = getField(records, 'publicationRecords');
const facts = { title: ' How parents see it ', authors: ['Ada Example', 'Ben te Example'], journal: 'frontiers in pediatrics', published: '2026-11-02', licence: 'CC BY', publisher: 'Frontiers Media SA' };

test('a DOI is found in whatever was pasted', () => {
  const doi = '10.3389/fped.2022.931055';
  for (const s of [doi, ` ${doi}. `, `doi:${doi}`, `https://doi.org/${doi}`, `https://www.frontiersin.org/articles/${doi}/full`, `https://x.org/a?b=1&doi=10.3389%2Ffped.2022.931055`, `(${doi})`]) assert.equal(doiIn(s), doi, s);
  for (const s of ['', null, 'fped.2022.931055', '10.33/x', 'https://x.org/%E0%A4%A']) assert.equal(doiIn(s), null);
});

test('its address and its id are plain, and never one that is taken', () => {
  assert.equal(slugFor('  Parents’ Perspéctive: 2 '), 'parents-perspective-2');
  assert.equal(idFor('parents-perspective'), 'parentsperspective');
  assert.equal(idFor('narrative', ['narrative', 'narrative2']), 'narrative3');
  for (const s of ['preface', 'papers', 'new', 'constructor']) assert.notEqual(idFor(s), s);
  assert.equal(idFor('2026'), 'paper');
});

test('it is added only when its page can be made', () => {
  const ok = { ...facts, name: 'Parents' };
  assert.deepEqual(missingFor(ok), []);
  assert.deepEqual(missingFor({}), ['the full title', 'the authors', 'the journal', 'the date it was published', 'a short name']);
  assert.equal(missingFor({ ...ok, published: '2026-13-01' }).length, 1);
  assert.equal(missingFor(ok, ['parents']).length, 1);
});

test('a record is shaped like the others, and knows a journal that is here already', () => {
  const r = newRecord('10.1/x', facts, all);
  assert.deepEqual(Object.keys(r).sort(), Object.keys(all.narrative).sort());
  assert.deepEqual([r.journal, r.journalAbbrev, r.journalUrl, r.publisher], [all.narrative.journal, all.narrative.journalAbbrev, all.narrative.journalUrl, all.narrative.publisher]);
  assert.equal(newRecord('10.1/x', { ...facts, journal: 'Other' }, all).publisher, 'Frontiers Media');
  assert.equal(paperWithDoi(all, '10.3389/FPED.2022.931055'), 'narrative');
  assert.equal(paperWithDoi(all, '10.1/x'), null);
});

test('it comes as one thing, through the gate, and goes without a trace', () => {
  const r = putRecord(records, 'parents', 'parents-perspective', newRecord('10.1/x', facts, all));
  const c = putSection(content, 'parents', ' Parents’ Perspective ');
  assert.ok(onlyWords(RECORDS, records, r));
  assert.ok(onlyWords(CONTENT, content, c));
  assert.equal(getField(r, 'publicationOrder').at(-1), 'parents');
  assert.equal(getField(r, 'publicationSlugs.parents'), 'parents-perspective');
  assert.deepEqual(getField(c, 'baseSections').at(-1), { id: 'parents', title: 'Parents’ Perspective', content: '' });
  const { title, summary } = summarize([{ path: RECORDS, before: records, after: r }, { path: CONTENT, before: content, after: c }]);
  assert.match(title, /Publications: add a paper$/);
  assert.match(summary, /Paper “How parents see it.*” added, at \/publications\/parents-perspective$/m);
  assert.doesNotMatch(summary, /order|Section/);
  const pdf = { path: 'website/public/papers/parents-2026.pdf', before: null, after: '', binary: true };
  const withPdf = summarize([{ path: RECORDS, before: records, after: setField(r, 'publicationRecords.parents.pdf', '/papers/parents-2026.pdf') }, pdf]);
  assert.match(withPdf.title, /Publications: add a paper$/);
  assert.match(withPdf.summary, /parents-perspective, with its PDF$/m);
  assert.match(summarize([pdf]).summary, /Added the PDF parents-2026\.pdf/);
  assert.equal(takeRecord(r, 'parents'), records);
  assert.equal(takeSection(c, 'parents'), content);
  assert.equal(takeRecord(records, 'nobody'), records);
});
