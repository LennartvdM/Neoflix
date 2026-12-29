/**
 * Beside you: "If only you could just hand it over. Put into words, it blurs."
 *
 * JOURNEY. A time-out (the owner, 2026-12-23: "The operation succeeded but not as smooth as
 * he hoped so he's more like a team coach taking a T break and huddle […] Also his crew should
 * be right behind him (but they have inertia, he leads)"). The mask off, and out goes the air.
 * Come along, you three. It is near (`near`): round the corner, not another wing, and past who is about there.
 * They look at each other, and set off, later each, and have to hurry (`crew`). He stops; they do not,
 * quite. Heads together, a hand on two shoulders. And one step back, for he has something to say.
 * The thought is over their head all the way, as sharp as ever; it swings along behind, and goes on a little when they stop.
 * PLACE, in seconds after arriving (the numbers in the code are those of the
 * piece itself: see `paced`). They tell it. (The owner, 2026-12-22: "Or
 * the thought is sharp but when he tries to vocalize it's blurred".)
 * 0 to 7. A deep breath, and out of the mouth comes a small white cloud with
 * the very same picture in it. They take it in both hands and throw it over;
 * and on its way it goes out of focus. One for each of the three, who catch it.
 * 7 to 11.4. Is it clear? The pale one turns theirs upside down, and back. The
 * second holds it far off, and very near. The third looks whether the
 * neighbour's is any better. Then three heads, to one side. They put it up
 * over their heads: this is what they have.
 * 11.4 to 17.2. It was so clear. There it is! They will just take it down and
 * give it to them. They jump, and it jumps. They jump higher. On their toes,
 * with one hand: it stays just out of reach, for it is in their head. They
 * look at us.
 * AND ON IT GOES (`ACTS`), one thing at a time and never in the same order.
 * They don't give up: they tell it once more, to one of the three (and it
 * blurs again); they act as if they were not looking, and snatch; they knock
 * it out of one ear; they draw it in the air. And the three do what one does
 * with a thing that is not clear: wipe it, swap it with the neighbour's, and
 * bring it back (is it this one?), and have a look at the side of that head,
 * to see if one can look in.
 */
import * as THREE from 'three';
import { gives } from '../notice.js';
import { leads } from '../pointing.js';
import { ROOMS } from '../operator.js';
import { ease, grow, mix, seg, span, v3 } from '../kit.js';
import { grasp, hold, poses } from '../acting.js';
import { SCREEN_DEEP } from '../hero.js';
import { jumps, steps } from '../handheld.js';
import { glances, settles as shifted } from '../improv.js';
import { BESIDE, company } from '../company.js';
import { thinker } from '../thinker.js';
import { lived, walks } from './lives.js';
import { EASY, before, from, since, springs, stretched, toward } from './troupe.js';

const JOURNEY = 6.9;
const [WAITS, WALKS] = [0.7, 4.1];
const STOPS = WAITS + WALKS;
const HUDDLE = [5.0, 5.55, 6.35, 6.95];
/**
 * The three on their way. `from`: where they stood at the table (moment.js has them there); `goes`: when they
 * set off; `late`: how many seconds behind him; `file`: where in the row; `close`: with their heads together.
 */
const CREW = [
  { from: { x: -1.85, z: 0.55, turn: 1.4 }, goes: 1.5, late: 0.4, every: 0.44, file: { x: -1.35, z: 0.75 }, close: { x: -1.08, z: 0.82, turn: 1.1 } },
  { from: { x: 1.22, z: 0.3, turn: -1.0 }, goes: 1.05, late: 0.15, every: 0.47, file: { x: -0.62, z: -0.3 }, close: { x: 1.12, z: 0.86, turn: -1.15 } },
  { from: { x: 0.42, z: -0.85, turn: -0.35 }, goes: 1.25, late: 0.28, every: 0.5, file: { x: -1.15, z: -0.75 }, close: { x: 0.56, z: -0.78, turn: -0.5 } },
];
/** `trails(secs)`: how far back from here he was, so long ago. So they come after him, and not along with him. */
function crew(i, t, trails) {
  const { from: at, goes, late, every, file, close } = CREW[i];
  const k = seg(t, goes - 0.1, goes + 1.9, ease.sine);
  const stays = trails(Math.max(t, 0)); // the table, and who still stands there
  const near = seg(t, STOPS - 0.35 + late, STOPS + 0.5 + late);
  const back = seg(t, HUDDLE[2] + 0.06 * i, HUDDLE[3] + 0.06 * i);
  const walk = steps(t, goes, STOPS + 0.35 + late, { every });
  const on = seg(t, goes, goes + 0.35) * (1 - seg(t, STOPS + late, STOPS + 0.4 + late));
  const brakes = span(t, STOPS + late - 0.25, STOPS + late, STOPS + late + 0.1, STOPS + late + 0.45);
  const s = { x: mix(at.x + stays, file.x + trails(late), k), z: mix(at.z, file.z, k) };
  // Round what stands there: the table, the screen.
  const there = s.x - stays;
  if (i === 0) s.z += 1.3 * span(there, -1.8, -0.4, 0.9, 2.9);
  if (i) s.z += [0, 0.5, 0.9][i] * span(there, 0.6, 2.1, 3.3, 5);
  // And to their side of him: round behind.
  s.x = mix(s.x, close.x, near) + (i ? 0 : 0.2 * brakes);
  s.z = mix(s.z, close.z, near) - (i === 1 ? 0.75 : 0) * Math.sin(Math.PI * near) ** 0.8;
  const hops = Math.sin(Math.PI * back);
  const both = span(t, ...HUDDLE);
  // There is no room left for the last: up, to have a look over it.
  const [peeps, dips] = i === 2 ? [Math.max(span(t, 5.42, 5.62, 5.68, 5.9), span(t, 5.98, 6.2, 6.28, 6.5)), Math.max(span(t, 5.28, 5.4, 5.42, 5.5), span(t, 5.86, 5.95, 5.98, 6.06))] : [0, 0];
  return {
    x: mix(s.x, BESIDE[i].x, back), z: mix(s.z, BESIDE[i].z, back),
    turn: mix(mix(mix(at.turn, 1.4, seg(t, goes - 0.1, goes + 0.4)), close.turn, seg(near, 0.35, 1)), BESIDE[i].turn, back),
    y: Math.max(walk.y, -0.2) * 0.085 * on + 0.1 * hops + 0.5 * peeps, roll: walk.roll * 0.05 * on,
    tall: 1 + 0.05 * walk.y * on - 0.08 * brakes - 0.05 * both + 0.12 * peeps - 0.14 * dips + 0.06 * hops + 0.06 * span(t, goes - 0.3, goes - 0.1, goes, goes + 0.3),
    lean: mix(0.1, 0.32, on) - 0.75 * brakes + 0.5 * both, swing: 0.22 * walk.x * on, both, on,
    // Did you hear that? Each at another, before they go.
    asks: span(t, 0.35, 0.6, goes - 0.15, goes + 0.1), look: [1.1, 0.9, 1.0][i] * (i === 1 ? -1 : 1) * 0.6,
    mask: 1 - seg(t, goes + 0.55, goes + 0.9), pulls: span(t, goes + 0.35, goes + 0.55, goes + 0.85, goes + 1.15),
  };
}
const DONE = 15.6;
/** Saying it and throwing it wants some room: there the piece goes slower. */
const paced = (s, from = 0.2, to = 5.2, slow = 1.36) => (s < from ? s : s < from + (to - from) * slow ? from + (s - from) / slow : s - (to - from) * (slow - 1));
/** Where what they hear ends up, and how large it is there; and how large in somebody's hands. */
const HEARD = [[-2.5, 2.3, 1.0], [2.0, 2.02, 1.35], [3.3, 2.32, 0.3]];
const SMALL = 0.36;
const [SAID, HELD] = [0.22, 0.29];
const EDGE = 1.72; // from the middle of such a cloud to where a hand has it, at size 1
/** Out of the mouth, thrown, caught, and up over the head. */
const GOES = [[0.75, 1.5, 2.3, 9.0], [2.62, 3.25, 4.02, 9.18], [3.78, 4.38, 5.2, 9.34]];
/** Where the one in the middle stands; `offer` and `rounds` begin from there. */
export const MIDDLE = { x: 0, z: 0.3, bx: 0.1, by: 2.92, bz: -0.5, bubble: 0.8 };

