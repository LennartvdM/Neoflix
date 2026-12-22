// The copyright's years (lib/utils/yearsSince.js).
//
//   node --test studio/test/years-since.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { yearsSince } from '../../lib/utils/yearsSince.js';

test('the copyright runs to this year by itself', () => {
  assert.equal(yearsSince(2024, 2026), '2024–2026');
  assert.equal(yearsSince(2024, 2031), '2024–2031');
  assert.equal(yearsSince(2026, 2026), '2026', 'one year is not a range');
  for (const wrong of [20, 2030, null, '2024']) assert.equal(yearsSince(wrong, 2026), '2026', `${wrong} is no year it began`);
});
