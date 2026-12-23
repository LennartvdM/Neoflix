/**
 * life.js — for who only stands there, and for what is told more than once.
 * On top of improv.js, for the scenes in which the words have to stay true to
 * what is shown: there nobody does anything large, but nobody is a statue.
 *
 *   const film = reel((n, r) => [[from, to, rests], …], { seed })
 *   const { p, n, r, rest, k, beat } = film(t)
 *       A piece of so many seconds, played in parts: `from` … `to`, and then it
 *       stays at `to` for `rests` seconds. `n`: the how-manieth time; `r(j)` chance
 *       that belongs to it. So it is told again, but never on the beat, and in
 *       between there is time to look at it. `rest`: 0..1, how much it rests;
 *       `k`: for how long; `beat`: for the camera, goes up with each part.
 *
 *   const s = life(t, seed, { at: [[look, down], …], pause })
 *       Someone's small things, on their own time: `look`, `down` (looking at now
 *       this, now that of `at`), `lean`, `roll`, `tall`, and `l`, `r`: where
 *       their hands go, for `hold` (acting.js). None of it is ever large.
 */
import { clamp, ease, mix, rnd, seg } from './kit.js';
import { hold } from './acting.js';
import { glances, improv, settles, whole } from './improv.js';

export function reel(plan, { seed = 1 } = {}) {
  const row = [];
  let end = 0;
  let turn = 0;
  const more = () => {
    const n = turn;
    const r = (j) => rnd(seed * 23.3 + n * 8.7 + j * 2.3);
    for (const [from, to, rests = 0] of plan(n, r)) {
      row.push({ at: end, from, to, rests, n, r });
      end += to - from + rests;
    }
    turn += 1;
  };
  return (t) => {
    while (end <= t || !row.length) more();
    let [a, b] = [0, row.length - 1];
    while (a < b) {
      const m = (a + b + 1) >> 1;
      if (row[m].at <= t) a = m;
      else b = m - 1;
    }
    const { at, from, to, rests, n, r } = row[a];
    const k = t - at - (to - from);
    const eased = Math.min(0.9, rests / 2);
    return { p: k < 0 ? from + t - at : to, n, r, k: Math.max(k, 0), rests, rest: k > 0 ? Math.min(seg(k, 0, eased), 1 - seg(k, rests - eased, rests)) : 0, beat: a };
  };
}

const SMALL = {
  shifts: [1.8, 3.2], // onto the other foot
  sighs: [1.9, 2.6],
  clasps: [3, 6.5], // one hand in the other
  chin: [2.6, 4.6],
  scratches: [1.7, 2.3],
  toes: [1.3, 1.9],
  behind: [4, 8], // hands on the back
};
const own = new Map();
export function life(t, seed, { at = [[0, 0]], pause = [3, 9], every = [2, 5.5] } = {}) {
  if (!own.has(seed)) own.set(seed, improv(SMALL, { seed: seed * 1.7 + 3, pause }));
  const it = own.get(seed)(Math.max(t, 0));
  const w = whole(it, 0.55, 0.6);
  const is = (name) => (it.is === name ? w : 0);
  const [look, down] = at.length > 1 ? glances(Math.max(t, 0), at, { seed: seed + 50, every }) : at[0];
  const [stands] = settles(Math.max(t, 0), { seed: seed + 90, every: [4, 9], takes: 0.9 });
  const side = it.r(1) < 0.5 ? -1 : 1;
  const sigh = it.is === 'sighs' ? Math.min(seg(it.k, 0, 0.8), 1 - seg(it.k, 0.9, 1.3)) - 0.8 * Math.min(seg(it.k, 1.0, 1.4), 1 - seg(it.k, it.lasts - 0.5, it.lasts)) : 0;
  const both = (x) => {
    const mine = x === side;
    return [
      [is('clasps'), [x * 0.075, 0.6 + 0.02 * (x > 0 ? 1 : 0), 0.42]],
      [is('behind'), [x * 0.08, 0.5 + 0.03 * x, -0.4]],
      [mine ? is('chin') : 0, [x * 0.1, 0.92, 0.4]],
      [mine ? is('scratches') : 0, [x * 0.33, 1.38 + 0.028 * Math.sin(it.k * 8), 0.05]],
      [mine ? 0 : is('chin'), [x * 0.16, 0.68, 0.38]],
    ];
  };
  return { look, down: down + 0.12 * is('chin') + 0.25 * Math.max(-sigh, 0), lean: 0.06 * is('chin'), roll: 0.022 * stands + 0.03 * side * is('shifts'), tall: 1 + 0.025 * sigh + 0.045 * is('toes'), l: both(-1), r: both(1) };
}
/** Two hands `l`, `r` (x, y, z) with someone's life on top of them, as far as `k`. */
export const idly = (l, r, s, k = 1) => [hold(l, s.l.map(([a, to]) => [a * k, to])), hold(r, s.r.map(([a, to]) => [a * k, to]))];

/**
 * Not in the next answer: then on foot, and not into the floor. Call it when
 * `p` stands as it should; `gone` is how far off it is, 0 here … 1 out of the
 * window, on `side` (-1 left, 1 right). `back`: it is on its way in.
 */
export function onFoot(p, gone, side, back = false, far = side < 0 ? 6.9 : 8.2) {
  p.visible = p.visible && gone < 0.999;
  if (gone <= 0 || !p.visible) return p;
  const k = seg(gone, 0, 0.3, ease.sine);
  const to = (back ? -side : side) * (Math.PI / 2);
  const y = p.rotation.y;
  p.rotation.y = mix(y, to + Math.PI * 2 * Math.round((y - to) / (Math.PI * 2)), k);
  p.position.x += side * far * gone ** 1.5; // (as far for each: two who go together stay as far apart)
  p.rotation.x += 0.05 * k;
  p.rotation.z = mix(p.rotation.z, 0.045 * Math.sin(p.position.x * 1.9), k);
  p.scale.multiplyScalar(Math.min((1 - gone) * 14, 1));
  return p;
}
/** How far off, for who belongs to unit `n` alone (or to `n` as a test): from what a scene is given, and `t0`, when they may set off on the way there; `late` for coming, `after` for going. */
export const offstage = ({ t, entered, unit, prev, since }, n, { t0 = 0, takes = 2.6, late = 0, after = late } = {}) => {
  const is = typeof n === 'function' ? n : (u) => u === n;
  const [now, was] = [is(unit), prev === null ? is(unit) : is(prev)];
  const changes = now === was ? (now ? 0 : 1) : now ? 1 - clamp((since - late) / takes) : clamp((since - after) / takes);
  if (!now && !was) return [1, false];
  const comes = 1 - clamp((t - t0 - late) / takes); // on the way here
  const again = t - entered > 0.5 ? 1 - clamp((entered - 0.2 - late) / takes) : 0; // or back here, from the other side
  const off = Math.max(changes, comes, again);
  return [off, off > 0 && (now || off > changes)];
};
