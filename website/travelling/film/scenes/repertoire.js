/**
 * repertoire.js — what several people do together once their piece is over:
 * `improv.js` picks, this says how it is acted.
 *
 *   const lives = repertoire({ own: OWN, mate: MATE }, {
 *     nods: [[2.8, 3.6], (r, T) => ({ own: [[0.5, { turn: 1 }, 0.4], …], mate: […] })], …
 *   }, { seed: 3, pause: [2, 6] })
 *   const it = lives(t)      as improv: { is, n, k, … }, and `it.own`, `it.mate`: all of how they stand; `it.on`: 0 in a pause, 1 in an act
 *
 * A row is [second, what, takes, how]: from that second on it goes there, is
 * there after `takes`, and stays so. By the end everyone is back as they
 * were (a turn: by the shortest way, so who has turned once round is there).
 */
import { ease } from '../kit.js';
import { poses } from '../acting.js';
import { improv, whole } from '../improv.js';

const BACK = 0.65; // so long it takes them to stand as before
const ROUND = Math.PI * 2;
/** One act of `T` seconds from these rows, for who stands as `base`: a function of the seconds into it. */
export function acted(base, rows, T) {
  const keys = [[0, base]];
  const last = Object.fromEntries(Object.entries(base).map(([f, v]) => [f, [0, v]]));
  const go = (at, f, v, takes, how) => {
    const from = Math.max(at, last[f][0]);
    keys.push([from, { [f]: last[f][1] }], [from + takes, { [f]: v }, how]);
    last[f] = [from + takes, v];
  };
  for (const [at, what, takes = 0.45, how = ease.sine] of rows) for (const f in what) go(at, f, what[f], takes, how);
  for (const f in base) {
    const to = f === 'turn' ? base[f] + ROUND * Math.round((last[f][1] - base[f]) / ROUND) : base[f];
    if (last[f][0]) go(Math.max(T - BACK, last[f][0]), f, to, Math.max(T - Math.max(T - BACK, last[f][0]), 0.2), ease.sine);
  }
  return poses(keys);
}

export function repertoire(bases, moves, how) {
  const picks = improv(Object.fromEntries(Object.entries(moves).map(([is, [lasts]]) => [is, lasts])), how);
  const plans = new Map();
  return (t) => {
    const it = picks(Math.max(t, 0));
    if (!it.is) return { ...it, on: 0, ...bases };
    if (!plans.has(it.n)) {
      const rows = moves[it.is][1](it.r, it.lasts);
      plans.set(it.n, Object.entries(rows).map(([who, list]) => [who, acted(bases[who], list, it.lasts)]));
    }
    const o = { ...it, on: whole(it, 0.4, 0.5), ...bases };
    for (const [who, pose] of plans.get(it.n)) o[who] = pose(it.k);
    return o;
  };
}
