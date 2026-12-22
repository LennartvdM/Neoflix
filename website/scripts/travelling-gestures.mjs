/**
 * One gesture, one step: the travelling interface's reading of the wheel
 * (travelling/gesture.js) on recordings of real trackpads and mice, and
 * on flicks put one after another. A flick that follows another cuts its
 * tail short, as fingers on a trackpad do.
 *
 * Exits non-zero when a gesture counts for more or less than it should.
 */
import { readFileSync } from 'node:fs';
import { stepper, WHEEL } from '../travelling/gesture.js';

const { recordings } = JSON.parse(readFileSync(new URL('./wheel-recordings.json', import.meta.url)));
const wrong = [];
const px = (events) => events.map(([t, x, y, mode]) => (mode ? [t, x * WHEEL.line, y * WHEEL.line] : [t, x, y]));
const run = (events) => {
  const feed = stepper();
  return events.map(([t, x, y]) => feed(t, x, y)).filter(Boolean).map(([x, y]) => (Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up'));
};

// 1. As recorded.
const FLICKS = Object.keys(recordings).filter((name) => /^(swipe|win-chrome)/.test(name));
[...FLICKS, 'slow-drag-right'].forEach((name) => {
  const steps = run(px(recordings[name]));
  if (steps.length !== 1) wrong.push(`${name}: ${steps.length} steps (${steps})`);
});
const twice = run(px(recordings['double-swipe-right']));
if (twice.length !== 2) wrong.push(`double-swipe-right: ${twice.length} steps`);

// 2. Three in a row, `every` ms apart, one way or there and back, hard or soft.
let tried = 0;
let missed = 0;
let extra = 0;
const flat = (name, k, turn) => px(recordings[name]).map(([t, x, y]) => [t, 0, turn * k * Math.abs(Math.abs(x) > Math.abs(y) ? x : y)]);
const clean = FLICKS.filter((name) => name !== 'swipe-right-fast'); // half a second of nothing before it starts
for (const every of [500, 700, 900, 1200])
  for (const a of clean)
    for (const b of clean)
      for (const k of [0.4, 1])
        for (const turn of [1, -1]) {
          const first = flat(a, 1, 1).filter(([t]) => t < every - 30);
          const second = flat(b, k, turn).filter(([t]) => t < every - 30);
          const events = [...first, ...second.map(([t, x, y]) => [t + every, x, y]), ...flat(a, 1, 1).map(([t, x, y]) => [t + 2 * every, x, y])];
          const steps = run(events).length;
          tried += 1;
          if (steps < 3) missed += 1;
          if (steps > 3) extra += 1;
          if (steps !== 3 && process.argv.includes('--all')) console.log(`${steps} for 3: ${a} + ${b} ×${k * turn}, every ${every} ms`);
        }
console.log(`[travelling-gestures] ${FLICKS.length + 2} recordings; ${tried} times three flicks: ${missed} with one missed, ${extra} with one too many`);
if (missed + extra > tried * 0.02) wrong.push(`${missed + extra} of ${tried} rows of three flicks are not three steps`);

if (wrong.length) {
  wrong.forEach((line) => console.log(`  ✗ ${line}`));
  process.exit(1);
}
