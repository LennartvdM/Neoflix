/**
 * travelling-hops.mjs — whoever skips a question: does anybody go through anybody then?
 * In the panel any question can follow any other, 56 ways, and each room is left by the one
 * way (film/brings.js) and entered by the other. This walks all of them, in the way the site
 * does (an earlier question: back to it, already arrived), and lets travelling-clips.mjs judge.
 *
 *   node scripts/travelling-hops.mjs [unit 0..3] [--passers]
 *
 * Fails (exit 1) when somebody who acts goes through somebody. Who only passes by in the haze
 * is told with `--passers`: when they meet depends on the clock, and it is far off.
 */
import { spawn } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const clips = resolve(dirname(fileURLToPath(import.meta.url)), 'travelling-clips.mjs');
const passers = process.argv.includes('--passers');
const unit = Number(process.argv.slice(2).find((a) => /^[0-3]$/.test(a)) ?? 0);
const ASKED = ['recorded', 'firstlook', 'room', 'staff', 'family', 'kept', 'shown', 'changed'];
const LASTS = 9; // seconds at each: long enough to have come, and to stand
const GRAZE = 0.26; // so much is one twelfth of a second at an elbow ("grazes are fine", the owner)

// One walk that takes every way once, cut in four to go side by side.
const left = new Map(ASKED.map((a) => [a, ASKED.filter((b) => b !== a)]));
const [stack, walk] = [[ASKED[0]], []];
while (stack.length) {
  const on = left.get(stack[stack.length - 1]);
  if (on.length) stack.push(on.pop());
  else walk.unshift(stack.pop());
}
const parts = [0, 1, 2, 3].map((i) => walk.slice(i * 14, (i + 1) * 14 + 1));
const found = await Promise.all(parts.map((part) => new Promise((done) => {
  const steps = part.map((name, k) => `${name}:${unit}${k ? `@${k * LASTS}${ASKED.indexOf(name) < ASKED.indexOf(part[k - 1]) ? '!' : ''}` : ''}`);
  const run = spawn('node', [clips, ...steps, '--from', LASTS - 0.5, '--for', part.length * LASTS - LASTS]);
  let said = '';
  run.stdout.on('data', (d) => (said += d));
  run.stderr.on('data', (d) => (said += d));
  run.on('close', () => done({ part, said }));
})));
let bad = 0;
for (const { part, said } of found) {
  if (!said.includes('[travelling-clips]')) throw new Error(`travelling-clips stopped: ${said.slice(-400)}`);
  for (const line of said.split('\n').filter((l) => l.startsWith('✗') && (passers || !l.includes('passer')))) {
    const [, who, when] = line.match(/^✗ (.*?): (.*)$/);
    for (const [, a, b, deep] of when.matchAll(/([\d.]+)–([\d.]+) s, ([\d.]+) at/g)) {
      const k = Math.floor(a / LASTS);
      if (deep <= GRAZE || !k) continue;
      bad += 1;
      console.log(`✗ ${part[k - 1]} → ${part[k]}: ${who}, ${(a - k * LASTS).toFixed(1)}–${(b - k * LASTS).toFixed(1)} s, ${deep}`);
    }
  }
}
console.log(`[travelling-hops] unit ${unit}, 56 ways: ${bad ? `${bad} times through each other` : 'nobody through anybody'}`);
process.exit(bad ? 1 : 0);
