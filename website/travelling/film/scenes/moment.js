/**
 * In your head: "The best of what you know happens in your head. Nobody
 * else can see it."
 *
 * The first thing anyone sees. Someone at work, bent over a child; the
 * hand draws a thread, and it is gone as it goes. Above them, in a
 * thought, is all of it: what they see, where the hand goes, and there
 * the thread stays.
 *
 * They are not alone (the owner, 2026-12-22: "a team of assistants and
 * probably an intern, they're not all looking on his hands but are behind
 * him or around him which emphasises that they rarely get a glimpse of what
 * he himself is doing").
 *
 * THE PIECE, once, in seconds after arriving:
 * 1 to 7. The pale one, behind that back, wants to see it. On their toes over
 * the shoulder: the shoulder goes up too. Down, under the elbow: so does the
 * elbow. Then they jump, and jump higher; their head comes up right beside
 * all of it, in the thought, and they don't see that either. They look at us.
 * 7 to 9.4. What they do all see is the endoscope's picture ("visible to the
 * staff but without context of his hands and his own notes it doesn't yet
 * become valuable"): round, and with nothing beside it. Three heads to the one
 * side, three heads to the other.
 * 9.5 to 17. A hand comes out over the table, and wants something. Nobody
 * looked up, nobody said what. The ring? No. The other thing, then. And when
 * it is done with, the hand comes back with it, and trusts that there will be
 * a tray. There is, just.
 *
 * AFTER THAT it goes on, and never the same (improv.js). The pale one does
 * not give up (the owner: "the character trying to see shouldn't give up, it
 * can have a randomised set of moves"): `TRIES`. And whatever they come up
 * with, that back is in the way of it, without ever knowing. Every so often
 * the hand comes out over the table again. And once in a while it works: right
 * in front of the table is a place where one sees everything (the owner,
 * 2026-12-23: "the eager guy should also try to move to the middle but then the
 * assistant points to the audience explaining that he obscures their view and
 * gently escorts him to his default position"): `fronts`. (Gently was too slow.)
 *
 * Its first sixteen seconds are a video as well (../Opening.jsx): whoever changes something here bakes that again (scripts/travelling-opening.mjs).
 */
import * as THREE from 'three';
import { FIRST } from '../ring.js';
import { HEAD, INK, ROLE, ball, clamp, clay, ease, glow, grow, hoop, mesh, mix, person, pill, seg, slab, span, v3 } from '../kit.js';
import { gives } from '../notice.js';
import { grasp, gaze, hold, poses } from '../acting.js';
import { SCREEN_DEEP } from '../hero.js';
import { jumps, steps } from '../handheld.js';
import { glances, improv } from '../improv.js';
import { thinker } from '../thinker.js';
import { work } from '../work.js';
import { cable } from '../cable.js';
import { company } from '../company.js';
import { EASY, from, since, springs, stands, toward } from './troupe.js';
import { DUCKS, HEAVES, LATE, PEEKS, SHOVE } from '../unfinished.js';

/**
 * The endoscope's own screen: a round picture on a deep ground, folds one
 * behind the other to where it bends out of sight, and the tip of what the
 * hand holds. (It was five circles in a pale rectangle: a washing machine. With
 * a fork at the end, two dark holes: a snout. With five of them, three-cornered, the darkest at the end: a heart, or a tumour, said somebody
 * who saw it without the words, 2026-12-30. Now it is a way in: ribs with a light edge, rounder and closer the further they are.)
 */
const VIEW = 0.42; // half of how large the round picture is
const flat = (points, color, z) => {
  const o = new THREE.Mesh(new THREE.ShapeGeometry(points, 60), new THREE.MeshBasicMaterial({ color }));
  o.position.z = z;
  return o;
};
const FOLDS = 7;
/** A fold: round, but not quite; the furthest are. */
const fold = (i) => {
  const at = (k) => {
    const a = (k / 72) * Math.PI * 2;
    const far = 1 + (0.06 * Math.cos(2 * a + 0.5 + i * 0.35) + 0.022 * Math.cos(5 * a + i * 2)) * (1 - i / FOLDS);
    return new THREE.Vector2(far * Math.cos(a), far * Math.sin(a));
  };
  return new THREE.Shape(Array.from({ length: 72 }, (_, k) => at(k)));
};
const SCOPE = { x: 2.75, y: 1.5, z: -0.7, turn: -0.45 };
/** Where in its front the tube is plugged in, which way it goes from there, and which way it comes down to the hand. */
const [PLUG, sin, cos] = [{ x: -0.52, y: -0.43, z: 0.12 }, Math.sin(SCOPE.turn), Math.cos(SCOPE.turn)];
const FIXED = v3(SCOPE.x + PLUG.x * cos + PLUG.z * sin, SCOPE.y + PLUG.y, SCOPE.z - PLUG.x * sin + PLUG.z * cos);
const RISES = v3(-0.1, 0.7, 0.75).normalize();
const COMES_IN = v3(-0.6, -0.8, 0.05).normalize();
function scope() {
  const g = new THREE.Group();
  const white = clay('#f3f6fc');
  const body = slab(1.42, 1.1, 0.12, white, { r: 0.13 });
  const inside = new THREE.Group();
  const [pale, deep] = [new THREE.Color('#e6eeff'), new THREE.Color('#5f78e0')];
  inside.add(flat(new THREE.Shape().absarc(0, 0, VIEW + 0.02, 0, Math.PI * 2), pale, 0));
  const folds = Array.from({ length: FOLDS }, (_, i) => {
    const o = flat(fold(i), pale.clone().lerp(deep, 0.16 + (0.84 * i) / (FOLDS - 1)), 0.004);
    const edge = flat(fold(i), pale.clone().lerp(deep, 0.02 + (0.42 * i) / (FOLDS - 1)), 0);
    edge.scale.setScalar(1.09);
    edge.position.set(-0.02, 0.03, 0); // (the light comes from above)
    // One over the other by turns, not by depth: so close together that was a grain.
    [edge, o].forEach((m, n) => { m.material.depthWrite = false; m.renderOrder = 1 + 2 * i + n; });
    o.add(edge);
    return o;
  });
  const tip = new THREE.Group();
  const rod = pill(0.036, 0.3, clay('#ffffff'));
  rod.position.y = -0.2;
  const end = pill(0.04, 0.07, clay(INK.teal));
  tip.add(rod, end);
  tip.scale.z = 0.12;
  [rod, end].forEach((m) => (m.renderOrder = 1 + 2 * FOLDS));
  inside.add(...folds, tip);
  inside.position.z = 0.064;
  // Round it: it hides whatever sticks out.
  const round = new THREE.Shape();
  const [w, h, c] = [0.63, 0.47, 0.09];
  round.moveTo(-w + c, -h).lineTo(w - c, -h).quadraticCurveTo(w, -h, w, -h + c).lineTo(w, h - c).quadraticCurveTo(w, h, w - c, h).lineTo(-w + c, h).quadraticCurveTo(-w, h, -w, h - c).lineTo(-w, -h + c).quadraticCurveTo(-w, -h, -w + c, -h);
  round.holes.push(new THREE.Path().absarc(0, 0, VIEW, 0, Math.PI * 2, true));
  const ground = flat(round, '#8196ea', 0.092);
  // What the tube comes out of.
  const plug = pill(0.045, 0.12, clay('#ffffff'));
  plug.position.set(PLUG.x, PLUG.y, PLUG.z);
  plug.rotation.x = 0.8;
  const pole = pill(0.04, SCOPE.y - 0.5, clay(INK.sky));
  pole.position.set(0, -SCOPE.y / 2, -0.08);
  const foot = mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.06, 44), clay(INK.sky));
  foot.position.set(0, -SCOPE.y + 0.03, -0.08);
  const rec = ball(0.028, glow(INK.mint, 0.9));
  rec.position.set(0.53, 0.37, 0.095);
  g.add(body, inside, ground, plug, pole, foot, rec);
  gives(g, 'rocks', { foot: -SCOPE.y });
  g.position.set(SCOPE.x, SCOPE.y, SCOPE.z);
  g.rotation.y = SCOPE.turn;
  /** It goes where the hand goes; but who would know. */
  g.sees = (clock) => {
    const u = (clock / 6.5) * Math.PI * 2;
    const [x, y, goes] = [0.13 * Math.sin(u), 0.08 * Math.sin(u * 2 + 0.7), 0.42 * Math.sin(u + 1.1)]; // where to, and how far in
    folds.forEach((o, i) => {
      const far = 1 / (1 + 0.42 * (i - goes));
      const bends = 0.006 * i * i; // away to the side, the further the more
      o.position.set((x + bends) * (1 - far) - 0.05, (y + 0.7 * bends) * (1 - far), o.position.z);
      o.scale.setScalar(0.38 * far);
      o.rotation.z = 0.1 * Math.sin(u + i);
    });
    tip.position.set(0.15 + 0.05 * Math.sin(u + 2), -0.12 + 0.05 * Math.sin(u * 2 + 2.4), 0.017);
    tip.rotation.z = 0.75 + 0.12 * Math.sin(u + 2);
  };
  return g;
}

