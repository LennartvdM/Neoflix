// Whose a file is, and whether the people in it agreed (core/whose.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readWhose, WHOSE_FILE, whoseSays, whoseSheet, whoseState, writeWhose } from '../core/whose.js';
import { combineFile } from '../core/combining.js';
import { summarize } from '../core/changeSummary.js';

const own = { whose: 'own', people: 'agreed', note: 'Folder 12', size: 100, on: '2026-12-23' };
const file = (...names) => writeWhose(Object.fromEntries(names.map((n) => [n, own])));

test('written and read back, as JSON; rubbish is passed over', () => {
  const all = { 'b "x".png': own, 'a.mp4': { ...own, people: 'none', note: '' } };
  const text = writeWhose(all);
  assert.doesNotThrow(() => JSON.parse(text));
  assert.deepEqual(readWhose(text), all);
  assert.deepEqual(readWhose('{\n "a.png": {"whose":"mine","people":"none"},\n "b.png": {oops},\n'), { 'a.png': { whose: undefined, people: 'none', note: '', size: 0, on: '' } });
  assert.deepEqual(readWhose(null), {});
});

test('open until both are answered, and again when another file takes its place', () => {
  assert.equal(whoseState(undefined, 100), 'open');
  assert.equal(whoseState({ ...own, people: undefined }, 100), 'open');
  assert.equal(whoseState(own, 101), 'fine');
  assert.equal(whoseSays(own, 100), null);
  assert.equal(whoseState(own, 5000), 'open');
  assert.match(whoseSays(own, 5000), /took its place/);
  assert.equal(whoseState({ ...own, people: 'unsure' }, 100), 'sort');
  const rows = whoseSheet({ 'a.png': own }, [{ name: 'a.png', size: 100, usedBy: ['Welcome'] }, { name: 'b.png', size: 1, usedBy: [] }], 'site.example')[0].rows;
  assert.deepEqual(rows.slice(3).map((r) => [r[0], r[1], r[5], !!r[6]]), [['a.png', 'Our own', 'Welcome', false], ['b.png', '', 'No page', true]]);
});

test('two people who each write down a file aren’t asked anything', () => {
  const got = combineFile({ path: WHOSE_FILE, base: file('c.png'), mine: file('c.png', 'd.png'), live: file('b.png', 'c.png') });
  assert.deepEqual(Object.keys(readWhose(got.text)), ['b.png', 'c.png', 'd.png']);
});

test('a change request says it in words', () => {
  const said = JSON.stringify(summarize([{ path: WHOSE_FILE, before: null, after: file('a.png') }]));
  assert.match(said, /Wrote down whose a\.png is, and whether people in it agreed/);
  assert.doesNotMatch(said, /files\.json/);
});

test('two people wrote in it, also when the file is new: each answer stays, without a question', () => {
  const one = (people, on = '2026-12-20') => ({ whose: 'own', people, note: '', size: 9, on });
  const both = (base, mine, live) => readWhose(combineFile({ path: WHOSE_FILE, base: base && writeWhose(base), mine: writeWhose(mine), live: writeWhose(live) }).text);
  assert.deepEqual(Object.keys(both(null, { 'a.png': one('none') }, { 'b.png': one('none') })), ['a.png', 'b.png']);
  const was = { 'a.png': one('unsure'), 'b.png': one('none'), 'c.png': one('none') };
  const got = both(was, { 'a.png': one('agreed', '2026-12-22'), 'b.png': one('unsure') }, { ...was, 'a.png': one('none', '2026-12-21'), 'b.png': one('agreed') });
  assert.deepEqual([got['a.png'].people, got['b.png'].people, got['c.png']], ['agreed', 'unsure', undefined]);
});
