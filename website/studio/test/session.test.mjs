/** /session: what follows from what a chair fills in (pages/session/plan.js). */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as words from '../../pages/session/content.js';
import {
  VIDEO_MAX, addFragment, addPoint, blankPlan, fileName, invitationText, missingConsent, newsText, nextPlan, readPlan, sayDate, seconds, timesFault, videoLength, withTimes, writePlan,
} from '../../pages/session/plan.js';
import { inLang, labelsIn } from '../../pages/worksheet/lang.js';

const point = (p) => ({ id: 'x', text: '', kind: '', staff: 'both', who: '', when: '', ...p });

test('times in a recording', () => {
  assert.deepEqual(['1:20', ' 0:05 ', '75:00', '1:02:20', '1:75', '80', '', 'x', '1:60:00'].map(seconds), [80, 5, 4500, 3740, null, null, null, null, null]);
  assert.equal(timesFault({ from: '', to: '' }), null);
  assert.equal(timesFault({ from: '1:00', to: '' }), null);
  assert.equal(timesFault({ from: '1.20', to: '2:00' }), 'badTime');
  assert.equal(timesFault({ from: '2:00', to: '1:00' }), 'endsFirst');
  assert.equal(videoLength([{ from: '1:00', to: '3:30' }, { from: '4:00', to: '' }, { from: '9:00', to: '8:00' }, { from: '10:00', to: '10:30' }]), 180);
});

test('the programme runs by the clock, also past midnight, and lasts half an hour', () => {
  const at = (start) => withTimes(words.SESSION_PROGRAMME, start).map((p) => p.time);
  assert.deepEqual(at('15:30'), ['15:30', '15:35', '15:55']);
  assert.deepEqual(at('23:50'), ['23:50', '23:55', '00:15']);
  assert.deepEqual(at(''), ['', '', '']);
  assert.equal(words.SESSION_PROGRAMME.reduce((n, p) => n + p.minutes, 0), 30);
});

test('a recording can only be shown when every consent is ticked', () => {
  const plan = blankPlan();
  assert.equal(missingConsent(plan, words.SESSION_CONSENT).length, words.SESSION_CONSENT.length);
  const agreed = Object.fromEntries(words.SESSION_CONSENT.map((c) => [c.id, true]));
  assert.equal(missingConsent({ ...plan, agreed }, words.SESSION_CONSENT).length, 0);
  assert.deepEqual(missingConsent({ ...plan, agreed: { ...agreed, shown: 'yes' } }, words.SESSION_CONSENT).map((c) => c.id), ['shown']);
});

test('the invitation fills in what is known and leaves the rest open', () => {
  assert.equal(sayDate('2027-01-14'), 'Thursday 14 January 2027');
  assert.equal(sayDate('2027-13-40'), '');
  const text = invitationText(words.SESSION_PAGE.invitation, { ...blankPlan(), what: 'intubation', date: '2027-01-14', start: '15:30' });
  assert.match(text, /On Thursday 14 January 2027 at 15:30 .*: intubation\. You’ll find us here: …\./);
  assert.doesNotMatch(text, /[{}]/);
  assert.equal(invitationText('{date} {else}', { ...blankPlan(), date: '2027-01-14' }), 'Thursday 14 January 2027 {else}');
});

test('the message for the team sorts the points by kind and names nobody', () => {
  const t = labelsIn(words.SESSION_LABELS, 'en');
  const plan = { ...blankPlan(), what: 'intubation', found: [point({ text: 'Say the number aloud', kind: 'tips', who: 'Sam' }), point({ text: 'Move the monitor', kind: 'protocol' }), point({ text: 'Loose end', kind: 'gone' }), point({ text: ' ' })] };
  assert.equal(newsText(plan, words.SESSION_KINDS, t), 'What we learned from watching together (intubation)\n\nProtocol or equipment\n- Move the monitor\n\nTip or good example\n- Say the number aloud\n\nAlso\n- Loose end');
  assert.equal(newsText(blankPlan(), words.SESSION_KINDS, t), '');
});

