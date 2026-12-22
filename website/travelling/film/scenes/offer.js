/**
 * An idea: "The next best thing is simple. 'Would you wear this?'"
 *
 * (The owner, 2026-12-22: "the story needs one beat where he puts it on his
 * head. That's the most important step"; and: "it shouldn't be found, the
 * character that can't see the operation at the start is the one who offers
 * it".)
 *
 * JOURNEY. Nobody goes anywhere. What the three had heard, out of focus,
 * dissolves, and the one who is good at it lets their head hang. And over the
 * pale one comes a thought of their own, small and quite sharp: a camera. That
 * one can be had: they jump, and pluck it out of their thought with both hands
 * (in `beside` the other jumped for theirs, and couldn't). A wipe over the
 * lens, and they bring it.
 * PLACE, in seconds after arriving.
 * 0 to 4. They hold it out. Me? The other two: yes, you. A finger on it, as if
 * it were hot. Then both hands; and the pale one still has it, too, for a
 * moment.
 * 4 to 8. It is turned the right way round, goes up over the head and comes
 * down on it; two hands press, a wiggle, it sits. They let go of it, carefully.
 * Nothing. Then all of the thought goes in behind it, and its light goes on.
 * 8 to 13. What does it do? Their own hands, before the lens. It goes where
 * they look. They look at the pale one, who was just coming to see it from
 * close by, and stands up straight at once, and sees to their cap; at the
 * other two: the same. At us.
 * AND ON IT GOES (`ACTS`), one thing at a time. A hand before the lens, to and
 * fro, and the head goes along; the two on the right have their picture taken,
 * and one of them would rather not; the pale one comes to put it straight, by
 * a hair; the one who wears it would like to see it, but it is on their own
 * forehead; and they are ready to go: come along?
 * Behind them someone puts theirs on in the same seconds: a doctor in Leiden,
 * in the film's own footage (broll.js).
 */
import * as THREE from 'three';
import { clamp, ease, grow, mix, seg, span, v3 } from '../kit.js';
import { grasp, hold, poses } from '../acting.js';
import { broll } from '../broll.js';
import { BESIDE, company } from '../company.js';
import { SCREEN_DEEP } from '../hero.js';
import { jumps } from '../handheld.js';
import { glances, settles } from '../improv.js';
import { BROW, headset, notion, thinker } from '../thinker.js';
import { MIDDLE } from './beside.js';
import { lived, walks } from './lives.js';
import { EASY, from, onHead, since, stretched, toward } from './troupe.js';

const JOURNEY = 4.4;
const DONE = 13;
/** In seconds from the place (the first two are before it): out of the thought; held out; a hand on it, it is theirs, it goes up, it is on, its light. */
const [PLUCK, OUT_AT] = [2.12 - JOURNEY, 0.05];
const [TAKES, THEIRS, UP, ON, LIT] = [3.7, 4.16, 4.95, 5.85, 7.85];
/** Where the pale one brings it to, and where they stand once it is on. */
const BEFORE = { x: -1.24, z: 0.66, turn: 1.75 };
const ASIDE = { x: -1.72, z: 1.0, turn: 1.45 };
const OUT = v3(-0.6, 0.96, 0.72);
/** The footage: over the shoulders of who stands before it; and which second of it is on when we arrive. */
const REAL = { x: 2.4, y: 2.85, z: -2.6, from: -2.3 };
const BIG = 1.7; // it is small, and it is what this is about
const SIDE = 0.125; // from its middle to its side, where a hand has it
const CLOUD = { x: -2.1, y: 2.5, z: 1.0, s: 0.42 };
const { out: quick, in: falls } = ease;

