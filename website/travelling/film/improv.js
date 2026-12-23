/**
 * improv.js — for whoever goes on living after their piece is over.
 *
 * The owner, 2026-12-22: "The animations should keep doing their own thing,
 * not looping, but the character trying to see shouldn't give up, it can have
 * a randomised set of moves." So nobody has a loop. Everybody has a handful of
 * things they do, and does now this, now that: never the same twice in a row,
 * never as long, never quite in the same way, with a different pause between.
 *
 * And yet all of it is a plain function of time, as everything in the film:
 * what is drawn from is `rnd`, so the same second is the same picture, also
 * when a recording is run back.
 *
 *   const lives = improv({ peeks: [3, 4], jumps: [1.6, 2.4], … }, { seed: 7, pause: [0.5, 2] })
 *   const it = lives(t)         { is: 'peeks' | null, n, k, lasts, r }
 *   (`first`: what they are to begin with)
 *       is     what they do now; null in a pause
 *       n      the how-manieth thing it is; `k` seconds into it, of `lasts`
 *       r(j)   a number 0..1 that belongs to this one time: how high, which side, how often
 *   whole(it, up, down)         how much of it is on: 0 at both its ends, eased
 *   settles(t, { seed, every: [2, 5], takes: 0.6, many: 2 })
 *                               for what is held and then moves on (eyes, a head, a camera): numbers in -1..1
 *
 *   glances(t, of, { seed, every, takes })   looks at now this, now that of `of` (arrays of numbers), never twice the same
 *
 * The rule for anything that goes to and fro (scripts/travelling-motion.mjs
 * tells on whoever breaks it): one tempo, `sin(t * 3)`, and let how MUCH vary.
 * `sin(t * fast)` in which `fast` changes runs through a hundred turns in a
 * blink once `t` is large.
 */
import { clamp, ease, mix, rnd, seg } from './kit.js';

/** In `row`, going up: the last that is not past `t`. */
const find = (row, t) => {
  let [a, b] = [0, row.length - 1];
  while (a < b) {
    const m = (a + b + 1) >> 1;
    if (row[m].from <= t) a = m;
    else b = m - 1;
  }
  return a;
};

export function improv(moves, { seed = 1, pause = [0.5, 2], first = null } = {}) {
  const names = Object.keys(moves);
  const row = [];
  let bag = [];
  let end = 0;
  const more = () => {
    const n = row.length;
    const at = (j) => rnd(seed * 31.7 + n * 7.3 + j * 1.9);
    if (!n && first) bag = [first];
    if (!bag.length) {
      // Everything once, in another order; and not what was just done.
      bag = names.map((name, i) => [rnd(seed * 13.1 + n * 3.7 + i * 5.3), name]).sort((a, b) => a[0] - b[0]).map(([, name]) => name);
      if (bag.length > 1 && bag[0] === row[n - 1]?.is) bag.push(bag.shift());
    }
    const is = bag.shift();
    const rests = mix(...pause, at(100));
    const lasts = mix(...moves[is], at(101));
    row.push({ from: end, is, n, waits: rests, lasts, r: at });
    end += rests + lasts;
  };
  return (t) => {
    while (end <= t || !row.length) more();
    const it = row[find(row, t)];
    const k = t - it.from - it.waits;
    return { is: k >= 0 ? it.is : null, n: it.n, k: Math.max(k, 0), lasts: it.lasts, r: it.r };
  };
}
export const whole = ({ is, k, lasts }, up = 0.5, down = up, how = ease.sine) => (is ? Math.min(seg(k, 0, up, how), 1 - seg(k, lasts - down, lasts, how)) : 0);

const holds = new Map();
export function settles(t, { seed = 1, every = [2, 5], takes = 0.6, many = 1, how = ease.sine } = {}) {
  const key = `${seed} ${every}`;
  if (!holds.has(key)) holds.set(key, [{ from: -1e9 }, { from: mix(...every, rnd(seed)) }]);
  const row = holds.get(key);
  while (row.at(-1).from <= t) row.push({ from: row.at(-1).from + mix(...every, rnd(seed * 17.3 + row.length * 2.9)) });
  const n = find(row, t);
  const k = how(clamp((t - row[n].from) / takes));
  const to = (m, j) => (m < 1 ? 0 : 2 * rnd(seed * 5.9 + m * 3.3 + j * 11.1) - 1);
  return Array.from({ length: many }, (_, j) => mix(to(n - 1, j), to(n, j), k));
}

const seen = new Map();
export function glances(t, of, { seed = 1, every = [1.8, 5], takes = 0.55 } = {}) {
  const key = `${seed} ${every} ${of.length}`;
  if (!seen.has(key)) seen.set(key, [{ from: 0, i: 0 }]);
  const row = seen.get(key);
  while (row.at(-1).from <= t) {
    const r = (j) => rnd(seed * 19.7 + row.length * 4.1 + j * 6.7);
    row.push({ from: row.at(-1).from + mix(...every, r(0)), i: (row.at(-1).i + 1 + Math.floor(r(1) * (of.length - 1))) % of.length });
  }
  const n = find(row, t);
  const k = n ? ease.out(clamp((t - row[n].from) / takes)) : 1;
  return of[row[n].i].map((v, j) => mix(n ? of[row[n - 1].i][j] : v, v, k));
}
