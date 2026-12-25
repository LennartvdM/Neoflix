/**
 * travelling-pace.mjs — tries film/pace.js on machines that are not there: how long a frame takes them,
 * by what is still asked of them. It fails when a quick one is given less, when a slow one loses pixels for
 * nothing, or when it does not come to rest.
 *
 *   node scripts/travelling-pace.mjs
 */
import { makePace } from '../travelling/film/pace.js';

/** Milliseconds: what stays, per pixel share, for the shadows; and a screen that shows `hz` a second (it waits for its turn). */
const MACHINES = [
  { name: 'quick', base: 4, fill: 4, shade: 3, hz: 60, wants: (s) => s.ratio === 1 && !s.thrift && s.shadows },
  { name: 'just enough', base: 14, fill: 6, shade: 8, hz: 60, wants: (s) => s.ratio === 1 && s.shadows },
  { name: 'shadows are too much', base: 14, fill: 8, shade: 14, hz: 120, wants: (s) => s.ratio === 1 && s.thrift && s.shadows },
  { name: 'few pixels a second', base: 6, fill: 60, shade: 8, hz: 60, wants: (s) => s.ratio < 1 && s.ratio > 0.4 },
  { name: 'hardly any pixels', base: 6, fill: 130, shade: 16, hz: 60, wants: (s) => s.ratio < 0.5 && !s.shadows },
  { name: 'slow at everything else', base: 60, fill: 4, shade: 12, hz: 60, wants: (s) => s.ratio === 1 && !s.shadows },
];
let bad = 0;
for (const { name, base, fill, shade, hz, wants } of MACHINES) {
  const pace = makePace();
  let is = { ratio: 1, thrift: false, shadows: true };
  const went = [];
  const costs = (n) => {
    const work = base + fill * is.ratio ** 2 + (is.shadows ? shade * (is.thrift ? n % 2 : 1) : 0) + 1.5 * Math.sin(n * 1.7);
    return (Math.ceil((work * hz) / 1000) * 1000) / hz;
  };
  const first = costs(1);
  let changed = 0;
  let sum = 0;
  for (let n = 0; n < 3000; n += 1) {
    const ms = costs(n);
    if (n >= 2900) sum += ms / 100;
    const next = pace(ms / 1000);
    if (next) {
      is = next;
      changed = n;
      went.push(`${next.ratio.toFixed(2)}${next.thrift ? ' thrift' : ''}${next.shadows ? '' : ' no shadows'}`);
    }
  }
  const good = wants(is) && changed < 1500;
  if (!good) bad += 1;
  console.log(`${good ? '✓' : '✗'} ${name.padEnd(24)} ${first.toFixed(0).padStart(3)} → ${sum.toFixed(0).padStart(3)} ms   ${went.join(' · ') || 'left alone'}`);
}
console.log(`[travelling-pace] ${MACHINES.length} machines, ${bad ? `${bad} of them badly served` : 'all of them well served'}`);
process.exitCode = bad ? 1 : 0;
