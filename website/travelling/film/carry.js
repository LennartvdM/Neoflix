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
 *   screenOf(film, n)              another such screen, with recording `n` on it (headcam.js: ask for it with `need[n]`)
 *                                  (0: the one that is on; then `.follow()` every frame)
 *   plays(film, lens, group, now, …) the recording comes on in the box, which becomes a screen; or is on already
 *   strides(t, from, to)           walking with it: how it goes up and down and over
 */
import * as THREE from 'three';
import { clamp, clay, ease, mix, rim, seg, slab } from './kit.js';
import { OPEN, SCREEN } from './headcam.js';
import { BOX, SCREEN_DEEP } from './hero.js';
import { steps, sway } from './handheld.js';
import { reach } from './thinker.js';

export const CARRIED = 0.9; // how large it is then
const ABOVE = 1.56; // its lower edge, over the floor they walk on
export const FLAT = { deep: SCREEN_DEEP, box: 1, tone: 1, doing: 0, hands: 0, lid: 0, rec: 0, glass: 0, light: 0 };

export function screenOf(film, n) {
  const g = new THREE.Group();
  const white = clay('#eef3fb');
  const back = slab(BOX.w - 0.02, BOX.h - 0.02, 0.07, white, { r: 0.3 });
  back.position.z = BOX.d / 2 - BOX.d * SCREEN_DEEP + 0.04;
  const edge = rim(BOX.w, BOX.h, BOX.d, 0.11, white, { r: 0.3 });
  edge.scale.z = SCREEN_DEEP;
  edge.position.z = (BOX.d / 2) * (1 - SCREEN_DEEP);
  const pane = film.panes[n].clone();
  pane.scale.set(SCREEN.w / OPEN.s, SCREEN.h / OPEN.s, 1);
  pane.position.z = SCREEN.z / OPEN.s;
  // The first recording is a picture as large as the window (headcam.js): what of it is screen is cut out there.
  g.follow = () => {
    if (n) return g;
    pane.scale.copy(film.panes[0].scale).multiplyScalar(1 / OPEN.s).setZ(1);
    pane.position.x = film.panes[0].position.x / OPEN.s;
    pane.position.y = film.panes[0].position.y / OPEN.s;
    return g;
  };
  return g.add(edge, back, pane);
}
/**
 * For a scene in which the hero is a screen: gives what the hero is like now.
 * The picture comes on in the box, and behind it the box becomes thin. Where
 * it was on already it simply stays on. `how`: as for `film.show`; `stand`: it stands on its wheels (stand.js).
 */
/** Leiden adds the monitor to the picture (`recorded`); from there on it is in it. */
export const monitored = (unit, prev = null, since = 9) => mix(prev === 0 ? 1 : 0, unit === 0 ? 1 : 0, prev == null ? 1 : seg(since, 0.2, 1.0, ease.sine));
const SHOWS = [0.15, 1.0];
export function plays(film, lens, group, { t, entered, out, left, clock, unit, prev = null, since = 9 }, { stand = 0, ...how } = {}) {
  const came = left ? 0 : film.take(group);
  const was = t - entered < 0.01 && !left ? 1 - came : 0;
  const pic = Math.max(seg(t, ...SHOWS), was);
  const flat = Math.max(seg(t, SHOWS[1], SHOWS[1] + 0.7), was);
  const melt = Math.max(1 - pic, t - entered > 0.5 ? came * (1 - seg(entered, 0.3, 0.9)) : 0, clamp(out * 3));
  lens.on = film.holds(group) && melt < 0.995;
  if (film.holds(group)) {
    // On pause it stands still, too.
    if (!left && how.stops > 0.5) film.at(film.time().t, film.time().clock, clock);
    else if (!left) film.on(clock);
    film.show({ melt, lit: 0, monitor: monitored(unit, prev, since), ...how });
  }
  return { deep: mix(1, SCREEN_DEEP, flat), doing: 1 - flat, hands: 1 - Math.max(seg(t, 0, 0.4), was), glass: 1 - flat, light: 0.5 * (1 - flat), stand: stand * Math.max(seg(t, 0.8, 1.7), was) };
}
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
  // While they turn round the two change places, one before the other: never at once.
  const k = clamp((Math.cos(one.turn ?? 0) + 0.6) / 0.58);
  const [a, b, fore] = [at(-1), at(1), 0.14 * Math.sin(Math.PI * k)];
  const l = b.map((v, i) => mix(v, a[i], k) + (i === 2 ? fore : 0));
  const r = a.map((v, i) => mix(v, b[i], k) - (i === 2 ? fore : 0));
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
