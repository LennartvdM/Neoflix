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
 * Behind them someone puts theirs on in the same seconds: a doctor in Leiden,
 * in the shots of real life (broll.js). Once.
 * AFTER THAT. How does it look? (The owner, 2026-12-22: they "are judging how
 * he looks, but it's not really a bold fashion statement so everyone is kind
 * of awkward about what they're even mean to feedback on, just subtle comedy";
 * "awkward glances at each other".) See `VERDICTS`. Small, dry, and with long
 * silences: the silence is the joke.
 */
import * as THREE from 'three';
import { ROOMS } from '../operator.js';
import { clamp, ease, grow, mix, seg, span, v3 } from '../kit.js';
import { grasp, hold, poses } from '../acting.js';
import { AGAIN, broll } from '../broll.js';
import { BESIDE, company } from '../company.js';
import { SCREEN_DEEP } from '../hero.js';
import { jumps } from '../handheld.js';
import { glances, improv, settles } from '../improv.js';
import { BROW, headset, notion, thinker } from '../thinker.js';
import { lawyer } from '../lawyer.js';
import { MIDDLE } from './beside.js';
import { EASY, from, onHead, since, stretched, toward } from './troupe.js';

const JOURNEY = 4.4;
const DONE = 13;
/** In seconds from the place (the first two are before it): out of the thought; held out; a hand on it, it is theirs, it goes up, it is on, its light. */
const [PLUCK, OUT_AT] = [2.12 - JOURNEY, 0.05];
const [TAKES, THEIRS, UP, ON, LIT] = [3.7, 4.16, 4.95, 5.85, 7.85];
/** Where the pale one brings it to, and where they stand once it is on. */
const BEFORE = { x: -1.24, z: 0.66, turn: 1.75 };
const ASIDE = { x: -1.72, z: 1.0, turn: 1.45 };
const OUT = v3(-0.5, 0.78, 0.98);
/** The footage: over the shoulders of who stands before it; and which second of it is on when we arrive. */
const REAL = { x: 2.95, y: 2.75, z: -2.6, from: -4.7 };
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
  [TAKES, { lean: 0.12, tall: 0.97, down: 0.35 }], [3.92, { lean: -0.2, tall: 1.02 }], [4.02, { lean: 0.05, tall: 0.99 }], [THEIRS, { lean: -0.3 }], [4.28, { lean: -0.5, tall: 1.06, turn: -0.7 }, quick],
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

