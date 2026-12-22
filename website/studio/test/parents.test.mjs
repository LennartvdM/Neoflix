/** /parents: a leaflet says what a unit chose, and nothing else (pages/parents/plan.js). */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as words from '../../pages/parents/content.js';
import { blankPlan, days, leaflet, readPlan, stillOpen, writePlan } from '../../pages/parents/plan.js';
import { inLang, labelsIn } from '../../pages/worksheet/lang.js';

const { LEAFLET_QUESTIONS: Q, LEAFLET_SENTENCES: S } = words;
const all = (kept) => ({ what: 'both', seen: 'hands', say: 'before', watch: 'unit', kept, back: 'together' });

test('nothing is chosen beforehand, so an empty leaflet promises nothing', () => {
  const made = leaflet(blankPlan(), Q, S);
  assert.ok(made.every((q) => q.says.length === 0));
  assert.equal(stillOpen(blankPlan(), made, labelsIn(words.PARENTS_LABELS, 'en')).length, Q.length + 2);
});

test('an addition alone doesn’t answer a question', () => {
  const plan = { ...blankPlan(), also: { hear: true } };
  assert.deepEqual(leaflet(plan, Q, S).find((q) => q.id === 'back').says, []);
  const both = leaflet({ ...plan, chosen: { back: 'together' } }, Q, S).find((q) => q.id === 'back').says;
  assert.equal(both.length, 2);
  assert.match(both[1], /how it was for you/);
});

test('a number of days has to be one', () => {
  assert.deepEqual(['28', ' 7 ', '0', '', 'four', '4 weeks', '9999', undefined].map(days), [28, 7, null, null, null, null, null, null]);
  const kept = (n) => leaflet({ ...blankPlan(), chosen: { kept: 'days' }, days: n }, Q, S).find((q) => q.id === 'kept').says;
  assert.deepEqual(kept(''), []);
  assert.deepEqual(kept('28'), ['We delete it within 28 days.']);
});

test('it is ready when every question, the hospital and the contact are there', () => {
  const t = labelsIn(words.PARENTS_LABELS, 'en');
  const plan = { ...blankPlan(), hospital: 'H', contact: 'C', chosen: all('used') };
  assert.deepEqual(stillOpen(plan, leaflet(plan, Q, S), t), []);
  assert.deepEqual(stillOpen({ ...plan, contact: ' ' }, leaflet(plan, Q, S), t), [t.contact]);
  // a choice that is gone from the page, or belongs to another question, counts as open
  for (const odd of ['gone', 'unit', 'hear']) assert.equal(stillOpen(plan, leaflet({ ...plan, chosen: { ...all('used'), back: odd } }, Q, S), t).length, 1, odd);
});

test('every text has its Dutch, every sentence its question, and both languages the same blanks', () => {
  for (const [name, value] of Object.entries(words)) {
    for (const item of [value].flat()) {
      for (const [key, text] of Object.entries(item)) {
        if (typeof text !== 'string' || ['id', 'of'].includes(key) || key.endsWith('Nl')) continue;
        assert.ok(item[`${key}Nl`], `${name} ${item.id || ''} ${key} has no Dutch`);
        assert.equal(item[`${key}Nl`].includes('{days}'), text.includes('{days}'), `${name} ${item.id}`);
      }
    }
    if (Array.isArray(value)) assert.equal(new Set(value.map((x) => x.id)).size, value.length, name);
  }
  for (const q of Q) assert.ok(S.filter((s) => s.of === q.id && !s.also).length >= 2, q.id);
  for (const s of S) assert.ok(Q.some((q) => q.id === s.of), s.id);
  assert.match(leaflet({ ...blankPlan(), chosen: all('used') }, inLang(Q, 'nl'), inLang(S, 'nl'))[0].says[0], /^We filmen/);
});

test('a saved file comes back the same', () => {
  const plan = { lang: 'nl', hospital: 'H', contact: 'C\nD', chosen: all('days'), also: { you: true }, days: '28', both: true };
  assert.deepEqual(readPlan(writePlan(plan)), plan);
  for (const bad of ['', '[]', '{"kind":"leaflet for parents"}']) assert.equal(readPlan(bad), null);
});