const { out: quick, in: falls } = ease;
const line = (k) => k;
const body = poses([
  [0, { y: 0, turn: 0, look: 0, down: 0.05, tall: 1, lean: 0, roll: 0 }],
  // To the first: a deep breath …
  [0.3, { turn: -0.55, look: -0.35, tall: 0.95 }], [0.7, { tall: 1.13, lean: -0.5, down: -0.25 }, quick], [0.98, { tall: 0.94, lean: 0.4, down: 0.1 }],
  // … they take it, and there it goes.
  [1.3, { turn: -0.1, tall: 0.91, lean: 0.2, look: -0.75 }], [1.52, { turn: -1.0, look: -0.15, tall: 1.12, lean: 0.75, down: 0 }, quick], [2.1, { tall: 1, lean: 0.25 }], [2.2, { turn: -0.95, look: -0.2 }],
  [2.45, { turn: 0.6, look: 0.4, tall: 0.96, lean: 0 }], [2.6, { tall: 1.08, lean: -0.4, down: -0.2 }, quick], [2.82, { tall: 0.97, lean: 0.4, down: 0.1 }],
  [3.05, { turn: 0.15, tall: 0.91, lean: 0.2, look: 0.7 }], [3.27, { turn: 1.05, look: 0.1, tall: 1.13, lean: 0.75, down: 0 }, quick],
  // The last is furthest: with a hop.
  [3.62, { tall: 1, lean: 0, turn: 0.85, look: 0.4 }], [3.76, { tall: 1.08, lean: -0.4, down: -0.2 }, quick], [3.96, { tall: 0.96, lean: 0.4, down: 0.1 }], [4.12, { y: 0 }],
  [4.18, { turn: 0.3, tall: 0.84, lean: 0.1, look: 0.7 }], [4.4, { turn: 1.3, look: 0.1, y: 0.24, tall: 1.18, lean: 0.5, down: -0.2 }, quick], [4.58, { y: 0, tall: 1.06 }, falls], [4.67, { tall: 0.82, down: 0 }, quick], [4.95, { tall: 1.03, lean: 0.1 }],
  // Well?
  [5.25, { turn: -0.55, look: -0.45, lean: 0.45, tall: 1.02 }], [6.5, { turn: -0.55, look: -0.45, lean: 0.4 }], [6.85, { turn: 0.55, look: 0.45, lean: 0.45 }], [8.2, { turn: 0.55, look: 0.45, lean: 0.35 }], [8.6, { turn: 0, look: 0, lean: 0.1, tall: 1 }],
  [9.3, { tall: 1, lean: 0, down: 0.05 }],
  // But there it is.
  [9.75, { down: -0.85, tall: 1.05, lean: -0.15 }], [10.15, { down: -0.85, tall: 1.05 }],
  [10.42, { tall: 0.8, lean: 0.15, down: -0.6 }], [10.64, { y: 0.34, tall: 1.18, lean: -0.05, down: -1 }, quick], [10.72, { y: 0.34, tall: 1.16 }], [10.92, { y: 0, tall: 1.06 }, falls], [11.0, { tall: 0.8, down: -0.5 }, quick],
  [11.24, { tall: 0.72, lean: 0.2, down: -0.6 }], [11.5, { y: 0.52, tall: 1.22, lean: -0.05, down: -1.05 }, quick], [11.61, { y: 0.52, tall: 1.18 }], [11.87, { y: 0, tall: 1.08 }, falls], [11.95, { tall: 0.74, down: -0.4 }, quick], [12.2, { tall: 1.03, roll: 0 }],
  // On their toes; just … not.
  [12.6, { tall: 1.2, y: 0.09, roll: 0.09, down: -1 }], [13.1, { tall: 1.23, y: 0.11, roll: 0.13 }],
  [13.4, { tall: 0.86, y: 0, roll: 0, lean: 0.5, down: 0.7 }], [13.95, { tall: 0.9, lean: 0.45, down: 0.8 }],
  // They look at us.
  [14.35, { tall: 1, lean: 0, down: 0 }], [14.55, { tall: 1.06, roll: -0.05 }, quick], [15.0, { tall: 1.06, roll: -0.05 }], [15.4, { tall: 1, roll: 0, down: 0.05 }],
]);
const all = { turn: 0, dx: 0, tall: 1, lean: 0.1, roll: 0, tilt: 0, far: 0.62, high: 0.84, round: 0 };
/** What each does with it: `far` how far off they hold it, `round` how far they have turned it. */
const gets = [
  poses([
    [1.5, all], [1.9, { tall: 0.94, lean: 0.25 }], [2.2, { tall: 1.05, lean: 0.35 }], [2.38, { tall: 0.9, lean: -0.5, dx: -0.07, far: 0.5 }, quick], [2.75, { tall: 1.02, lean: 0.15, dx: 0, far: 0.62 }], [2.95, { tall: 1 }],
    [3.3, { tilt: 0 }], [3.6, { tilt: 0.3 }], [4.7, { tilt: 0.3 }], [5.0, { tilt: 0, lean: 0.15 }],
    // The other way up?
    [5.2, { round: 0, tall: 0.95 }], [5.62, { round: Math.PI, tall: 1.05, tilt: -0.32 }], [6.15, { round: Math.PI, tilt: -0.32, tall: 1 }], [6.3, { tilt: 0.32 }], [6.5, { round: Math.PI, tilt: 0.32 }], [6.95, { round: Math.PI * 2, tilt: 0 }],
  ]),
  poses([
    [3.2, all], [3.6, { tall: 0.94, lean: 0.25 }], [3.9, { tall: 1.06, lean: 0.35 }], [4.1, { tall: 0.88, lean: -0.55, dx: 0.07, far: 0.5 }, quick], [4.5, { tall: 1.02, lean: 0.15, dx: 0, far: 0.62 }], [4.7, { tall: 1 }],
    // Far off. Very near.
    [6.7, { far: 0.62, lean: 0.15, high: 0.84 }], [7.05, { far: 0.98, lean: -0.65, high: 1.0, tall: 1.06 }], [7.45, { far: 0.98, lean: -0.65, tall: 1.06 }], [7.8, { far: 0.5, lean: 0.5, high: 0.98, tall: 0.94 }], [8.15, { far: 0.5, lean: 0.55, tall: 0.94 }], [8.45, { far: 0.62, lean: 0.1, high: 0.84, tall: 1 }],
  ]),
  poses([
    [4.4, all], [4.8, { tall: 0.94, lean: 0.2 }], [5.08, { tall: 1.12, lean: 0.25, high: 1.1 }], [5.3, { tall: 0.86, lean: -0.5, far: 0.5, high: 0.84 }, quick], [5.7, { tall: 1.02, lean: 0.15, far: 0.62 }], [5.9, { tall: 1 }],
    // Is theirs any better?
    [7.3, { turn: 0, dx: 0, lean: 0.1 }], [7.7, { turn: 0.35, dx: -0.16, lean: 0.75, tall: 1.08 }], [8.3, { turn: 0.35, dx: -0.16, lean: 0.75, tall: 1.08 }], [8.6, { turn: 0, dx: 0, lean: 0.1, tall: 1 }],
  ]),
];

