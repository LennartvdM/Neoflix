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
 * colleague's head comes what they make of it: the thread, but there is a
 * piece missing. Their head tilts. They tap on the glass, here, and hold up
 * their hands: what do you do here? Two heads, tilted the same way; one of
 * them looks at us. Oh! That! Off from the desk, on their chair to the board;
 * they draw that piece once more, thick, throw the pen over their shoulder
 * (it knows its place) and come whirling back in time to run the film back.
 * And now the colleague goes along with it, with a hand, through the air: all
 * the way round, and the piece that was missing too. Yes! They clap their
 * hands together over the desk, so hard that the chair goes whirling home by itself.
 * Now it can be shown to others.
 */
import * as THREE from 'three';
import { INK, clamp, ease, grow, mix, seg, span, thread, v3 } from '../kit.js';
import { grasp, hold, poses, wide } from '../acting.js';
import { headcam } from '../headcam.js';
import { placed } from '../carry.js';
import { path } from '../hero.js';
import { playback } from '../playback.js';
import { BOARD, DESK, MISSED, MONITOR, SEAT, office } from '../office.js';
import { notion, reach, thinker } from '../thinker.js';

const JOURNEY = 3.4;
const [STOP, BACK, DONE] = [2.0, 7.15, 13.4];
const SPEEDS = [[0, 1], [STOP, 0], [BACK, -1.7], [BACK + 0.8, 0], [BACK + 1.0, 0.6], [10.2, 1]];
const DRAW = [4.95, 6.15];
const FLIES = [6.4, 7.05]; // the pen
const FOLLOWS = [8.2, 9.9]; // the hand, through the air
const CLAP = 11.05;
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
/** office.js has them; they stretch and squash as the one whose film it is does. */
export const stretched = (room, tall = 1) => room.group.children.find((o) => o.parts?.head)?.scale.set(wide(tall), tall, wide(tall));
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