// ── well, how does it look? ──
/** Whoever stands there and has nothing to say. `w0`..`w2`: looks at that one instead of at them. */
const MUTE = { w0: 0, w1: 0, w2: 0, us: 0, down: 0, tilt: 0, tall: 1, lean: 0, near: 0, roll: 0, raise: 0, neck: 0, claps: 0, turn: 0, look: 0, mine: 0 };
/** `a` begins, `b` is who they turn to (the two on the right have each other), `c` is the pale one, who has only us (`us`); `him`: who it is all about. */
const VERDICTS = {
  // You say something. No, you.
  glance: [[4.8, 5.8], ({ b, a, c, r, T }) => {
    const [to, back] = [0.9 + 0.5 * r(5), T - 1.5];
    return {
      [a]: [[0.3, {}], [0.62, { [`w${b}`]: 1, tilt: 0.06 }], [back, { [`w${b}`]: 1, tilt: 0.06 }], [back + 0.2, { [`w${b}`]: 0, tilt: 0, tall: 1.04 }, quick], [back + 0.7, { tall: 1 }]],
      [b]: [[to, {}], [to + 0.35, { [`w${a}`]: 1 }], [to + 1.0, { down: 0, tall: 1 }], [to + 1.35, { down: -0.12, tall: 1.03 }], [back + 0.06, { [`w${a}`]: 1, down: -0.12, tall: 1.03 }], [back + 0.26, { [`w${a}`]: 0, down: 0 }, quick], [back + 0.8, { tall: 1 }]],
      [c]: [[back - 0.9, {}], [back - 0.4, { us: 1 }], [T - 0.7, { us: 1, tall: 1 }], [T - 0.2, { us: 0 }]],
      him: [],
    };
  }],
  // It is … Well. It is certainly there.
  almost: [[4.8, 5.8], ({ a, b, T }) => ({
    [a]: [[0.4, { tall: 0.98 }], [0.9, { raise: 1, lean: 0.35, tall: 1.05, near: 0.4 }], [2.0, { raise: 1, lean: 0.35, tall: 1.05, tilt: 0 }], [2.35, { raise: 0.72, tilt: 0.1 }], [2.9, { raise: 0.72, tilt: 0.1, near: 0.4 }], [3.5, { raise: 0, lean: 0, tall: 0.96, tilt: 0, near: 0 }], [3.7, { down: 0 }], [4.1, { down: 0.55 }], [T - 0.7, { down: 0.55, tall: 0.96 }], [T - 0.2, { down: 0, tall: 1 }]],
    [b]: [[1.0, {}], [1.3, { [`w${a}`]: 1 }], [3.6, { [`w${a}`]: 1 }], [4.0, { [`w${a}`]: 0 }]],
    him: [[0.9, { mine: 0 }], [1.3, { mine: 1 }], [3.8, { mine: 1 }], [T - 0.3, { mine: 0 }]],
  })],
  // Mm. Mm-hm. And so say all of them; a little after each other.
  nods: [[3.8, 4.6], ({ a, b, c }) => {
    const nod = (t, k) => [[t, { down: 0 }], [t + 0.35, { down: 0.34 * k }], [t + 0.7, { down: 0.02 }], [t + 1.0, { down: 0.24 * k }], [t + 1.4, { down: 0 }]];
    return { [a]: nod(0.3, 1), [b]: [...nod(1.1, 0.8), [1.0, { [`w${a}`]: 0 }]], [c]: nod(2.05, 1.1), him: [] };
  }],
  // From this side? From that side, then.
  weighs: [[5.2, 6.2], ({ a, T }) => ({
    [a]: [[0.6, { tilt: 0.24, lean: 0.15 }], [1.7, { tilt: 0.24, near: 0.3 }], [2.3, { tilt: -0.24, near: 0.7 }], [3.3, { tilt: -0.24, near: 0.7, lean: 0.4 }], [3.8, { tilt: 0, lean: 0.4 }], [T - 1.1, { lean: 0.4, near: 0.7 }], [T - 0.3, { lean: 0, near: 0 }]],
    him: [],
  })],
  // Do we clap? We don't.
  claps: [[3.6, 4.2], ({ a, b, c, T }) => ({
    [a]: [[0.4, {}], [0.75, { claps: 1, tall: 1.03 }], [1.85, { claps: 1, tall: 1.03 }], [2.5, { claps: 0, tall: 0.97 }], [2.6, { down: 0 }], [2.9, { down: 0.4 }], [T - 0.2, { down: 0, tall: 1 }]],
    [b]: [[0.95, {}], [1.2, { [`w${a}`]: 1 }], [2.7, { [`w${a}`]: 1 }], [3.0, { [`w${a}`]: 0 }]],
    [c]: [[1.5, {}], [1.9, { us: 1 }], [2.7, { us: 1 }], [3.1, { us: 0 }]],
    him: [],
  })],
  // An itch, there, just now; and the ceiling is nice here.
  itches: [[4.0, 5.0], ({ a, b, T }) => ({
    [a]: [[0.5, { neck: 1, tilt: 0.12, [`w${b}`]: 0 }], [1.3, { neck: 1, down: 0 }], [1.7, { down: -0.4, look: 0.5, neck: 1 }], [T - 1.3, { down: -0.4, look: 0.5, neck: 1, tilt: 0.12 }], [T - 0.6, { down: 0, look: 0, neck: 0, tilt: 0 }]],
    him: [],
  })],
  // The profile, perhaps. Yes! All three, at once, much too quickly.
  profile: [[5.6, 6.4], ({ T }) => {
    const yes = (d) => [[3.35 + d, { down: 0, tall: 1 }], [3.5 + d, { down: 0.38, tall: 0.98 }], [3.65 + d, { down: -0.02, tall: 1.03 }], [3.8 + d, { down: 0.38 }], [3.95 + d, { down: 0 }], [4.1 + d, { down: 0.3 }], [4.35 + d, { down: 0, tall: 1 }]];
    return {
      0: yes(0.05), 1: yes(0), 2: [...yes(0.12), [4.9, { w1: 0 }], [5.1, { w1: 1 }], [T - 0.3, { w1: 1 }], [T, { w1: 0 }]],
      him: [[0.3, { mine: 1, tall: 1 }], [0.8, { turn: -0.75, look: -0.2, down: -0.12, tall: 1.05, mine: 1 }], [1.7, { turn: -0.75 }], [2.3, { turn: 0.75, look: 0.2, tall: 1.05 }], [3.0, { turn: 0.75, look: 0.2, down: -0.12 }], [3.35, { turn: 0.2, look: 0.45, down: 0 }], [4.6, { turn: 0.2, look: 0.45, tall: 1.05 }], [T - 0.4, { turn: 0, look: 0, tall: 1, mine: 1 }], [T, { mine: 0 }]],
    };
  }],
};
const verdicts = improv(Object.fromEntries(Object.entries(VERDICTS).map(([is, [lasts]]) => [is, lasts])), { seed: 6, pause: [0.9, 2.8], first: 'glance' });
const acted = new Map();
/** Who does what in `it`: a set of numbers for 0, 1, 2 and `him`. */
const verdict = (it) => {
  if (!it.is) return null;
  if (!acted.has(it.n)) {
    const alone = ['weighs', 'itches'].includes(it.is) && it.r(2) > 0.6;
    const a = alone ? 0 : it.r(1) > 0.5 ? 2 : 1;
    const b = alone ? 1 : 3 - a;
    const rows = VERDICTS[it.is][1]({ a, b, c: 3 - a - b, r: it.r, T: it.lasts });
    acted.set(it.n, { a, ...Object.fromEntries([0, 1, 2, 'him'].map((i) => [i, poses([[0, MUTE], ...(rows[i] || [])])])) });
  }
  return acted.get(it.n);
};