// ── and on it goes ──
const DOC = { ...body(DONE), x: MIDDLE.x, z: MIDDLE.z, tilt: 0, dodge: 0, breath: 0, up: 0, wind: 0, behind: 0, knock: 0, at_ear: 0, draws: 0, asks: 0, shrugs: 0, calls: 0, puts: 0 };
/** One of the three: `mind` whether they have that cloud at all, `puts` a hand in the middle, `low` their cloud in their hands and not over their head, `grip` their hands on it, `wipes` one of them over it. */
const ONE = { dx: 0, dz: 0, y: 0, turn: 0, tall: 1, lean: 0.1, roll: 0, tilt: 0, look: 0, down: 0, far: 0.62, high: 0.84, low: 0, grip: 0, wipes: 0, behind: 0, eyes: 1, mind: 1, puts: 0, cheers: 0 };
const REST = { doc: DOC, a: ONE, b: ONE, c: ONE };
const [SAYS, THROWS, CAUGHT] = [1.15, 2.05, 2.95];
const hop = (a, h, more = {}) => [[a, { tall: 0.8, wind: 1, y: 0 }], [a + 0.12, { tall: 0.75, lean: 0.18 }], [a + 0.36, { y: h, tall: 1.2, lean: -0.05, down: -1, wind: 0, up: 1, ...more }, quick], [a + 0.45, { y: h, tall: 1.17 }], [a + 0.7, { y: 0, tall: 1.07 }, falls], [a + 0.79, { tall: 0.8, down: -0.5, up: 0.5 }, quick], [a + 1.0, { up: 0 }]];
/**
 * Hands in: where, and how far down they all go before they fly up. Each from their own side, against each other:
 * straight on top of one another they are the buttons of a coat. Below the chin, or it is a tongue.
 */