const JOURNEY = 2.4;
const THINKS = 4.35; // what couldn't be said is all still in that head
const DONE = 17.4;
const { out: quick, in: falls, land } = ease;
/** Who stands there. One looks across the table, one has what is needed, one is behind that back. */
const [ACROSS, HOLDS, BEHIND] = [
  { x: 1.22, z: 0.3, turn: -1.0, tone: ROLE.nurse, lean: 0.3 },
  { x: 0.42, z: -0.85, turn: -0.35, tone: ROLE.guide, lean: 0.12 },
  { x: -2.0, z: 0.58, turn: 1.4, tone: ROLE.other, lean: 0.1 },
];
const TEAM = [ACROSS, HOLDS, BEHIND];
/** Back from the time-out they walk along as well, each in their own place about him: the pale one cannot wait. */
const WALKS = [{ x: 0.5, z: 0.75, every: 0.42 }, { x: 1.45, z: -0.35, every: 0.46 }, { x: -2.25, z: 1.75, every: 0.38 }]; // (in front of the table, that comes by)
const walksBack = (i, how, were, e, away) => { // (`how` is at the table, which is still `away`)
  if (!were) return how;
  const { x, z, every } = WALKS[i];
  const [off, there] = [seg(e, 0.03 * i, 0.6 + 0.05 * i), seg(e, 1.5 + 0.06 * i, 2.3 + 0.06 * i)];
  const walk = steps(e, 0.1, 2.15, { every });
  const on = seg(e, 0.05, 0.35) * (1 - seg(e, 1.95, 2.3));
  const s = { ...how };
  for (const f of ['x', 'z', 'turn', 'lean', 'look', 'down']) s[f] = mix(mix(were[f], { x, z, turn: -1.35, lean: 0.22, look: 0, down: 0 }[f], off), how[f] ?? 0, there);
  s.x -= away * (1 - there);
  if (were.x < 0 && x > 0) s.z -= (1.5 - 0.6 * i) * Math.sin(Math.PI * off); // from his one side to the other: round behind him
  s.y = mix(0, how.y ?? 0, there) + Math.max(walk.y, -0.2) * 0.09 * on;
  s.roll = (how.roll ?? 0) * there + walk.roll * 0.05 * on;
  s.tall = mix(1, how.tall ?? 1, there) + 0.05 * walk.y * on;
  s.l = hold([-0.4, 0.55, 0.12 + 0.22 * walk.x * on], [[there, how.l]]);
  s.r = hold([0.4, 0.55, 0.12 - 0.22 * walk.x * on], [[there, how.r]]);
  return s;
};
/** Where the hand comes and asks: over the table, between two heads. And where it works with what it gets. */
const ASKS = v3(-0.07, 0.98, -0.1);
const WORKS = v3(0.14, 0.86, 0.86);
const UP = 1.0; // the tray, when it is needed
const LONG = 0.165; // from the middle of the instrument to where a hand has it

/** What comes on top of how they stand at the table: they are in the way, and never know it. */
const back = poses([
  [2.0, { tall: 1, roll: 0, lean: 0 }], [2.45, { tall: 1.1, lean: -0.15 }, quick], [2.95, { tall: 1.09, lean: -0.12 }],
  [3.4, { tall: 0.88, lean: 0.35 }], [3.95, { tall: 0.89, lean: 0.3 }], [4.4, { tall: 1, lean: 0 }],
  [9.4, { roll: 0, lean: 0 }], [9.95, { roll: -0.07, lean: 0.12 }], [12.3, { roll: -0.07, lean: 0.12 }], [12.9, { roll: 0, lean: 0.05 }],
  [14.8, { roll: 0 }], [15.2, { roll: -0.07, lean: 0.12 }], [16.1, { roll: -0.07, lean: 0.12 }], [16.7, { roll: 0, lean: 0 }],
]);
const NEAR = { x: -1.76, z: 0.5, turn: 1.5 };
const at_ = (s) => s - JOURNEY - LATE; // a second of unfinished.js
const pale = poses([
  // That sentence is shoved in front of them. Hello? Over the top of it: aha. Down, and out with it.
  [at_(SHOVE[0] + 0.1), { x: BEHIND.x, z: BEHIND.z, turn: BEHIND.turn, y: 0, tall: 1, lean: 0.1, roll: 0, down: 0.05, look: 0 }], [at_(SHOVE[0] + 0.35), { tall: 0.9, lean: -0.3, roll: 0.08 }, quick], [at_(PEEKS - 0.12), { tall: 0.84, lean: 0.1, roll: 0 }],
  [at_(PEEKS + 0.1), { tall: 1.24, y: 0.3, turn: 0.55, down: 0.35, look: -0.25 }, quick], [at_(DUCKS - 0.2), { tall: 1.2, y: 0.3, look: 0.3, turn: 0.55 }], [at_(DUCKS + 0.02), { tall: 0.78, y: 0, turn: -1.15, look: 0, lean: 0.2, down: 0.1 }, quick], [at_(HEAVES), { tall: 0.76, x: BEHIND.x + 0.12, turn: -1.3, lean: 0.05 }],
  [at_(HEAVES + 0.26), { tall: 1.12, x: BEHIND.x - 0.3, lean: 0.85 }, quick], [at_(HEAVES + 0.7), { tall: 1, x: BEHIND.x - 0.3, lean: 0.35, turn: -1.3 }], [at_(HEAVES + 1.1), { lean: 0, tall: 1.03, turn: -0.6, down: 0.2 }], [at_(HEAVES + 1.6), { x: BEHIND.x, turn: 0.4, tall: 1 }],
  [0.9, { x: BEHIND.x, z: BEHIND.z, turn: BEHIND.turn, y: 0, tall: 1, lean: 0.1, roll: 0, down: 0.05, look: 0 }],
  // Nearer. Over the shoulder?
  [1.15, { tall: 0.93, lean: 0.25 }], [1.35, { y: 0.06, tall: 1.05 }, quick], [1.6, { ...NEAR, y: 0, tall: 0.9 }], [1.85, { tall: 0.86, lean: 0.2 }],
  [2.15, { tall: 1.16, y: 0.09, lean: 0.12, down: 0.4 }, quick], [2.55, { tall: 1.2, y: 0.12, look: 0.22 }], [2.9, { tall: 1.19, y: 0.12, look: -0.2 }],
  // Under the elbow?
  [3.2, { x: -1.76, tall: 0.74, y: 0, lean: 0.75, down: -0.1, look: -0.35 }], [3.75, { x: -1.76, tall: 0.72, lean: 0.85, look: -0.2 }],
  // Then up.
  [3.98, { tall: 0.74, lean: 0.25, down: -0.2, look: 0 }], [4.2, { x: NEAR.x, tall: 1.2, y: 0.42, lean: 0.1, down: 0.5 }, quick], [4.27, { y: 0.42, tall: 1.17 }], [4.48, { y: 0, tall: 1.08 }, falls],
  [4.56, { x: -1.63, tall: 0.76, lean: 0.25, down: 0.1 }, quick], [4.72, { x: -1.63, tall: 0.7, lean: 0.3 }],
  [4.98, { x: -1.49, tall: 1.25, y: 0.66, lean: 0.1, down: 0.55 }, quick], [5.1, { x: -1.49, y: 0.66, tall: 1.2 }], [5.36, { y: 0, tall: 1.1 }, falls],
  [5.44, { x: -1.64, tall: 0.7, down: 0.1 }, quick], [5.68, { x: NEAR.x, tall: 1.06, lean: 0 }], [5.86, { tall: 0.98 }], [6.0, { tall: 1, turn: NEAR.turn }],
  // Well.
  [6.35, { turn: 0.62, look: -0.45, down: 0, roll: 0 }], [6.5, { tall: 1 }], [6.68, { tall: 1.05, roll: 0.06 }, quick], [6.95, { tall: 1.05, roll: 0.06 }], [7.15, { tall: 1, roll: 0, turn: 0.62, look: -0.45, ...{ x: NEAR.x, z: NEAR.z } }],
  [7.6, { turn: BEHIND.turn, look: 0.25, lean: 0.12 }], [9.4, { x: NEAR.x, z: NEAR.z, look: 0.25 }], [10.3, { x: BEHIND.x, z: BEHIND.z, look: 0, down: 0.05, lean: 0.1 }],
]);
const holder = poses([
  [10.3, { tall: 1, lean: 0.12, y: 0 }],
  // Oh! What does it want?
  [10.48, { tall: 1.12, lean: -0.3 }, quick], [10.7, { tall: 0.98, lean: 0.25 }], [10.9, { lean: 0.2 }], [11.12, { lean: 0.75, tall: 1.04 }, quick],
  // No.
  [11.65, { lean: 0.75, tall: 1.04 }], [11.8, { lean: -0.1, tall: 1.09 }, quick], [12.0, { lean: 0.3, tall: 0.95 }], [12.12, { lean: 0.3 }], [12.4, { lean: 0.8, tall: 1.05 }, quick], [12.55, { lean: 0.75 }],
  [12.85, { lean: -0.25, tall: 1.08 }], [13.3, { lean: 0.05, tall: 0.96 }], [13.6, { lean: 0.12, tall: 1 }],
  // There it is again!
  [15.45, { lean: 0.12, tall: 1 }], [15.58, { tall: 1.14, lean: -0.35 }, quick], [15.86, { lean: 1.15, tall: 0.97 }, land], [16.05, { lean: 1.1, tall: 0.97 }], [16.14, { tall: 0.88, lean: 1.15 }, quick], [16.4, { tall: 1.02, lean: 0.9 }],
  [16.85, { tall: 1.05, lean: -0.1 }], [17.2, { tall: 1, lean: 0.12 }],
]);

