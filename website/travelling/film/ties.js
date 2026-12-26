/**
 * ties.js — how a cap is tied behind
 *
 * The owner, 2026-12-24, of the lecture theatre: "The cap strings shouldnt clip through the theater
 * seats", and everybody's tied in their own way. (First that was six bows, up to a gala bow and a hare: "i like
 * none or the boes i just lacked the word to expiress the different ties"; and of long loose ends: "you made it iconic
 * and it distracts and confuses, its more about showing its not just a reused asset", "too long".) So: two short thin strings and a
 * knot, and small differences. Whoever looks for it sees that no two are the same; nobody else sees anything.
 *
 * And they are drawn, flat (the owner, 2026-12-26: "What if the capstrings are sprites. That may even look better as the 3d models
 * lame from the side anyway"): as thin tubes they were an insect's legs from the side, one behind the other. Where they hang is in the
 * room, `position`: out from the knot, over the edge of a seat, down. How wide they are and how far apart is as the one who looks
 * sees it, `string` (outline.js): so there are always two, and a knot.
 *
 * On every cap in the film. Who wears one colour ties it one way (`tieOf`): the one we follow has the same in every scene.
 * Round the origin of a head that looks along +z, as `capGeometry` in kit.js. The knot is just above the back of a seat, and the ends go out over its edge and
 * hang down close behind it (`OVER`): in a hall the desk of the next row is right there. A seat is round (seat.js), so they
 * are free of it wherever the head turns.
 */
import * as THREE from 'three';
import { DRAWN } from './outline.js';

/** The knot: on the cap, above the seat's edge. */
const KNOT = [0, -0.14, -0.475];
/** How an end goes from there: out, over the edge, down. How far aside (times `aside`), how high, how far back; and half as wide as it is there. */
const OVER = [[0, 0, 0, 0.014], [0.36, -0.045, -0.03, 0.021], [0.7, -0.1, -0.05, 0.028], [1, -0.16, -0.06, 0.034]];
const STEPS = 7;
const ROUND = 14;

/**
 * `ends`: of each how far aside (left is less than 0), and how many times as far down. Every point has where it is, how far from
 * there it is drawn, and which way is out: that is where its line goes. Every triangle is there twice, from before and from
 * behind: the line is what one sees of the back (outline.js).
 */
const whole = (r, ...ends) => {
  const [position, normal, uv, string, index] = [[], [], [], [], []];
  const point = (y, z, x, up, out) => {
    position.push(KNOT[0], KNOT[1] + y, KNOT[2] + z);
    normal.push(0, 0.35, -0.94);
    uv.push(0, 0);
    string.push(x, up, DRAWN + (((out / Math.PI / 2) % 1) + 1) % 1 * 0.9);
    return position.length / 3 - 1;
  };
  const face = (a, b, c) => index.push(a, b, c, a, c, b);
  for (const [aside, more] of ends) {
    const line = new THREE.CatmullRomCurve3(OVER.map(([x, y, z]) => new THREE.Vector3(x, y * more, z)));
    const wide = (k) => {
      const at = Math.min(Math.floor(k * 3), 2);
      return THREE.MathUtils.lerp(OVER[at][3], OVER[at + 1][3], k * 3 - at);
    };
    let last = null;
    for (let i = 0; i <= STEPS; i += 1) {
      const p = line.getPoint(i / STEPS);
      const way = line.getTangent(i / STEPS);
      const to = Math.atan2(way.y, way.x * aside);
      const [nx, ny] = [-Math.sin(to), Math.cos(to)];
      const w = wide(i / STEPS);
      const [a, b] = [1, -1].map((s) => point(p.y, p.z, p.x * aside + nx * w * s, ny * w * s, to + (s * Math.PI) / 2));
      if (last) {
        face(last[0], last[1], a);
        face(last[1], b, a);
      }
      last = [a, b];
      if (i === STEPS) face(a, b, point(p.y, p.z, p.x * aside + Math.cos(to) * w * 0.35, Math.sin(to) * w * 0.35, to)); // (a soft end)
    }
  }
  const mid = point(0, -0.004, 0, 0, 0);
  const rim = Array.from({ length: ROUND }, (_, i) => {
    const a = (i / ROUND) * Math.PI * 2;
    return point(0, -0.004, Math.cos(a) * r * 1.15, Math.sin(a) * r * 0.9, a);
  });
  rim.forEach((at, i) => face(mid, at, rim[(i + 1) % ROUND]));
  const geo = new THREE.BufferGeometry();
  for (const [name, all, size] of [['position', position, 3], ['normal', normal, 3], ['uv', uv, 2], ['string', string, 3]]) geo.setAttribute(name, new THREE.Float32BufferAttribute(all, size));
  return geo.setIndex(index);
};

/** Every way of tying it there is. */
export const TIES = [
  () => whole(0.047, [-0.075, 1], [0.085, 0.9]),
  () => whole(0.047, [-0.055, 1.2], [0.095, 0.85]),
  () => whole(0.05, [-0.1, 0.8], [0.06, 1.1]),
  () => whole(0.045, [-0.045, 1.1], [0.11, 0.95]),
  () => whole(0.05, [-0.11, 0.95], [0.095, 0.8]),
  () => whole(0.047, [-0.09, 1.1], [0.05, 0.75]),
];
/** Which of them belongs to whoever wears this colour: the five one sees most (ROLE and the deeper teal, kit.js) all differ. */
const worn = new THREE.Color();
export const tieOf = (tone) => {
  worn.set(tone);
  return Math.round((worn.r * 31 + worn.g * 17 + worn.b * 7) * 11) % TIES.length;
};