test('the next session takes along what is still open, and nothing about the last recording', () => {
  const now = {
    ...blankPlan(), what: 'intubation', date: '2027-01-14', start: '15:30', place: 'Room 4', chair: 'Sam', agreed: { recorded: true }, notes: { first: 'private' },
    again: [{ ...point({ text: 'Old and done' }), closed: true }, { ...point({ text: 'Old and open' }), closed: false }],
    found: [point({ text: 'New', kind: 'training' }), point({})],
  };
  const next = nextPlan(now);
  assert.deepEqual(next.again.map((p) => [p.id, p.text, p.kind, p.closed]), [['a1', 'Old and open', '', false], ['a2', 'New', 'training', false]]);
  assert.deepEqual([next.start, next.place, next.what, next.date, next.chair, next.agreed, next.notes, next.found], ['15:30', 'Room 4', '', '', '', {}, {}, []]);
});

test('a saved file comes back as it was, and only what belongs in a plan is read', () => {
  const plan = addPoint(addFragment({ ...blankPlan(), what: 'intubation', date: '2027-01-14', start: '15:30', agreed: { recorded: true }, notes: { first: 'A note\nin two lines' }, printNotes: true }));
  const strip = (p) => ({ ...p, fragments: p.fragments.map((f) => ({ ...f, id: 0 })), found: p.found.map((f) => ({ ...f, id: 0 })) });
  assert.deepEqual(strip(readPlan(writePlan(plan))), strip(plan));
  for (const bad of ['', '{', '[]', 'null', '{"plan":{}}', '{"kind":"video-review-session"}']) assert.equal(readPlan(bad), null);
  const odd = readPlan(JSON.stringify({ kind: 'video-review-session', plan: { what: 3, date: 'soon', agreed: { recorded: 'yes', '<b>': true }, notes: [1], fragments: 'x', found: [null, { text: {}, staff: 'all', extra: 1 }], again: [{ text: 'a'.repeat(9999), closed: 1 }], html: '<b>' } }));
  assert.deepEqual([odd.what, odd.date, odd.agreed, odd.notes, odd.fragments.length, 'html' in odd], ['', '', { recorded: false }, {}, 1, false]);
  assert.deepEqual(odd.found, [{ id: 'f1', text: '', kind: '', staff: 'both', who: '', when: '' }]);
  assert.deepEqual([odd.again[0].text.length, odd.again[0].closed], [3000, false]);
  assert.equal(fileName(plan), 'video-review-2027-01-14.json');
  assert.equal(fileName({ ...plan, date: '../x' }), 'video-review.json');
});

test('rows keep ids of their own after a file was opened', () => {
  let plan = readPlan(writePlan(addFragment(blankPlan())));
  for (let i = 0; i < 5; i += 1) plan = addFragment(plan);
  assert.equal(new Set(plan.fragments.map((f) => f.id)).size, plan.fragments.length);
});

test('every list of the page has ids that differ', () => {
  for (const [name, list] of Object.entries(words)) if (Array.isArray(list)) assert.equal(new Set(list.map((x) => x.id)).size, list.length, name);
});

test('every text has its Dutch, with the same blanks to fill in', () => {
  const blanks = (s) => (s.match(/\{\w+\}/g) || []).sort();
  for (const [name, value] of Object.entries(words)) {
    for (const item of [value].flat()) {
      for (const [key, text] of Object.entries(item)) {
        if (typeof text !== 'string' || ['id', 'kind'].includes(key) || key.endsWith('Nl')) continue;
        const nl = item[`${key}Nl`];
        assert.ok(nl, `${name} ${item.id || ''} ${key} has no Dutch`);
        assert.deepEqual(blanks(nl), blanks(text), `${name} ${key}`);
      }
    }
  }
  assert.ok(words.SESSION_LABELS.find((l) => l.id === 'tooLong').textNl.includes(String(VIDEO_MAX / 60)));
});

test('a plan in Dutch stays in Dutch: in the file, the invitation and the next session', () => {
  const plan = { ...blankPlan(), lang: 'nl', what: 'intubatie', date: '2027-01-14', start: '15:30' };
  assert.equal(readPlan(writePlan(plan)).lang, 'nl');
  assert.equal(readPlan(writePlan({ ...plan, lang: 'xx' })).lang, 'en');
  assert.equal(nextPlan(plan).lang, 'nl');
  const page = inLang(words.SESSION_PAGE, 'nl');
  assert.equal(page.heading, 'Een sessie voorbereiden');
  assert.match(invitationText(page.invitation, plan), /^Hallo allemaal,\n\nOp donderdag 14 januari 2027 om 15:30 /);
  assert.equal(inLang({ text: 'Only English' }, 'nl').text, 'Only English');
});