// ── and on it goes ──
/** How the pale one stands when nothing is going on. */
const IDLE = { x: BEHIND.x, z: BEHIND.z, turn: BEHIND.turn, y: 0, tall: 1, lean: 0.1, roll: 0, down: 0.05, look: 0, perch: 0, crouch: 0, winds: 0, shrugs: 0, waves: 0, copies: 0, stool: 0 };
const STILL = { way: 0, joy: 0, gasps: 0, heels: 0 }; // (only for `fronts`)
const STOOL = 0.28;
/**
 * What they come up with: `they` do that, and `he` is in the way (a little
 * later: he has no idea). Rows as for `poses`, from second 0; `r` is chance.
 */
const TRIES = {
  // On their toes, over the shoulder. Which goes up.
  peeks: [[4.2, 5.4], (r, T) => ({
    they: [[0.25, { tall: 0.94, lean: 0.2 }], [0.6, { ...NEAR, y: 0, tall: 0.88 }], [0.85, { tall: 0.85, perch: 0.2 }], [1.2, { tall: 1.17, y: 0.09, lean: 0.12, down: 0.4, look: 0.22, perch: 1 }, quick],
      [1.9 + r(1), { look: 0.24, y: 0.12, tall: 1.2 }], [2.2 + r(1), { look: -0.25, tall: 1.19 }], [T - 0.9, { look: -0.1, y: 0.1, down: 0.3, tall: 1.15, perch: 1 }], [T - 0.6, { y: 0, tall: 0.93, perch: 0 }, falls], [T - 0.3, { tall: 1.02 }], [T, IDLE]],
    he: [[1.05, { tall: 1, lean: 0 }], [1.6, { tall: 1.1, lean: -0.15 }], [T - 1.0, { tall: 1.09, lean: -0.12 }], [T - 0.4, { tall: 1, lean: 0 }]],
  })],
  // Under the elbow. Which comes down.
  ducks: [[3.4, 4.4], (r, T) => ({
    they: [[0.3, { tall: 1.06, lean: -0.05 }], [0.8, { x: -1.74, z: 0.5, tall: 0.72, lean: 0.78, down: -0.1, look: -0.35, crouch: 1 }], [1.7, { look: -0.2, tall: 0.7, lean: 0.86 }], [1.9 + 0.5 * r(1), { look: 0.18, x: -1.62 }], [T - 0.9, { look: 0.05, tall: 0.72, lean: 0.8, crouch: 1 }], [T - 0.4, { tall: 1.07, lean: 0, crouch: 0, down: 0 }, quick], [T, IDLE]],
    he: [[0.8, { tall: 1, lean: 0 }], [1.5, { tall: 0.88, lean: 0.35 }], [T - 1.0, { tall: 0.89, lean: 0.3 }], [T - 0.3, { tall: 1, lean: 0 }]],
  })],
  // Up! Once, or as often as it takes; the last one highest.
  jumps: [[3.6, 5.0], (r, T) => {
    const n = 1 + Math.floor(r(1) * 3.6);
    const each = Math.min((T - 1.5) / n, 0.95);
    const they = [[0.4, { x: NEAR.x - 0.05, z: NEAR.z, turn: NEAR.turn }]];
    for (let i = 0; i < n; i += 1) {
      const a = 0.5 + i * each;
      const h = 0.34 + 0.32 * ((i + 1) / n) + 0.1 * r(i + 2);
      they.push([a + 0.05, { tall: 0.8, winds: 1, down: 0 }, quick], [a + 0.17, { tall: 0.74, lean: 0.25, winds: 1 }], [a + 0.2, { y: 0 }], [a + 0.42, { tall: 1.22, y: h, lean: 0.08, down: 0.5, winds: 0 }, quick], [a + 0.5, { y: h, tall: 1.17 }], [a + 0.75, { y: 0, tall: 1.08 }, falls], [a + 0.83, { tall: 0.8, down: 0.1 }, quick]);
    }
    const e = 0.5 + n * each;
    return { they: [...they, [e + 0.2, { tall: 1.04, lean: 0.05 }], [e + 0.4, { tall: 0.98 }], [T, IDLE]], he: [] };
  }],
  // Something to stand on. That ought to do it. He straightens his back.
  climbs: [[7.4, 8.8], (r, T) => ({
    they: [[0.35, { turn: -0.7, look: -0.4, down: 0.35 }], [0.7, { stool: 1, lean: 0.35 }], [1.2, { turn: 1.2, look: 0, lean: 0.1, down: 0.55 }], [1.5, { tall: 0.8, y: 0, winds: 1 }], [1.85, { x: NEAR.x - 0.14, z: NEAR.z + 0.02, y: STOOL + 0.12, tall: 1.12, winds: 0 }, quick], [2.02, { y: STOOL, tall: 0.88, down: 0.2 }, falls], [2.25, { tall: 1.03 }],
      // It wobbles.
      [2.5, { roll: 0.12, turn: NEAR.turn, perch: 0.5 }], [2.85, { roll: -0.1 }], [3.2, { roll: 0.05 }], [3.5, { roll: 0, down: 0.45, lean: 0.14 }],
      [3.8, { tall: 1.1, y: STOOL, perch: 1, look: 0.2 }], [4.5 + r(1), { look: -0.2, tall: 1.16 }], [T - 2.2, { look: 0.05, tall: 1.15, y: STOOL, perch: 1 }], [T - 1.9, { tall: 0.84, perch: 0, winds: 0.5 }], [T - 1.65, { x: BEHIND.x, z: BEHIND.z, y: STOOL + 0.08, tall: 1.1 }, quick], [T - 1.35, { y: 0, tall: 1.05, winds: 0 }, falls], [T - 1.25, { tall: 0.8 }, quick], [T - 0.95, { tall: 1.02, stool: 1, down: 0.4, look: -0.35, turn: 0.9 }], [T - 0.5, { stool: 0 }], [T, IDLE]],
    he: [[3.6, { tall: 1, lean: 0 }], [4.3, { tall: 1.19, lean: -0.25 }], [T - 2.0, { tall: 1.18, lean: -0.22 }], [T - 1.2, { tall: 1, lean: 0 }]],
  })],
  // Round the front, then, on tiptoe. He turns his shoulder to it.
  rounds: [[5.0, 6.2], (r, T) => ({
    they: [[0.35, { tall: 0.92, turn: 0.6 }], [0.7, { x: -1.72, z: 0.95, y: 0.07, tall: 1.05, turn: 0.95 }], [1.0, { y: 0, tall: 0.95 }], [1.35, { x: -1.5, z: 1.32, y: 0.07, tall: 1.05, turn: 1.6 }], [1.65, { y: 0, tall: 0.9, lean: 0.4 }], [2.1, { tall: 1.06, lean: 0.62, turn: 1.75, down: 0.35, look: 0.15, perch: 0.6 }], [2.8 + 0.6 * r(1), { look: -0.2, lean: 0.72 }], [T - 1.7, { lean: 0.7, tall: 1.05, perch: 0.6, look: 0 }], [T - 1.4, { lean: 0, tall: 0.94, perch: 0, turn: 0.4 }], [T - 1.0, { x: -1.76, z: 0.9, y: 0.06, tall: 1.04, turn: 0.3 }], [T - 0.7, { y: 0, tall: 0.97 }], [T, IDLE]],
    he: [[1.9, { roll: 0, lean: 0 }], [2.6, { roll: -0.1, lean: 0.4, tall: 0.95 }], [T - 1.8, { roll: -0.1, lean: 0.36, tall: 0.95 }], [T - 0.9, { roll: 0, lean: 0, tall: 1 }]],
  })],
  // A small wave: hello? Nobody has a hand free, or an eye.
  waves: [[3.0, 3.8], (r, T) => ({
    they: [[0.3, { tall: 0.95 }], [0.7, { tall: 1.08, waves: 1, look: 0.35, down: -0.1 }, quick], [T - 1.1, { tall: 1.05, waves: 1, look: 0.35 }], [T - 0.6, { waves: 0, tall: 0.93, down: 0.3, look: 0 }], [T, IDLE]],
    he: [],
  })],
  // What they can see of it is an elbow. They try what that does.
  copies: [[4.6, 6.2], (r, T) => ({
    they: [[0.6, { down: 0.35, lean: 0.16, look: 0.12 }], [1.1, { copies: 1, tall: 1.02 }], [T - 1.4, { copies: 1, look: 0.05 }], [T - 0.9, { copies: 0, down: 0.7, look: -0.1 }], [T - 0.5, { down: 0.7 }], [T, IDLE]],
    he: [],
  })],
  // To us: well?
  shrugs: [[2.6, 3.2], (r, T) => ({
    they: [[0.6, { turn: 0.62, look: -0.45, down: 0 }], [0.75, { tall: 0.97 }], [1.0, { tall: 1.05, roll: 0.06, shrugs: 1 }, quick], [1.35, { tall: 1.05, roll: 0.06, shrugs: 1 }], [1.65, { tall: 1, roll: 0, shrugs: 0 }], [1.9, { turn: 0.62, look: -0.45 }], [T, IDLE]],
    he: [],
  })],
};
/**
 * Right in front of it: there one sees everything, and we nothing. The one
 * across the table sees it happen, and can't believe it. No, no, no! There are
 * people there! And pushes them out of the picture, like a wardrobe; and then
 * who is it that stands in front of it?
 * Quick, and large (the owner, 2026-12-23: "more expressive and faster pace.
 * Also it looks like they're kissing"). So the two never stand face to face
 * near each other: one objects from a distance, and pushes from behind.
 * `way`: how far along their path (`WAYS`), in points of it.
 */
