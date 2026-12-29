/**
 * One colleague: "Then show one colleague. Can they follow it?"
 *
 * (The owner, 2026-12-22: "the doctor first watches his footage himself,
 * then discusses it with a peer to make sure to get preliminary feedback on
 * how didactic it is, and then it moves to the broader audience"; and:
 * "it's fun to see these simple characters do sophisticated pixar
 * manouvres".)
 *
 * JOURNEY. Nobody goes anywhere: someone comes in. A head round the corner,
 * a hand: may I? Oh yes. Come, come; look!
 * PLACE. The one watches the film, the other watches the one: well? Over the
 * colleague's head comes what they make of it: what is on the board. And that
 * is almost it, but not quite (the owner: "His first drawing on the whiteboard
 * should be flawed … And then when his colleague can't figure it out he
 * realises he has to redraw it but this time the right way so they both get
 * it"). Their head tilts. They tap on the glass, here, and hold up
 * their hands: what do you do here? Two heads, tilted the same way; one of
 * them looks at us. Oh! It's the drawing! Off from the desk, on their chair to
 * the board; all of it off with a sleeve, and all of it once more, with
 * what it was about in another colour. They throw the pen over their shoulder
 * (it knows its place) and come whirling back in time to run the film back.
 * And now the colleague goes along with it, with a hand, through the air: all
 * the way round, and where it was wrong too. Yes! They clap their
 * hands together over the desk, so hard that the chair goes whirling home by itself.
 * Now it can be shown to others.
 * AND ON IT GOES. It is still on, and they still like it. First there is
 * coffee: the colleague craves one, and whose room it is makes it (coffee.js);
 * that happens once, and from then on there are two cups. After that whatever
 * comes: see `lives`. In one of those (the owner, 2026-12-23) "the newcomer
 * asks about one of the post its, host hands it over to the newcomer,
 * newcomer inspects it, points at the screen and host nods, then newcomer
 * nods, and hands the post it back and host places it in its original place".
 */
import * as THREE from 'three';
import { ROOMS } from '../operator.js';
import { INK, clamp, ease, grow, mix, seg, span, thread, v3 } from '../kit.js';
import { grasp, hold, poses } from '../acting.js';
import { NOTES, headcam, note } from '../headcam.js';
import { placed } from '../carry.js';
import { path } from '../hero.js';
import { playback } from '../playback.js';
import { BOARD, CUP, DESK, MISSED, MONITOR, SEAT, WALL, almost, crosses, mugOf, office } from '../office.js';
import { AGAIN, broll } from '../broll.js';
import { notion, reach, thinker } from '../thinker.js';
import { glances, settles } from '../improv.js';
import { repertoire } from './repertoire.js';
import { homeward, serves } from './coffee.js';
import { forCup, inHand, near as nearest, stands } from './idle.js';
import { from as placeOf } from './troupe.js';

const JOURNEY = 3.4;
const [STOP, BACK, DONE] = [2.0, 7.15, 13.4];
const SPEEDS = [[0, 1], [STOP, 0], [BACK, -1.7], [BACK + 0.8, 0], [BACK + 1.0, 0.6], [10.2, 1]];
const DRAW = [4.95, 6.15];
const FLIES = [6.4, 7.05]; // the pen
/**
 * All seconds here are those of a story in which they draw one piece. For the
 * sleeve it stands still, and for the whole of the line it goes slower.
 */
const [WIPES, DRAWS] = [1.35, 2.35];
const EXTRA = WIPES + DRAWS - (DRAW[1] - DRAW[0]);
const story = (s) => (s < DRAW[0] ? s : s < DRAW[0] + WIPES ? DRAW[0] : s < DRAW[0] + WIPES + DRAWS ? mix(...DRAW, (s - DRAW[0] - WIPES) / DRAWS) : s - EXTRA);
const FOLLOWS = [8.2, 9.9]; // the hand, through the air
const CLAP = 11.05;
const STEP = 7.8; // of who walks, in turns a second times two pi: half of it is a foot
/** Where the colleague stands: on the other side of the screen. */
export const AT = { x: -2.05, z: 0.2 };
export const FROM = { x: -6.6, z: 1.9 };
const near = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const to = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const SEES = to(AT, MONITOR); // the way they look at the screen
/** Where they were when last seen: whoever goes on with them (`desk`, `plan`) takes them from there. */
let seen = null;
/** The colleague as they are now, for whoever goes on with that room; and how much was drawn once more by then. */
export const colleague = () => seen;
/** The colleague (office.js has them; they sit at the table later on, meeting.js), `k` of the way in; or, `back`, out again. */
export const enters = (k, back = false) => {
  const from = (back && seen) || { ...AT, turn: SEES };
  const goes = to(FROM, AT);
  const step = Math.sin(Math.PI * k);
  return {
    x: mix(FROM.x, from.x, k), y: 0.05 * Math.abs(Math.sin(k * Math.PI * 6)) * step, z: mix(FROM.z, from.z, k),
    turn: back ? from.turn + near(goes + Math.PI - from.turn) * seg(1 - k, 0, 0.12) : goes + near(from.turn - goes) * seg(k, 0.75, 1),
  };
};