const doctor = poses([
  [-4.4, { turn: 0, look: 0, down: 0, tilt: 0, tall: 1, lean: 0, roll: 0, y: 0 }],
  // It was no use.
  [-4.1, { tall: 1.03, lean: -0.1 }], [-3.4, { tall: 0.91, lean: 0.4, down: 0.85 }], [-2.2, { tall: 0.93, lean: 0.35 }], [-1.0, { tall: 0.91, lean: 0.4 }], [0.3, { tall: 0.92, lean: 0.38, down: 0.85, turn: 0, look: 0 }],
  // Oh. What is that?
  [0.55, { tall: 1.1, lean: -0.4, down: 0.1, turn: -0.35, look: -0.45 }, quick], [0.9, { tall: 1, lean: 0.05, turn: -0.75, look: -0.3, down: 0.4 }], [1.2, { down: 0.4 }],
  // Me?
  [1.42, { down: -0.05, look: -0.4 }, quick], [1.6, { tall: 0.98 }], [1.78, { tall: 1.06, lean: -0.3 }, quick], [2.0, { tall: 1.05, lean: -0.25, turn: -0.75, look: -0.4 }],
  [2.25, { turn: 0.1, look: 0.95, tall: 1, lean: 0, down: 0 }], [2.72, { turn: 0.1, look: 0.95 }],
  // A finger on it. Oh!
  [3.0, { turn: -0.8, look: -0.3, down: 0.4, lean: 0.2, tall: 0.95 }], [3.22, { lean: 0.25 }], [3.36, { lean: -0.35, tall: 1.07, down: 0.2 }, quick], [3.5, { lean: -0.3 }],
  // Well then. It doesn't come at once.
  [TAKES, { lean: 0.12, tall: 0.97, down: 0.35 }], [3.98, { lean: -0.15, tall: 1.02 }], [THEIRS, { lean: -0.3 }], [4.28, { lean: -0.5, tall: 1.06, turn: -0.7 }, quick],
  [4.62, { turn: -0.05, look: 0, down: 0.65, lean: 0.15, tall: 1 }], [4.8, { down: 0.65 }],
  // Up, and on.
  [UP, { tall: 0.82, lean: 0.25, down: 0.3 }], [5.27, { tall: 1.17, lean: -0.2, down: -0.45, y: 0.03 }, quick], [5.42, { tall: 1.15, y: 0.03, down: -0.4 }], [5.75, { tall: 0.96, down: 0.3, lean: 0.1, y: 0 }, falls],
  [ON, { tall: 0.84, down: 0.3 }, quick], [6.1, { tall: 0.86, down: 0.28, look: 0 }], [6.2, { look: -0.24 }], [6.34, { look: 0.24 }], [6.48, { look: -0.16 }], [6.6, { look: 0, tall: 1, down: 0.05, lean: 0, turn: -0.05 }],
  // Nothing.
  [7.12, { tall: 1, turn: 0 }],
  // And in it goes.
  [7.32, { tall: 1.1, lean: -0.25, down: -0.15 }], [7.72, { tall: 0.83, lean: 0.15, down: 0.15 }, falls], [7.92, { tall: 1.13, lean: -0.15, down: -0.1 }, quick], [8.2, { tall: 0.99, lean: 0, down: 0 }],
  // Hands. Look at that.
  [8.5, { down: 0.35, tall: 1 }], [8.75, { look: -0.12, tilt: 0.14 }], [9.1, { look: 0.12, tilt: -0.14 }], [9.4, { look: 0, tilt: 0, down: 0.3, turn: 0 }],
  // And you. And you two. And you.
  [9.68, { turn: -0.5, look: -0.6, down: 0, lean: 0.1 }, quick], [10.5, { turn: -0.5, look: -0.6 }], [10.85, { turn: 0.45, look: 0.65 }, ease.io], [11.7, { turn: 0.45, look: 0.65 }], [12.1, { turn: 0, look: 0, lean: 0 }], [12.3, { down: 0 }], [12.45, { down: 0.18 }], [12.65, { down: 0 }],
]);
const pale = poses([
  [-4.4, { ...BESIDE[0], tone: undefined, tall: 1, lean: 0.1, look: 0, down: 0.1, y: 0, tilt: 0, roll: 0 }],
  // But …
  [-3.65, { tilt: 0.25 }], [-3.5, { tall: 0.92, lean: 0.25 }], [-3.32, { tall: 1.16, lean: -0.35, down: -0.55, tilt: 0 }, quick], [-3.0, { tall: 1.04, lean: -0.2, down: -0.7, look: 0.2 }],
  [-2.8, { down: -0.65 }],
  // They want it, and they can have it.
  [-2.5, { tall: 0.74, lean: 0.25, down: -0.35, look: 0.1 }], [PLUCK, { y: 0.44, tall: 1.2, lean: 0, down: -0.75, x: -2.34 }, quick], [PLUCK + 0.08, { y: 0.44, tall: 1.17 }], [PLUCK + 0.3, { y: 0, tall: 1.06, down: 0.1 }, falls],
  [PLUCK + 0.39, { tall: 0.74, lean: 0.35, down: 0.5, look: 0 }, quick], [PLUCK + 0.68, { tall: 1.03, lean: 0.1, down: 0.5 }], [-1.2, { tall: 1, x: -2.34, z: BESIDE[0].z, turn: BESIDE[0].turn, down: 0.45 }],
  // Quick, before they go.
  [-1.05, { tall: 0.9, lean: 0.35, down: 0 }], [-0.8, { tall: 1.05 }], [-0.25, { x: BEFORE.x, z: BEFORE.z, turn: BEFORE.turn, lean: 0.3, tall: 1.02 }, ease.sine],
  // Here.
  [-0.1, { tall: 0.88, lean: -0.15, down: 0.2 }], [0.12, { tall: 1.06, lean: 0.5, down: 0.3 }, quick], [0.5, { tall: 1.03, lean: 0.45, down: 0 }], [1.45, { tall: 1.03, lean: 0.45, down: -0.05 }],
  // You.
  [1.9, { down: 0 }], [2.02, { down: 0.35, lean: 0.5 }], [2.16, { down: -0.05 }], [2.28, { down: 0.35 }], [2.42, { down: 0, lean: 0.45 }], [3.22, { down: 0.1 }],
  [3.38, { tall: 1.08, lean: 0.3 }, quick], [TAKES, { tall: 1.02, lean: 0.45 }], [3.92, { lean: 0.6, tall: 0.98 }], [4.02, { lean: 0.42 }], [THEIRS, { lean: 0.55 }], [4.3, { lean: -0.35, tall: 1.06 }, quick], [4.7, { lean: 0.1, tall: 1, x: BEFORE.x, z: BEFORE.z, turn: BEFORE.turn }],
  // Room, please; and with them, all the way.
  [5.27, { tall: 1.1, down: -0.35, lean: 0 }], [5.42, { x: ASIDE.x, z: ASIDE.z, turn: ASIDE.turn, tall: 1.1 }], [ON, { tall: 0.9, down: 0.05 }, falls], [6.5, { tall: 1 }],
  [7.2, { lean: 0.1 }], [7.7, { lean: 0.35 }],
  // Yes!
  [LIT + 0.05, { tall: 0.82, lean: 0.1 }], [LIT + 0.27, { y: 0.3, tall: 1.16, lean: -0.05 }, quick], [LIT + 0.5, { y: 0, tall: 1.05 }, falls], [LIT + 0.58, { tall: 0.82 }, quick], [LIT + 0.85, { tall: 1.02 }], [8.8, { x: ASIDE.x, z: ASIDE.z }],
  // From close by … oh. Is it on?
  [9.45, { x: ASIDE.x + 0.28, lean: 0.95, tall: 1.03, turn: ASIDE.turn }], [9.72, { lean: 0.95 }], [9.9, { x: ASIDE.x + 0.12, lean: -0.4, tall: 1.17, down: -0.1, turn: 1.1 }, quick], [10.6, { lean: -0.35, tall: 1.15, turn: 1.1 }], [11.1, { x: ASIDE.x, lean: 0.1, tall: 1, down: 0, turn: ASIDE.turn }],
]);
/** The other two: they say yes, and they come to see it. */
const NEAR = 0.35;
const others = [1, 2].map((i) => {
  const d = i * 0.07; // never quite at the same time
  return poses([
    [-4.4, { near: 0, tall: 1, lean: 0.1, down: 0.1, tilt: 0, roll: 0, y: 0 }], [0.2 + d, { down: 0 }],
    [2.1 + d, { down: 0, tall: 1 }], [2.24 + d, { down: 0.4, tall: 0.95 }], [2.4 + d, { down: -0.05, tall: 1.03 }], [2.54 + d, { down: 0.4, tall: 0.95 }], [2.75 + d, { down: 0, tall: 1 }],
    [4.9, { tall: 0.97 }], [5.3 + d, { tall: 1.06, down: -0.25 }], [5.95 + d, { tall: 0.94, down: 0.05 }, falls], [6.5, { tall: 1, down: 0 }],
    [LIT + 0.5 + d, { near: 0, lean: 0.1 }], [8.9 + d * 3, { near: 1, lean: 0.45 }], [10.85 + d, { near: 1, lean: 0.55 }],
    [11.02 + d, { tall: 1.15, lean: -0.35, roll: i === 1 ? -0.07 : 0.09 }, quick], [11.75, { tall: 1.13, lean: -0.3, roll: i === 1 ? -0.07 : 0.09 }], [12.3 + d, { tall: 1, lean: 0.25, roll: 0 }],
  ]);
});
/** What it is turned to, in whose hands. */
const faces = poses([[PLUCK, { yaw: 0.9, dip: 0.1 }], [-0.2, { yaw: 1.0 }], [0.12, { yaw: 0.75, dip: 0 }], [THEIRS, { yaw: 0.75 }], [4.42, { yaw: 2.5, dip: 0.2 }], [4.55, { yaw: 2.5 }], [4.9, { yaw: 0, dip: 0.1 }]]);

