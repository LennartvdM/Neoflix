/**
 * What is typed is put away while someone types on (app/lib/steady.js), and
 * a save that didn't work says why in words an editor can use
 * (core/saveError.js).
 *
 *   npm run test:studio
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { waitFor } from '../app/lib/steady.js';
import { whyNotSaved } from '../core/saveError.js';
import { StudioError } from '../core/backends/contract.js';

test('a letter waits for a pause, and never longer than two seconds', () => {
  assert.equal(waitFor(350, 1000, 1000), 350, 'the first letter');
  assert.equal(waitFor(350, 1000, 2000), 350);
  assert.equal(waitFor(350, 1000, 2900), 100, 'typing on: what is left of the two seconds');
  assert.equal(waitFor(350, 1000, 9000), 0);
  // A letter every 60 ms, as someone types who doesn't pause.
  let since = 0;
  let due = Infinity;
  let kept = 0;
  for (let t = 1; t <= 60_000; t += 60) {
    if (due <= t) [kept, since, due] = [kept + 1, 0, Infinity];
    since ||= t;
    due = t + waitFor(350, since, t);
  }
  assert.ok(kept >= 28, `put away ${kept} times in a minute`);
});

test('a save that failed says what to do, without addresses or numbers', () => {
  const net = new StudioError('network', 'Could not reach GitHub (POST /repos/a/b/git/trees): Failed to fetch');
  for (const online of [true, false]) {
    const said = whyNotSaved(net, online);
    assert.match(said, /kept in this browser/);
    assert.doesNotMatch(said, /repos|POST|fetch/);
  }
  assert.match(whyNotSaved(net, false), /No internet/);
  assert.equal(whyNotSaved(new StudioError('invalid', 'A change request needs a title.')), 'A change request needs a title.');
  const refused = (github) => new StudioError('auth', 'GitHub refused this action for your account (403 on PATCH /repos/a/b): No.', { status: 403, github });
  assert.equal(whyNotSaved(refused({ message: 'Only words.' })), 'Only words.', 'the Studio’s own server says it in plain words');
  assert.match(whyNotSaved(refused({ message: 'No.', documentation_url: 'https://docs.github.com' })), /^GitHub refused/);
});