// ── the one whose film it is, on their chair all along ──
const { out: quick, in: falls, io, sine } = ease;
const before = (a, b) => {
  const [c, s] = [Math.cos(BOARD.turn), Math.sin(BOARD.turn)];
  return { x: BOARD.x + a * c + b * s, z: BOARD.z - a * s + b * c };
};
const HOME = { x: SEAT.x, z: SEAT.z };
const [T, W] = [SEAT.turn, SEAT.turn - Math.PI * 2]; // the same, and once round
const TO = 2.3; // turned to the board
const MEET = { x: -0.2, z: 0.62 };
const own = poses([
  [-3.4, { ...HOME, y: SEAT.y, turn: T, lean: 0.06, roll: 0, tall: 1, look: 0.03, down: 0.05 }],
  // Someone there? Come in!
  [-2.7, { look: 0.03, tall: 1, lean: 0.06 }], [-2.5, { tall: 1.12, lean: -0.15, look: 0.75, turn: T }, quick], [-2.35, { tall: 1.1 }], [-1.95, { turn: T + 0.8, look: 0, tall: 1, lean: 0.1 }, io],
  [-1.3, { turn: T + 0.8, lean: 0.1 }],
  // Look, look!
  [-0.95, { turn: T + 0.2, look: 0.5, lean: 0.55, tall: 0.95 }, io], [-0.7, { lean: 0.55 }], [-0.3, { lean: 0.2, tall: 1, look: 0.5 }],
  // They have seen it. They watch who watches it. Well?
  [0.25, { turn: T + 0.42, look: 0.3, lean: 0.75, tall: 0.92 }, io], [0.8, { look: 0.3 }], [0.98, { look: -0.5 }, quick], [1.15, { look: -0.5 }], [1.35, { look: 0.32, lean: 0.85, tall: 0.94 }, quick], [STOP - 0.04, { look: 0.32, lean: 0.85, tall: 0.94, turn: T + 0.42 }],
  [STOP + 0.12, { tall: 1.08, lean: 0.05, look: -0.35 }, quick], [2.4, { tall: 1, lean: 0.12, look: -0.35, roll: 0 }],
  // The same way as the other one; and then they look at us.
  [2.75, { roll: 0.17 }], [2.9, { look: -0.35, turn: T + 0.42 }], [3.12, { look: 1.05, turn: T + 1.05, down: 0.02 }, io], [3.5, { look: 1.05, turn: T + 1.05, roll: 0.17, tall: 1, lean: 0.12 }],
  // Oh! That!
  [3.66, { tall: 0.9, roll: 0, look: 0.1, turn: T + 0.5 }, quick], [3.84, { tall: 1.15, lean: -0.3, down: -0.4, look: 0 }, quick], [4.04, { tall: 1.12, down: -0.3, turn: T }],
  [4.24, { tall: 0.85, lean: 0.95, down: 0.15, ...HOME }, io],
  [4.4, { tall: 1.06, lean: -0.9 }, quick], [4.55, { x: 2.0, z: 0.62, turn: 3.0 }, quick], [4.78, { ...before(-0.75, 1.0), turn: TO - 0.12, lean: 0.3 }, sine], [4.86, { tall: 0.94, turn: TO, down: 0.05, look: 0 }], [DRAW[0], { tall: 1, lean: 0.35 }],
  // (Here they draw: see below.) And a full stop.
  [DRAW[1], { tall: 1, lean: 0.35, turn: TO, ...before(-0.75, 1.0), look: 0, down: 0.05, roll: 0 }], [6.24, { tall: 1.08, lean: 0 }], [6.34, { tall: 0.9, lean: 0.55 }, quick],
  // Over the shoulder with it; and off.
  [6.46, { tall: 0.86, lean: 0.85, turn: TO, ...before(-0.75, 1.0) }], [6.62, { tall: 1.06, lean: -0.7 }, quick], [6.98, { tall: 1.03, lean: -0.3 }], [7.06, { ...HOME, turn: W - 0.12 }, sine], [BACK, { tall: 0.88, lean: 0.6, turn: W, down: 0.1 }, quick], [7.4, { tall: 1, lean: 0.35, down: 0.05 }],
  // Now they hold their breath.
  [7.95, { look: 0.02, turn: W }], [8.25, { turn: W + 0.45, look: 0.3 }, io], [8.4, { tall: 1, lean: 0.35 }], [9.85, { tall: 1.1, lean: 0.1 }, sine],
  [10.0, { tall: 1.1, lean: 0.1 }], [10.12, { tall: 0.86, turn: W + 0.45, look: 0.3 }, quick], [10.28, { tall: 1.14, lean: -0.25, down: -0.3, turn: W + 1.1 }, quick], [10.45, { tall: 1.1, turn: W + 1.1, look: 0 }],
  // Up high!
  [10.58, { tall: 0.84, lean: 0.5, down: 0, ...HOME }, io], [10.98, { ...MEET, turn: W + 0.74, look: 0, lean: -0.2, tall: 1 }, sine], [CLAP, { tall: 1.12, lean: 0.35 }, falls],
  // And that sends them home.
  [CLAP + 0.14, { tall: 0.88, lean: -0.7, ...MEET }, quick], [CLAP + 0.14, { turn: W + 0.74 }], [CLAP + 0.5, { tall: 1.04, lean: -0.6 }], [CLAP + 1.05, { ...HOME }, quick], [CLAP + 1.15, { turn: T + 0.12 }, (k) => 1 - (1 - k) ** 2], [CLAP + 1.2, { lean: 0.35, tall: 0.95 }], [12.5, { lean: 0.06, tall: 1 }],
  [12.5, { turn: T, look: 0 }], [12.7, { look: 0.75 }], [13.05, { look: 0.75, down: 0.05 }], [DONE, { look: 0.03, turn: T }],
]);

