/** /proposal: what follows from what a unit fills in (pages/proposal/plan.js), and its words. */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as words from '../../pages/proposal/content.js';
import { answered, blankPlan, hours, open, readPlan, sayHours, writePlan } from '../../pages/proposal/plan.js';
import { writePlan as writeSession, blankPlan as blankSession } from '../../pages/session/plan.js';

test('the hours come from the study, and only from real numbers', () => {
  assert.deepEqual(hours({ sessions: '2', people: '17' }), { chair: [4, 6], group: 17 });
  assert.deepEqual(hours({ sessions: '1', people: '5' }).group, 2.5);
  for (const [sessions, people] of [['', '17'], ['2', ''], ['0', '5'], ['two', '5'], ['1.5', '5'], ['40', '5'], ['2', '999']]) assert.equal(hours({ sessions, people }), null);
  assert.match(sayHours(hours({ sessions: '2', people: '17' })), /4 to 6 hours a month to prepare/);
});

test('what is left empty is something to decide, spaces included', () => {
  const answers = { seen: 'The baby', patient: '  ', gone: 'x' };
  assert.deepEqual(answered(answers, words.PROPOSAL_PRIVACY).map((q) => q.id), ['seen']);
  assert.equal(open(answers, words.PROPOSAL_PRIVACY).length, words.PROPOSAL_PRIVACY.length - 1);
});

test('a saved file comes back the same, and a stranger’s brings nothing along', () => {
  const plan = { ...blankPlan(), plan: { unit: 'NICU' }, privacy: { seen: 'The baby' }, sessions: '2', people: '12', yes: { heads: true } };
  assert.deepEqual(readPlan(writePlan(plan)), plan);
  const odd = readPlan(writePlan({ plan: { unit: 5, '<b>': 'x' }, privacy: 'x', sessions: {}, yes: { heads: 'yes' }, extra: 1 }));
  assert.deepEqual(odd, { plan: { unit: '' }, privacy: {}, sessions: '', people: '', yes: { heads: false } });
  for (const bad of ['', 'x', '[]', '{}', writeSession(blankSession())]) assert.equal(readPlan(bad), null);
});

test('every question names each place, and an unknown is left empty', () => {
  for (const q of words.PROPOSAL_PRIVACY) for (const p of words.PROPOSAL_PLACES) assert.equal(typeof q[p.id], 'string', `${q.id} ${p.id}`);
  const ids = [...words.PROPOSAL_PLAN, ...words.PROPOSAL_PRIVACY].map((q) => q.id);
  assert.equal(new Set(ids).size, ids.length);
});