const PILE = [[0.02, 0.5, 1.1], [-0.13, 0.58, 1.14], [0.17, 0.59, 1.16], [0.03, 0.67, 1.08]];
const wide = (k, x) => x * (0.3 + 0.36 * Math.sin(Math.PI * Math.min(k, 1))); // up beside the face, not across it
const together = (k) => 0.15 * Math.max(span(k, 3.4, 3.62, 3.66, 3.86), span(k, 3.92, 4.14, 4.18, 4.38), span(k, 4.42, 4.62, 4.64, 4.74));
const joins = (n, [a, b, many], to, puts, T) => {
  const back = T - 1.75 + 0.09 * n;
  return [
    [0.4, { eyes: 1, mind: 1 }], [a, { mind: 1, turn: 0 }], [a + 0.35, { mind: 0 }], ...walks(a, b, many, { dx: 0, dz: 0 }, { dx: to.dx, dz: to.dz }), [b, { turn: to.turn }],
    [puts - 0.22, { puts: 0, tall: 1.05, lean: 0.1, eyes: 1, down: 0.1 }], [puts, { puts: 1, tall: 0.97, lean: 0.5, eyes: 0.4, down: 0.5 }, quick],
    [4.42, { tall: 0.98, lean: 0.5, eyes: 0.4, down: 0.5, puts: 1, cheers: 0, y: 0 }], [4.64, { tall: 0.8, lean: 0.35 }],
    [4.92 + 0.02 * n, { puts: 0, cheers: 1, y: 0.3 + 0.05 * n, tall: 1.18, lean: -0.1, down: -0.5 }, quick], [5.24 + 0.02 * n, { y: 0, tall: 1.05 }, falls], [5.33 + 0.02 * n, { tall: 0.84, down: 0 }, quick], [5.6, { tall: 1.02, cheers: 1 }],
    [back, { cheers: 0, turn: to.turn, tall: 1, lean: 0.1, eyes: 1 }], ...walks(back, back + 1.35, Math.min(many, 3), { dx: to.dx, dz: to.dz }, { dx: 0, dz: 0 }), [T - 0.45, { mind: 0 }], [T - 0.05, { mind: 1 }],
  ];
};
const ACTS = {
  // Once more, heads together. And all hands in: one, two, and …
  huddles: [[7.5, 8.2], (r, T) => ({
    doc: [[0.35, { turn: 0.4, look: 0.5, calls: 1 }], [0.8, { turn: 0.4, look: 0.5 }], [1.1, { turn: -0.35, look: -0.5, calls: 1 }], [1.6, { turn: -0.35, look: -0.4 }], [1.9, { calls: 0, turn: 0, look: 0 }],
      [2.05, { puts: 0, tall: 1.05, lean: 0 }], [2.27, { puts: 1, tall: 0.97, lean: 0.35, down: 0.45 }, quick], [2.6, { look: -0.3 }], [2.85, { look: 0.3 }], [3.2, { look: 0.3 }], [3.4, { look: 0 }],
      [4.42, { puts: 1, tall: 0.98, lean: 0.4, down: 0.45, y: 0, up: 0 }], [4.64, { tall: 0.78, lean: 0.25 }],
      [4.9, { puts: 0, up: 1, y: 0.38, tall: 1.2, lean: -0.05, down: -0.6 }, quick], [5.24, { y: 0, tall: 1.06 }, falls], [5.33, { tall: 0.8, down: 0 }, quick], [5.6, { tall: 1.03, up: 1, down: 0 }], [6.0, { up: 0, tall: 1, lean: 0 }]],
    a: joins(0, [0.95, 2.0, 3], { dx: 1.32, dz: -0.1, turn: 0.1 }, 2.6, T),
    b: joins(1, [0.7, 1.5, 2], { dx: -0.52, dz: -0.35, turn: -0.2 }, 2.88, T),
    // The last, with a hop.
    c: joins(2, [0.85, 2.3, 4], { dx: -2.28, dz: -0.75, turn: 0.4 }, 3.2, T),
  })],
  // Once more, then, to one of them. This time it will come over.
  tells: [[7.2, 8.8], (r, T) => {
    const i = Math.floor(r(1) * 2.999);
    const way = i ? 1 : -1;
    const far = [1.0, 1.05, 1.3][i];
    const gets = [[CAUGHT - 0.5, { tall: 1, lean: 0.1, eyes: 1 }], [CAUGHT - 0.12, { tall: 1.06, lean: 0.35, eyes: 0, down: 0.1 }], [CAUGHT + 0.08, { tall: 0.89, lean: -0.5, dx: 0.07 * way, far: 0.5, down: 0.4 }, quick], [CAUGHT + 0.5, { tall: 1.02, lean: 0.15, dx: 0, far: 0.62, down: 0.5 }], [CAUGHT + 0.9, { tilt: 0 }], [CAUGHT + 1.2, { tilt: 0.3, tall: 1 }], [T - 2.3, { tilt: 0.3, down: 0.5 }], [T - 1.95, { tilt: r(2) > 0.5 ? -0.3 : 0, eyes: 0 }], [T - 1.5, { eyes: 0, down: -0.5, tilt: 0 }], [T - 0.7, { down: -0.5, eyes: 0 }]];
    return {
      doc: [[0.4, { turn: 0.55 * way, look: 0.35 * way, tall: 0.96 }], [0.6, { breath: 1 }], [1.0, { tall: 1.09, lean: -0.45, down: -0.25 }, quick], [1.38, { tall: 0.97, lean: 0.4, down: 0.1, breath: 1 }], [1.6, { breath: 0 }], [1.8, { turn: 0.12 * way, tall: 0.91, lean: 0.2, look: 0.7 * way }], [2.1, { turn: far * way, look: 0.12 * way, tall: 1.12, lean: 0.75, down: 0 }, quick], [2.8, { tall: 1, lean: 0.25, asks: 0 }],
        [3.4, { turn: 0.55 * way, look: 0.45 * way, lean: 0.45, asks: 1 }], [T - 2.0, { turn: 0.55 * way, look: 0.45 * way, lean: 0.4, asks: 1 }], [T - 1.5, { asks: 0, lean: 0.05 }], [T - 1.0, { down: 0.35, turn: 0.3 * way, look: 0.3 * way }]],
      ['abc'[i]]: gets,
      more: { to: i, goes: [SAYS, THROWS, CAUGHT, T - 1.75] },
    };
  }],
  // Not looking. Not looking at all. And …!
  snatches: [[4.4, 5.6], (r, T) => {
    const side = r(1) > 0.5 ? 1 : -1;
    const now = 1.5 + 0.7 * r(2);
    return { doc: [[0.5, { behind: 1, look: 0.85 * side, down: -0.12, tall: 1.03 }], [now - 0.55, { look: 0.85 * side, behind: 1 }], [now - 0.35, { look: 0.3 * side, down: -0.5 }, quick], [now - 0.2, { look: 0.85 * side, down: -0.1, behind: 1 }], [now, { look: 0.1 * side, behind: 0 }], ...hop(now + 0.05, 0.4 + 0.12 * r(3), { dodge: -0.5 * side }), [now + 1.2, { tall: 1.03, dodge: -0.5 * side, down: -0.6, look: -0.35 * side }], [T - 0.7, { dodge: 0, down: 0.1, lean: 0 }]] };
  }],
  // It must come out somewhere.
  knocks: [[4.2, 5.2], (r, T) => {
    const rows = [[0.5, { tilt: 0.5, roll: 0.1, at_ear: 1, down: 0.05, look: 0 }], [0.8, { knock: 0 }]];
    const n = 3 + Math.floor(r(1) * 1.9);
    for (let i = 0; i < n; i += 1) rows.push([1.0 + i * 0.46, { knock: 1, tilt: 0.42 }, falls], [1.24 + i * 0.46, { knock: 0, tilt: 0.52 }]);
    const e = 0.8 + n * 0.46;
    return { doc: [...rows, [e + 0.15, { at_ear: 1, tilt: 0.5, roll: 0.1 }], [e + 0.5, { at_ear: 0, tilt: 0, roll: 0, down: -0.75, look: 0.12 }], [T - 0.5, { down: -0.7, look: 0.12 }]] };
  }],
  // Like this. And then like this. They follow it, all three.
  draws: [[4.8, 6.4], (r, T) => ({
    doc: [[0.5, { draws: 1, lean: 0.2, down: 0.1 }], [T * 0.4, { look: -0.4, turn: -0.2 }], [T * 0.75, { look: 0.4, turn: 0.2 }], [T - 0.9, { draws: 1, lean: 0.25 }], [T - 0.4, { draws: 0, lean: 0 }]],
    ['abc'[Math.floor(r(1) * 2.999)]]: [[1.5, { tilt: 0 }], [1.9, { tilt: 0.3 }], [T - 1.4, { tilt: 0.3 }], [T - 1.0, { tilt: -0.22 }], [T - 0.6, { tilt: -0.22 }]],
  })],
  // On their toes, with one hand. Nearly.
  reaches: [[3.8, 5.2], (r, T) => ({
    doc: [[0.5, { down: -0.8, look: 0.1 }], [0.8, { tall: 0.93, down: -0.8 }], [1.3, { tall: 1.17, y: 0.07, up: 1, down: -1, roll: 0.06 }], [T * 0.55, { roll: -0.08, tall: 1.19 }], [T - 1.2, { roll: 0.1, tall: 1.22, y: 0.1, up: 1, down: -1, look: 0.1 }], [T - 0.85, { tall: 0.9, y: 0, roll: 0, up: 0, down: 0.3 }, falls], [T - 0.5, { tall: 1.02 }]],
  })],
  // To us: how else?
  shrugs: [[2.4, 3.0], (r, T) => ({ doc: [[0.5, { down: 0, look: 0 }], [0.8, { tall: 0.97 }], [1.05, { tall: 1.06, roll: r(1) > 0.5 ? 0.05 : -0.05, shrugs: 1 }, quick], [T - 0.8, { tall: 1.05, shrugs: 1, down: 0 }], [T - 0.4, { shrugs: 0, tall: 1, roll: 0 }]] })],
  // Perhaps it only wants wiping.
  wipes: [[5.4, 6.8], (r, T) => {
    const who = 'abc'[Math.floor(r(1) * 2.999)];
    return { [who]: [[0.4, { grip: 1, eyes: 0, down: -0.6 }], [0.55, { low: 0 }], [1.2, { low: 1, down: 0.5, lean: 0.15 }], [1.45, { lean: -0.05 }], [1.75, { lean: 0.5, down: 0.6 }], [2.1, { lean: 0.15 }], [2.3, { wipes: 1 }], [T - 2.6, { wipes: 1, high: 0.84, far: 0.62 }], [T - 2.3, { wipes: 0 }], [T - 1.9, { high: 1.22, far: 0.72, lean: -0.3, down: -0.1 }], [T - 1.4, { high: 1.22, tilt: 0.22 }], [T - 1.2, { tilt: 0.22, low: 1, far: 0.72, lean: -0.3 }], [T - 0.55, { low: 0, down: -0.5, tilt: 0, lean: 0.1, eyes: 0, grip: 1 }]] };
  }],
  // Yours, perhaps? They swap. No.
  swaps: [[6.2, 7.2], (r, T) => {
    const [mid, end] = [2.2, 3.0];
    return {
      b: [[0.75, { turn: 2.35, eyes: 0, look: 0, down: 0 }], [0.9, { grip: 0 }], [1.2, { grip: 1, down: -0.4 }], [mid - 0.3, { down: 0.1, lean: 0.3 }], [end + 0.4, { lean: 0.1, down: -0.5, tilt: 0 }], [end + 0.8, { tilt: 0.28 }], [T - 2.0, { tilt: 0.28, down: -0.55, grip: 1, turn: 2.35 }], [T - 1.7, { tilt: 0, down: 0, grip: 0 }], [T - 1.2, { turn: 2.35, down: 0, eyes: 0 }]],
      c: [[0.6, { eyes: 0, look: 0.2, down: 0 }], [0.9, { grip: 0 }], [1.2, { grip: 1, down: -0.4 }], [mid - 0.3, { down: 0, lean: 0.3 }], [end + 0.5, { lean: 0.1, down: -0.6 }], [end + 0.9, { tilt: -0.28 }], [T - 1.9, { tilt: -0.28, down: -0.6, grip: 1 }], [T - 1.6, { tilt: 0, down: 0, grip: 0 }], [T - 1.1, { look: 0.2, eyes: 0 }]],
      more: { from: 1.25, mid, end },
    };
  }],
  // Is it this one, then? They bring it back. No; and up there it is, so clear.
  brings: [[7.0, 8.4], (r, T) => {
    const [dx, dz] = [0.85 + 0.25 * r(1), 0.35 + 0.2 * r(2)];
    return {
      a: [[0.4, { grip: 1, eyes: 0, down: -0.6 }], [0.5, { low: 0 }], [1.1, { low: 1, down: 0.3 }], ...walks(1.15, 2.3, 2, { dx: 0, dz: 0 }, { dx, dz }), [2.4, { eyes: 1, down: 0.05, far: 0.62, high: 0.84, lean: 0.1 }], [2.75, { far: 0.86, high: 1.0, lean: 0.4 }], [T - 3.2, { far: 0.86, high: 1.0, lean: 0.4, tilt: 0 }], [T - 2.8, { tilt: 0.25, far: 0.6, high: 0.84, lean: 0.05, down: 0.05 }], [T - 2.4, { tilt: 0.25, down: 0.5, eyes: 0.6 }], [T - 2.0, { tilt: 0 }], ...walks(T - 2.0, T - 0.9, 2, { dx, dz }, { dx: 0, dz: 0 }), [T - 1.0, { low: 1, grip: 1, eyes: 0, down: 0.1 }], [T - 0.45, { low: 0, down: -0.4 }]],
      doc: [[1.6, { look: 0, turn: 0 }], [2.1, { look: -0.6, turn: -0.3 }], [2.9, { lean: 0.35, down: 0.35, look: -0.65, turn: -0.35 }], [3.3, { look: -0.65, lean: 0.35 }], [3.6, { look: -0.35 }], [3.95, { look: -0.85 }], [4.3, { look: -0.4 }], [4.6, { look: -0.6, down: 0.2, lean: 0.1 }], [T - 2.3, { down: -0.75, look: -0.1, lean: -0.15, turn: -0.2 }], [T - 1.3, { down: -0.75, look: 0, turn: 0 }]],
    };
  }],
  // Can one look in at the side? … Nothing. I was not doing anything.
  peers: [[6.0, 7.4], (r, T) => ({
    a: [[0.3, { tall: 0.94, lean: 0.3, turn: 0 }], ...walks(0.35, 1.5, 2, { dx: 0, dz: 0 }, { dx: 0.62 + 0.42 * r(1), dz: 0.12 - 0.3 * r(2) }), [1.4, { tall: 0.95, turn: 0.75 }], [1.55, { y: 0 }], [1.9, { tall: 1.14, y: 0.08, lean: 0.35, eyes: 0, look: 0.1, down: -0.05 }], [2.3, { tilt: 0.25 }], [2.8, { tilt: -0.2, look: -0.1, lean: 0.45 }], [T - 2.75, { tilt: 0.1, look: 0.05, y: 0.08, tall: 1.14, lean: 0.45 }],
      [T - 2.5, { tall: 1.08, y: 0, lean: -0.3, tilt: 0, look: -1.15, down: -0.2, behind: 1 }, quick], [T - 1.6, { look: -1.15, down: -0.2, tall: 1.06, lean: -0.25, turn: 0.75, behind: 1 }], ...walks(T - 1.55, T - 0.3, 2, { dx: 0.62 + 0.42 * r(1), dz: 0.12 - 0.3 * r(2) }, { dx: 0, dz: 0 }), [T - 0.7, { look: -0.6 }], [T - 0.4, { behind: 0 }]],
    doc: [[T - 3.1, { turn: 0, look: 0, tall: 1 }], [T - 2.6, { look: -1.1, turn: -0.2, tall: 1.03 }, quick], [T - 1.5, { look: -1.1, turn: -0.2 }], [T - 0.9, { look: 0, turn: 0 }]],
  })],
};
const lives = lived(ACTS, { rest: REST, seed: 5, pause: [1.3, 3.8] });

