/**
 * One colleague: "Then show one colleague. Can they follow it?"
 *
 * (The owner, 2026-12-22: "the doctor first watches his footage himself,
 * then discusses it with a peer to make sure to get preliminary feedback on
 * how didactic it is, and then it moves to the broader audience".)
 *
 * JOURNEY. Nobody goes anywhere: someone comes in. Same desk, same day.
 * PLACE. They watch it. Over the colleague's head comes what they make of
 * it: the thread, but there is a piece missing. They tilt their head; they
 * point: here, what did you do here? The one whose film it is takes the pen
 * and draws that piece once more, thicker, and runs it back. And then it is
 * whole over the other head too. They nod. Now it can be shown to others.
 */
import * as THREE from 'three';
import { INK, clamp, ease, grow, mix, seg, span, thread, v3 } from '../kit.js';
import { headcam } from '../headcam.js';
import { placed } from '../carry.js';
import { path } from '../hero.js';
import { playback } from '../playback.js';
import { BOARD_TURN, DESK, MISSED, MONITOR, SEAT, office } from '../office.js';
import { notion, reach, thinker } from '../thinker.js';

const JOURNEY = 3.4;
const SPEEDS = [[0, 1], [2.0, 0], [6.5, -1.7], [7.3, 0], [7.5, 0.6], [9.6, 1]];
const DONE = 12;
const DRAWS = [3.3, 4.2, 5.7, 6.4];
/** Where the colleague stands: on the other side of the screen. */
export const AT = { x: -2.05, z: 0.2 };
export const FROM = { x: -6.6, z: 1.9 };
const near = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const to = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
/** The colleague (office.js has them; they sit at the table later on, meeting.js), `k` of the way in. */
export const enters = (k, back = false) => {
  const goes = to(FROM, AT);
  const step = Math.sin(Math.PI * k);
  return {
    x: mix(FROM.x, AT.x, k), y: 0.05 * Math.abs(Math.sin(k * Math.PI * 6)) * step, z: mix(FROM.z, AT.z, k),
    turn: back ? goes + Math.PI : goes + near(to(AT, MONITOR) - goes) * seg(k, 0.75, 1),
  };
};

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
  const tip = v3();
  let had = [0, 0]; // drawn and noted, when we came in

  return {
    group,
    lens,
    journey: JOURNEY,
    arrive: 1,
    still: JOURNEY + 3.2,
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
      const rolls = span(now, DRAWS[0], DRAWS[1], DRAWS[2], DRAWS[3]);
      const adds = again ? 1 : seg(now, DRAWS[1], DRAWS[2], (k) => k);
      const draws = again ? 0 : span(now, DRAWS[1] - 0.3, DRAWS[1], DRAWS[2], DRAWS[2] + 0.3);
      const greets = again ? 0 : span(t, 0.9, 1.6, 2.6, 3.4);
      const turns = Math.max(span(now, 2.0, 2.5, 3.1, 3.4), span(now, 9.0, 9.5, 10.2, 10.8), span(rest, 6, 6.6, 7.6, 8.4));
      const one = { x: SEAT.x + 0.62 * rolls, y: SEAT.y, z: SEAT.z + 0.1 * rolls, turn: SEAT.turn };
      const them = to(SEAT, AT);
      one.turn += near(them - SEAT.turn) * 0.7 * Math.max(greets, turns);
      one.turn = mix(one.turn, SEAT.turn + near(BOARD_TURN - SEAT.turn), rolls);
      room.mark(mix(...MISSED, adds), tip);
      Object.assign(hero, placed(MONITOR));

      // ── what is on ──
      const came = left ? 0 : inner.take(group);
      const melt = Math.max(came * (1 - seg(e, 0.4, 1.2)), left ? clamp(out * 1.6) : 0);
      film.put(group, { e, now, left, clock });
      lens.on = inner.holds(group) && melt < 0.995 && out < 0.99;
      if (lens.on) {
        const stops = again ? 0 : span(now, 2.0, 2.15, 6.4, 6.6);
        inner.show({ melt, lit: 0, says: 1 - stops, stops, bar: 1, noted: Math.max(had[1], 3 * seg(e, 0.1, 1)) });
      }

      // ── someone comes in ──
      const walk = again ? 1 : seg(t, 0.2, 2.8, ease.sine);
      const asks = again ? 0 : span(now, 1.9, 2.4, 3.4, 3.9);
      const nods = span(now, 9.0, 9.2, 9.25, 9.5) + span(now, 9.5, 9.7, 9.75, 10.1) + span(rest, 6.8, 7.0, 7.1, 7.4);
      const sees = to(AT, MONITOR);
      const eyes = near(to(AT, SEAT) - sees) * 0.8;
      // Here; what is it you do here?
      const point = reach({ ...AT, turn: sees }, [MONITOR.x - 0.42, MONITOR.y + 0.08, MONITOR.z + 1.0]);
      const slack = [0.38, 0.6, 0.18];
      const guest = {
        ...enters(walk), roll: 0.15 * span(now, 1.3, 1.8, 6.6, 7.4) * (again ? 0 : 1),
        look: eyes * Math.max(greets * 0.8, turns, span(now, 4.0, 4.5, 6.6, 7.1)), down: 0.05 + 0.55 * nods, lean: 0.1 + 0.35 * asks,
        right: slack.map((v, i) => mix(v, point[i], asks)),
      };
      if (room.holds(group)) room.draw({ at: there, chair: { ...one, x: one.x - there }, ink: Math.max(had[0], seg(e, 0, 1)), more: adds, pen: draws > 0.5 && !left ? tip : null, guest, clock });

      // ── what they make of it ──
      thought.position.set(AT.x - 0.15 + there, 2.48 + 0.03 * Math.sin(clock * 1.3), AT.z);
      thought.rotation.z = 0.04 * Math.sin(clock);
      grow(thought, seg(now, 0.2, 1.0, ease.out) * (1 - clamp(out * 6)), 0.6);
      const whole = again ? 1 : seg(now, 7.4, 9.0, ease.sine);
      got.show(0, seg(now, 0.6, 1.7, ease.sine), 1, 0);
      missing.show(0, whole, whole > 0.004 ? 1 : 0, 0);

      // ── and the one whose film it is ──
      if (!left) who.take(group, clock, 0.6);
      if (who.holds(group)) {
        const h = { lx: -0.34, ly: 0.62, lz: 0.42, rx: 0.34, ry: 0.62, rz: 0.42 };
        const want = (at, k) => reach(one, at).forEach((v, i) => (h[['rx', 'ry', 'rz'][i]] = mix(h[['rx', 'ry', 'rz'][i]], v, k)));
        want([DESK.x + 1.5, DESK.y + 0.08, DESK.z + 0.42], (1 - rolls) * (1 - Math.max(greets, turns)) * 0.98);
        want([tip.x + 0.02, tip.y - 0.03, tip.z + 0.1], draws);
        const look = near(to(one, MONITOR) - one.turn) * (1 - rolls) * (1 - Math.max(greets, turns)) + near(them - one.turn) * Math.max(greets, turns) * (1 - rolls);
        who.put({ ...one, ...h, size: 1 - clamp(out * 1.4), bubble: 0, look: clamp(look, -1.1, 1.1), down: 0.05 + 0.4 * span(now, 9.6, 9.8, 9.85, 10.1) - 0.15 * draws, lean: 0.02 + 0.15 * draws }, clock);
      }
      Object.assign(cam, { x: 1.1 - 0.6 * seg(t, 0.4, 3) + 0.12 * Math.sin(now > 0 ? now * 0.16 : 0), y: 3.0, z: 10.2, tx: 0.2, ty: 1.75, tz: -1 });
    },
  };
}
