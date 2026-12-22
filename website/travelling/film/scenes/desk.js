/**
 * Their own desk: "You see it first. What goes further is up to you."
 *
 * (The owner, 2026-12-22: "the doctor who 'owns' his own recording is free
 * to first evaluate it himself. Before sharing. But then he still has to do
 * the act of taking the footage to his own secluded and comfortable desk
 * (overlooking the city)"; and later that day: the board should be empty,
 * "this is an opportunity where he can draw on the white board, write notes
 * and then stick to the screen which he takes further".)
 *
 * JOURNEY. With the screen over their head they walk through the building,
 * and it is still on. Who is about looks up at it. Where the wall opens
 * this time there is a window, a city, and it is day. They put it on the
 * desk, take the camera off, sit down.
 * PLACE. They watch, alone. Stop it; run it back; watch that again, slowly.
 * Then they wheel over to the empty board and draw it: the way the hand
 * went. And they write down what they want to ask, and stick it on the edge
 * of the screen. After three they have what they want, and look out of the
 * window now and then. Nothing leaves this room until they say so.
 */
import * as THREE from 'three';
import { clamp, grow, mix, seg, span, v3 } from '../kit.js';
import { NOTE, NOTES, OPEN, headcam, note } from '../headcam.js';
import { blend, grips, overhead, placed, strides } from '../carry.js';
import { playback } from '../playback.js';
import { BOARD_TURN, DESK, MONITOR, PAD, SEAT, office } from '../office.js';
import { reach, thinker } from '../thinker.js';
import { STAND } from './onfilm.js';
import { enters } from './peer.js';