export default function offer({ scene }) {
  const group = new THREE.Group();
  const who = thinker(scene);
  const lens = who.lens('offer');
  const them = stretched(company(scene));
  const real = broll('glasses', { h: 4.0 });
  real.position.set(REAL.x, REAL.y, REAL.z);
  // The idea, and the thing.
  const mark = headset();
  mark.scale.setScalar(2.1);
  mark.rotation.set(0.15, 0.5, 0);
  const idea = notion(mark);
  mark.position.set(-0.1, -0.2, 0.15);
  const camera = headset();
  group.add(real, idea, camera);
  const [held, brow, spot, shift] = [v3(), v3(), v3(), v3()];
  const [q, turned] = [new THREE.Quaternion(), new THREE.Quaternion()];
  const e3 = new THREE.Euler();
  let had = false;
  // Somebody points at "(not affiliated)": in comes a lawyer, and for as long as that takes no time goes by for the others (`lag`).
  const he = lawyer();
  group.add(he.group);
  let [called, lag, was] = [false, 0, { e: 0, clock: null }];

  return {
    group,
    lens,
    journey: JOURNEY,
    arrive: 1,
    still: JOURNEY + 1.2,
    both: true, // (what one points at there answers all the same)
    picks(n) { called = n >= 0; },
    update({ tells, close, t, entered: e, out, left, clock: runs, hero, cam, away }) {
      if (e < was.e - 0.5) {
        he.clears();
        [lag, called] = [0, false];
      }
      const dt = was.clock === null ? 0 : clamp(runs - was.clock, 0, 0.1);
      was = { e, clock: runs };
      he.wants(called && !left && t >= JOURNEY + 0.2);
      lag += dt * he.goes(dt);
      tells.print = left ? null : he.reads();
      const clock = runs - lag;
      Object.assign(hero, { deep: SCREEN_DEEP, box: 0, doing: 0, hands: 0, glass: 0, light: 0, s: 1, y: 1.4 });
      Object.assign(cam, ROOMS.beside);
      const again = t - e > 0.5;
      const now = t - lag - JOURNEY + (again ? DONE : 0);
      const there = left ? 0 : away;
      const rest = now > DONE;
      const act = verdicts(Math.max(now - DONE, 0));
      const says = rest ? verdict(act) : null;
      const mute = [0, 1, 2, 'him'].map((i) => (says ? says[i](act.k) : MUTE));
      const gone = 1 - seg(out, 0, 0.7);

      if (!left) {
        if (!them.holds(group)) had = them.take(group, since(e, runs));
        who.take(group, since(e, runs));
      }
      // (Before its beginning it waits with its first picture, past its end with its last.)
      // As soon as the lawyer looks round the edge it goes out of sight, and then goes on where it was.
      real.plays(again ? e - lag - AGAIN : now + REAL.from, 1 - clamp(Math.max(out * 4, he.hushes())), !!left);
      real.position.x = REAL.x + there;

      he.shows(runs, there, gone, close);

      // ── how everyone stands ──
      const doc = { x: MIDDLE.x, z: MIDDLE.z, ...doctor(now) };
      const one = pale(now);
      const jolt = he.jolts(); // (his case lands)
      doc.y += jolt;
      one.y += jolt * 1.3;
      // Well? From one to the other.
      const asks = seg(now, DONE, DONE + 0.7);
      if (rest) {
        const him = mute[3];
        const [to, low] = glances(now, [[0, 0], [toward(doc, ASIDE.x, ASIDE.z), 0], [0, 0.08], [toward(doc, BESIDE[1].x, BESIDE[1].z), 0], [toward(doc, BESIDE[2].x, BESIDE[2].z), 0]], { seed: 14, every: [1.6, 4.2], takes: 0.5 });
        const at = says && act.is === 'almost' ? [ASIDE, BESIDE[1], BESIDE[2]][says.a] : null;
        const look = at ? toward(doc, at.x, at.z) : him.look;
        Object.assign(doc, { look: mix(to * 0.8 * asks, look, him.mine), down: mix(low * asks, him.down, him.mine), turn: doc.turn + him.turn, tall: doc.tall * him.tall });
      }
      const walks = again ? 0 : span(now, -1.0, -0.85, -0.4, -0.22);
      const stride = Math.sin((now + 1) * 8);
      one.y += 0.08 * Math.abs(stride) * walks;
      one.roll += 0.07 * stride * walks;
      if (rest) {
        const m = mute[0];
        Object.assign(one, { tall: one.tall * m.tall, lean: one.lean + m.lean, tilt: m.tilt, x: one.x + 0.25 * m.near });
      }
      /** Where the ones around look: at who has it on, or at each other. */
      const stand = [one, BESIDE[1], BESIDE[2]];
      /** Whom they turn to, and how much; a glance takes the shoulders along. */
      const US = (i) => [0, 1, 2].filter((j) => j !== i).map((j) => [mute[i][`w${j}`], stand[j].x, stand[j].z]).concat([[mute[i].us, 0.4, 9]]);
      const sees = (i, me, to) => {
        const m = mute[i];
        const idle = 0.1 * settles(clock, { seed: 50 + i, every: [1.5, 4], takes: 0.5 })[0] * (rest ? asks : 0);
        return US(i).reduce((l, [k, x, z]) => mix(l, toward(me, x, z), k), to) + m.look + idle;
      };
      const shoulders = (i, me) => US(i).reduce((s_, [k, x, z]) => s_ + k * 0.62 * toward(me, x, z), 0);
      if (rest) one.turn += shoulders(0, one);
      const mutes = (i, x) => {
        const m = mute[i];
        const open = 0.5 + 0.5 * Math.cos(now * 8.5);
        return [
          [x > 0 ? m.raise : 0, [0.24, 1.02, 0.42]],
          [x > 0 ? m.neck : 0, [0.3, 1.2 + 0.03 * Math.sin(now * 9), -0.14]],
          [m.claps, [x * (0.09 + 0.12 * open), 0.86, 0.36]],
        ];
      };

      // ── the thing: in the thought, in their hands, held out, in the other's, on the head ──
      const has = again ? 0 : seg(t, 0.95, 1.4, ease.land);
      const plucked = now >= PLUCK;
      idea.position.set(CLOUD.x + there, CLOUD.y + 0.03 * Math.sin(clock * 1.4) * (1 - seg(now, PLUCK - 0.3, PLUCK)), CLOUD.z);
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
        from(one, [0, 0.76, 0.66], held);
        if (now < PLUCK + 0.3) held.lerpVectors(cloudAt, spot.copy(held), seg(now, PLUCK + 0.04, PLUCK + 0.4));
        const far = seg(now, -0.1, 0.12, quick);
        const nearer = span(now, 1.95, 2.05, 2.5, 2.8);
        const tug = 0.07 * (span(now, 3.76, 3.9, 3.92, 4.01) + span(now, 4.02, THEIRS, 9, 10));
        held.lerp(spot.set(OUT.x + 0.05 * nearer + tug, OUT.y + 0.015 * Math.sin(clock * 2) + 0.03 * nearer, OUT.z), far);
        held.y -= 0.02 * span(now, 3.18, 3.22, 3.24, 3.4);
        // In theirs: before them; over the head; and down.
        held.lerp(from(doc, [0, 0.8, 0.72], spot), seg(now, THEIRS, THEIRS + 0.24));
        onHead(doc, [0, BROW.y, BROW.z], brow);
        if (up > 0) {
          from(doc, [0, 1.74, 0.3], spot);
          held.lerp(spot, seg(now, UP, 5.3, quick)).lerp(brow, seg(now, 5.42, ON - 0.01, falls));
        }
      }
      e3.set(doc.down * 0.5 + doc.lean * 0.3, doc.turn + doc.look, 0, 'YXZ');
      turned.setFromEuler(e3);
      q.setFromEuler(e3.set(dip, yaw, 0, 'YXZ')).slerp(turned, seg(now, 5.3, ON - 0.02));
      if (worn) onHead(doc, [0, BROW.y, BROW.z], held);
      /** A hand on its side (`x` -1 the left of it, as we see it), of who stands like `s_`. */
      const side = (s_, x, more = 0) => {
        const c = clamp(Math.cos(worn ? doc.turn + doc.look : yaw) * 2.4, -1, 1); // (turned round, they change over in front of it)
        spot.set(x * c * (SIDE * (worn ? 1 : s) + 0.05 + more), 0, 0).applyQuaternion(worn ? turned : q);
        return grasp(s_, spot.add(held).toArray());
      };
      /** As long as somebody else has it by its sides: from above and from below, on the edge that is nearest. */
      const over = seg(now, THEIRS + 0.02, THEIRS + 0.24);
      const theirs = (x) => {
        const by = side(doc, x, now > ON ? 0.02 : 0);
        if (over === 1) return by;
        spot.set(0.09, -x * 0.19, 0).applyQuaternion(q);
        return hold(grasp(doc, spot.add(held).toArray()), [[over, by]]);
      };

      if (them.holds(group)) {
        const size = had ? 1 : seg(e, 0.2, 1);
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
          [again ? 0 : span(now, 9.78, 9.95, 10.6, 10.95), x > 0 ? [0.32, 1.36 + 0.035 * Math.sin(now * 16), 0.12] : [-0.33, 0.42, 0.02]],
          ...mutes(0, x),
        ]);
        const [glance, low] = again || now > LIT
          ? [sees(0, one, face), rest ? mix(one.down, -0.05, asks) + mute[0].down : one.down]
          : [jumps(now, [[-9, one.look], [-3.32, one.look], [-2.7, one.look], [PLUCK + 0.3, 0], [-0.9, face], [0.05, eyes], [0.55, face], [1.9, face], [3.0, eyes], [3.4, face], [TAKES, eyes], [4.4, face]], { pace: 9, loose: 0.75 }), one.down];
        them.put(0, { ...one, tone: undefined, size: shown(0), x: one.x + there, look: glance, down: low, tilt: one.tilt, l: both(-1), r: both(1) }, runs);

        [1, 2].forEach((i) => {
          const o = others[i - 1](now);
          const b = BESIDE[i];
          // (When all of them are left behind, the one at the back makes way for who walks on.)
          const me = { x: b.x - NEAR * o.near - 0.22 * mute[i].near, z: b.z - (i === 2 ? 1.2 * seg(out, 0.004, 0.2) : 0), turn: b.turn - 0.3 * o.near };
          if (rest) me.turn += shoulders(i, me);
          const eyes = toward(me, doc.x, doc.z);
          const at = (x, z) => toward(me, x, z);
          const look = rest ? sees(i, me, eyes) : jumps(now, [[-9, eyes], [-3.2 + i * 0.15, at(CLOUD.x, CLOUD.z)], [0.6 + i * 0.1, eyes], [3.0, at(OUT.x, OUT.z)], [4.5, eyes]], { pace: 7 });
          const stiff = again ? 0 : span(now, 10.95, 11.1, 11.75, 12.2);
          const awaits = again ? 0 : span(now, 5.6 + i * 0.1, 5.95, 7.7, 8.0);
          const hands = (x) => hold(x < 0 ? EASY.l : EASY.r, [[awaits, [x * 0.13, 0.84, 0.33]], [stiff, i === 2 && x < 0 ? [-0.3, 1.38 + 0.03 * Math.sin(now * 15), 0.12] : [x * 0.33, 0.42, 0.02]], ...mutes(i, x)]);
          them.put(i, he.moves(i - 1, { size: shown(i), ...me, x: me.x + there, tall: o.tall * mute[i].tall, lean: o.lean + mute[i].lean, tilt: mute[i].tilt, roll: o.roll, y: o.y + jolt * (0.8 + 0.3 * i), look, down: o.down + mute[i].down - (now > -3.3 && now < 0.6 && !again ? 0.3 * span(now, -3.2, -2.9, -2.0, -1.6) : 0), l: hands(-1), r: hands(1) }), runs);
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
      const lit = again ? 1 : seg(now, LIT, LIT + 0.12) * (1 - 0.7 * span(now, LIT + 0.12, LIT + 0.2, LIT + 0.22, LIT + 0.36));
      onHead(doc, [0, BROW.y, BROW.z], brow);
      const hands = {};
      for (const [f, x] of [['l', -1], ['r', 1]]) {
        const far = Math.sin(now * 2.1 + x);
        const h = again ? (x < 0 ? EASY.l : EASY.r) : hold(x < 0 ? EASY.l : EASY.r, [
          [seg(now, -3.9, -3.3) * (1 - seg(now, 0.3, 0.55)), [x * 0.35, 0.44, 0.2]],
          [span(now, 0.35, 0.55, 0.7, 1.0), [x * 0.5, 0.85, 0.12]],
          [x < 0 ? span(now, 1.5, 1.74, 2.15, 2.5) : 0, [-0.03, 0.8, 0.34]], // me?
          [x < 0 ? span(now, 2.9, 3.18, 3.22, 3.34) : 0, side(doc, 1)], // a finger on it
          [x < 0 ? span(now, 3.24, 3.38, 3.45, 3.62) : 0, [-0.36, 0.95, 0.1]],
          [seg(now, 3.52, TAKES) * (1 - seg(now, 6.58, 6.85)), theirs(x)],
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
      }, runs);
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
