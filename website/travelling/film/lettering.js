/**
 * lettering.js: words written by hand, stroke by stroke, and where the pen is meanwhile.
 *
 * The owner, 2027-01-02: "The 2d white board animation is also perfect to add record reflect refine as chapter titles in between the animations. And with him
 * writing them quickly by hand to flex even more animation skill".
 *
 * Not a typeface: every letter is the way a marker goes, so the hand that holds it can go along (scenes/teach.js), and the line grows where it is (marker.js).
 *
 *   const word = lettered('Record', { x, y, s })   its foot on the left at `x`, `y`; an x is `s` high, a capital twice that
 *   word.at(p)                                     where the pen is, p from 0 to 1: [x, y]
 *   word.strokes                                   [{ points, from, till, under }]: in order, each written between `from` and `till` of that; `under`: the line under it
 *   word.wide
 */
import { clamp, mix } from './kit.js';

/** Every letter: how wide, and its strokes. An x goes from 0 to 1. */
const HAND = {
  R: [1.2, [[0.07, 2], [0.04, 1], [0, 0]], [[0, 1.9], [0.5, 2.05], [0.98, 1.8], [0.9, 1.3], [0.5, 1.05], [0.06, 1]], [[0.06, 1], [0.5, 0.58], [1.08, -0.02]]],
  e: [1.1, [[0.08, 0.53], [0.5, 0.58], [0.87, 0.66], [0.79, 0.94], [0.48, 1.04], [0.14, 0.8], [0.05, 0.42], [0.25, 0.08], [0.58, 0], [0.92, 0.17]]],
  c: [1.05, [[0.84, 0.84], [0.55, 1.03], [0.2, 0.85], [0.05, 0.48], [0.2, 0.12], [0.52, 0], [0.87, 0.17]]],
  o: [1.15, [[0.5, 1.03], [0.17, 0.85], [0.05, 0.48], [0.2, 0.1], [0.5, 0], [0.82, 0.15], [0.94, 0.52], [0.8, 0.88], [0.5, 1.03], [0.38, 1]]],
  r: [0.86, [[0.1, 1], [0.1, 0.5], [0.09, 0]], [[0.1, 0.55], [0.25, 0.88], [0.48, 1.03], [0.72, 0.95]]],
  d: [1.2, [[0.84, 0.82], [0.5, 1.03], [0.17, 0.85], [0.05, 0.48], [0.18, 0.1], [0.48, 0], [0.76, 0.15], [0.87, 0.42]], [[0.9, 2.05], [0.88, 1], [0.89, 0.25], [1.04, 0.01]]],
  f: [0.8, [[0.82, 1.86], [0.6, 2.05], [0.37, 1.88], [0.31, 1.4], [0.3, 0.6], [0.28, 0]], [[0.02, 1.02], [0.35, 1.05], [0.7, 1.1]]],
  l: [0.5, [[0.13, 2.05], [0.11, 1], [0.14, 0.2], [0.36, 0.01]]],
  t: [0.86, [[0.36, 1.62], [0.34, 0.8], [0.38, 0.18], [0.57, 0], [0.8, 0.1]], [[0.04, 1.04], [0.38, 1.06], [0.74, 1.11]]],
  i: [0.4, [[0.12, 1], [0.11, 0.5], [0.14, 0]], [[0.13, 1.42], [0.16, 1.45], [0.13, 1.47], [0.12, 1.42]]],
  n: [1.06, [[0.1, 1], [0.1, 0.5], [0.08, 0]], [[0.1, 0.55], [0.3, 0.92], [0.56, 1.03], [0.76, 0.82], [0.79, 0.4], [0.83, 0]]],
};
const FINE = 6; // so many points between two of those
const LIFTED = 0.35; // through the air it goes faster
const DASH = 0.5; // and the line under it is one stroke

/** Through all of `p`, and round. */
const smooth = (p) => {
  const at = (i) => p[clamp(i, 0, p.length - 1)];
  const row = [];
  for (let i = 0; i < p.length - 1; i += 1) for (let j = 0; j < FINE; j += 1) {
    const k = j / FINE;
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    row.push([0, 1].map((n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * k + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * k * k + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * k ** 3)));
  }
  return [...row, p[p.length - 1]];
};
const far = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

export function lettered(text, { x = 0, y = 0, s = 1 } = {}) {
  let to = 0;
  const strokes = [...text].flatMap((letter, i) => {
    const [wide, ...lines] = HAND[letter];
    const from = to;
    to += wide;
    // (Nobody writes along a ruler: a little up and down.)
    const up = 0.035 * Math.sin(i * 2.3 + text.length);
    return lines.map((line) => ({ points: smooth(line).map(([a, b]) => [x + s * (from + a + 0.06 * b), y + s * (b + up)]) }));
  });
  const wide = s * to;
  // From the right to the left: whoever writes is back where they began.
  strokes.push({ under: true, points: smooth([[to + 0.05, -0.34], [to * 0.66, -0.47], [to * 0.33, -0.45], [-0.1, -0.56]]).map(([a, b]) => [x + s * a, y + s * b]) });
  let [sum, last] = [0, null];
  strokes.forEach((o) => {
    o.first = sum;
    sum += last ? LIFTED * far(last, o.points[0]) : 0;
    o.from = sum;
    o.steps = o.points.slice(1).map((p, i) => far(o.points[i], p));
    o.long = o.steps.reduce((a, b) => a + b, 0);
    sum += o.long * (o.under ? DASH : 1);
    o.till = sum;
    last = o.points[o.points.length - 1];
  });
  strokes.forEach((o) => ['first', 'from', 'till'].forEach((key) => (o[key] /= sum)));
  return {
    strokes,
    wide,
    at(p_) {
      const p = clamp(p_);
      const i = Math.max(0, strokes.findIndex((o) => p <= o.till + 1e-9));
      const o = strokes[i];
      if (p < o.from) {
        const a = strokes[i - 1].points.at(-1);
        const k = (p - o.first) / (o.from - o.first);
        return [mix(a[0], o.points[0][0], k), mix(a[1], o.points[0][1], k)];
      }
      let left = ((p - o.from) / (o.till - o.from)) * o.long;
      for (let j = 0; j < o.steps.length; j += 1) {
        if (left <= o.steps[j]) return [0, 1].map((n) => mix(o.points[j][n], o.points[j + 1][n], o.steps[j] ? left / o.steps[j] : 1));
        left -= o.steps[j];
      }
      return o.points.at(-1);
    },
  };
}