// ── the colleague ──
const DOOR = { x: -5.5, z: 1.35 };
const LEANT = { x: -1.98, z: -0.12 };
const THERE = { x: -1.45, z: 0.58 };
const mate = poses([
  [-3.4, { ...FROM, y: 0, turn: 1.6, look: 0, down: 0.05, lean: 0.1, roll: 0, tall: 1 }],
  // Round the corner.
  [-3.05, { ...DOOR, lean: 0.2 }, quick], [-2.88, { lean: 1.9, tall: 1.1 }, quick], [-2.3, { lean: 1.7, tall: 1.08 }], [-2.12, { lean: -0.2, tall: 0.85, ...DOOR }, io],
  [-1.98, { tall: 1.08, lean: 0.5 }, quick], [-0.72, { ...AT, turn: 1.75 }, sine], [-0.68, { lean: 0.35, tall: 1.03 }], [-0.56, { tall: 0.87, lean: -0.5 }, quick], [-0.36, { tall: 1.04, lean: 0.1, look: -0.1, turn: 1.75 }], [-0.15, { tall: 1 }],
  [-0.05, { turn: SEES, look: 0 }, io], [0.2, { lean: 0.35, tall: 1 }],
  // Hm. Hm?
  [1.0, { roll: 0, lean: 0.35 }], [1.2, { roll: 0.11 }, quick], [1.42, { roll: 0.11 }], [1.62, { roll: 0.23, lean: 0.2 }, quick], [1.72, { roll: 0.23, ...AT, tall: 1, lean: 0.2, turn: SEES }],
  // Here.
  [STOP - 0.03, { ...LEANT, roll: 0, lean: 1.0, tall: 1.05, turn: SEES - 0.1 }, io], [2.32, { ...LEANT, lean: 1.0, tall: 1.05, turn: SEES - 0.1, look: 0 }],
  // What do you do here?
  [2.62, { ...AT, lean: -0.1, turn: 0.85, look: 0.85 }, io], [2.74, { tall: 1.1, roll: -0.15 }, quick], [3.4, { tall: 1.08, roll: -0.17, turn: 0.85, look: 0.85 }], [3.75, { tall: 0.97, roll: 0, lean: 0.1, look: 0, turn: 1.75 }], [3.95, { tall: 1 }],
  // They want to see that; on their toes.
  [4.7, { tall: 1, turn: 1.75, y: 0, ...AT, lean: 0.1 }], [5.0, { tall: 1.13, y: 0.07, lean: 0.4, turn: 1.6 }, io], [5.6, { roll: 0 }], [5.8, { roll: 0.08 }], [6.3, { tall: 1.12, y: 0.07, lean: 0.4, down: 0.05, roll: 0.08 }],
  // The pen, all the way.
  [6.7, { down: -0.35 }], [7.0, { down: 0.1, tall: 1, y: 0, roll: 0, turn: 1.6, lean: 0.1 }],
  [7.4, { turn: SEES, lean: 0.5, down: 0.05, look: 0 }, io], [7.9, { turn: SEES, lean: 0.5, ...AT }],
  // They go along with it.
  [8.2, { turn: 1.45, lean: 0.1, x: -2.0, z: 0.4 }, io], [9.9, { turn: 1.45, lean: 0.1, tall: 1, y: 0, x: -2.0, z: 0.4, down: 0 }],
  // Yes!
  [10.03, { tall: 0.8, lean: 0.2, y: 0 }, quick], [10.22, { tall: 1.2, y: 0.3, lean: -0.1, down: -0.3, turn: 0.75 }, quick], [10.28, { y: 0.3 }], [10.46, { y: 0, tall: 1.06, down: 0 }, falls], [10.55, { tall: 0.8 }, quick], [10.72, { tall: 1.02, x: -2.0, z: 0.4, turn: 1.45 }],
  [10.95, { ...THERE, tall: 0.92, lean: -0.3, turn: 1.55 }, io], [CLAP, { tall: 1.14, y: 0.05, lean: 0.4 }, falls], [CLAP + 0.14, { tall: 0.86, y: 0, lean: -0.6, ...THERE }, quick], [CLAP + 0.4, { tall: 1.04, lean: 0.1 }], [CLAP + 0.6, { tall: 1 }],
  [11.9, { ...AT, turn: 1.75 }, io], [12.95, { turn: 1.75, lean: 0.1 }], [DONE, { turn: SEES }, io],
]);