export default function peer({ scene }) {
  const group = new THREE.Group();
  const inner = headcam(scene);
  const film = playback(inner, SPEEDS);
  const who = thinker(scene);
  const room = office(scene);
  if (!room.group.parent) room.take(group);
  const lens = { ...inner, of: 'peer', on: false, whole: false };
  // What they make of it: the way the hand went, and the piece they did not get.
  const mark = new THREE.Group();
  const small = (o) => o.set(o.x * 0.85, (o.y - 0.3) * 0.85, o.z * 0.2);
  const got = thread({ r: 0.05, steps: 80 });
  got.run(Array.from({ length: 30 }, (_, i) => small(path((MISSED[1] + (i / 29) * (1 - MISSED[1] + MISSED[0])) % 1))));
  const missing = thread({ r: 0.05, from: INK.teal, to: INK.teal, steps: 50 });
  missing.run(Array.from({ length: 16 }, (_, i) => small(path(mix(...MISSED, i / 15)))));
  mark.add(got, missing);
  const thought = notion(mark);
  group.add(thought);
  const [tip, pen, from, air] = [v3(), v3(), v3(), v3()];
  let had = [0, 0]; // drawn and noted, when we came in

  return {
    group,
    lens,
    journey: JOURNEY,
    arrive: 1,
    still: JOURNEY + 2.95,
    update({ t, entered: e, out, left, clock, hero, cam, away }) {
      const again = t - e > 0.5;
      const now = t - JOURNEY + (again ? DONE : 0);
      const there = left ? 0 : away; // the room comes; whoever sits there rides along on their chair
      const rest = now > DONE ? (now - DONE) % 15 : 0; // later: they look at each other now and then

      // ── the same room ──
      if (!left && !room.holds(group)) {
        had = [again ? 1 : room.drawn(), again ? 3 : inner.noted()];
        room.take(group);
      }
      const adds = seg(now, ...DRAW, sine);
      const one = own(now);
      room.mark(mix(...MISSED, adds), tip);
      // The piece, with all of them: out along it, and back.
      const drawing = span(now, DRAW[0] - 0.1, DRAW[0] + 0.2, DRAW[1] - 0.15, DRAW[1]);
      const [aside, high] = [clamp((tip.x - 2.45) / 0.2, -1, 1), clamp((tip.y - 1.7) / 0.14, -1, 1)];
      one.x += 0.14 * aside * drawing;
      one.turn -= 0.16 * aside * drawing;
      one.tall += 0.1 * high * drawing;
      one.lean += 0.2 * (1 - high) * drawing;
      one.roll -= 0.1 * aside * drawing;
      const turns = span(rest, 6, 6.6, 7.6, 8.4);
      one.turn += 0.55 * turns;
      one.look += 0.2 * turns;
      Object.assign(hero, placed(MONITOR));

      // ── what is on ──
      const came = left ? 0 : inner.take(group);
      const melt = Math.max(came * (1 - seg(e, 0.4, 1.2)), left ? clamp(out * 1.6) : 0);
      film.put(group, { e, now, left, clock });
      lens.on = inner.holds(group) && melt < 0.995 && out < 0.99;
      if (lens.on) {
        const stops = again ? 0 : span(now, STOP, STOP + 0.12, BACK - 0.05, BACK + 0.1);
        inner.show({ melt, lit: 0, says: 1 - stops, stops, bar: 1, noted: Math.max(had[1], 3 * seg(e, 0.1, 1)) });
      }

      // ── someone comes in ──
      const guest = mate(now);
      const trots = span(now, -1.98, -1.8, -0.9, -0.72);
      const walks = Math.max(trots, span(now, 7.95, 8.0, 8.12, 8.2), span(now, 10.7, 10.76, 10.88, 10.95), span(now, 11.42, 11.52, 11.75, 11.88));
      guest.y += walks * 0.08 * Math.abs(Math.sin(now * 13));
      guest.roll += walks * 0.07 * Math.sin(now * 13);
      const nods = span(now, 12.1, 12.24, 12.28, 12.45) + span(now, 12.45, 12.6, 12.64, 12.85) + span(rest, 6.8, 7.0, 7.1, 7.4);
      guest.down += 0.55 * nods;
      guest.look -= 0.6 * turns;
      // With a hand through the air: what they knew, and what they know now.
      const k = mix(MISSED[1] - 1, MISSED[1], seg(now, ...FOLLOWS, sine));
      path((k + 1) % 1, air).set(-1.14 + air.x * 0.62, 1.42 + (air.y - 0.25) * 1.15, 0.85);
      const whole = again ? 1 : clamp((k - MISSED[0]) / (MISSED[1] - MISSED[0]));
      const grab = (at, dx = 0, dy = 0, dz = 0) => grasp(guest, [at[0] + dx, at[1] + dy, at[2] + dz]);
      const glass = [MONITOR.x - 0.72, MONITOR.y - 0.12, MONITOR.z + 0.62 * MONITOR.s + 0.12];
      const high5 = [(MEET.x + THERE.x) / 2, 1.78, 0.66];
      const taps = span(now, STOP + 0.07, STOP + 0.13, STOP + 0.14, STOP + 0.22);
      const asks = span(now, 2.5, 2.74, 3.35, 3.75);
      const cheers = span(now, 10.05, 10.22, 10.4, 10.62);
      const swings = 0.16 * walks * Math.sin(now * 13);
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
      ]);
      guest.right = hold([0.38, 0.6, 0.18 - swings], [
        [asks, [0.62, 1.0, 0.3]],
        [cheers, [0.42, 1.6, 0.1]],
        [span(now, CLAP - 0.05, CLAP + 0.1, CLAP + 0.3, CLAP + 0.6), [0.55, 0.8, -0.1]],
      ]);
      if (room.holds(group)) {
        if (!left) seen = Object.assign(guest, { drew: adds });
        const flies = seg(now, ...FLIES, (x) => x);
        const holds_ = seg(now, DRAW[0] - 0.17, DRAW[0] - 0.02);
        const grip = again ? 0 : Math.min(holds_, 1 - flies);
        pen.copy(tip);
        // From where they let it go, behind them.
        const thrown = seg(now, FLIES[0] - 0.12, FLIES[0], quick);
        if (thrown) pen.lerp(from.set(one.x + 0.42, 1.75, one.z + 0.25), now < FLIES[0] ? thrown : 1);
        room.draw({
          at: there, chair: { x: one.x - there, z: one.z, turn: one.turn }, ink: Math.max(had[0], seg(e, 0, 1)), more: again ? 1 : adds,
          pen: grip > 0 && !left ? pen : null, grip, spin: flies > 0 && flies < 1 ? 4 * flies * (1 - flies) : 0, guest, clock,
        });
        stretched(room, guest.tall);
      }

      // ── what they make of it ──
      const lags = mate(now - 0.09);
      thought.position.set(mix(AT.x, lags.x, 0.6) - 0.15 + there, 2.48 + 0.7 * lags.y + 0.03 * Math.sin(clock * 1.3), AT.z);
      thought.rotation.z = 0.04 * Math.sin(clock);
      const lights = span(now, 9.9, 10.1, 10.15, 10.7);
      grow(thought, seg(now, 0.2, 1.0, ease.out) * (1 - clamp(out * 6)), 0.6 * (1 + 0.12 * lights));
      got.show(0, seg(now, 0.6, 1.7, ease.sine), 1, 0);
      missing.show(0, whole, whole > 0.004 ? 1 : 0, 0);

      // ── and the one whose film it is ──
      if (!left) who.take(group, clock, 0.6);
      if (who.holds(group)) {
        const it = (x, y, z) => grasp(one, [x, y, z]);
        const stopper = [DESK.x + 1.5, DESK.y + 0.08, DESK.z + 0.42];
        const works = Math.max(1 - seg(now, -2.75, -2.55), span(now, 7.0, BACK - 0.02, 8.0, 8.3), seg(now, 13.0, DONE)) * (1 - turns);
        const lies = room.ledge(from).toArray();
        const comes = 0.22 * Math.sin(now * 11);
        const rides = span(now, 4.38, 4.5, 4.62, 4.75);
        const whirls = span(now, 6.6, 6.72, 6.9, 7.04);
        const cheer = span(now, 10.1, 10.28, 10.4, 10.56);
        const shoved = span(now, CLAP + 0.08, CLAP + 0.25, CLAP + 0.8, CLAP + 1.1);
        const wait = span(now, 0.0, 0.3, STOP - 0.05, STOP + 0.15);
        const r = hold([0.34, 0.62, 0.42], [
          [works * 0.98, reach(one, stopper)],
          [span(now, -2.1, -1.85, -1.4, -1.15), [0.4, 1.3 + comes * 0.5, 0.45 + comes]], // come, come
          [span(now, -1.12, -0.9, -0.7, -0.35), it(0.62, 1.62, -0.62)], // look!
          [wait, [0.13, 0.78, 0.44]],
          [span(now, 3.68, 3.84, 4.02, 4.14), [0.3, 1.52, 0.22]], // oh, that!
          [span(now, 4.06, 4.22, 4.28, 4.42), it(1.12, DESK.y + 0.07, -0.8)],
          [rides, [0.6, 1.1, -0.1]],
          [span(now, 4.6, DRAW[0] - 0.18, DRAW[0] - 0.17, DRAW[0] - 0.02), it(...lies)],
          [seg(now, DRAW[0] - 0.17, DRAW[0] - 0.02) * (1 - seg(now, FLIES[0] - 0.12, FLIES[0], quick)), it(tip.x + 0.02, tip.y - 0.03, tip.z + 0.1)],
          [span(now, FLIES[0] - 0.12, FLIES[0], FLIES[0] + 0.03, FLIES[0] + 0.12), it(one.x + 0.4, 1.68, one.z + 0.22)],
          [whirls, [0.62, 1.15, -0.05]],
          [span(now, 8.3, 8.7, 9.95, 10.1), [0.1, 0.86, 0.42]],
          [cheer, [0.42, 1.55, 0.1]],
          [span(now, 10.6, 10.85, 10.96, 11.0), [0.42, 1.45, -0.12]],
          [seg(now, 10.96, CLAP, falls) * (1 - seg(now, CLAP + 0.02, CLAP + 0.3)), it(high5[0] + 0.075, high5[1], high5[2])],
          [shoved, [0.6, 1.05 + 0.07 * Math.sin(now * 19), 0.1]],
        ]);
        const l = hold([-0.34, 0.62, 0.42], [
          [span(now, -1.12, -0.9, -0.7, -0.35), it(-0.05, 1.3, -0.45)],
          [wait, [-0.13, 0.78, 0.44]],
          [span(now, 4.06, 4.22, 4.28, 4.42), it(0.82, DESK.y + 0.07, -0.8)],
          [rides, [-0.6, 1.1, -0.1]],
          [span(now, DRAW[0], DRAW[0] + 0.3, 6.2, 6.4), [-0.5, 0.75 + 0.06 * Math.sin(now * 5), 0.0]],
          [span(now, 6.32, 6.44, 6.5, 6.6), it(lies[0] + 0.3, lies[1], lies[2] - 0.12)], // off from the ledge
          [whirls, [-0.62, 1.15, -0.05]],
          [span(now, 8.3, 8.7, 9.95, 10.1), [-0.1, 0.86, 0.42]],
          [cheer, [-0.42, 1.55, 0.1]],
          [shoved, [-0.6, 1.05 + 0.07 * Math.sin(now * 19 + 1), 0.1]],
        ]);
        who.put({ ...one, lx: l[0], ly: l[1], lz: l[2], rx: r[0], ry: r[1], rz: r[2], size: 1 - clamp(out * 1.4), bubble: 0 }, clock);
      }
      // The camera goes a little along to the board.
      const along = again ? 0 : span(now, 4.0, 5.2, 6.3, 7.8);
      Object.assign(cam, { x: 1.1 - 0.6 * seg(t, 0.4, 3) + 0.12 * along + 0.12 * Math.sin(now > 0 ? now * 0.16 : 0), y: 3.0, z: 10.2 - 0.3 * along, tx: 0.2 + 0.12 * along, ty: 1.75, tz: -1 });
    },
  };
}
