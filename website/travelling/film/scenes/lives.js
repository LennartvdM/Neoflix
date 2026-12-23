/**
 * lives.js — what several people do once their piece is over, one thing at a
 * time: `improv` (improv.js) picks what, and here it says who does what in it.
 *
 *   const lives = lived(ACTS, { rest: { doc: { … }, one: { … } }, seed, pause })
 *     ACTS.name = [[shortest, longest], (r, T) => ({ doc: [rows], one: [rows], ends: { doc: { … } }, more: … })]
 *         rows as for `poses`, from second 0 to `T`; `r(j)` is chance, the same all through this one time.
 *         Everyone begins and ends as they rest (`ends`: but for this, which must look the same).
 *   const life = lives(t)       t: seconds since the piece was over
 *     life.is, n, k, lasts      as improv
 *     life.at.doc               how they are now
 *     life.busy.doc             0..1: in how far that is up to this (and not to where their eyes happen to go)
 *     life.more                 what else the act says
 *   lives.until(t)            everything that has begun by then, in order: { is, n, from, lasts, r }
 *     life.beat                 goes up when something begins or is over (the camera of a story scene does not follow it: `cam.holds`)
 */
import { mix, span } from '../kit.js';
import { poses } from '../acting.js';
import { improv } from '../improv.js';

/** Rows for so many steps from `from` to `to`, between seconds `a` and `b`: they go on evenly, and up and down on every foot. */
export const walks = (a, b, n, from, to, high = 0.05) => [
  [a, { ...from, y: 0 }],
  ...Array.from({ length: n }, (_, i) => [[mix(a, b, (i + 0.5) / n), { y: high }], [mix(a, b, (i + 1) / n), { y: 0 }]]).flat(),
  [b, to],
];

export function lived(acts, { rest, seed = 1, pause = [1.4, 3.8] }) {
  const pick = improv(Object.fromEntries(Object.entries(acts).map(([is, [lasts]]) => [is, lasts])), { seed, pause });
  const plans = new Map();
  const names = Object.keys(rest);
  const plan = (it) => {
    if (!plans.has(it.n)) {
      const made = acts[it.is][1](it.r, it.lasts);
      const go = {};
      for (const who of names) if (made[who]) go[who] = poses([[0, rest[who]], ...made[who], [it.lasts, { ...rest[who], ...made.ends?.[who] }]]);
      plans.set(it.n, { go, more: made.more });
    }
    return plans.get(it.n);
  };
  const row = [];
  let at = 0;
  const until = (t) => {
    // (Nothing lasts less than two seconds: every one of them is found.)
    for (; at <= t; at += 1) {
      const { is, n, k, lasts, r } = pick(at);
      if (is && row.at(-1)?.n !== n) row.push({ is, n, from: at - k, lasts, r });
    }
    return row.filter((o) => o.from <= t);
  };
  const lives = (t) => {
    const it = pick(Math.max(t, 0));
    const { go, more } = it.is ? plan(it) : { go: {} };
    const at = {};
    const busy = {};
    for (const who of names) {
      at[who] = go[who] ? { ...rest[who], ...go[who](it.k) } : rest[who];
      busy[who] = go[who] ? span(it.k, 0, 0.45, it.lasts - 0.45, it.lasts) : 0;
    }
    return { ...it, at, busy, more, beat: 2 * it.n + (it.is ? 1 : 0) };
  };
  lives.until = until;
  return lives;
}
