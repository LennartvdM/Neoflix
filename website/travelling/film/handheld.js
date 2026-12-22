/**
 * handheld.js — a camera somebody carries, instead of one on rails.
 *
 * Eyes and shoulders do not glide from A to B: they go there at once,
 * a little too far, and settle; and they are never quite still. All of it
 * is a plain function of time, so any moment can be drawn on its own.
 *
 *   jumps(t, [[at, value], …], { pace, loose })   goes from value to value like that
 *   steps(t, from, to, { every })                 walking: down on each foot, over to it
 *   sway(t, n)                                    the rest: breath, about -1..1 (no tremor: from a chair that is a jitter)
 */
import { clamp, seg } from './kit.js';

/** A spring let go at 0, on its way to 1: past it, and back. */
const spring = (t, pace, loose) => {
  if (t <= 0) return 0;
  const w = pace * Math.sqrt(1 - loose * loose);
  return 1 - Math.exp(-loose * pace * t) * (Math.cos(w * t) + ((loose * pace) / w) * Math.sin(w * t));
};

/** Values are numbers or arrays of them; the first is where it starts. */
export function jumps(t, list, { pace = 9, loose = 0.62 } = {}) {
  const many = Array.isArray(list[0][1]);
  const v = many ? [...list[0][1]] : [list[0][1]];
  for (let i = 1; i < list.length; i += 1) {
    const k = spring(t - list[i][0], list[i][2] ?? pace, loose);
    if (!k) continue;
    v.forEach((_, j) => {
      const [a, b] = many ? [list[i - 1][1][j], list[i][1][j]] : [list[i - 1][1], list[i][1]];
      v[j] += (b - a) * k;
    });
  }
  return many ? v : v[0];
}

/** `y` down on every foot, `x` and `roll` over to the one you stand on, `nod` the jolt of it. */
export function steps(t, from, to, { every = 0.46 } = {}) {
  const on = seg(t, from - 0.2, from + 0.3) * (1 - seg(t, to - 0.35, to + 0.15));
  const k = (t - from) / every;
  const land = ((k % 1) + 1) % 1; // since the last foot came down
  return {
    y: on * (-0.1 - 0.5 * Math.cos(2 * Math.PI * land)), // (round at the bottom too: a kink there is a jolt in every step)
    x: on * Math.sin(Math.PI * k),
    roll: on * Math.sin(Math.PI * k + 0.4),
    nod: -0.3 * on * Math.cos(2 * Math.PI * land + 0.9),
  };
}

const s = (t, n, f, p) => Math.sin(t * f + n * p);
export const sway = (t, n = 0) => 0.6 * s(t, n, 0.83, 1.7) + 0.32 * s(t, n, 1.71, 4.1) + 0.08 * s(t, n, 3.1, 2.3);