export default function beside({ scene }) {
  const group = new THREE.Group();
  const who = thinker(scene);
  const lens = who.lens('beside');
  const them = stretched(company(scene));
  them.heard.forEach((o) => (leads(gives(o, 'puffs'), 'cloud').name = 'cloud')); // (followed by scripts/travelling-motion.mjs)
  const [mouth, held, there3, over, spot] = Array.from({ length: 5 }, () => v3());
  let had = false;

  /** Where cloud `i` is at second `b`, how large, how far out of focus; `k` of the way over. */
  const cloud = (i, b, doc, one, o, floats, goes = GOES[i]) => {
    const [says, throws, caught, up] = goes;
    const small = seg(b, says, says + 0.36, quick);
    from(doc, [Math.sin(doc.look) * 0.36, 1.1, Math.cos(doc.look) * 0.38], mouth);
    from(doc, [0, 0.94, 0.56], held);
    mouth.lerp(held, seg(b, says + 0.12, says + 0.46));
    const k = seg(b, throws, caught, line);
    from(one, [0, one.high, one.far], there3);
    const [hx, hy, hz] = HEARD[i];
    const lifts = seg(b, up, up + 0.55);
    o.position.lerpVectors(mouth, there3, k);
    o.position.y += (0.55 + 0.12 * i) * Math.sin(Math.PI * k);
    o.position.lerp(over.set(hx, hy + floats, hz), lifts);
    return { size: mix(SAID * small, mix(HELD, SMALL, lifts), k), k, lifts, round: one.round + (k > 0 && k < 1 ? 0.35 * Math.sin(Math.PI * 2 * k) * (i ? -1 : 1) : 0) };
  };

  return {
    group,
    lens,
    near: 15,
    waits: WAITS,
    arrive: WALKS,
    journey: JOURNEY,
    still: JOURNEY + 11.9,
    update({ t, entered: e, out, left, clock, hero, cam, trails }) {
      Object.assign(hero, { deep: SCREEN_DEEP, box: 0, doing: 0, hands: 0, glass: 0, light: 0, s: 1, y: 1.4 });
      Object.assign(cam, ROOMS.beside);
      const again = t - e > 0.5;
      const now = again ? t - JOURNEY + DONE : paced(t - JOURNEY);
      const rest = now > DONE;
      const life = lives(now - DONE); // (as they rest, until then)
      const settled = seg(now, DONE, DONE + 0.7);

      // ── they walk there, thinking; and there they tell it ──
      const walk = steps(t, 0.9, STOPS, { every: 0.45 });
      const strides = again ? 0 : seg(t, 0.85, 1.3) * (1 - seg(t, STOPS - 0.4, STOPS + 0.15));
      const stops = again ? 0 : span(t, STOPS - 0.4, STOPS - 0.1, STOPS, STOPS + 0.35);
      const settles = again ? 0 : span(t, STOPS, STOPS + 0.2, STOPS + 0.25, STOPS + 0.55);
      const doc = { x: MIDDLE.x, z: MIDDLE.z, ...body(now) };
      if (now < 0) {
        // Away from the table, round the front of it.
        const round = again ? 0 : span(t, 0.5, 0.95, 1.5, 2.4);
        doc.z += 1.45 * round;
        doc.x -= 0.75 * (again ? 0 : 1 - seg(t, 0.95, 1.8)); // (from where they stood)
        const off = span(t, 0.02, 0.2, 0.28, 0.45);
        const sags = again ? 0 : span(t, 0.3, 0.62, 0.78, 1.1); // and out goes the air
        const minds = again ? 0 : seg(t, 1.3, 1.8) * (1 - seg(t, STOPS - 0.6, STOPS)); // he is still at it
        const checks = again ? 0 : span(t, 2.5, 2.8, 3.25, 3.6); // are they coming?
        const both = again ? 0 : span(t, ...HUDDLE);
        const [to] = again ? [0] : jumps(t, [[0, [0]], [HUDDLE[0] + 0.35, [-0.55]], [HUDDLE[0] + 0.9, [0.55]], [HUDDLE[2] - 0.1, [0]]], { pace: 9 });
        Object.assign(doc, {
          y: Math.max(walk.y, -0.2) * 0.09 * strides, roll: walk.roll * 0.04 * strides, turn: (1.45 - 0.35 * checks) * strides, look: -1.15 * checks + to * both,
          tall: 1 + 0.05 * strides * walk.y + 0.07 * off + 0.06 * stops - 0.13 * settles - 0.12 * sags - 0.05 * both, lean: 0.16 * strides - 0.3 * off - 0.65 * stops + 0.3 * settles + 0.35 * sags + 0.42 * both,
          down: 0.05 - 0.3 * off + 0.6 * sags + 0.35 * minds * (1 - checks) + 0.12 * both,
        });
      } else if (rest) {
        // In between: at one of them, at what is over their own head.
        const [look, down] = glances(now, [[0, 0.05], [-0.75, 0.05], [0.75, 0.05], [0.1, -0.85], [0.45, 0.05]], { seed: 3, every: [1.8, 4.6] });
        const free = settled * (1 - life.busy.doc);
        Object.assign(doc, life.at.doc);
        Object.assign(doc, { look: mix(doc.look, look, free), down: mix(doc.down, down, free) });
      }
      if (!left) who.take(group, since(e, clock), again ? undefined : 0.45);
      const takes = who.holds(group);

      // ── what comes out, who gets it ──
      if (!left && !them.holds(group)) had = them.take(group, since(e, clock));
      const mine = them.holds(group); // else the next scene has them
      const hands = { l: EASY.l, r: EASY.r };
      const wave = 0.05 * Math.sin(now * 9);
      if (now > 0 && !rest) {
        const both = (x) => hold(x < 0 ? EASY.l : EASY.r, [
          [span(now, 0.3, 0.6, 0.97, 1.17), [x * 0.28, 0.88, 0.44]],
          [span(now, 2.2, 2.52, 2.84, 3.04), [x * 0.28, 0.88, 0.44]],
          [span(now, 3.4, 3.72, 4.0, 4.2), [x * 0.28, 0.88, 0.44]],
          // Well?
          [span(now, 5.0, 5.4, 8.2, 8.7), [x * 0.46, 0.78 + (x < 0 ? wave : -wave) * span(now, 5.4, 5.7, 7.9, 8.2), 0.4]],
          [span(now, 9.8, 10.1, 10.2, 10.36), [x * 0.3, 1.05, 0.32]],
          [Math.max(span(now, 10.34, 10.44, 10.46, 10.58), span(now, 11.1, 11.24, 11.28, 11.42)), [x * 0.44, 0.42, -0.34]],
          [Math.max(span(now, 10.46, 10.62, 10.76, 10.98), span(now, 11.3, 11.48, 11.66, 11.94)), [x * 0.24, 1.66, 0.05]],
          [span(now, 12.2, 12.55, 13.12, 13.38), x > 0 ? [0.14 + 0.05 * Math.sin(now * 13), 1.74, 0.04] : [-0.46, 0.5, -0.12]],
          [span(now, 13.2, 13.5, 14.0, 14.4), [x * 0.36, 0.42, 0.24]],
          [span(now, 14.3, 14.55, 15.0, 15.4), [x * 0.58, 0.86, 0.26]],
        ]);
        [hands.l, hands.r] = [both(-1), both(1)];
      } else if (rest) {
        const u = now * 2.3;
        const both = (x) => hold(x < 0 ? EASY.l : EASY.r, [
          [doc.behind, [x * 0.24, 0.6, -0.36]],
          [doc.breath, [x * 0.28, 0.88, 0.44]],
          [doc.asks, [x * 0.46, 0.78, 0.4]],
          [doc.wind, [x * 0.44, 0.42, -0.34]],
          [x < 0 ? doc.calls : 0, [-0.5, 1.28 + 0.16 * Math.sin(now * 13), 0.1]],
          [x > 0 ? doc.puts : 0, doc.puts ? grasp(doc, [PILE[0][0], PILE[0][1] - together(life.k), PILE[0][2]]) : null],
          [life.is === 'reaches' && x < 0 ? 0 : doc.up, [life.is === 'huddles' ? wide(doc.up, x) : x * 0.24, 1.68, 0.05]],
          [x > 0 ? doc.at_ear : 0, [0.52 - 0.11 * doc.knock, 1.34, 0.08]],
          [doc.draws, [x * 0.2 + 0.22 * Math.sin(u + (x < 0 ? 0.5 : 0)), 1.02 + 0.15 * Math.sin(u * 2 + (x < 0 ? 1 : 0)), 0.5]],
          [doc.shrugs, [x * 0.58, 0.86, 0.26]],
        ]);
        [hands.l, hands.r] = [both(-1), both(1)];
      }
      const heads = -(doc.y * 1.1 + 0.9 * Math.max(doc.tall - 1, 0)) * (rest ? 1 - Math.max(life.busy.a, life.busy.b, life.busy.c) : seg(now, 10, 10.4)); // they follow who jumps
      /** The other two swap theirs: where cloud `i` is. */
      const swaps = (i, o) => {
        const k = seg(life.k, life.more.from, life.more.end, ease.sine);
        const [p, q] = [HEARD[i], HEARD[3 - i]];
        const bow = Math.sin(Math.PI * k);
        return o.set(mix(p[0], q[0], k), mix(p[1], q[1], k) + (i === 1 ? -0.72 : 0.22) * bow, mix(p[2], q[2], k) + (i === 1 ? 0.3 : -0.1) * bow);
      };
      // Whoever swapped has the other one from then on.
      const crossed = rest && lives.until(now - DONE).filter((o) => o.is === 'swaps' && o.from + o.lasts <= now - DONE).length % 2;
      if (mine) them.heard.forEach((_, i) => {
        const which = crossed && i ? 3 - i : i;
        const heard = them.heard[which];
        const base = BESIDE[i];
        const act = rest ? { ...gets[i](DONE), ...life.at['abc'[i]] } : gets[i](now);
        const grown = had ? { size: 1, tall: 1 } : again ? { size: seg(e, 0.2 + i * 0.1, 1.0 + i * 0.1), tall: 1 } : springs(seg(t, STOPS - 1.2 + i * 0.22, STOPS - 0.2 + i * 0.22, line));
        const [shifts, rocks] = rest ? shifted(now, { seed: 50 + i, every: [3, 9], takes: 0.8, many: 2 }).map((v) => v * 0.05 * settled) : [0, 0]; // from one foot to the other
        const one = { ...base, ...act, x: base.x + act.dx + shifts, z: base.z + (act.dz ?? 0) + rocks, turn: base.turn + act.turn, tall: act.tall * grown.tall };
        const comes_ = again || t > JOURNEY + 0.3 ? null : crew(i, t, trails);
        if (comes_) {
          for (const f of ['x', 'z', 'turn', 'y', 'roll']) one[f] = comes_[f];
          Object.assign(one, { tall: one.tall * comes_.tall, lean: comes_.lean, mask: had ? comes_.mask : 0 });
        }
        const floats = 0.03 * Math.sin(clock * 1.3 + which * 2);
        const told = rest && life.is === 'tells' && life.more.to === i; // it is said once more, to them
        const goes = told ? life.more.goes : GOES[i];
        const at = told ? life.k : now;
        const c = cloud(i, at, doc, one, heard, floats, goes);
        const [says, throws, caught, up] = goes;
        const says_ = told ? life.k < says : false; // what they had goes first
        if ((rest && !told) || says_) {
          const [hx, hy, hz] = HEARD[i];
          const low = act.low ?? 0;
          heard.position.set(hx + act.dx, hy + act.y + 0.9 * (act.tall - 1), hz + (act.dz ?? 0));
          if (life.is === 'swaps' && i) swaps(i, heard.position);
          heard.position.y += floats * (1 - low);
          if (low > 0) heard.position.lerp(from(one, [0, act.high, act.far], there3), low);
          Object.assign(c, { size: mix(SMALL, HELD, low), k: 1, lifts: 1 - low, round: act.round });
        }
        before(heard.position, EDGE * c.size, 0.62 * EDGE * c.size, [one, doc]);
        // Seen, from where they stand: who speaks, what comes, what it is, the others, and that jumping.
        const eyes = toward(one, MIDDLE.x, MIDDLE.z);
        const comes = toward(one, heard.position.x, heard.position.z);
        const next = [0.35, 0.95, -0.75][i];
        const freely = rest ? glances(now + i * 7, [[eyes, 0], [eyes * 0.6, -0.8], [next, 0], [eyes, 0.05]], { seed: 14 + i * 5, every: [1.8, 5] }) : null;
        // Whoever does something is looked at; whoever does it looks where that is.
        const watched = rest ? settled * life.busy.doc : 0;
        const own = rest ? life.busy['abc'[i]] : 0;
        const [side, dip] = rest
          ? [0, 1].map((j) => mix(mix(mix(eyes * (1 - j), freely[j], settled), eyes * (1 - j), watched), [act.look + act.eyes * eyes, act.down][j], own))
          : jumps(now, [[-9, [eyes, 0]], [throws + 0.1, [comes, -0.25]], [caught - 0.05, [0, 0.5]], ...(i === 1 ? [[7.0, [0, 0.15]], [7.75, [0, 0.4]]] : []), ...(i === 2 ? [[7.65, [-0.1, 0.35]], [8.35, [0, 0.55]]] : []), [8.62 + i * 0.05, [eyes, 0]], [up + 0.1, [0.1, -0.8]], [up + 0.75, [eyes, 0]]], { pace: 9, loose: 0.7 });
        const tilts = rest ? 0.2 * Math.max(0, freely[1] / -0.8) * [1, -1, 1][i] * settled * (1 - own) * (1 - watched) : 0.3 * span(now, 8.7, 8.86, 9.02, 9.22);
        // Their hands: up for it, on it, and with it over their heads.
        const w = EDGE * c.size * 0.97;
        const has = told || (now > 0 && !rest) ? span(at, caught - 0.12, caught, up + 0.5, up + 0.85) : act.grip ?? 0;
        const [cos, sin] = [Math.cos(act.round) * w, Math.sin(act.round) * w];
        const { x, y, z } = heard.position;
        // Who swaps lets go of the one and has the other.
        const crosses = rest && life.is === 'swaps' && i ? seg(life.k, life.more.mid - 0.18, life.more.mid + 0.18) : 0;
        const other = crosses ? swaps(3 - i, spot) : null;
        const grip = (s) => hold(s < 0 ? EASY.l : EASY.r, [
          [act.behind ?? 0, [s * 0.24, 0.6, -0.36]],
          ...(comes_ ? [[1, [s * 0.4, 0.55, 0.12 + s * comes_.swing]], [s > 0 && had ? comes_.pulls : 0, [0.1, 0.98, 0.42]]] : []),
          [told || (now > 0 && !rest) ? span(at, throws + 0.15, caught - 0.2, caught, caught + 0.1) : 0, [s * 0.4, 1.2, 0.5]],
          // (Whoever looks to the left has their left hand on the side towards us.)
          [has * (1 - crosses), grasp(one, [x + s * cos, y + s * sin, z])],
          [has * crosses, crosses ? grasp(one, [other.x + s * w, other.y, other.z]) : null],
          [s === (i ? 1 : -1) ? act.puts ?? 0 : 0, act.puts ? grasp(one, [PILE[i + 1][0], PILE[i + 1][1] - together(life.k), PILE[i + 1][2]]) : null], // (the one towards us)
          [act.cheers ?? 0, [wide(act.cheers ?? 0, s), 1.66, 0.1]],
          [s > 0 ? act.wipes ?? 0 : 0, grasp(one, [x + 0.22 * Math.sin(now * 5), y + 0.1 * Math.cos(now * 5), z + 0.14])],
        ]);
        them.put(i, {
          ...one, size: grown.size * (1 - seg(out, i * 0.12, 0.76 + i * 0.12)),
          look: comes_ ? mix(side, comes_.look, comes_.asks) : side, down: dip + heads + (comes_ ? 0.15 * comes_.both : 0), tilt: act.tilt + tilts, l: grip(-1), r: grip(1),
        }, clock);

        // Out of the mouth, thrown, and on the way it loses its edges.
        const shows = (again ? seg(e, 0.45, 1.1) /* (once there is a picture in it) */ : now > GOES[i][0] ? 1 : 0) * (says_ ? 1 - seg(life.k, 0.15, 0.7) : 1) * (act.mind ?? 1);
        grow(heard, shows * (1 - Math.min(out * 3, 1)), c.size);
        const lands = span(at, caught - 0.02, caught + 0.08, caught + 0.1, caught + 0.4);
        const flies = c.k > 0 && c.k < 1 ? Math.sin(Math.PI * c.k) : 0;
        const pops = span(at, says, says + 0.12, says + 0.18, says + 0.42);
        heard.scale.x *= 1 - 0.14 * lands + 0.1 * flies - 0.35 * pops;
        heard.scale.y *= 1 + 0.12 * lands - 0.08 * flies + 0.25 * pops;
        heard.rotation.z = c.round;
        heard.children.slice(2).forEach((dot) => { // it is a thought once it is over a head
          dot.visible = c.lifts > 0.41;
          dot.scale.setScalar(Math.max(1.3 * seg(c.lifts, 0.4, 0.9), 0.001));
        });
        heard.blur(0.72 * seg(c.k, 0.12, 0.75));

        // The one who says it has it in their hands until it goes.
        if (told || (now > 0 && !rest)) {
          const on = span(at, says + 0.22, says + 0.42, throws, throws + 0.16);
          // (What the hands do afterwards is there before they let go: so they go on from there, and not by way of their rest.)
          const lets = seg(at, throws - 0.3, throws - 0.1) * (1 - seg(at, throws + 0.85, throws + 1.15));
          const wide = EDGE * SAID * 0.97;
          for (const [f, s] of [['l', -1], ['r', 1]]) hands[f] = hold(hands[f], [[lets, [s * 0.3, 1.1, 0.62]], [on, grasp(doc, spot.set(x + s * wide, y, z).toArray())]]);
        }
      });

      if (!takes) {
        lens.on = false;
        return;
      }
      const gone = 1 - seg(out, 0, 0.7);
      if (now < 0) {
        const swing = walk.x * 0.24 * strides;
        // The mask: down, and off.
        const pulls = again ? 0 : span(t, 0.02, 0.16, 0.4, 0.62);
        hands.l = hold([-0.4, 0.55, 0.12 + swing], [[stops, [-0.6, 0.72, 0.05]]]);
        // Come along, you three. And there: a hand on two shoulders.
        const waves = again ? 0 : span(t, 0.95, 1.15, 1.75, 2.0);
        const both = again ? 0 : span(t, HUDDLE[0] + 0.1, HUDDLE[1], HUDDLE[2] - 0.1, HUDDLE[2] + 0.25);
        const on = (n) => (both ? grasp(doc, [crew(n, t, trails).x * 0.68, 0.46, crew(n, t, trails).z + 0.05]) : null);
        hands.l = hold(hands.l, [[waves, [-0.55, 1.3 + 0.16 * Math.sin(t * 13), -0.1]], [both, on(0)]]);
        hands.r = hold([0.4, 0.55, 0.12 - swing], [[stops, [0.6, 0.72, 0.05]], [both, on(1)], [pulls, [0.1, mix(1.12, 0.8, seg(t, 0.2, 0.42)), 0.4]]]);
      }
      // The thought comes after them: later than they do, and then a little further.
      const late = now > 0.1 && !rest ? body(now - 0.09) : doc;
      const drags = again ? 0 : jumps(t, [[0, 0], [1.1, -0.34], [STOPS - 0.15, 0.2], [STOPS + 0.3, 0]], { pace: 6, loose: 0.45 });
      const rises = 1.9 * Math.max((late.tall ?? 1) - 1, 0) * seg(now, 10, 10.4) + (late.y - doc.y) - (rest ? 0.05 * doc.knock : 0);
      lens.on = who.put({
        ...doc, size: gone, mask: again ? 0 : 1 - seg(t, 0.2, 0.42),
        lx: hands.l[0], ly: hands.l[1], lz: hands.l[2], rx: hands.r[0], ry: hands.r[1], rz: hands.r[2],
        bx: MIDDLE.bx + drags + (rest ? doc.dodge : 0), by: MIDDLE.by + rises, bz: MIDDLE.bz, bubble: MIDDLE.bubble * gone,
      }, clock);
      if (rest) who.one.parts.head.rotation.z = doc.tilt;
    },
  };
}
