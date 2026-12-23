// Probable typos (core/spelling.js): what is named, what is left alone, and
// what a click may change. With the dictionaries the Studio loads.
//
//   node --test studio/test/spelling.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import nspell from 'nspell';
import us from 'dictionary-en';
import gb from 'dictionary-en-gb';
import { distance, either, findTypos, putRight } from '../core/spelling.js';

const speller = either(nspell(us), nspell(gb));
const typos = (texts, opts) => findTypos([].concat(texts).map((text) => ({ text })), speller, opts).map((t) => [t.word, t.better]);

test('a word close to one that exists is named, with that word', () => {
  assert.deepEqual(typos('Reported regardless of wheter a video was made.'), [['wheter', 'whether']]);
  assert.deepEqual(typos('A Neonatal Intenstive Care Unit.'), [['Intenstive', 'Intensive']]);
  const [t] = findTypos([{ text: 'Training progams help.', page: 'a' }], speller);
  assert.deepEqual([t.page, t.text.slice(t.start, t.end)], ['a', 'progams']);
});

test('what the site writes often is what was probably meant', () => {
  assert.deepEqual(typos(['Video rview helps.', 'Review it. We review every review.']), [['rview', 'review']]);
});

test('names, trade terms, both spellings and words built from words are left alone', () => {
  assert.deepEqual(typos('Veerle Heesters and Jeroen van der Velde work with Tobii glasses and a GoPro.'), []);
  assert.deepEqual(typos('Anaesthesia or anesthesia, colour or color, organise or organize.'), []);
  assert.deepEqual(typos('Videorecording of neonatal resuscitations, preoxygenation, a roadmap, a pleural catheter and frontline handoffs.'), []);
  assert.deepEqual(typos('See https://exmaple.org/wheter, wheter@example.org and wheter.pdf.'), []);
  assert.deepEqual(typos(['Good learnings here.', 'More learnings there.']), [], 'written twice is meant');
});

test('a word twice, a space left out, a comma slipped in', () => {
  assert.deepEqual(typos('Look at the the video.'), [['the the', 'the']]);
  assert.deepEqual(typos('Thank the team.Then stop.'), [['team.Then', 'team. Then']]);
  assert.deepEqual(typos('Consent,and privacy.'), [['Consent,and', 'Consent, and']]);
  assert.deepEqual(typos(['Take time to refelec,t on it.', 'Reflect, and reflect again; reflect.']), [['refelec,t', 'reflect']]);
  assert.deepEqual(typos('We had had it, and that that was so: 1,000 at 10:30, e.g. this.'), []);
});

test('a correction never turns the meaning around', () => {
  assert.deepEqual(typos(['Recordings are deintified first.', 'Nobody is identified; never identified, not identified.']), [['deintified', null]]);
  assert.deepEqual(typos('The child was hypetensive.'), [['hypetensive', null]]);
});

test('a word she called right doesn’t come back', () => {
  assert.equal(typos('Ask wheter it helps.').length, 1);
  assert.deepEqual(typos('Ask wheter it helps.', { fine: new Set(['wheter']) }), []);
});

test('a click changes that one word in the source, or nothing', () => {
  assert.equal(putRight('Regardless of wheter it **is**.\n', 'wheter', 'whether'), 'Regardless of whether it **is**.\n');
  assert.equal(putRight('wheter or wheter', 'wheter', 'whether'), null, 'twice: which one?');
  assert.equal(putRight('whe**ter**', 'wheter', 'whether'), null, 'formatting in the middle');
  assert.equal(putRight('[here](wheter.md) or /wheter/x', 'wheter', 'whether'), null, 'an address');
  assert.equal(putRight('[wheter](wheter.md)', 'wheter', 'whether'), '[whether](wheter.md)', 'the words of a link, not where it goes');
  assert.equal(putRight('[here](wheter.md)', 'wheter', null), null);
});

test('letters apart', () => {
  assert.deepEqual([distance('wheter', 'whether'), distance('teh', 'the'), distance('a', 'a')], [1, 1, 0]);
});