const WAYS = {
  they: [[BEHIND.x, BEHIND.z], [-1.72, 1.3], [-0.95, 1.95], [0.02, 2.0]],
  // Round the end of the table, to where one can be seen; behind them; and as far as the pushing goes.
  across: [[ACROSS.x, ACROSS.z], [1.62, 0.95], [1.72, 1.65], [1.38, 2.08], [0.45, 2.05]],
};
const ways = Object.fromEntries(Object.entries(WAYS).map(([who, row]) => [who, new THREE.CatmullRomCurve3(row.map(([x, z]) => v3(x, 0, z)))]));
const onWay = (who, way, s) => {
  const last = WAYS[who].length - 1;
  ways[who].getPoint(clamp(way / last), s);
  return s;
};
/** One bound, from second `a` to `b`: down first, up, and down on it. */
const bound = (a, b, way, h = 0.2) => [
  [a, { tall: 0.8, y: 0, way: way[0] }], [mix(a, b, 0.5), { tall: 1.16, y: h }, quick], [b, { tall: 1.04, y: 0 }, falls], [b, { way: way[1] }, (k) => k], [b + 0.07, { tall: 0.84 }, quick], [b + 0.2, { tall: 1 }],
];
/** Up with a start, where they are. */
const starts = (a, h) => [[a, { tall: 0.84, y: 0 }], [a + 0.15, { tall: 1.25, y: h }, quick], [a + 0.32, { tall: 1.08, y: 0 }, falls], [a + 0.4, { tall: 0.76 }, quick], [a + 0.6, { tall: 1 }]];
const inOrder = (rows) => rows.sort((a, b) => a[0] - b[0]);
const FRONT_LASTS = 12.4;
TRIES.fronts = [[FRONT_LASTS, FRONT_LASTS], () => ({
  they: inOrder([
    // Wait. Over there!
    [0.2, { turn: BEHIND.turn, way: 0, joy: 0, gasps: 0, waves: 0, heels: 0 }], [0.3, { turn: 0.75, look: 0.35, down: 0.1 }], ...starts(0.35, 0.14),
    // Hop, hop, hop.
    ...bound(1.0, 1.36, [0, 1]), ...bound(1.45, 1.81, [1, 2]), ...bound(1.9, 2.26, [2, 3], 0.26),
    [1.0, { turn: 0.5, look: 0.2 }], [1.8, { turn: 1.7, look: 0.4 }], [2.3, { turn: 3.05, look: 0 }],
    // All of it! ALL of it!
    [2.36, { joy: 0, down: 0.3, lean: 0 }], ...starts(2.42, 0.3), [2.6, { joy: 1 }, quick], [3.0, { lean: 0.5, joy: 1 }], [3.2, { roll: 0.11, look: 0.25 }], [3.5, { roll: -0.11, look: -0.25, joy: 1 }], [3.8, { roll: 0, look: 0, joy: 0.3, lean: 0.55 }],
    // (What? Oh, you too? Come and look!)
    [4.0, { look: 0, down: 0.3, waves: 0 }], [4.2, { look: -1.1, down: 0, lean: 0.15 }, quick], [4.35, { waves: 1, tall: 1 }, quick], [4.5, { tall: 1.07 }], [5.05, { waves: 1, look: -1.1, tall: 1.04 }], [5.2, { waves: 0 }],
    // Where? They look round.
    [5.3, { turn: 3.05, look: -1.1, lean: 0.15 }], [5.65, { turn: 0.12, look: 0, lean: 0, joy: 0, tall: 1, down: 0 }],
    // …
    [6.1, { turn: 0.12, tall: 0.97, lean: 0, gasps: 0 }],
    // Oh.
    [6.16, { tall: 0.84, y: 0 }], [6.31, { tall: 1.3, y: 0.42, gasps: 1, lean: -0.2 }, quick], [6.52, { y: 0, tall: 1.05 }, falls], [6.6, { tall: 0.68 }, quick], [6.8, { tall: 0.86, turn: 0.12, gasps: 1 }],
    // Off, heels first. But they were not done looking.
    [7.0, { turn: -1.4, gasps: 0, heels: 0, look: 0, lean: 0, way: 3 }], [7.12, { tall: 0.93, lean: 0.12 }, quick], [7.25, { lean: 0.05, heels: 1, tall: 0.96, look: -1.1, way: 3 }],
    [7.5, { way: 2.62, tall: 1.05 }, quick], [7.6, { way: 2.6, tall: 0.96 }], [7.85, { way: 2.18, tall: 1.05 }, quick], [7.95, { way: 2.16, tall: 0.94, heels: 1, lean: 0.05, look: -1.1, turn: -1.4 }],
    // And there they go, round once, as far as it goes.
    [8.12, { way: 2.16, turn: -1.4 }], [8.2, { heels: 0, joy: 0 }], [8.28, { joy: 0.8, look: 0, tall: 1.1 }], [8.75, { way: 0, turn: BEHIND.turn, lean: 0.25, joy: 0.4 }, quick], [8.85, { tall: 0.8, joy: 0 }, quick], [9.05, { tall: 1.06, lean: 0.1, roll: -0.08 }], [9.3, { tall: 1, roll: 0.04 }], [9.5, { roll: 0, look: 0.1, down: 0.05 }],
    // It's quiet. Perhaps
    [9.75, { turn: BEHIND.turn, look: 0.1 }], [9.9, { turn: 0.6, look: 0.5 }], ...bound(10.0, 10.34, [0, 0.95], 0.16),
    // not.
    [10.66, { tall: 1, lean: 0.1, look: 0.5, turn: 0.6 }], [10.74, { tall: 1.14, look: 0.7, lean: -0.15 }, quick], [11.0, { tall: 1.12, look: 0.7 }], ...bound(11.05, 11.36, [0.95, 0], 0.16),
    [11.4, { turn: BEHIND.turn, look: -0.2, down: -0.1, lean: 0 }], [11.6, { look: -0.35, down: -0.5 }], [12.1, { look: -0.3, down: -0.5 }], [FRONT_LASTS, IDLE],
  ]),
  he: [],
  across: inOrder([
    [2.3, { way: 0, turn: ACROSS.turn, lean: ACROSS.lean, tall: 1, y: 0, see: 0, us: 0, duck: 0, no: 0, shows: 0, pushes: 0, warns: 0, dusts: 0 }],
    // Them? Us? Them!
    [2.5, { see: 1 }, quick], [2.75, { see: 1, us: 0 }], [2.9, { us: 1 }, quick], [3.1, { us: 1, turn: ACROSS.turn, no: 0 }], [3.22, { us: 0, turn: -0.3, lean: 0 }, quick], ...starts(3.12, 0.3), [3.3, { no: 1 }, quick], [3.5, { no: 1 }], [3.65, { no: 0 }],
    // In two bounds.
    ...bound(3.62, 3.92, [0, 0.55], 0.16), ...bound(3.98, 4.36, [0.55, 2], 0.4), [3.6, { turn: -0.3 }], [4.3, { turn: -0.35 }],
    // No, no, no!
    [4.3, { no: 0 }], [4.45, { no: 1, lean: 0 }, quick], [5.05, { no: 1 }], [5.18, { no: 0 }], [4.6, { tall: 1.06 }], [5.1, { tall: 0.88, us: 0, turn: -0.35, shows: 0 }],
    // THEM!
    [5.26, { tall: 1.17, y: 0.1, turn: 0.05, us: 1, shows: 1, lean: 0.12 }, quick], [5.42, { y: 0, tall: 0.98 }, falls], [5.6, { tall: 1.05 }], [6.15, { shows: 1, us: 1, tall: 1.02, turn: 0.05 }], [6.35, { shows: 0, us: 0, turn: -0.4 }],
    // And out with them. First with the hands (that doesn't help), then with everything.
    ...bound(6.3, 6.6, [2, 3], 0.18), [6.6, { turn: -1.5, lean: 0.1, pushes: 0 }], [6.82, { pushes: 1, lean: 0.35 }], [7.05, { lean: 1.2, tall: 0.84 }, quick], [7.22, { lean: 0.85, tall: 0.92 }],
    [7.42, { lean: 1.3, tall: 0.8 }, quick], [7.56, { lean: 0.95, tall: 0.9 }], [7.78, { lean: 1.3, tall: 0.8 }, quick], [7.9, { lean: 0.7, tall: 0.95 }], [7.0, { way: 3 }], [7.4, { way: 4 }], [8.0, { pushes: 1 }], [8.12, { lean: 1.3, tall: 0.82 }, quick], [8.2, { pushes: 0 }], [8.45, { lean: -0.1, tall: 1.06, turn: -1.5, dusts: 0 }],
    // So. That's that.
    [8.6, { dusts: 1, turn: -0.6, lean: 0, tall: 1 }], [8.95, { dusts: 1, us: 0, see: 1 }], [9.2, { us: 1, see: 0, turn: 0.05, dusts: 0 }, quick],
    // (And now they are the one.)
    [9.45, { us: 1, tall: 1, y: 0 }], [9.65, { tall: 1.24, y: 0.2 }, quick], [9.85, { y: 0, tall: 0.98 }, falls], [9.85, { duck: 0, us: 1, turn: 0.05 }], [9.98, { duck: 1, us: 0, turn: 1.3 }],
    ...bound(10.02, 10.5, [4, 1.75], 0.14),
    // I saw that.
    [10.5, { turn: 1.3, duck: 1, see: 0, warns: 0 }], [10.8, { turn: -0.75, see: 1, warns: 1, duck: 0, lean: 0.2 }], [10.9, { tall: 1.12 }, quick], [11.1, { turn: -0.75, warns: 1, tall: 1.04, way: 1.75 }], [11.1, { see: 1 }], [11.3, { warns: 0, see: 0 }], ...bound(11.3, 11.7, [1.75, 0], 0.34),
    [11.4, { turn: -0.75, lean: 0.1 }], [11.9, { turn: ACROSS.turn, lean: ACROSS.lean }],
  ]),
})];
const tries = improv(Object.fromEntries(Object.entries(TRIES).map(([is, [lasts]]) => [is, lasts])), { seed: 11, pause: [0.5, 2.2] });
const plans = new Map();
/** What `it` looks like, second by second. */
const plan = (it) => {
  if (!it.is) return null;
  if (!plans.has(it.n)) {
    const { they, he, across = [] } = TRIES[it.is][1]((j) => it.r(j), it.lasts);
    plans.set(it.n, { they: poses([[0, { ...IDLE, ...STILL }], ...they]), he: poses([[0, { tall: 1, lean: 0, roll: 0 }], ...he]), across: across.length ? poses(across) : null });
  }
  return plans.get(it.n);
};
/** The hand comes out over the table again: where in its piece (9.4 to 17.4) that is. Now they work with it for long, now hardly. */
const wants = improv({ all: [9, 13] }, { seed: 9, pause: [7, 15] });
const piece = ({ is, k, lasts }) => {
  if (!is) return DONE;
  const more = lasts - 8;
  return k < 4.2 ? 9.4 + k : k < 4.2 + more ? 13.6 : 13.6 + (k - 4.2 - more);
};