// ── and on it goes ──
// (`near`: the hand is at the cup on the desk; `has`: and the cup in the hand; `points`: at a note, `shows`: at the glass.)
const OWN = { ...own(DONE), desk: 1, hm: 0, air: 0, five: 0, up: 0, near: 0, has: 0, sip: 0, tip: 0 };
const MATE = { ...mate(DONE), behind: 0, hm: 0, air: 0, five: 0, near: 0, has: 0, sip: 0, tip: 0, points: 0, shows: 0, gait: 0 };
/** A sip, from the desk and back to it: it stays there. */
const sips = (a, b, away, home, times = 1) => [
  [a, { near: 1, lean: 0.45, down: 0.2 }, 0.5], [a + 0.55, { has: 1 }, 0.01], [a + 0.65, { near: 0, lean: 0.05, down: 0.05 }, 0.45], [a + 0.75, { turn: away }, 0.6],
  ...Array.from({ length: times }, (_, i) => a + 1.35 + i * 2.1).flatMap((s) => [[s, { sip: 1 }, 0.42], [s + 0.45, { tip: 1, down: -0.3, lean: -0.08 }, 0.3], [s + 1.25, { tip: 0, down: 0.05, lean: 0.05 }, 0.3], [s + 1.6, { sip: 0 }, 0.4]]),
  [b - 0.7, { turn: home }, 0.6], [b, { near: 1, lean: 0.45, down: 0.2 }, 0.5], [b + 0.6, { has: 0 }, 0.01], [b + 0.7, { near: 0, lean: 0.08, down: 0.05 }, 0.45],
];
/** The note: seconds at which it comes off, is given, taken back, and sticks again. */
const LENT = { off: 3.35, gives: 5.0, back: 11.5, sticks: 13.05, lasts: 14.6 };
const [LENDS, ASKS] = [{ x: 0.4, z: 0.66 }, { x: -1.55, z: 0.66 }];
const LARGER = 1.75; // in a hand: on the screen it is a small thing
const BETWEEN = [-0.6, 1.14, 0.9]; // where it changes hands
const lives = repertoire({ own: OWN, mate: MATE }, {
  // That bit.
  nods: [[3.2, 4.2], () => ({
    mate: [[0.2, { turn: 1.9, look: -0.2 }, 0.5], [0.95, { down: 0.5 }, 0.24], [1.22, { down: 0.05 }, 0.24], [1.5, { down: 0.45 }, 0.24], [1.78, { down: 0.05 }, 0.26]],
    own: [[0.5, { turn: T + 0.5, look: 0.25 }, 0.5], [1.65, { down: 0.45 }, 0.24], [1.95, { down: 0.05 }, 0.3]],
  })],
  // It really is rather a good drawing.
  admires: [[5.6, 7], (r, to_) => ({
    own: [[0.2, { turn: T - 1.5, desk: 0, look: 0 }, 0.8], [1.1, { hm: 1, lean: -0.15 }, 0.4], [1.3, { roll: 0.13 }, 0.35], [2.4 + r(1), { roll: -0.1 }, 0.45], [to_ - 1.8, { roll: 0, down: 0.45 }, 0.26], [to_ - 1.5, { down: 0.05, hm: 0 }, 0.3]],
    mate: [[1.1, { turn: 1.62, tall: 1.09, lean: 0.25 }, 0.6], [to_ - 1.4, { tall: 1, down: 0.4 }, 0.28], [to_ - 1.1, { down: 0.05 }, 0.3]],
  })],
  // Once round on it. Because one can.
  spins: [[4.2, 5], () => ({
    own: [[0.2, { lean: 0.5, tall: 0.9, desk: 0, turn: T - 0.15 }, 0.35], [0.58, { turn: T + Math.PI * 2 }, 2.3, ease.sine], [0.58, { lean: -0.35, tall: 1.05, up: 1 }, 0.35], [2.5, { up: 0, lean: 0.2, tall: 0.96 }, 0.35]],
    mate: [[0.9, { turn: 1.9, look: -0.25 }, 0.45], [2.9, { roll: 0.09 }, 0.4]],
  })],
  // The hand goes there, and there: they can both do it now.
  follows: [[5.4, 7], (r, to_) => ({
    mate: [[0.1, { turn: 1.45, x: -2.0, z: 0.4, lean: 0.1 }, 0.6], [0.5, { air: 1 }, 0.6], [to_ - 1.5, { air: 0 }, 0.6]],
    own: [[0.9, { turn: T + 0.45, look: 0.3 }, 0.5], [1.3, { air: 1, desk: 0 }, 0.6], [to_ - 1.4, { air: 0 }, 0.6]],
  })],
  // Closer. And closer. They see each other sit like that.
  leans: [[5, 6.4], (r, to_) => ({
    mate: [[0.1, { lean: 0.6, x: -1.94, z: 0.04, behind: 1 }, 0.9], [1.6, { lean: 0.95 }, 0.9], [to_ - 1.7, { look: -0.7 }, 0.35], [to_ - 1.1, { lean: 0.1, look: 0, tall: 1.03 }, 0.35]],
    own: [[0.9, { lean: 0.6, tall: 0.97 }, 0.9], [2.0, { lean: 0.85 }, 0.8], [to_ - 1.55, { look: 0.6 }, 0.35], [to_ - 1.0, { lean: -0.05, look: 0.03, tall: 1.03 }, 0.35]],
  })],
  // What does that one say? They read it; that, there? Yes, that. Ah! And back it goes, to its own place.
  asks: [[LENT.lasts, LENT.lasts], () => ({
    mate: [
      [0.2, { turn: 1.98, lean: 0.4, x: -1.9, z: 0.3 }, 0.5], [0.6, { points: 1 }, 0.35], [2.5, { points: 0, lean: 0.1 }, 0.4],
      [3.3, { x: ASKS.x, z: ASKS.z, turn: 1.62, gait: 1 }, 0.9], [4.2, { gait: 0 }, 0.2],
      // Closer to it; to the one side, to the other.
      [5.35, { turn: 2.3, down: 0.15, lean: 0.15 }, 0.55], [6.1, { roll: 0.13 }, 0.4], [7.0, { roll: -0.1, lean: 0.4 }, 0.45], [7.75, { roll: 0, tall: 1.06, down: 0, lean: 0.05 }, 0.3, quick],
      [8.0, { turn: 2.5, lean: 0.45, tall: 1 }, 0.55], [8.05, { shows: 1 }, 0.5], [8.9, { look: -0.75 }, 0.35], [9.75, { shows: 0, lean: 0.1 }, 0.45], [9.7, { look: -0.6 }, 0.2],
      [10.0, { down: 0.45 }, 0.2], [10.22, { down: 0.02 }, 0.2], [10.45, { down: 0.42 }, 0.2], [10.68, { down: 0.05 }, 0.25],
      [10.7, { turn: 1.62, look: 0 }, 0.45], [12.0, { x: AT.x, z: AT.z, turn: SEES, gait: 1 }, 1.1], [13.0, { gait: 0 }, 0.2],
    ],
    own: [
      [1.0, { turn: T + 0.35, look: 0.45 }, 0.45], [1.75, { turn: T - 0.1, look: -0.2, lean: 0.4 }, 0.5], [2.2, { desk: 0 }, 0.3], [2.4, { lean: 0.6 }, 0.4], [LENT.off - 0.12, { lean: 0.15, tall: 1.04 }, 0.25, quick],
      [3.7, { x: LENDS.x, z: LENDS.z, turn: T + 0.72, look: 0, tall: 1 }, 1.0], [4.4, { lean: 0.35 }, 0.5], [5.25, { lean: -0.02 }, 0.5],
      [8.3, { turn: T + 0.35, look: 0 }, 0.5],
      // Yes. That.
      [9.0, { down: 0.45 }, 0.2], [9.22, { down: 0.02 }, 0.2], [9.45, { down: 0.45 }, 0.2], [9.68, { down: 0.05 }, 0.25], [10.4, { turn: T + 0.72 }, 0.45],
      [LENT.back - 0.55, { lean: 0.35 }, 0.45], [LENT.back + 0.15, { lean: 0.1 }, 0.4], [LENT.back + 0.2, { x: SEAT.x, z: SEAT.z, turn: T - 0.1 }, 1.0], [12.55, { lean: 0.6 }, 0.45], [LENT.sticks + 0.55, { lean: 0.06 }, 0.4], [LENT.sticks + 0.6, { desk: 1 }, 0.4],
    ],
  })],
  // The coffee. Each of them; and one looks whether the other one likes it.
  sips: [[8.6, 10.6], (r, to_) => ({
    mate: [...sips(0.2, to_ - 2.0, 1.55, SEES, 2), [3.1, { look: 0.2 }, 0.4]],
    own: [...sips(0.9, to_ - 1.9, T + 0.75, T), [0.5, { desk: 0 }, 0.4], [4.3, { tall: 1.07 }, 0.35], [4.9, { tall: 1 }, 0.4]],
  })],
  // Only the one of them; the other one has eyes for the screen.
  sip: [[5.6, 6.6], (r, to_) => (r(1) > 0.5 ? { mate: sips(0.2, to_ - 1.9, 2.0, SEES) } : { own: [[0.1, { desk: 0 }, 0.4], ...sips(0.3, to_ - 1.9, T + 0.9, T)] })],
  // The view. One gets used to it, but not quite.
  dreams: [[6.5, 9], (r, to_) => ({
    mate: [[0.2, { turn: 3.0, down: -0.2, behind: 1, lean: 0 }, 0.9]],
    own: [[1.7, { turn: T - 0.6, look: -0.15, down: -0.15, lean: -0.3, desk: 0 }, 1], [to_ - 1.6, { look: 0.3 }, 0.5]],
  })],
  // Once more, from here.
  fives: [[3.6, 4.2], () => ({
    own: [[0.2, { turn: T + 0.8, look: 0, desk: 0 }, 0.5], [0.85, { tall: 0.92 }, 0.3], [1.2, { five: 1, tall: 1.08, lean: 0.35 }, 0.28, quick], [1.62, { five: 0, tall: 0.96, lean: -0.3 }, 0.45], [2.2, { tall: 1, lean: 0.06 }, 0.4]],
    mate: [[0.35, { turn: 1.62, look: 0 }, 0.5], [0.85, { tall: 0.92 }, 0.3], [1.2, { five: 1, tall: 1.08, lean: 0.35 }, 0.28, quick], [1.62, { five: 0, tall: 0.96, lean: -0.3 }, 0.45], [2.2, { tall: 1, lean: 0.1 }, 0.4]],
  })],
}, { seed: 553, pause: [2.6, 6.5], first: 'asks' });
const CRAVES = 1.6; // so long after the piece
const round = serves(MATE);
/** Whose room it is, if they were on their feet for the coffee just now: for whoever goes on with them (`plan`). */
let busy = null;
export const leaves = (clock) => (busy && Math.abs(clock - busy.clock) < 0.5 ? homeward(busy.s) : null);
/** Where the eyes are when nothing is going on: sideways, and down. */
const [ITS, THEIRS] = [[[0, 0], [0.22, 0], [-0.1, 0.12], [0.5, -0.02]], [[0, 0], [-0.2, 0.02], [0.18, -0.08], [0.05, 0.16]]];

