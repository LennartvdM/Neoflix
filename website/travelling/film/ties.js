/**
 * ties.js — how a cap is tied behind
 *
 * The owner, 2026-12-24, of the lecture theatre: "The cap strings shouldnt clip through the theater
 * seats", and everybody's tied in their own way. (First that was six bows, up to a gala bow and a hare: "i like
 * none or the boes i just lacked the word to expiress the different ties"; and of long loose ends: "you made it iconic
 * and it distracts and confuses, its more about showing its not just a reused asset", "too long".) So: two short thin strings and a
 * knot, and small differences. Whoever looks for it sees that no two are the same; nobody else sees anything.
 *
 * On every cap in the film. Who wears one colour ties it one way (`tieOf`): the one we follow has the same in every scene.
 * Round the origin of a head that looks along +z, as `capGeometry` in kit.js. The knot is just above the back of a seat, and the ends go out over its edge and
 * hang down close behind it (`OVER`): in a hall the desk of the next row is right there. A seat is round (seat.js), so they
 * are free of it wherever the head turns.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { string } from './outline.js';

/** The knot: on the cap, above the seat's edge. */
const KNOT = [0, -0.14, -0.44];
/** How an end goes from there: out, over the edge, down. How far aside (times `aside`), how high, how far back. */
const OVER = [[0, 0, 0], [0.35, -0.006, -0.042], [0.7, -0.05, -0.082], [1, -0.14, -0.1]];
const THICK = 0.021;

const at = (g, x = 0, y = 0, z = 0) => g.translate(KNOT[0] + x, KNOT[1] + y, KNOT[2] + z);
const knot = (r = 0.04, y = 0) => at(new THREE.SphereGeometry(r, 12, 8).scale(1.15, 0.9, 0.9), 0, y);
/** An end: over the edge and down, so far `aside` (left is less than 0), `more` times as far down. */
const end = (aside, more = 1) => {
  const line = new THREE.CatmullRomCurve3(OVER.map(([x, y, z], i) => new THREE.Vector3(aside * x, y * more, z)));
  const tip = line.getPoint(1);
  return [at(new THREE.TubeGeometry(line, 14, THICK, 7)), at(new THREE.SphereGeometry(THICK, 8, 6), tip.x, tip.y, tip.z)];
};
const whole = (...parts) => string(mergeGeometries(parts.flat()));

/** Every way of tying it there is. */
export const TIES = [
  () => whole(knot(), end(-0.07), end(0.08, 0.9)),
  () => whole(knot(), end(-0.05, 1.3), end(0.09, 0.85)),
  () => whole(knot(0.044), end(-0.1, 0.8), end(0.05, 1.15)),
  () => whole(knot(0.038), end(-0.03, 1.1), end(0.12, 0.95)),
  () => whole(knot(0.044), end(-0.12, 0.95), end(0.1, 0.8)),
  () => whole(knot(0.04), end(-0.09, 1.1), end(0.03, 0.75)),
];
/** Which of them belongs to whoever wears this colour: the five one sees most (ROLE and the deeper teal, kit.js) all differ. */
const worn = new THREE.Color();
export const tieOf = (tone) => {
  worn.set(tone);
  return Math.round((worn.r * 31 + worn.g * 17 + worn.b * 7) * 11) % TIES.length;
};