export default function moment({ scene }) {
  const group = new THREE.Group();
  const place = new THREE.Group(); // what stays in this room
  const who = thinker(scene);
  const table = work();
  let were = null; // how they stood, when they come back from there
  let cameAt = -9;
  const them = company(scene); // who goes along with them, out of here
  const ALSO = [1, 2, 0]; // who of those each of these is
  const screen = scope();
  // From the front of its screen to the hand: over them, as in a real one (cable.js).
  const tube = cable({ long: 3.5 });
  const team = TEAM.map(({ tone }) => person({ tone }).mask());
  // What the one behind the table keeps ready: two things.
  const tray = new THREE.Group();
  const plate = slab(0.7, 0.36, 0.04, clay('#ffffff'), { r: 0.08, bevel: 0.012 });
  plate.rotation.x = -Math.PI / 2;
  tray.add(plate);
  const ring = hoop(0.1, 0.028, clay(INK.teal));
  const tool = new THREE.Group();
  const grip = pill(0.034, 0.14, clay(INK.indigo));
  grip.position.y = 0.075;
  tool.add(pill(0.021, 0.33, clay(INK.sky)), grip);
  const stool = new THREE.Group();
  const seat = slab(0.62, 0.62, 0.08, clay(INK.sky), { r: 0.2 });
  seat.rotation.x = -Math.PI / 2;
  seat.position.y = STOOL - 0.05;
  stool.add(seat);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => {
    const leg = pill(0.035, STOOL - 0.14, clay('#ffffff'));
    leg.position.set(x * 0.2, STOOL / 2 - 0.05, z * 0.2);
    stool.add(leg);
  });
  place.add(table.group, screen, tray, ring, tool, stool, ...team);
  group.add(place, tube);
  const lens = who.lens('moment');
  const [held, lag] = [v3(), v3()];
  const heads = [{}, {}];
  const [tip, rests, off, plateAt, has, gives, spot] = Array.from({ length: 7 }, () => v3());
  // What the one across the table points at us with.
  const finger = pill(0.046, 0.18, clay('#ffffff'));
  place.add(finger);
  const AHEAD = v3(0, 1, 0);
  // He sets off, right through where they stand: they hop aside, to us, or back if they had hardly left.
  let leftAt = null;
  const goesTo = {};
  const aside = (who, p, left, clock) => {
    if (!left) return;
    goesTo[who] ??= p.z > 1.45 ? 1.0 : -0.45 * seg(p.z, 0.8, 1.3);
    const k = seg(clock - leftAt, 0, 0.26);
    p.z += goesTo[who] * k;
    p.y += 0.16 * Math.abs(goesTo[who]) * Math.sin(Math.PI * k);
  };
  let guy = { ...BEHIND }; // how the one behind stands

  return {
    group,
    lens,
    journey: JOURNEY,
    still: JOURNEY + LATE + 2.6,
    update({ tells, t, entered: e, out, left, clock, hero, cam, away }) {
      Object.assign(hero, { deep: SCREEN_DEEP, box: 0, doing: 0, hands: 0, glass: 0, light: 0, s: 1, y: 1.4 });
      Object.assign(cam, FIRST);
      const here = seg(e, 0, 1) * (1 - out);
      const again = t - e > 0.5;
      const now = t - JOURNEY + (again ? DONE : -LATE); // (first there is a sentence to be got out of the way: unfinished.js)
      tells.since = again || left ? null : t;
      const rest = now > DONE;
      const [act, plays] = [tries(Math.max(now - DONE, 0)), plan(tries(Math.max(now - DONE, 0)))];
      const hand = rest ? piece(wants(now - DONE)) : now; // where in the hand's piece they are
      if (!left) {
        leftAt = null;
        delete goesTo.they;
        delete goesTo.across;
      } else leftAt ??= clock;
      const there = left || !again ? 0 : away; // back again: they stand where they stood
      place.position.x = there;
      const gone = left && them.lent(group);
      if (!again) were = null;
      else if (!left && Math.abs(clock - e - cameAt) > 0.01) {
        cameAt = clock - e;
        were = them.leaves(group, clock);
      }
      if (were && !left) {
        them.clears(seg(e, 0, 0.35));
        team.forEach((p) => p.mask(seg(e, 1.3, 1.65)));
      }
      const lends = (i, s) => !left && them.lends(group, ALSO[i], { x: s.x, y: s.y ?? 0, z: s.z, turn: s.turn, roll: s.roll ?? 0, size: s.size, look: s.look, down: s.down, lean: s.lean, mask: 1 }, clock);
      const comes = (i) => {
        if (gone) return { size: 0, in: 1 };
        const s = again ? { size: were ? 1 : seg(e, 0, 1), tall: 1 } : springs(seg(t, 0.35 + i * 0.16, 1.35 + i * 0.16, (k) => k));
        return { size: s.size * (1 - out), in: s.tall };
      };

      // ── the one who works ──
      if (!left) who.take(group, since(e, clock));
      const pose = table.pose(clock);
      const [c, s] = [Math.cos(pose.turn), Math.sin(pose.turn)];
      tip.set(pose.x + pose.lx * c + pose.lz * s, pose.ly, pose.z - pose.lx * s + pose.lz * c);
      rests.set(pose.x + pose.rx * c + pose.rz * s, pose.ry, pose.z - pose.rx * s + pose.rz * c);
      // With all of them: they go where the hand goes.
      const [far, high] = [(tip.x - 0.1) / 0.36, (tip.y - 1.13) / 0.16];
      const adds = back(rest ? hand : now);
      if (rest && plays) {
        const { tall, lean, roll } = plays.he(act.k);
        Object.assign(adds, { tall, lean: adds.lean + lean, roll: adds.roll + roll });
      }
      const first = comes(-1);
      // Back again: they wait before the table until it has come, and then go round it.
      const waits = again ? 1 - seg(e, 1.95, 2.5) : 0;
      const comesBy = again ? seg(e, 0.6, 1.4) : 1; // (behind who is still standing there, and only then to the front)
      const doc = {
        ...pose, x: pose.x - 0.2 * Math.sin(Math.PI * waits), z: pose.z + 1.4 * waits * comesBy, size: first.size, tall: first.in * adds.tall + 0.022 * high, lean: pose.lean + 0.14 * far + adds.lean, roll: adds.roll,
        look: toward(pose, tip.x, tip.z) * 0.8, down: 0.85 - 0.12 * high - 0.6 * waits,
      };
      // The other hand: with the child; and hand and then it wants something.
      const asks = Math.max(span(hand, 9.5, 9.98, 12.5, 13.0), span(hand, 14.75, 15.2, 16.2, 16.75));
      const works = span(hand, 12.5, 13.0, 14.75, 15.2);
      const beckons = Math.max(0, Math.sin((hand - 10.0) * 11)) * span(hand, 9.98, 10.05, 10.75, 10.86) + 0.5 * Math.max(0, Math.sin((hand - 15.2) * 11)) * span(hand, 15.2, 15.25, 15.75, 15.85);
      const wags = Math.sin((hand - 11.2) * 20) * span(hand, 11.2, 11.28, 11.58, 11.68);
      off.copy(rests);
      if (works > 0 || asks > 0) {
        spot.set(WORKS.x + 0.07 * Math.sin(now * 2.6), WORKS.y + 0.025 * Math.sin(now * 5.2), WORKS.z + 0.03 * Math.cos(now * 2.6));
        off.lerp(ASKS, asks / Math.max(asks + works, 1)).lerp(spot, works);
        off.y += 0.3 * Math.sin(Math.PI * Math.max(asks, works)) * (asks + works < 0.999 ? 1 : 0) + 0.07 * beckons;
        off.x += 0.055 * wags;
      }
      const [l, r] = [hold(grasp(doc, tip.toArray()), [[waits, EASY.l]]), hold(grasp(doc, off.toArray()), [[waits, EASY.r]])];
      lens.on = who.holds(group) && who.put({ ...doc, lx: l[0], ly: l[1], lz: l[2], rx: r[0], ry: r[1], rz: r[2], bx: 1.35, by: 2.66, bz: -0.5, bubble: seg(t, again ? 0.5 : THINKS, again ? 1.7 : THINKS + 1.1, ease.out) * (1 - out) }, clock) && out < 0.99;
      table.show({ here, ink: seg(t, 1.2, 2.2) * (1 - out) }, clock);

      screen.sees(clock);
      const up = again ? 1 - out : seg(t, 0.3, 1.2, land) * here;
      grow(screen, up);

      // ── and who is with them ──
      const wonders = rest ? 0 : 0.34 * (span(now, 7.85, 8.15, 8.45, 8.75) - span(now, 8.45, 8.75, 9.1, 9.4));
      const at = (p, o, down = 0, more = 0) => [toward(p, o.x, o.z) * (1 - more), down];
      const breathes = (i) => 0.08 * Math.sin(clock * 0.5 + i);

      // The one behind: see `pale`. After that, on their toes once in a while; and then there is only the screen.
      {
        const p = { ...BEHIND, ...pale(now) };
        const m = rest ? { ...IDLE, ...(plays ? plays.they(act.k) : {}) } : { perch: span(now, 1.9, 2.15, 2.95, 3.15), crouch: span(now, 3.05, 3.25, 3.75, 3.95), winds: Math.max(span(now, 3.9, 4.0, 4.05, 4.15), span(now, 4.56, 4.7, 4.76, 4.88)), shrugs: span(now, 6.45, 6.7, 6.95, 7.2), heaves: span(now, at_(DUCKS), at_(HEAVES), at_(HEAVES + 0.4), at_(HEAVES + 0.75)), dusts: span(now, at_(HEAVES + 0.8), at_(HEAVES + 0.95), at_(HEAVES + 1.45), at_(HEAVES + 1.7)), waves: 0, copies: 0, stool: 0 };
        if (rest) {
          // In between: the hands, the screen, the others; and what they will try next.
          const [look, down] = glances(now, [[0, 0.05], at(p, SCOPE), at(p, HOLDS), [0.15, 0.3]], { seed: 12, every: [1.4, 3.6] });
          const idle = plays ? 1 - span(act.k, 0, 0.4, act.lasts - 0.4, act.lasts) : seg(now, DONE, DONE + 0.7);
          Object.assign(p, m, { look: mix(m.look, look, idle), down: mix(m.down, down, idle) });
          if (act.is === 'fronts') {
            onWay('they', m.way, spot);
            Object.assign(p, { x: spot.x, z: spot.z });
            aside('they', p, left, clock);
          }
        }
        const there_ = clamp(m.stool);
        stool.position.set(mix(-3.1, NEAR.x - 0.14, seg(m.stool, 0, 1)), 0, NEAR.z + 0.02);
        stool.rotation.set(0, 0.3, p.roll * 0.5 * (p.y > 0.3 && there_ > 0.99 ? 1 : 0));
        grow(stool, seg(m.stool, 0, 0.5));
        const { size, in: k } = comes(2);
        // Up go the hands, and they come down a little after them.
        const high = (ago) => (rest ? (plays ? plays.they(Math.max(act.k - ago, 0)).y ?? 0 : 0) : pale(now - ago).y ?? 0);
        const air = (Array.from({ length: 15 }, (_, i) => seg(i ? high(i / 60) : p.y, 0.06, 0.4)).reduce((sum, h_) => sum + h_, 0) / 15) * (1 - there_);
        const says = Math.sin(clock * 9) * m.waves;
        const turns = clock * 2.2;
        const both = (x) => hold([x * 0.4, 0.55, 0.12], [
          [m.perch, [x * 0.3, 0.92, 0.3]],
          [m.crouch, [x * 0.46, 0.5, 0.34]],
          [m.winds, [x * 0.42, 0.45, -0.32]],
          [air, [x * 0.45, 1.4, 0.06]],
          [m.shrugs, [x * 0.58, 0.86, 0.26]],
          [x < 0 ? 0 : m.waves, [0.46 + 0.1 * says, 1.52, 0.18]],
          [m.joy, [x * 0.5, 1.5 + 0.08 * x * Math.sin(clock * 12), 0.1]],
          [m.heels, [x * 0.6, 0.86 + 0.06 * x * Math.sin(clock * 10), 0.24]],
          [m.gasps, [x * 0.13, 1.06, 0.4]],
          [m.heaves, [x * 0.26, 0.98, 0.62]],
          [m.dusts, [x * 0.07, 0.8 + 0.08 * x * Math.sin(now * 11), 0.46]],
          [m.copies, x < 0 ? [-0.26, 0.66, 0.42] : [0.24 + 0.13 * Math.sin(turns), 0.82 + 0.07 * Math.sin(turns * 2), 0.44]],
        ]);
        guy = p;
        stands(team[2], walksBack(2, { ...p, size, tall: p.tall * k, lean: p.lean + breathes(2) * 0.6, tilt: wonders, l: both(-1), r: both(1) }, were?.[ALSO[2]], e, there), clock, 3);
        lends(2, { ...p, size });
      }

      // The one with the tray.
      const h = { ...HOLDS, ...holder(hand) };
      const ready = Math.max(span(hand, 10.5, 10.75, 13.2, 13.7), span(hand, 15.5, 15.75, 16.8, 17.2));
      const under = span(hand, 15.6, 15.9, 16.4, 16.85);
      {
        const acted = jumps(hand, [[0, [0, 0.7]], [1.6, at(h, SCOPE)], [4.3, at(h, NEAR, -0.1)], [6.2, [0, 0.6]], [7.3, at(h, SCOPE)], [10.4, at(h, ASKS, 0)], [10.72, [0, 0.8]], [11.0, at(h, ASKS, 0)], [11.85, [0.1, 0.8]], [12.15, at(h, ASKS, 0)], [12.9, at(h, ACROSS)], [14.3, at(h, SCOPE)], [15.5, at(h, ASKS, 0)], [16.95, at(h, ACROSS)], [17.3, at(h, SCOPE)]], { pace: 10, loose: 0.7 });
        // Between times: the screen mostly, what is on the tray, and the one who is up to something.
        const freely = rest ? glances(now, [at(h, SCOPE), [0, 0.7], at(h, NEAR, 0), at(h, SCOPE), at(h, ACROSS)], { seed: 21, every: [2, 5.5] }) : acted;
        if (rest && act.is === 'fronts') {
          const sees = span(act.k, 1.9, 2.2, 8.9, 9.4);
          at(h, guy, 0).forEach((v, i) => (freely[i] = mix(freely[i], v, sees)));
        }
        const off_ = rest ? Math.min(1 - span(hand, 9.9, 10.4, 16.95, 17.35), seg(now, DONE, DONE + 0.7)) : 0;
        const [look, down] = [mix(acted[0], freely[0], off_), mix(acted[1], freely[1], off_)];
        const { size, in: k } = comes(1);
        const me = { ...h, look, down, size, tall: h.tall * k, lean: h.lean + breathes(1) * 0.5, tilt: wonders };
        // Where the tray is: before them; or, just in time, where it is wanted.
        from(me, [0, mix(0.8, UP, ready), 0.52], plateAt);
        plateAt.lerp(spot.set(ASKS.x + LONG, ASKS.y - 0.22 - 0.05 * span(hand, 16.05, 16.12, 16.18, 16.4), ASKS.z - 0.02), under);
        const onTray = (dx, dz, o) => o.set(plateAt.x + dx * Math.cos(h.turn) + dz * Math.sin(h.turn), plateAt.y + 0.045, plateAt.z - dx * Math.sin(h.turn) + dz * Math.cos(h.turn));
        tray.position.copy(plateAt);
        tray.rotation.y = h.turn;
        grow(tray, size);

        // One hand holds it, the other gives: the ring first, and then what it was.
        const takes = hand < 11.98 ? [10.72, 10.88, 11.12, 11.55, 11.82] : [12.0, 12.08, 12.36, 12.6, 12.9];
        const [a, b, c2, d, f] = takes;
        const isRing = hand < 11.98;
        onTray(isRing ? -0.02 : 0.29, isRing ? 0 : 0.03, has);
        gives.copy(has).lerp(spot.set(ASKS.x + (isRing ? 0.31 : 2 * LONG), ASKS.y, ASKS.z), span(hand, b, c2, d, isRing ? f - 0.06 : f));
        gives.y += 0.12 * Math.sin(Math.PI * span(hand, b, c2, d, f));
        const gets = isRing ? span(hand, a, b, f, 11.98) : span(hand, 11.98, b, d, f);
        const edge = (x) => grasp(me, onTray(x * 0.35, 0.02, spot).toArray());
        stands(team[1], walksBack(1, { ...me, l: edge(-1), r: hold(edge(1), [[gets, grasp(me, gives.toArray())]]) }, were?.[ALSO[1]], e, there), clock, 2);
        lends(1, me);

        // The two things.
        grow(ring, size);
        const isUp = seg(hand, b, b + 0.12) * (1 - seg(hand, f - 0.12, f - 0.04));
        onTray(-0.17, 0, ring.position);
        ring.rotation.set(Math.PI / 2, 0, 0);
        if (isRing && hand > b) {
          ring.position.lerp(spot.set(gives.x - 0.13, gives.y + 0.01, gives.z + 0.02), isUp);
          ring.rotation.x = (Math.PI / 2) * (1 - 0.8 * isUp);
        }
        const mine = hand > 12.36 && hand < 15.98; // it is in the hand that asked
        grow(tool, mine && (left || !who.holds(group)) ? 0 : size);
        const lies = onTray(0.12, 0.03, tool.position);
        let slant = Math.PI / 2;
        if (hand > 12.08 && hand <= 12.36) lies.set(gives.x - LONG, gives.y, gives.z);
        else if (mine) {
          slant = mix(Math.PI / 2, 0.3 + 0.12 * Math.sin(now * 2.6), works);
          lies.set(off.x + Math.sin(slant) * LONG, off.y - Math.cos(slant) * LONG, off.z);
        } else if (hand >= 15.98 && hand < 16.12) lies.lerp(spot.set(ASKS.x + LONG, ASKS.y, ASKS.z), 1 - seg(hand, 15.98, 16.1, falls));
        tool.rotation.set(0, mine || (hand > 12.08 && hand < 12.36) ? 0 : h.turn * (hand > 12.36 ? seg(hand, 16.0, 16.4) : 1), slant);
      }

      // Across the table. They look for it in the hands, in the face, on the screen. It is in none of them.
      {
        // Once in a while they have to go and say something: see `fronts`.
        const goes = rest && plays?.across ? plays.across(act.k) : null;
        const busy = goes ? span(act.k, 2.3, 2.5, FRONT_LASTS - 0.5, FRONT_LASTS) : 0;
        const p = { ...ACROSS };
        if (goes) {
          onWay('across', goes.way, spot);
          // Pushing, they are where the other is: behind that back, at arm's length.
          if (goes.pushes > 0) spot.lerp(v3(guy.x + 1.36, 0, guy.z + 0.08), goes.pushes);
          Object.assign(p, { x: spot.x, z: spot.z, y: goes.y, turn: goes.turn, lean: goes.lean });
          aside('across', p, left, clock);
        }
        const hands = at(p, { x: 0.1, z: 0.7 }, 0.75);
        const face = at(p, pose, -0.1);
        const him = at(p, guy, plays ? 0.1 - 0.5 * plays.they(act.k).y : 0.1);
        const acted = rest ? jumps(hand, [[9.4, hands], [10.0, at(p, ASKS, 0.1)], [11.0, at(p, HOLDS)], [11.6, at(p, ASKS)], [12.2, at(p, HOLDS)], [14.4, hands], [15.4, at(p, ASKS)], [16.6, at(p, HOLDS)], [17.2, hands]], { pace: 8, loose: 0.7 }) : jumps(now, [[0, hands], [1.2, face], [2.5, hands], [4.15, at(p, NEAR, -0.15)], [4.5, at(p, NEAR, 0.1)], [4.95, at(p, NEAR, -0.4)], [5.4, at(p, NEAR, 0.1)], [6.3, hands], [7.15, at(p, SCOPE)], [9.5, hands], [10.0, at(p, ASKS, 0.1)], [11.0, at(p, HOLDS)], [11.6, at(p, ASKS)], [12.2, at(p, HOLDS)], [14.4, hands], [15.4, at(p, ASKS)], [16.6, at(p, HOLDS)], [17.2, hands]], { pace: 8, loose: 0.7 });
        const freely = rest ? glances(now, [hands, at(p, SCOPE), him, face, hands, him], { seed: 33, every: [1.8, 5] }) : acted;
        const off_ = rest ? Math.min(1 - span(hand, 9.5, 10.0, 16.9, 17.35), seg(now, DONE, DONE + 0.7)) : 0;
        const eyes = goes && gaze([0, 0.12], [[Math.max(goes.see, goes.pushes), at(p, guy, 0.05)], [goes.us, at(p, cam, -0.05)]]);
        const shakes = goes ? 0.32 * goes.no * Math.sin(act.k * 14) : 0; // the head: no
        const [look, down] = [mix(acted[0], freely[0], off_), mix(acted[1], freely[1], off_)].map((v, i) => (goes ? mix(v, eyes[i], busy) + (i ? 0.75 * goes.pushes : shakes) : v)); // (pushing: head down)
        const { size, in: k } = comes(0);
        // (How would I know?)
        const shrugs = span(hand, 13.2, 13.45, 13.85, 14.15) * (1 - busy);
        const shoves = rest ? 0 : span(now, at_(SHOVE[0] - 0.35), at_(SHOVE[0] - 0.02), at_(SHOVE[0] + 0.3), at_(SHOVE[1] + 0.35)); // (their eyes stay on the work)
        const both = (x) => hold([x * 0.34, 0.66, 0.3], [[shrugs, [x * 0.56, 0.9, 0.24]], [shoves, [x * 0.2, 1.0, 0.44 + 0.34 * seg(now, at_(SHOVE[0] - 0.05), at_(SHOVE[0] + 0.12), quick)]]]);
        const leaps = span(hand, 10.0, 10.3, 15.9, 16.5) * (1 - busy);
        let points = 0;
        const me = { ...p, tall: k * (1 + 0.06 * shrugs) * (goes ? goes.tall : 1) };
        const [l, r] = [both(-1), both(1)];
        if (goes) {
          const beat = Math.sin(act.k * 14);
          // No: both arms, over each other and out. Them: one hand points, twice, the other is thrown out as well.
          const no = (x) => [x * (0.38 + 0.32 * beat), 1.5 - 0.12 * beat, 0.4 + 0.05 * x];
          const jabs = 0.16 * Math.max(0, Math.sin((act.k - 5.45) * 10));
          const them = grasp(me, [p.x - 0.14, p.y + 0.86, p.z + 0.72 + jabs]);
          const out_ = [-0.76, 1.12 + 0.05 * beat, 0.16];
          const you = v3(guy.x - p.x, 0, guy.z - p.z).normalize();
          const warns = [p.x + you.x * 0.72, p.y + 1.12 + 0.07 * Math.sin((act.k - 10.6) * 14), p.z + you.z * 0.72];
          const pushed = (x) => grasp(me, [guy.x + 0.42, 0.72, guy.z + 0.06 - 0.17 * x]);
          const dusts = (x) => [x * 0.07, 0.8 + 0.08 * x * Math.sin(act.k * 8.5), 0.5];
          [-1, 1].forEach((x, i) => [l, r][i].splice(0, 3, ...hold([l, r][i], [[goes.duck, [x * 0.3, 0.55, 0.32]], [goes.no, no(x)], [goes.pushes, pushed(x)], [goes.dusts, dusts(x)], [goes.shows, x < 0 ? out_ : them], [x < 0 ? 0 : goes.warns, grasp(me, warns)]])));
          // The finger is where that hand is, and points on from there.
          finger.quaternion.setFromUnitVectors(AHEAD, goes.shows > 0 ? spot.set(-0.1, -0.12, 1).normalize() : you.setY(0.1).normalize());
          finger.position.copy(from({ ...me, size }, r)).addScaledVector(goes.shows > 0 ? spot : you, 0.15);
          points = seg(Math.max(goes.shows, goes.warns), 0.6, 1) * size;
        }
        stands(team[0], walksBack(0, { ...me, size, look, down, tilt: wonders, lean: p.lean + breathes(0) + 0.1 * leaps + 0.55 * shoves * seg(now, at_(SHOVE[0] - 0.05), at_(SHOVE[0] + 0.12), quick), l, r }, were?.[ALSO[0]], e, there), clock, 1);
        lends(0, { ...me, size, look, down });
        grow(finger, points);
      }

      // And the tube, over all that. (Where the hand was a moment ago, the middle of it still is.)
      const p0 = table.pose(clock - 0.22);
      lag.set(p0.x + p0.lx * c + p0.lz * s, p0.ly, p0.z - p0.lx * s + p0.lz * c).sub(tip).add(held.copy(tip).setY(tip.y + 0.02));
      heads.forEach((o, i) => { // (who jumps up under it lifts it)
        team[i].updateWorldMatrix(true, true);
        group.worldToLocal(team[i].parts.head.getWorldPosition(spot));
        Object.assign(o, { x: spot.x, y: spot.y, z: spot.z, r: HEAD.r * 1.06 });
      });
      tube.hangs(FIXED, RISES, held, COMES_IN, lag, heads).show(0, again ? up * seg(e, 2.02, 2.7, ease.sine) : up, up > 0.02 && Math.abs(there) < 0.05 ? 1 : 0, 0);
    },
  };
}