const WALK = [0.45, 4.9];
const DOWN = [5.0, 6.1];
const JOURNEY = 7.6;
/** How fast it runs, from which second after sitting down on. */
const SPEEDS = [[0, 1], [1.5, 0], [1.9, -1.7], [2.7, 0], [2.9, 0.5], [4.0, 0], [11.4, 1], [13.6, 0], [16.6, 1], [18.8, 0], [21.8, 1]];
const STOPS = [[1.5, 1.7], [4.0, 11.2], [13.6, 16.4], [18.8, 21.6]];
/** At the board: over there, drawing, back again. */
const DRAWS = [4.2, 5.1, 8.0, 8.8];
/** When they begin to write each of the three. */
const WRITES = [8.7, 13.8, 19.0];
const DONE = 22;
const near = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export default function desk({ scene }) {
  const group = new THREE.Group();
  const inner = headcam(scene);
  const film = playback(inner, SPEEDS);
  const who = thinker(scene);
  const room = office(scene);
  if (!room.group.parent) room.take(group); // so that it can be made ready with the scene
  const lens = { ...inner, of: 'desk', on: false, whole: false };
  const slips = NOTES.map(({ tone }) => {
    const o = note(tone);
    group.add(o);
    return o;
  });
  const [held, spot, tip] = [v3(), v3(), v3()];
  let gone = 0;

  return {
    group,
    lens,
    waits: 0.25,
    arrive: WALK[1] - 0.25,
    journey: JOURNEY,
    still: JOURNEY + 7.2,
    update({ t, entered: e, out, left, clock, hero, cam, away }) {
      const again = t - e > 0.5; // from the other side: they are done, and still there
      const now = t - JOURNEY + (again ? DONE : 0);
      const walked = again ? 1 : 0;

      // ── the way there ──
      const f = strides(t, WALK[0], WALK[1] + 0.5, clock);
      const desk = walked || seg(t, 4.3, 5.4);
      const down = walked || seg(t, ...DOWN);
      const sits = walked || seg(t, 6.1, 7.2);
      const rolls = span(now, DRAWS[0], DRAWS[1], DRAWS[2], DRAWS[3]);
      const dreams = now > DONE ? span((now - DONE) % 14, 5, 6.2, 11.5, 12.6) : 0;
      // Which of the three they are at, and how far with it.
      const n = Math.max(0, WRITES.filter((w) => now >= w).length - 1);
      const beat = now - WRITES[n];
      const at = beat > 0 && beat < 3.4 && !again ? 1 : 0;
      const writes = at * span(beat, 0, 0.3, 1.1, 1.35);
      const holds = at * seg(beat, 0.95, 1.25) * (1 - seg(beat, 2.35, 2.6));
      const puts = at * seg(beat, 1.5, 2.3);
      const leans = at * span(beat, 1.3, 1.9, 2.4, 3.0); // over to the screen with it
      const one = {
        x: mix(mix(STAND.x, MONITOR.x, desk), SEAT.x, sits) + 0.62 * rolls - 0.12 * leans,
        y: f.y * (1 - down) + SEAT.y * seg(sits, 0.55, 1),
        z: mix(mix(mix(STAND.z, 1.0, seg(t, 0.2, 1.2)), -0.3, desk), SEAT.z, sits) + 0.1 * rolls - 0.2 * leans,
        turn: mix(mix(mix(0, Math.PI / 2, seg(t, 0.1, 0.8)), Math.PI, seg(t, 4.3, 5.1)), SEAT.turn, sits),
      };
      if (walked) one.turn = SEAT.turn;
      one.turn = mix(one.turn, SEAT.turn + near(BOARD_TURN - SEAT.turn), rolls);
      one.turn = mix(one.turn, 3.35, dreams);
      const screen = blend(overhead(one, { tilt: f.tilt }), MONITOR, down);
      Object.assign(hero, placed(screen));

      // ── the room comes up ──
      if (!left) room.take(group);
      const offset = left ? 0 : away; // (left behind, the stage moves all of it)
      const ink = again ? 1 : seg(now, DRAWS[1], DRAWS[2] - 0.1, (k) => k);
      const draws = again ? 0 : span(now, DRAWS[1] - 0.3, DRAWS[1], DRAWS[2], DRAWS[2] + 0.3);
      room.mark(ink, tip);
      if (room.holds(group)) room.draw({ at: offset, chair: sits > 0.6 ? { x: one.x, z: one.z, turn: one.turn } : SEAT, ink: left && !again ? room.drawn() : ink, pen: draws > 0.5 && !left ? tip : null, guest: again && e < 1.8 ? enters(1 - seg(e, 0, 1.8), true) : null, clock });

      // ── what is on ──
      const came = left ? 0 : inner.take(group);
      if (!left) gone = clock; // left without taking it along: it dissolves at once
      const melt = Math.max(came * (1 - seg(e, 0.4, 1.2)), seg(clock - gone, 0, 0.5));
      film.put(group, { e, now, left, clock });
      lens.on = inner.holds(group) && melt < 0.995 && out < 0.99;
      const stuck = again ? 3 : WRITES.filter((w) => now > w + 2.35).length;
      if (lens.on) {
        const stops = Math.max(...STOPS.map(([a, b]) => span(now, a, a + 0.15, b, b + 0.2)));
        const marks = WRITES.map((w, i) => (again || now > w ? film.mark([4.0, 13.6, 18.8][i]) : -1));
        inner.show({ melt, lit: 0, says: 1 - stops, stops, bar: seg(t, 6.6, 7.4), marks, noted: stuck });
      }

      // ── they write it down, and stick it on ──
      const click = Math.max(...STOPS.map(([a]) => span(now, a - 0.35, a - 0.15, a, a + 0.3)));
      const mouse = [DESK.x + 1.5, DESK.y + 0.08, DESK.z + 0.42];
      // At rest: one hand on the desk, at the thing that stops it.
      const seated = { lx: -0.34, ly: 0.62, lz: 0.42, rx: 0.34, ry: 0.62, rz: 0.42 };
      const want = (to, k) => {
        const h = reach(one, to);
        ['rx', 'ry', 'rz'].forEach((d, i) => (seated[d] = mix(seated[d], h[i], k)));
      };
      want([mouse[0], mouse[1] - 0.05 * click, mouse[2]], (1 - dreams) * 0.98 * (1 - rolls));
      want([tip.x + 0.02, tip.y - 0.03, tip.z + 0.1], draws);
      want([PAD.x + 0.05 * Math.sin(clock * 13), PAD.y + 0.07, PAD.z + 0.03 * Math.sin(clock * 9)], writes);
      spot.copy(inner.noteAt(n)).multiplyScalar(MONITOR.s / OPEN.s);
      spot.set(spot.x + MONITOR.x, spot.y + MONITOR.y, MONITOR.z + 0.62 * MONITOR.s + 0.1);
      // Before them on the way, and then up against the screen.
      held.set(one.x + Math.sin(one.turn) * 0.55, one.y + 0.95, one.z + Math.cos(one.turn) * 0.55).lerp(spot, puts);
      want([held.x + 0.04, held.y - 0.08, held.z + 0.05], holds);
      if (dreams) Object.assign(seated, { lx: mix(seated.lx, -0.36, dreams), ly: mix(seated.ly, 1.16, dreams), lz: mix(seated.lz, -0.2, dreams), rx: mix(seated.rx, 0.36, dreams), ry: mix(seated.ry, 1.16, dreams), rz: mix(seated.rz, -0.2, dreams) });
      slips.forEach((o, i) => {
        o.visible = !!at && i === n && beat <= 2.36 && !left;
        if (!o.visible) return;
        const lifts = seg(beat, 1.05, 1.4);
        o.position.set(PAD.x, PAD.y + 0.01, PAD.z).lerp(held, lifts);
        o.rotation.set(mix(-Math.PI / 2, 0, lifts), 0, NOTES[i].roll * puts + 0.1 * Math.sin(beat * 9) * (1 - puts));
        grow(o, seg(beat, 0.1, 0.5), mix(1, (NOTE.on * MONITOR.s) / OPEN.s, puts));
      });

      if (!left) who.take(group, clock, 0.6);
      if (who.holds(group)) {
        const h = grips(one, screen, down);
        const g = walked ? 0 : 1 - seg(t, 6.0, 6.35);
        const hands = {};
        for (const k in h) hands[k] = mix(mix({ lx: -0.4, ly: 0.55, lz: 0.12, rx: 0.4, ry: 0.55, rz: 0.12 }[k], seated[k], seg(sits, 0.6, 1)), h[k], g);
        const eyes = near(Math.atan2(MONITOR.x - one.x, MONITOR.z - one.z) - one.turn) * sits * (1 - rolls) * (1 - dreams);
        const close = Math.max(span(now, 2.7, 3.1, 3.9, 4.2), writes);
        who.put({
          ...one, ...hands, roll: f.roll * (1 - down), size: 1 - clamp(out * 1.4), bubble: 0, cam: walked ? 0 : 1 - seg(t, 6.2, 6.6),
          look: eyes + 0.5 * writes, down: 0.05 * sits + 1.0 * writes - 0.25 * dreams - 0.15 * draws, lean: 0.06 + 0.3 * close + 0.3 * leans + 0.15 * draws - 0.28 * dreams - 0.1 * sits * (1 - close),
        }, clock);
      }

      const near_ = walked || seg(t, 4.2, 6.6);
      Object.assign(cam, {
        x: mix(0.3, 1.1, near_) + 0.12 * Math.sin(now > 0 ? now * 0.16 : 0),
        y: mix(2.2, 3.0, near_),
        z: mix(10.9, 10.2, near_),
        tx: mix(0.2, 0.25, near_),
        ty: mix(1.85, 1.75, near_),
        tz: mix(0, -1, near_),
      });
    },
  };
}