export default function peer({ scene }) {
  const group = new THREE.Group();
  const photo = broll('shows', { h: 2.35 }); // on the window: a real one, who shows a colleague on a phone what was just filmed; seen through the glasses of that colleague
  const inner = headcam(scene);
  const film = playback(inner, SPEEDS);
  const who = thinker(scene);
  const room = office(scene);
  if (!room.group.parent) room.take(group);
  const lens = { ...inner, of: 'peer', on: false, whole: false };
  // What they make of it: the way the hand went, and the piece they did not get.
  const mark = new THREE.Group();
  const small = (o) => o.set(o.x * 1.08, (o.y - 0.27) * 1.08, o.z * 0.2);
  const got = thread({ r: 0.05, steps: 80 });
  got.run(Array.from({ length: 30 }, (_, i) => small(path((MISSED[1] + (i / 29) * (1 - MISSED[1] + MISSED[0])) % 1))));
  const missing = thread({ r: 0.05, from: INK.teal, to: INK.teal, steps: 50 });
  missing.run(Array.from({ length: 28 }, (_, i) => small(crosses(mix(...MISSED, i / 27), v3()))));
  // Until then it is what was on the board.
  const wrong = thread({ r: 0.05, from: '#a9b3d6', to: '#a9b3d6', steps: 120 });
  wrong.run(Array.from({ length: 60 }, (_, i) => small(almost(mix(...MISSED, i / 59), v3()))));
  // Or a cup of coffee.
  const wish = mugOf('#aab8f4');
  wish.rotation.set(0.35, -0.3, 0);
  wish.coffee.position.y = 0.075;
  mark.add(got, missing, wrong, wish);
  const thought = notion(mark);
  group.add(thought);
  const [tip, pen, from, air, cloth] = [v3(), v3(), v3(), v3(), v3()];
  let had = [0, 0]; // drawn and noted, when we came in
  let served = false; // there was coffee already, when we came in
  const slips = NOTES.map(({ tone }) => {
    const o = note(tone);
    o.visible = false;
    group.add(o);
    return o;
  });
  const [hangs, held, way, turned, size, e_] = [v3(), v3(), new THREE.Quaternion(), new THREE.Quaternion(), v3(), new THREE.Euler(0, 0, 0, 'YXZ')];

  group.add(photo);
  return {
    group,
    lens,
    journey: JOURNEY,
    arrive: 1,
    still: JOURNEY + 1.9, // (the clip in focus)
    update({ t, entered: e, out, left, clock, hero, cam, away }) {
      const again = t - e > 0.5;
      photo.plays(again ? e - AGAIN : t - JOURNEY - 0.6, 1 - clamp(out * 4), !!left);
      photo.position.set(0.4 + (left ? 0 : away), 3.62, WALL.z + 0.5);
      const real = t - JOURNEY + (again ? DONE + EXTRA : 0);
      const now = story(real);
      const wiped = seg(real, DRAW[0], DRAW[0] + WIPES - 0.15, (x) => x);
      const there = left ? 0 : away; // the room comes; whoever sits there rides along on their chair

      // ── the same room ──
      if (!left && !room.holds(group)) {
        had = [again ? 0 : room.drawn(), again ? 3 : inner.noted()];
        served = room.served();
        room.take(group);
      }
      // First there is coffee, once; and then whatever comes.
      const rests = now > DONE;
      const pours = now - DONE - CRAVES;
      const on = lives(served ? now - DONE : pours - round.lasts);
      const makes = rests && !served && pours > 0 && pours < round.lasts;
      const alone = served ? 1 : 1 - span(pours, -0.6, 0, round.lasts, round.lasts + 0.8); // (no glances of their own during the coffee)
      const cook = makes ? stands(round.host.at(pours), pours, clock) : null;
      if (makes && pours > round.ready) room.serves(clock - (pours - round.ready));
      const lent = rests && on.is === 'asks' ? { ...LENT, k: on.k, i: Math.min(Math.floor(on.r(1) * 3), 2) } : null;
      const adds = seg(now, ...DRAW, sine);
      const one = rests ? { ...on.own } : { ...OWN, desk: 0, ...own(now) };
      // With all of them: along with the sleeve, and then along the line, and back.
      const wiping = span(real, DRAW[0] - 0.15, DRAW[0] + 0.1, DRAW[0] + WIPES - 0.25, DRAW[0] + WIPES + 0.05);
      const drawing = span(real, DRAW[0] + WIPES - 0.1, DRAW[0] + WIPES + 0.25, DRAW[0] + WIPES + DRAWS - 0.25, DRAW[0] + WIPES + DRAWS);
      const drawn_ = Math.max(wiping, drawing);
      room.wipes(wiped, cloth);
      room.mark(adds, tip);
      const at_ = from.copy(cloth).lerp(tip, wiping + drawing > 0 ? drawing / (wiping + drawing) : 1);
      const [aside, high] = [clamp((at_.x - 2.75) / 0.6, -1, 1), clamp((at_.y - 1.7) / 0.2, -1, 1) * (drawn_ > 0 ? drawing / (wiping + drawing) : 0)];
      one.x += (0.12 + 0.34 * aside) * drawn_;
      one.turn -= 0.16 * aside * drawn_;
      one.tall += 0.1 * high * drawn_;
      one.lean += 0.2 * (1 - high) * drawn_;
      one.roll -= 0.1 * aside * drawn_;
      if (rests) {
        const [side, down] = glances(now - DONE, ITS, { seed: 3, every: [3, 8] });
        const quiet = (1 - on.on) * seg(now, DONE, DONE + 1) * alone;
        one.look += side * quiet;
        one.down += down * quiet;
      }
      Object.assign(hero, placed(MONITOR));
      if (t - e < 0.5) hero.x += there; // (as in `notes`: it stands on that desk)

      // ── what is on ──
      const came = left ? 0 : inner.take(group);
      const melt = Math.max(came * (1 - seg(e, 0.4, 1.2)), left ? clamp(out * 1.6) : 0);
      film.put(group, { e, now, left, clock });
      lens.on = inner.holds(group) && melt < 0.995 && out < 0.99;
      if (lens.on) {
        const stops = again ? 0 : span(now, STOP, STOP + 0.12, BACK - 0.05, BACK + 0.1);
        inner.show({ melt, lit: 0, says: 1 - stops, stops, bar: 1, noted: Math.max(had[1], 3 * seg(e, 0.1, 1)), lent: !left && lent && lent.k > lent.off - 0.3 && lent.k < lent.sticks ? lent.i : -1 });
      }

      // ── someone comes in ──
      const guest = makes ? { ...MATE, ...round.guest(pours) } : rests ? { ...on.mate } : { ...MATE, ...mate(now) };
      const trots = span(now, -1.98, -1.8, -0.9, -0.72);
      const walks = Math.max(trots, span(now, 10.7, 10.76, 10.88, 10.95), 0.5 * span(now, 11.36, 11.6, 11.65, 11.9));
      const trips = Math.max(walks, 0.75 * guest.gait);
      guest.y += trips * 0.08 * Math.abs(Math.sin(now * STEP));
      guest.roll += trips * 0.07 * Math.sin(now * STEP);
      const nods = span(now, 12.1, 12.24, 12.28, 12.45) + span(now, 12.45, 12.6, 12.64, 12.85);
      guest.down += 0.55 * nods;
      // Off with it? But they had only just …
      const startles = span(real, DRAW[0] + 0.05, DRAW[0] + 0.2, DRAW[0] + 0.5, DRAW[0] + 1.0);
      guest.tall += 0.07 * startles;
      guest.lean -= 0.35 * startles;
      if (rests) {
        const [side, down] = glances(now - DONE, THEIRS, { seed: 8, every: [3.5, 9] });
        const [sways] = settles(now - DONE, { seed: 2, every: [4, 9], takes: 1.1 });
        const quiet = (1 - on.on) * seg(now, DONE, DONE + 1) * alone;
        guest.look += side * quiet;
        guest.down += down * quiet;
        guest.lean += 0.09 * sways * quiet;
        guest.roll += 0.02 * sways * quiet;
      }
      // With a hand through the air: what they knew, and what they know now.
      const k = mix(MISSED[1] - 1, MISSED[1], seg(now, ...FOLLOWS, sine));
      const goes = rests ? 0.02 + on.k * 0.34 : k; // later on: as often as they like
      crosses(((goes % 1) + 1) % 1, air).set(-1.14 + air.x * 0.62, 1.42 + (air.y - 0.25) * 1.15, 0.85);
      const whole = again ? 1 : clamp((k - MISSED[0]) / (MISSED[1] - MISSED[0]));
      const grab = (at, dx = 0, dy = 0, dz = 0) => grasp(guest, [at[0] + dx, at[1] + dy, at[2] + dz]);
      const glass = [MONITOR.x - 0.72, MONITOR.y - 0.12, MONITOR.z + 0.62 * MONITOR.s + 0.12];
      const high5 = [(MEET.x + THERE.x) / 2, 1.78, 0.66];
      const taps = span(now, STOP + 0.07, STOP + 0.13, STOP + 0.14, STOP + 0.22);
      const asks = span(now, 2.5, 2.74, 3.35, 3.75);
      const cheers = span(now, 10.05, 10.22, 10.4, 10.62);
      const swings = 0.16 * trips * Math.sin(now * STEP);
      const has = guest.has > 0.5 ? 1 : 0;
      const points = lent ? Math.max(0, Math.sin((lent.k - 1.0) * 5)) * span(lent.k, 1.0, 1.1, 2.3, 2.5) : 0;
      const touches = lent ? Math.max(0, Math.sin((lent.k - 8.5) * 7)) * span(lent.k, 8.5, 8.6, 9.5, 9.7) : 0;
      guest.left = hold([-0.38, 0.6, 0.18 + swings], [
        [span(now, -2.95, -2.8, -2.3, -2.12), [-0.42, 1.42 + 0.05 * Math.sin(now * 16), 0.42 + 0.12 * Math.sin(now * 16)]], // may I?
        [span(now, 0.75, 1.05, 1.68, 1.8), [-0.1, 0.95, 0.42]], // hm
        [span(now, 1.7, STOP - 0.02, 2.28, 2.5), grab(glass, -0.1 * taps, 0, 0.14 * taps)],
        [asks, [-0.62, 1.0, 0.3]],
        [span(now, 5.0, 5.35, 6.9, 7.2), [-0.08, 0.93, 0.42]],
        [span(now, 7.95, FOLLOWS[0], FOLLOWS[1], 10.05), grab([air.x, air.y, air.z])],
        [cheers, [-0.42, 1.6, 0.1]],
        [span(now, 10.72, 10.95, 10.96, 11.0), [-0.42, 1.5, -0.12]],
        [seg(now, 10.96, CLAP, falls) * (1 - seg(now, CLAP + 0.02, CLAP + 0.35)), grab(high5, -0.075)],
        [guest.behind, [-0.33, 0.62, -0.26]],
        [guest.hm, [-0.1, 0.95, 0.42]],
        [guest.air, grab([air.x, air.y, air.z])],
        [guest.shy || 0, [-0.5, 1.12 + 0.05 * Math.sin(now * 9), 0.42]],
        [guest.points, [0.02, 1.22 + 0.04 * points, 0.72 + 0.14 * points]],
        [has, [-0.3, 0.86, 0.43]],
        [has * guest.sip, [-0.14, 1.1 + 0.03 * guest.tip, 0.45]],
        [guest.grabs || 0, guest.grabs ? forCup(guest, [guest.ax, guest.ay, guest.az], -1) : null],
        [guest.near, guest.near ? forCup(guest, CUP.guest, -1) : null],
        // The note: they take it, read it, have it in their hand meanwhile, and give it back.
        [lent ? span(lent.k, lent.gives - 0.55, lent.gives - 0.05, lent.gives + 0.2, lent.gives + 0.7) : 0, grab(BETWEEN, -0.04, -0.12)],
        [lent ? span(lent.k, lent.gives + 0.2, lent.gives + 0.7, 7.7, 8.2) : 0, [0.06, 1.12, 0.72]],
        [lent ? span(lent.k, 7.7, 8.2, 10.7, 11.2) : 0, [-0.48, 0.95, 0.36]],
        [lent ? span(lent.k, 10.7, lent.back - 0.1, lent.back + 0.12, lent.back + 0.5) : 0, grab(BETWEEN, -0.04, -0.12)],
        [guest.five, [-0.3, 1.5, 0.42]],
      ]);
      guest.right = hold([0.38, 0.6, 0.18 - swings], [
        [asks, [0.62, 1.0, 0.3]],
        [cheers, [0.42, 1.6, 0.1]],
        [span(now, CLAP - 0.05, CLAP + 0.1, CLAP + 0.3, CLAP + 0.6), [0.55, 0.8, -0.1]],
        [guest.behind, [0.33, 0.62, -0.26]],
        [guest.shy || 0, [0.5, 1.12 + 0.05 * Math.sin(now * 9 + 1), 0.42]],
        [guest.shows, grab([MONITOR.x - 0.5, MONITOR.y + 0.08, MONITOR.z + 0.62 * MONITOR.s + 0.14 + 0.1 * touches])],
      ]);
      const mug = guest.has > 0.5 ? inHand(guest, guest.left, { side: -1, tip: guest.tip, near: guest.near }) : null;
      // ── what they make of it ──
      const lags = mate(now - 0.09);
      const wants = makes ? guest.wants : 0;
      thought.position.set(mix(AT.x, rests ? guest.x : lags.x, 0.6) - 0.15 + there, 2.48 + 0.7 * lags.y + 0.03 * Math.sin(clock * 1.3), AT.z);
      thought.rotation.z = 0.04 * Math.sin(clock);
      const lights = span(now, 9.9, 10.1, 10.15, 10.7);
      grow(thought, seg(now, 0.2, 1.0, ease.out) * (1 - clamp(out * 6)), 0.6 * (1 + 0.12 * lights));
      got.show(0, seg(now, 0.6, 1.7, ease.sine), 1 - wants, 0);
      missing.show(0, whole, whole > 0.004 ? 1 - wants : 0, 0);
      grow(wish, wants, 3.1);
      wrong.show(0, seg(now, 1.2, 1.8, ease.sine), again ? 0 : 1 - wiped, 0); // and off it goes, there too

      // ── and the one whose film it is ──
      if (!left) who.take(group, clock, 0.6);
      let mine = [-0.34, 0.62, 0.42]; // their other hand
      let theirs = [0.34, 0.62, 0.42]; // and the one
      if (lent) inner.noteHangs(lent.i, hangs, way, size).sub(group.position);
      {
        const it = (x, y, z) => grasp(one, [x, y, z]);
        const stopper = [DESK.x + 1.5, DESK.y + 0.08, DESK.z + 0.42];
        const works = Math.max(1 - seg(now, -2.75, -2.55), span(now, 7.0, BACK - 0.02, 8.0, 8.3), rests ? one.desk : seg(now, 12.9, DONE));
        const lies = room.ledge(from).toArray();
        const comes = 0.22 * Math.sin(now * 11);
        const rides = span(now, 4.38, 4.5, 4.62, 4.75);
        const whirls = span(now, 6.6, 6.72, 6.9, 7.04);
        const cheer = span(now, 10.1, 10.28, 10.4, 10.56);
        const shoved = span(now, CLAP + 0.08, CLAP + 0.25, CLAP + 0.8, CLAP + 1.1);
        const wait = span(now, 0.0, 0.3, STOP - 0.05, STOP + 0.15);
        const pats = lent ? Math.max(0, Math.sin((lent.k - lent.sticks) * 13)) * span(lent.k, lent.sticks, lent.sticks + 0.05, lent.sticks + 0.45, lent.sticks + 0.5) : 0;
        const r = hold([0.34, 0.62, 0.42], [
          [works * 0.98, reach(one, stopper)],
          [span(now, -2.1, -1.85, -1.4, -1.15), [0.4, 1.3 + comes * 0.5, 0.45 + comes]], // come, come
          [span(now, -1.12, -0.9, -0.7, -0.35), it(0.62, 1.62, -0.62)], // look!
          [wait, [0.13, 0.78, 0.44]],
          [span(now, 3.62, 3.88, 4.02, 4.6), [0.3, 1.45, 0.3]], // oh, that!
          [span(now, 4.6, DRAW[0] - 0.18, DRAW[0] - 0.17, DRAW[0] - 0.02), it(...lies)],
          [seg(now, DRAW[0] - 0.17, DRAW[0] - 0.02) * (1 - seg(now, FLIES[0] - 0.12, FLIES[0], quick)), it(tip.x + 0.02, tip.y - 0.03, tip.z + 0.1)],
          [wiping, it(one.x + 0.42, 1.0, one.z + 0.1)], // the pen waits
          [span(now, FLIES[0] - 0.12, FLIES[0], FLIES[0] + 0.03, FLIES[0] + 0.12), it(one.x + 0.4, 1.68, one.z + 0.22)],
          [whirls, [0.62, 1.15, -0.05]],
          [span(now, 8.3, 8.7, 9.95, 10.1), [0.1, 0.86, 0.42]],
          [cheer, [0.42, 1.55, 0.1]],
          [span(now, 10.6, 10.85, 10.96, 11.0), [0.42, 1.45, -0.12]],
          [seg(now, 10.96, CLAP, falls) * (1 - seg(now, CLAP + 0.02, CLAP + 0.3)), it(high5[0] + 0.075, high5[1], high5[2])],
          [shoved, [0.6, 1.05 + 0.07 * Math.sin(now * 13), 0.1]],
          [one.hm, [0.12, 0.92, 0.42]],
          [one.up, [0.62, 1.1, 0]],
          [one.five, [0.3, 1.45, 0.42]],
          [one.air, grasp(one, [0.46 + air.x + 1.14, air.y + 0.12, 0.42])],
          // The note: off it comes; there you are; and back.
          [lent ? span(lent.k, 2.45, 2.95, lent.off, lent.off + 0.5) : 0, it(hangs.x, hangs.y - 0.1, hangs.z + 0.08)],
          [lent ? span(lent.k, lent.off, lent.off + 0.5, 4.3, 4.8) : 0, [0.3, 1.0, 0.45]],
          [lent ? span(lent.k, 4.3, lent.gives - 0.1, lent.gives + 0.12, lent.gives + 0.55) : 0, it(BETWEEN[0] + 0.06, BETWEEN[1] - 0.12, BETWEEN[2])],
          [lent ? span(lent.k, lent.back - 0.6, lent.back - 0.1, lent.back + 0.12, lent.back + 0.6) : 0, it(BETWEEN[0] + 0.06, BETWEEN[1] - 0.12, BETWEEN[2])],
          [lent ? span(lent.k, lent.back + 0.12, lent.back + 0.6, 12.4, lent.sticks - 0.05) : 0, [0.3, 1.0, 0.45]],
          [lent ? span(lent.k, 12.45, lent.sticks - 0.04, lent.sticks + 0.6, lent.sticks + 1.0) : 0, it(hangs.x, hangs.y - 0.06, hangs.z + 0.08 + 0.07 * pats)],
        ]);
        const l = hold([-0.34, 0.62, 0.42], [
          [span(now, -1.12, -0.9, -0.7, -0.35), it(-0.05, 1.3, -0.45)],
          [wait, [-0.13, 0.78, 0.44]],
          [span(now, 4.06, 4.22, 4.28, 4.42), it(0.82, DESK.y + 0.07, -0.8)],
          [rides, [-0.6, 1.1, -0.1]],
          [wiping, it(cloth.x, cloth.y, cloth.z + 0.05)],
          [span(real, DRAW[0] + WIPES, DRAW[0] + WIPES + 0.35, 6.2 + EXTRA, 6.4 + EXTRA), [-0.5, 0.75 + 0.06 * Math.sin(now * 5), 0.0]],
          [span(now, 6.32, 6.44, 6.5, 6.6), it(lies[0] + 0.3, lies[1], lies[2] - 0.12)], // off from the ledge
          [whirls, [-0.62, 1.15, -0.05]],
          [span(now, 8.3, 8.7, 9.95, 10.1), [-0.1, 0.86, 0.42]],
          [cheer, [-0.42, 1.55, 0.1]],
          [shoved, [-0.6, 1.05 + 0.07 * Math.sin(now * 13 + 1), 0.1]],
          [one.up, [-0.62, 1.1, 0]],
          [one.has > 0.5 ? 1 : 0, [-0.3, 0.86, 0.43]],
          [(one.has > 0.5 ? 1 : 0) * (one.sip || 0), [-0.14, 1.1 + 0.03 * one.tip, 0.45]],
          [one.near || 0, one.near ? forCup(one, CUP.desk, -1) : null],
        ]);
        mine = l;
        theirs = r;
        const how = { ...one, lx: l[0], ly: l[1], lz: l[2], rx: r[0], ry: r[1], rz: r[2] };
        if (cook) {
          // Out of the chair, for coffee; and into it again.
          const k = span(pours, 0, 0.5, round.lasts - 0.5, round.lasts);
          for (const f in cook.one) how[f] = f === 'turn' ? how.turn + nearest(cook.one.turn - how.turn) * (k < 1 ? k : 1) : mix(how[f] ?? 0, cook.one[f], k);
        }
        if (who.holds(group)) who.put({ ...how, size: 1 - clamp(out * 1.4), bubble: 0 }, clock);
      }

      // ── the note that goes from hand to hand ──
      busy = cook && !left ? { clock, s: round.host.at(pours) } : left ? busy : null;
      slips.forEach((o, i) => {
        o.visible = !!lent && !left && i === lent.i && lent.k > lent.off - 0.3 && lent.k < lent.sticks;
        if (!o.visible) return;
        const { k } = lent;
        o.position.copy(hangs);
        o.quaternion.copy(way);
        o.scale.copy(size);
        const carried = (person_, at_, w, tilt = 0) => {
          if (w <= 0) return;
          placeOf(person_, at_, held).y += 0.2;
          o.position.lerp(held, w);
          // Its written side is theirs, and a little ours.
          o.quaternion.slerp(turned.setFromEuler(e_.set(-0.1 + tilt, clamp(nearest(person_.turn + Math.PI), -0.85, 0.85), 0.1 * Math.sin(k * 3))), w);
        };
        o.scale.multiplyScalar(mix(1, LARGER, span(k, lent.off, lent.off + 0.5, lent.sticks - 0.5, lent.sticks - 0.05)));
        carried(one, theirs, seg(k, lent.off - 0.05, lent.off + 0.3));
        carried(guest, guest.left, seg(k, lent.gives - 0.08, lent.gives + 0.12), -0.15);
        carried(one, theirs, seg(k, lent.back - 0.08, lent.back + 0.12));
        o.position.lerp(hangs, seg(k, lent.sticks - 0.3, lent.sticks - 0.02));
        o.quaternion.slerp(way, seg(k, lent.sticks - 0.3, lent.sticks - 0.02));
      });

      // ── all of it ──
      if (room.holds(group)) {
        if (!left) seen = Object.assign(guest, { drew: adds, wiped: again ? 1 : wiped });
        const flies = seg(now, ...FLIES, (x) => x);
        const holds_ = seg(now, DRAW[0] - 0.17, DRAW[0] - 0.02);
        const grip = again ? 0 : Math.min(holds_, 1 - flies);
        pen.copy(tip).lerp(from.set(one.x + 0.4, 1.03, one.z + 0.05), wiping);
        // From where they let it go, behind them.
        const thrown = seg(now, FLIES[0] - 0.12, FLIES[0], quick);
        if (thrown) pen.lerp(from.set(one.x + 0.42, 1.75, one.z + 0.25), now < FLIES[0] ? thrown : 1);
        room.draw({
          at: there, chair: cook ? cook.chair : { x: one.x - there, z: one.z, turn: one.turn },
          cup: cook ? (cook.other.held || pours > round.leaves ? cook.other : null) : one.has > 0.5 ? inHand(one, mine, { side: -1, tip: one.tip, near: one.near }) : null, other: mug || (makes ? (pours < round.over ? cook.cup : null) : null), pours: cook ? cook.pours : 0, both: cook ? 1 : 0, ink: again ? 0 : Math.max(had[0], seg(e, 0, 1)), wiped: again ? 1 : wiped, right: again ? 1 : adds,
          pen: grip > 0 && !left ? pen : null, grip, spin: flies > 0 && flies < 1 ? 4 * flies * (1 - flies) : 0, guest, clock,
        });
      }
      Object.assign(cam, ROOMS.desk);
    },
  };
}