// ── and on it goes ──
const DOC = { x: MIDDLE.x, z: MIDDLE.z, turn: 0, look: 0, down: 0, tilt: 0, tall: 1, lean: 0, roll: 0, y: 0, follows: 0, feels: 0, calls: 0, blinks: 0, hangs: 0 };
const PALE = { ...ASIDE, y: 0, look: 0, down: 0, tilt: 0, tall: 1, lean: 0.1, roll: 0, waves: 0, cap: 0, sets: 0, claps: 0, eyes: 1 };
const PAIR = { near: 1, dx: 0, dz: 0, turn: 0, y: 0, tall: 1, lean: 0.25, roll: 0, look: 0, down: 0, tilt: 0, cap: 0, waves: 0, claps: 0, eyes: 1 };
const HERE = { x: ASIDE.x, z: ASIDE.z, turn: ASIDE.turn };
const ACTS = {
  // Hello, in there. It looks where the hand goes.
  waves: [[5.0, 6.4], (r, T) => ({
    pale: [...walks(0.1, 1.15, 2, HERE, { x: -1.12, z: 1.12, turn: 1.75 }), [1.25, { waves: 0, lean: 0.3 }], [1.75, { waves: 1, tall: 1.03 }], [T - 1.9, { waves: 1, lean: 0.35, tall: 1.03 }], [T - 1.4, { waves: 0, lean: 0.1, x: -1.12, z: 1.12, turn: 1.75 }], ...walks(T - 1.3, T - 0.2, 2, { x: -1.12, z: 1.12, turn: 1.75 }, HERE)],
    doc: [[0.9, { look: -0.4, down: 0.1 }], [1.7, { look: 0, follows: 1 }], [T - 1.8, { follows: 1, down: 0.1, look: 0 }], [T - 1.3, { follows: 0 }], [T - 1.1, { look: 0 }], [T - 0.95, { down: 0.22 }], [T - 0.75, { down: 0 }]],
  })],
  // The three of us? The two of them, then: heads together, and hold it. The light: there.
  poses: [[4.8, 5.8], (r, T) => ({
    doc: [[0.7, { turn: 0.5, look: 0.62 }], [1.5, { lean: 0 }], [2.0, { lean: 0.2, tall: 0.97 }], [T - 2.4, { blinks: 0 }], [T - 2.3, { blinks: 1 }], [T - 2.05, { blinks: 0 }], [T - 1.7, { turn: 0.5, look: 0.62, lean: 0.2, tall: 0.97, down: 0 }], [T - 1.5, { down: 0.3 }], [T - 1.3, { down: 0 }]],
    one: [[0.8, { tall: 1 }], [1.05, { tall: 1.1, lean: -0.2 }, quick], [1.6, { dx: -0.16, roll: -0.09, tilt: -0.2, cap: 0, tall: 1.08 }], [1.75, { waves: 1 }], [T - 1.7, { dx: -0.16, roll: -0.09, tilt: -0.2, waves: 1, tall: 1.08, lean: -0.2 }], [T - 1.3, { waves: 0, tall: 0.96 }], [T - 0.9, { roll: 0, tilt: 0 }]],
    two: [[0.95, { tall: 1 }], [1.25, { tall: 1.12, lean: -0.2 }, quick], [1.8, { dx: -0.32, dz: 0.75, roll: 0.09, tilt: 0.22, cap: 1, tall: 1.12 }], [T - 1.75, { dx: -0.32, dz: 0.75, roll: 0.09, tilt: 0.22, cap: 1, tall: 1.12, lean: -0.2 }], [T - 1.35, { cap: 0, tall: 0.96 }], [T - 0.9, { roll: 0, tilt: 0 }]],
  })],
  // Not me. Behind the other one; and a look, whether it is still on.
  hides: [[6.0, 7.2], (r, T) => {
    const back = { dx: -0.27, dz: 1.62 };
    return {
      doc: [[0.6, { turn: 0.5, look: 0.68 }], [2.0, { roll: 0, turn: 0.5 }], [2.7, { roll: -0.13, look: 0.6, turn: 0.55, lean: 0.25 }], [T - 2.7, { roll: -0.13, look: 0.6 }], [T - 2.2, { roll: 0.04, look: 0.64, turn: 0.5, lean: 0.1 }], [T - 1.4, { roll: 0, turn: 0.5, look: 0.64, lean: 0 }], [T - 0.7, { look: 0, turn: 0 }]],
      two: [[0.8, { tall: 1.06, lean: -0.1 }, quick], [1.0, { tall: 0.82, lean: 0.35 }], [1.75, { ...back, tall: 0.74, lean: 0.4, eyes: 0.8 }], [T - 3.6, { tall: 0.74 }], [T - 3.1, { tall: 1.13, dx: -0.13, lean: 0.15, tilt: 0.2 }], [T - 2.6, { tall: 1.13, tilt: 0.2, dx: -0.13 }], [T - 2.35, { tall: 0.76, dx: -0.27, tilt: 0, lean: 0.35 }, quick], [T - 1.5, { ...back, tall: 0.78, lean: 0.35 }], [T - 1.1, { tall: 0.98, lean: 0.2 }], [T - 0.3, { dx: 0, dz: 0 }]],
      one: [[1.4, { eyes: 1 }], [2.0, { eyes: 0, look: 0.75, down: 0 }], [2.5, { look: 0.75, eyes: 0 }], [2.9, { eyes: 1, look: 0 }]],
    };
  }],
  // It is not quite straight. Now it is.
  sets: [[6.0, 7.2], (r, T) => {
    const near = { x: -0.98, z: 0.72, turn: 1.95 };
    return {
      pale: [[0.4, { tilt: 0.25 }], [0.7, { tilt: 0.25 }], [0.75, { ...HERE, tilt: 0.2 }], ...walks(0.8, 1.9, 2, HERE, near), [2.0, { tilt: 0, sets: 0 }], [2.4, { sets: 1, tall: 1.12, lean: 0.3, y: 0.05 }], [T - 3.0, { lean: 0.34 }], [T - 2.7, { sets: 1, tall: 1.12, lean: 0.3, y: 0.05 }], [T - 2.3, { sets: 0, tall: 1, lean: -0.35, y: 0, tilt: -0.22 }], [T - 1.7, { tilt: -0.22, lean: -0.3, ...near }], [T - 1.5, { tilt: 0, down: 0.25 }], [T - 1.27, { down: 0, lean: 0.05 }], ...walks(T - 1.25, T - 0.15, 2, near, HERE)],
      doc: [[1.4, { look: -0.45 }], [2.1, { look: -0.1, tall: 1.05, lean: -0.12, down: -0.05 }], [T - 3.0, { tilt: 0 }], [T - 2.7, { tilt: 0.1 }], [T - 2.4, { tilt: 0.1 }], [T - 2.0, { tilt: 0 }], [T - 1.8, { look: -0.1, tall: 1.05, lean: -0.12 }], [T - 1.3, { look: -0.55, tall: 1, lean: 0 }], [T - 0.7, { look: -0.4 }]],
    };
  }],
  // Where is it, then? It goes away wherever they look.
  seeks: [[4.6, 5.8], (r, T) => {
    const way = r(1) > 0.5 ? 1 : -1;
    return { doc: [[0.6, { down: -0.7, lean: -0.3 }], [1.2, { down: -0.95, lean: -0.6, tall: 1.05 }], [1.6, { look: 0.1 * way }], [2.2, { look: 0.65 * way, turn: 0.35 * way, down: -0.85 }], [2.5, { look: 0.65 * way }], [3.1, { look: -0.65 * way, turn: -0.35 * way, down: -0.9 }], [T - 1.7, { look: -0.5 * way, turn: -0.35 * way, down: -0.8, lean: -0.5, tall: 1.05, feels: 0 }], [T - 1.25, { look: 0, turn: 0, down: 0, lean: 0, tall: 1, feels: 1 }], [T - 0.75, { feels: 1 }]] };
  }],
  // Come on then! They look round, whether anyone is coming.
  goes: [[4.6, 5.6], (r, T) => ({
    doc: [[0.4, { tall: 0.94, turn: 0.4 }], [0.7, { turn: 1.05, tall: 1.05, y: 0.05 }], [0.95, { x: MIDDLE.x + 0.22, y: 0, tall: 0.96, lean: 0.25 }], [1.5, { look: 0.1 }], [2.0, { look: -1.1, tall: 1.03 }], [2.15, { calls: 0 }], [2.5, { calls: 1 }], [T - 1.9, { calls: 1, look: -1.1, turn: 1.05, lean: 0.2, tall: 1.03 }], [T - 1.5, { calls: 0, x: MIDDLE.x + 0.22, look: -0.7 }], [T - 1.1, { x: MIDDLE.x + 0.1, y: 0.04 }], [T - 0.7, { turn: 0.2, x: MIDDLE.x, y: 0, look: 0 }]],
    pale: [[2.2, { claps: 0, tall: 1 }], [2.6, { claps: 1, tall: 1.05 }], [2.9, { tall: 0.86 }], [3.12, { y: 0.16, tall: 1.12 }, quick], [3.35, { y: 0, tall: 1.03 }, falls], [3.45, { tall: 0.88 }, quick], [3.7, { tall: 1.02, claps: 1 }], [T - 0.6, { claps: 0 }]],
  })],
  // On me? Is my cap straight?
  caps: [[3.8, 4.8], (r, T) => ({
    doc: [[0.5, { turn: -0.5, look: -0.6 }], [T - 1.1, { turn: -0.5, look: -0.6 }], [T - 0.5, { turn: 0, look: 0 }]],
    pale: [[0.55, { tall: 1 }], [0.75, { tall: 1.15, lean: -0.35, down: -0.1, turn: 1.1 }, quick], [0.8, { cap: 0 }], [1.05, { cap: 1 }], [T - 1.6, { cap: 1, tall: 1.14, lean: -0.32 }], [T - 1.2, { cap: 0 }], [T - 0.9, { tall: 1.13, lean: -0.3, turn: 1.1, down: -0.1 }]],
  })],
};
const lives = lived(ACTS, { rest: { doc: DOC, pale: PALE, one: PAIR, two: PAIR }, seed: 8, pause: [1.2, 3.6] });

