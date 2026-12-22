// "Ask to publish" and an admin's "not yet" (core/asking.js).
//
//   node --test studio/test/asking.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NOTE_MAX, askOf, nextAsk } from '../core/asking.js';

const mo = { by: 'Mo', now: '2026-01-01T10:00:00.000Z', mayAnswer: false };
const ada = { by: 'Ada', now: '2026-01-02T10:00:00.000Z', mayAnswer: true };

test('asking, answering, asking again and taking back', () => {
  const asked = nextAsk({ by: 'Mo' }, { asked: true }, mo);
  assert.deepEqual(asked, { asked: { by: 'Mo', at: mo.now } });
  assert.deepEqual(nextAsk(asked, { asked: true }, ada), asked, 'asked once is asked by the first');
  const back = nextAsk(asked, { back: { note: ' Shorter, please ' } }, ada);
  assert.deepEqual(back, { back: { by: 'Ada', at: ada.now, note: 'Shorter, please', to: 'Mo' } });
  assert.deepEqual(nextAsk(back, back, mo), back, 'an edit of the description keeps it');
  assert.deepEqual(nextAsk(back, { asked: true }, mo), asked);
  assert.deepEqual(nextAsk(asked, {}, mo), {});
});

test('nobody speaks for somebody else', () => {
  assert.equal(nextAsk({}, { asked: { by: 'Ada', at: '2020' } }, mo).asked.by, 'Mo');
  const asked = nextAsk({}, { asked: true }, mo);
  assert.deepEqual(nextAsk(asked, { back: { by: 'Ada', note: 'fine' } }, mo), asked, 'only who may publish answers');
  const back = nextAsk(asked, { back: { note: 'no' } }, ada);
  assert.deepEqual(nextAsk(back, { back: { by: 'Ada', note: 'yes!', to: 'Mo' } }, mo), back, 'an answer stays as it was given');
  assert.deepEqual(nextAsk({}, { back: { note: 'x' } }, ada), {}, 'nothing was asked');
  assert.equal(nextAsk(asked, { back: { note: 'x'.repeat(2000) } }, ada).back.note.length, NOTE_MAX);
});

test('what somebody typed into the line at GitHub does no harm', () => {
  for (const meta of [undefined, null, {}, { asked: true }, { asked: 'Mo' }, { asked: { by: 1, at: 2 } }, { back: [] }, { back: { by: 'Ada' } }]) assert.deepEqual(askOf(meta), {});
});
