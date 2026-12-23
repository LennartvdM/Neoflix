// The first steps of a new site tick themselves off (core/firstSteps.js).
//
//   node --test studio/test/first-steps.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filesOf, progress } from '../core/firstSteps.js';

const steps = [
  { title: 'headline', words: [{ file: 'home.js', at: 'TAGLINE', is: 'Say it here' }, { file: 'home.js', at: 'POINTS[id=who].text', is: 'Who?' }] },
  { title: 'page', words: [{ file: 'a.md', is: 'The first page.' }] },
  { title: 'live', live: true },
];
const home = (tagline, who = 'Nurses') => `export let TAGLINE = '${tagline}';\nexport const POINTS = [{ id: 'who', text: '${who}' }];\n`;
const fresh = { 'home.js': home('Say it here', 'Who?'), 'a.md': '# Hi\n\nThe first\npage. Go on.\n' };
const done = (texts, live = fresh) => progress(steps, { ...fresh, ...texts }, { ...fresh, ...live }).map((s) => s.done);

test('a step is done when nothing in it says what it said on the first day', () => {
  assert.deepEqual(filesOf(steps), ['home.js', 'a.md']);
  assert.deepEqual(done({}), [false, false, false]);
  assert.deepEqual(done({ 'home.js': home('Good care', 'Who?') }), [false, false, false], 'half done is not done');
  assert.deepEqual(done({ 'home.js': home('Good care') }), [true, false, false]);
  assert.deepEqual(done({ 'home.js': home(' ') }), [false, false, false], 'emptied is not filled in');
  assert.deepEqual(done({ 'home.js': "export let TAGLINE = 'Good care';\nexport const POINTS = [];\n" }), [true, false, false], 'a point taken away is a choice');
  assert.deepEqual(done({ 'a.md': '# Hi\n\nOur own words.\n' }), [false, true, false]);
  assert.deepEqual(done({ 'a.md': null }), [false, true, false]);
  assert.deepEqual(done({ 'home.js': 'export let TAGLINE = ' }), [false, false, false]);
});

test('live is done when visitors can read what is written, and one step is next', () => {
  const mine = { 'home.js': home('Good care') };
  assert.deepEqual(done(mine, mine), [true, false, true]);
  assert.deepEqual(progress(steps, { ...fresh, ...mine }, fresh).map((s) => s.now), [false, true, false]);
  assert.deepEqual(done({ ...mine, 'a.md': '# Hi\n\nOurs.\n' }, mine), [true, true, false], 'the page still waits');
});

test('what was filled in when the site was made doesn’t make it live', () => {
  const made = [{ title: 'name', given: true, words: [{ file: 'site.js', at: 'NAME', is: 'New site' }] }, ...steps];
  const texts = { ...fresh, 'site.js': "export const NAME = 'Ward 4';\n" };
  assert.deepEqual(progress(made, texts, texts).map((s) => s.done), [true, false, false, false]);
  const mine = { ...texts, 'home.js': home('Good care') };
  assert.deepEqual(progress(made, mine, texts).map((s) => s.done), [true, true, false, false]);
  assert.deepEqual(progress(made, mine, mine).map((s) => s.done), [true, true, false, true]);
});
