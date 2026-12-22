/**
 * carry.js — the recording as a thing with a weight (the owner,
 * 2026-12-22: "It'd be cool if the doctor phsycially carries a large
 * screen, and that screen still shows the recording as the screen moves
 * through being carried").
 *
 * It is the hero, thin; what is on it is hung there by headcam.js,
 * wherever it goes. Carried it is over their head, exactly where the
 * thought was that nobody else could see.
 *
 *   overhead(one, { tilt, dip })   the screen on the hands of `one` ({ x, y, z, turn })
 *   placed(how)                    the same words for a screen that stands somewhere
 *   blend(a, b, k)                 from the one to the other
 *   grips(one, screen, wide)       where their hands are, for `who.put`
 *   strides(t, from, to)           walking with it: how it goes up and down and over
 */
import { mix } from './kit.js';
import { BOX, SCREEN_DEEP } from './hero.js';
import { steps, sway } from './handheld.js';
import { reach } from './thinker.js';

export const CARRIED = 0.9; // how large it is then
const ABOVE = 1.7; // its lower edge, over the floor they walk on
const FLAT = { deep: SCREEN_DEEP, box: 1, tone: 1, doing: 0, hands: 0, lid: 0, rec: 0, glass: 0, light: 0 };

/** The hero for a screen whose own middle is at x, y, z. */
export function placed({ x, y, z, rx = 0, ry = 0, rz = 0, s }) {
  const off = (BOX.d / 2) * (1 - SCREEN_DEEP) * s;
  return { ...FLAT, x: x - Math.sin(ry) * off, y: y + Math.sin(rx) * Math.cos(ry) * off, z: z - Math.cos(rx) * Math.cos(ry) * off, rx, ry, rz, s };
}
export const overhead = ({ x, y = 0, z }, { tilt = 0, dip = 0, s = CARRIED } = {}) => ({ x, y: y + ABOVE + (BOX.h * s) / 2, z, rx: dip, ry: 0, rz: tilt, s });
export function blend(a, b, k) {
  const o = {};
  for (const f of ['x', 'y', 'z', 'rx', 'ry', 'rz', 's']) o[f] = mix(a[f] ?? 0, b[f] ?? 0, k);
  return o;
}
/** Two hands under it, or `up` of the way up its sides. */
export function grips(one, { x, y, z, rz = 0, s }, up = 0) {
  const [c, n] = [Math.cos(rz), Math.sin(rz)];
  const at = (side) => {
    const [px, py] = [side * mix(0.8, (BOX.w / 2) * s, up), mix(-1, -0.25, up) * (BOX.h / 2) * s];
    return reach(one, [x + px * c - py * n, y + px * n + py * c, z + 0.06]);
  };
  // Which hand is which: whoever has turned their back has them the other way round.
  const [l, r] = Math.cos(one.turn ?? 0) >= -0.01 ? [at(-1), at(1)] : [at(1), at(-1)];
  return { lx: l[0], ly: l[1], lz: l[2], rx: r[0], ry: r[1], rz: r[2] };
}
export function strides(t, from, to, clock) {
  const f = steps(t, from, to, { every: 0.44 });
  const late = steps(t - 0.09, from, to, { every: 0.44 }); // what is up there comes a moment after
  return {
    y: Math.max(f.y, -0.2) * 0.075,
    roll: f.roll * 0.035,
    tilt: -late.roll * 0.03 + sway(clock, 3) * 0.018,
    lift: Math.max(late.y, -0.2) * 0.075,
  };
}