export default function offer({ scene }) {
  const group = new THREE.Group();
  const who = thinker(scene);
  const lens = who.lens('offer');
  const them = stretched(company(scene));
  const real = broll('glasses', { h: 6 });
  real.position.set(REAL.x, REAL.y, REAL.z);
  // The idea, and the thing.
  const mark = headset();
  mark.scale.setScalar(2.1);
  mark.rotation.set(0.15, 0.5, 0);
  const idea = notion(mark);
  mark.position.set(-0.1, -0.2, 0.15);
  const camera = headset();
  camera.name = 'camera it is'; // (followed by scripts/travelling-motion.mjs)
  group.add(real, idea, camera);
  const [held, brow, spot, shift] = [v3(), v3(), v3(), v3()];
  const [q, theirs_, turned] = [new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Quaternion()];
  const e3 = new THREE.Euler();
  let had = false;

  return {
    group,
    lens,
    journey: JOURNEY,
    arrive: 1,
    still: JOURNEY + 1.2,
    update({ t, entered: e, out, left, clock, hero, cam, away }) {
      Object.assign(hero, { deep: SCREEN_DEEP, box: 0, doing: 0, hands: 0, glass: 0, light: 0, s: 1, y: 1.4 });
      Object.assign(cam, { x: 0.5 - 0.3 * seg(t, 2.4, 2.6) - 0.3 * seg(t, 4.2, 4.4), y: 2.1, z: 10.2, tx: 0.2, ty: 1.62, tz: 0 });
      const again = t - e > 0.5;
      const now = t - JOURNEY + (again ? DONE : 0);
      const there = left ? 0 : away;
      const rest = now > DONE;
      const life = lives(now - DONE); // (as they rest, until then)
      const settled = seg(now, DONE, DONE + 0.7);
      cam.beat = rest ? 30 + life.beat : [-3.3, PLUCK, 0, 1.5, 3.7, 4.6, 5.4, 7.2, LIT, 9.6, 10.8, 12].filter((at) => now > at).length;
      const gone = 1 - seg(out, 0, 0.7);

      if (!left) {
        if (!them.holds(group)) had = them.take(group, since(e, clock));
        who.take(group, since(e, clock));
      }
      // (Before its beginning it waits with its first picture, past its end with its last.)
      real.show(0.92 * (again ? seg(e, 0.8, 2) : seg(t, 3.4, 5.0)) * (1 - clamp(out * 2)), now + REAL.from);
      real.position.x = REAL.x + there;

      // ── how everyone stands ──
      const doc = rest ? { ...life.at.doc } : { x: MIDDLE.x, z: MIDDLE.z, ...doctor(now) };
      const one = rest ? { ...life.at.pale } : pale(now);
      /** From one foot to the other, now and then. */
      const shifts = (i) => (rest ? settles(now, { seed: 60 + i, every: [3, 9], takes: 0.8, many: 2 }).map((v) => v * 0.05 * settled) : [0, 0]);
      const hail = Math.sin(now * 2.2); // a hand that goes to and fro before the lens
      if (rest) {
        const [dx, dz] = shifts(0);
        one.x += dx;
        one.z += dz;
        const [look, down] = glances(now, [[0, 0], [-0.7, 0], [0.7, 0], [0.1, 0.3], [0, 0]], { seed: 5, every: [2, 5] });
        const free = settled * (1 - life.busy.doc);
        doc.look = mix(doc.look, look, free) + 0.42 * doc.follows * Math.sin(now * 2.2 - 0.35);
        doc.down = mix(doc.down, down, free);
      }
      const on = again ? 0 : span(now, -1.0, -0.85, -0.4, -0.22);
      const stride = Math.sin((now + 1) * 8);
      one.y += 0.08 * Math.abs(stride) * on;
      one.roll += 0.07 * stride * on;

      // ── the thing: in the thought, in their hands, held out, in the other's, on the head ──
      const has = again ? 0 : seg(t, 0.95, 1.4, ease.land);
      const plucked = now >= PLUCK;
      idea.position.set(CLOUD.x, CLOUD.y + 0.03 * Math.sin(clock * 1.4) * (1 - seg(now, PLUCK - 0.3, PLUCK)), CLOUD.z);
      grow(idea, has * (1 - seg(now, PLUCK + 0.08, PLUCK + 0.42)) * (1 - clamp(out * 3)), CLOUD.s);
      const tugs = span(now, PLUCK - 0.04, PLUCK + 0.08, PLUCK + 0.09, PLUCK + 0.3);
      idea.scale.y *= 1 + 0.16 * tugs;
      idea.scale.x *= 1 - 0.1 * tugs;
      mark.visible = !plucked;
      mark.getWorldPosition(spot).sub(group.position);
      const cloudAt = shift.set(BROW.y * 0.35, BROW.y * CLOUD.s * 2.1, BROW.z * CLOUD.s * 2.1).add(spot);
      const up = seg(now, UP, ON, (k) => k);
      const worn = again || now >= ON;
      const s = mix(mix(CLOUD.s * 2.1, BIG, seg(now, PLUCK, PLUCK + 0.35)), 1, seg(now, UP + 0.35, ON));
      const { yaw, dip } = faces(now);
      if (!worn) {
        // In the pale one's hands; and then held out, a little nearer each time.
        from(one, [0, 0.86, 0.46], held);
        if (now < PLUCK + 0.3) held.lerpVectors(cloudAt, spot.copy(held), seg(now, PLUCK + 0.04, PLUCK + 0.4));
        const far = seg(now, -0.1, 0.12, quick);
        const nearer = span(now, 1.95, 2.05, 2.5, 2.8);
        const tug = 0.08 * seg(now, 3.74, THEIRS);
        held.lerp(spot.set(OUT.x + 0.05 * nearer + tug, OUT.y + 0.015 * Math.sin(clock * 2) + 0.03 * nearer, OUT.z), far);
        held.y -= 0.02 * span(now, 3.18, 3.22, 3.24, 3.4);
        // In theirs: before them; over the head; and down.
        held.lerp(from(doc, [0, 1.0, 0.52], spot), seg(now, THEIRS, THEIRS + 0.24));
        onHead(doc, [0, BROW.y, BROW.z], brow);
        if (up > 0) {
          from(doc, [0, 1.74, 0.3], spot);
          held.lerp(spot, seg(now, UP, 5.3, quick)).lerp(brow, seg(now, 5.42, ON - 0.01, falls));
        }
      }
      e3.set(doc.down * 0.5 + doc.lean * 0.3, doc.turn + doc.look, 0, 'YXZ');
      turned.setFromEuler(e3);
      q.setFromEuler(e3.set(dip, yaw, 0, 'YXZ')).slerp(turned, seg(now, 5.3, ON - 0.02));
      // While they turn it round their hands stay where they are, left and right: it goes round between them.
      theirs_.setFromEuler(e3.set(dip, 0.75 * (1 - seg(now, THEIRS, 4.42)), 0, 'YXZ')).slerp(turned, seg(now, 5.3, ON - 0.02));
      if (worn) onHead(doc, [0, BROW.y, BROW.z], held);
      /** A hand on its side (`x` -1 the left of it, as we see it), of who stands like `s_`. */
      const side = (s_, x, more = 0, by = q) => {
        spot.set(x * (SIDE * (worn ? 1 : s) + 0.05 + more), 0, 0).applyQuaternion(worn ? turned : by);
        return grasp(s_, spot.add(held).toArray());
      };
      /** As long as somebody else has it by its sides: from above and from below, on the edge that is nearest. */
      const over = seg(now, THEIRS + 0.02, THEIRS + 0.24);
      const theirs = (x) => {
        const by = side(doc, x, now > ON ? 0.02 : 0, theirs_);
        if (over === 1) return by;
        spot.set(0.09, -x * 0.19, 0).applyQuaternion(q);
        return hold(grasp(doc, spot.add(held).toArray()), [[over, by]]);
      };

      if (them.holds(group)) {
        const size = had ? 1 : seg(e, 0.2, 1);
        const own = life.busy;
        const shown = (i) => size * (1 - seg(out, i * 0.12, 0.76 + i * 0.12));
        const eyes = toward(one, held.x, held.z);
        const face = toward(one, doc.x, doc.z);
        // Which way their hands go on it: whoever looks to the right has the left one behind.
        const has2 = again ? 0 : seg(now, PLUCK - 0.12, PLUCK) * (1 - seg(now, THEIRS, THEIRS + 0.14));
        const wipes = span(now, PLUCK + 0.62, PLUCK + 0.76, PLUCK + 1.0, PLUCK + 1.12);
        const both = (x) => hold(x < 0 ? EASY.l : EASY.r, [
          [again ? 0 : span(now, -3.5, -3.32, -2.95, -2.7), [x * 0.34, 1.05, 0.3]],
          [again ? 0 : span(now, -2.7, -2.52, -2.46, -2.3), [x * 0.44, 0.42, -0.3]],
          [has2 * (x > 0 ? 1 - wipes : 1), side(one, x)],
          // A wipe over the lens.
          ...(x > 0 && wipes > 0 ? [[wipes, grasp(one, [held.x + 0.2 + 0.05 * Math.sin(now * 10), held.y + 0.02 + 0.05 * Math.cos(now * 10), held.z + 0.2])]] : []),
          [again ? 0 : span(now, THEIRS, THEIRS + 0.18, 4.7, 5.1), [x * 0.5, 0.92, 0.1]],
          [again ? 0 : span(now, 5.0, 5.27, 5.45, ON), [x * 0.3, 1.5, 0.22]], // with them
          [again ? 0 : span(now, 5.7, 5.95, 7.7, 7.9), [x * 0.13, 0.86, 0.34]], // fingers crossed
          [again ? 0 : span(now, LIT + 0.05, LIT + 0.25, LIT + 0.4, LIT + 0.65), [x * 0.46, 1.45, 0.08]],
          // Is my cap straight?
          [x > 0 ? one.waves ?? 0 : 0, grasp(one, [-0.12 + 0.4 * hail, 1.36, 1.02])],
          [x > 0 ? one.sets ?? 0 : 0, side(one, -1, 0.02)],
          [one.claps ?? 0, [x * 0.1, 0.98, 0.34]],
          [rest ? one.cap : again ? 0 : span(now, 9.78, 9.95, 10.6, 10.95), x > 0 ? [0.32, 1.36 + 0.035 * Math.sin(now * 16), 0.12] : [-0.33, 0.42, 0.02]],
        ]);
        const freely = rest ? glances(now, [[face, -0.05], [face, 0.05], [toward(one, BESIDE[1].x, BESIDE[1].z), 0], [face, -0.1], [-1.1, 0]], { seed: 23, every: [2, 5.5] }) : null;
        const [glance, low] = rest
          ? [mix(mix(face, freely[0], settled * (1 - Math.max(own.pale, own.doc))), one.look + one.eyes * face, own.pale), mix(freely[1] * settled * (1 - own.doc), one.down, own.pale)]
          : again || now > LIT
          ? [face, one.down]
          : [jumps(now, [[-9, one.look], [-3.32, one.look], [-2.7, one.look], [PLUCK + 0.3, 0], [-0.9, face], [0.05, eyes], [0.55, face], [1.9, face], [3.0, eyes], [3.4, face], [TAKES, eyes], [4.4, face]], { pace: 9, loose: 0.75 }), one.down];
        them.put(0, { ...one, tone: undefined, size: shown(0), x: one.x + there, look: glance, down: low, tilt: one.tilt, l: both(-1), r: both(1) }, clock);

        [1, 2].forEach((i) => {
          const it = i === 1 ? 'one' : 'two';
          const o = rest ? life.at[it] : others[i - 1](now);
          const b = BESIDE[i];
          // (When all of them are left behind, the one at the back makes way for who walks on.)
          const [sx, sz] = shifts(i);
          const me = { x: b.x - NEAR * o.near + (o.dx ?? 0) + sx, z: b.z + (o.dz ?? 0) + sz - (i === 2 ? 1.2 * seg(out, 0.004, 0.2) : 0), turn: b.turn - 0.3 * o.near + (o.turn ?? 0) };
          const eyes = toward(me, doc.x, doc.z);
          const at = (x, z) => toward(me, x, z);
          const freely = rest ? glances(now + i * 9, [[eyes, 0], [at(BESIDE[3 - i].x, BESIDE[3 - i].z), 0], [eyes, 0.05], [at(one.x, one.z), 0]], { seed: 31 + i * 4, every: [2, 5.5] }) : null;
          const busy = Math.max(own[it], own.doc, own.pale);
          const look = rest ? mix(mix(eyes, freely[0], settled * (1 - busy)), o.look + o.eyes * eyes, own[it]) : jumps(now, [[-9, eyes], [-3.2 + i * 0.15, at(CLOUD.x, CLOUD.z)], [0.6 + i * 0.1, eyes], [3.0, at(OUT.x, OUT.z)], [4.5, eyes]], { pace: 7 });
          const stiff = again ? 0 : span(now, 10.95, 11.1, 11.75, 12.2);
          const awaits = again ? 0 : span(now, 5.6 + i * 0.1, 5.95, 7.7, 8.0);
          const hands = (x) => hold(x < 0 ? EASY.l : EASY.r, [[awaits, [x * 0.13, 0.84, 0.33]], [o.waves ? (x < 0 ? o.waves : 0) : 0, [-0.5 + 0.05 * Math.sin(now * 6), 1.3, 0.16]], [Math.max(stiff, o.cap ?? 0), i === 2 && x < 0 ? [-0.3, 1.38 + 0.03 * Math.sin(now * 15), 0.12] : [x * 0.33, 0.42, 0.02]]]);
          them.put(i, { size: shown(i), ...me, x: me.x + there, tall: o.tall, tilt: o.tilt ?? 0, lean: o.lean, roll: o.roll, y: o.y, look, down: o.down - (now > -3.3 && now < 0.6 && !again ? 0.3 * span(now, -3.2, -2.9, -2.0, -1.6) : 0), l: hands(-1), r: hands(1) }, clock);
        });
        // What they had heard goes.
        them.heard.forEach((o) => {
          const { x } = o.scale;
          if (o.visible) grow(o, e > 0.75 ? 0 : x * (1 - seg(e, 0.1, 0.75)));
        });
      }

      // ── and the other puts it on ──
      if (!who.holds(group)) {
        camera.visible = false;
        lens.on = false;
        return;
      }
      // What was in their head goes where it can be seen.
      const into = again ? 0 : 1 - seg(now, 7.28, 7.78, ease.in);
      const swells = again ? 0 : span(now, 7.1, 7.3, 7.32, 7.6);
      const lit = rest ? 1 - 0.75 * doc.blinks : seg(now, LIT, LIT + 0.12) * (1 - 0.7 * span(now, LIT + 0.12, LIT + 0.2, LIT + 0.22, LIT + 0.36));
      onHead(doc, [0, BROW.y, BROW.z], brow);
      const hands = {};
      for (const [f, x] of [['l', -1], ['r', 1]]) {
        const far = Math.sin(now * 2.1 + x);
        const h = rest ? hold(x < 0 ? EASY.l : EASY.r, [
          [x > 0 ? doc.feels : 0, side(doc, 1, 0.02)],
          [x < 0 ? doc.calls : 0, [-0.5, 1.12 + 0.09 * Math.sin(now * 7), 0.22]],
        ]) : hold(x < 0 ? EASY.l : EASY.r, [
          [seg(now, -3.9, -3.3) * (1 - seg(now, 0.3, 0.55)), [x * 0.35, 0.44, 0.2]],
          [span(now, 0.35, 0.55, 0.7, 1.0), [x * 0.5, 0.85, 0.12]],
          [x < 0 ? span(now, 1.5, 1.74, 2.15, 2.5) : 0, [-0.03, 0.8, 0.34]], // me?
          [x < 0 ? span(now, 2.9, 3.18, 3.22, 3.34) : 0, side(doc, 1)], // a finger on it
          [x < 0 ? span(now, 3.24, 3.44, 3.75, 3.95) : 0, [-0.3, 0.98, 0.24]],
          [seg(now, 3.5, 3.76) * (1 - seg(now, 6.58, 6.85)), theirs(x)],
          [span(now, 6.6, 6.85, 7.2, 7.5), [x * 0.52, 1.3, 0.16]], // let go; but one never knows
          [span(now, 7.62, 7.92, 8.1, 8.4), [x * 0.55, 0.8, 0.16]],
          [span(now, 8.2, 8.5, 9.35, 9.65), [x * 0.2 + 0.05 * far, 1.27 + 0.05 * Math.sin(now * 3 + x * 2), 0.68]], // its first picture
          [span(now, 12.2, 12.35, 12.5, 12.8), [x * 0.42, 0.62, 0.22]],
        ]);
        [hands[`${f}x`], hands[`${f}y`], hands[`${f}z`]] = h;
      }
      lens.on = who.put({
        ...doc, ...hands, x: doc.x + there, size: gone, cam: worn ? 1 : 0, lit,
        bx: mix(brow.x - doc.x, MIDDLE.bx, into), by: mix(brow.y - doc.y, MIDDLE.by, into) + 1.5 * Math.max(doc.tall - 1, 0) * into, bz: mix(brow.z - doc.z, MIDDLE.bz, into),
        bubble: MIDDLE.bubble * into * gone * (1 + 0.08 * swells),
      }, clock);
      who.one.parts.head.rotation.z = doc.tilt;

      camera.visible = !worn && !left && plucked;
      if (!camera.visible) return;
      camera.quaternion.copy(q);
      camera.scale.setScalar(s);
      camera.position.copy(held).sub(spot.set(0, BROW.y, BROW.z).multiplyScalar(s).applyQuaternion(q));
      camera.lit(lit);
    },
  };
}
