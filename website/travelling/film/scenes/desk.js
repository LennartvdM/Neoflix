/**
 * Their own desk: "You see it first. What goes further is up to you."
 *
 * (The owner, 2026-12-22: "the doctor who 'owns' his own recording is free
 * to first evaluate it himself. Before sharing. But then he still has to do
 * the act of taking the footage to his own secluded and comfortable desk
 * (overlooking the city), there he looks at it on his pc, takes notes,
 * places post its on white boards etc before then moving it to the group
 * session".)
 *
 * JOURNEY. With the screen over their head they walk through the building,
 * and it is still on. Who is about looks up at it. Where the wall opens
 * this time there is a window, and a city. They put it on the desk, take
 * the camera off, sit down.
 * PLACE. They watch, alone. Stop it; run it back; watch that again,
 * slowly; stop it there. Write it down, wheel over to the board, stick it
 * up. After three they have what they want, and look out of the window now
 * and then. Nothing leaves this room until you say so.
 */
import * as THREE from 'three';
import { clamp, grow, mix, seg, span, v3 } from '../kit.js';
import { NOTES, headcam, note, progress } from '../headcam.js';
import { blend, grips, overhead, placed, strides } from '../carry.js';
import { BOARD_TURN, DESK, MONITOR, PAD, SEAT, office } from '../office.js';
import { reach, thinker } from '../thinker.js';
import { STAND } from './onfilm.js';

const WALK = [0.45, 4.9];
const DOWN = [5.0, 6.1];
const JOURNEY = 7.6;
const LOOP = 13;
const THREE_OF_THEM = 3 * LOOP;
/** How fast the recording runs, from which second of a round on. While they are still noting things; and after. */
const NOTING = [[0, 1], [2.9, 0], [3.5, -1.7], [4.5, 0], [4.8, 0.5], [6.6, 0], [10.9, 1], [LOOP, 1]];
const RESTING = [[0, 1], [LOOP, 1]];
const STOP = 6.7;
const ran = (list, s) => {
  let sum = 0;
  for (let i = 0; i < list.length - 1; i += 1) sum += list[i][1] * clamp(s - list[i][0], 0, list[i + 1][0] - list[i][0]);
  return sum;
};
/** How much of it has gone by, `now` seconds after they sat down. */
const played = (now) => {
  if (now <= 0) return now;
  const n = Math.min(Math.floor(now / LOOP), 3);
  return n * ran(NOTING, LOOP) + (n < 3 ? ran(NOTING, now - n * LOOP) : now - THREE_OF_THEM);
};
const near = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export default function desk({ scene }) {
  const group = new THREE.Group();
  const inner = headcam(scene);
  const who = thinker(scene);
  const room = office(scene);
  if (!room.group.parent) room.take(group); // so that it can be made ready with the scene
  const lens = { ...inner, of: 'desk', on: false, whole: false };
  const slips = NOTES.map(({ tone }) => {
    const o = note(tone);
    group.add(o);
    return o;
  });
  const [held, spot] = [v3(), v3()];
  let gone = 0;
  let base = null; // where the recording was when it came here

  return {
    group,
    lens,
    waits: 0.25,
    arrive: WALK[1] - 0.25,
    journey: JOURNEY,
    still: JOURNEY + 2 * LOOP + STOP + 0.2,
    update({ t, entered: e, out, left, clock, hero, cam, away }) {
      const again = t - e > 0.5; // from the other side: they are done, and still there
      const now = t - JOURNEY + (again ? THREE_OF_THEM : 0);
      const n = now > 0 ? Math.min(Math.floor(now / LOOP), 3) : 0;
      const beat = now > 0 ? now - n * LOOP : 0;
      const notes = now > 0 && n < 3 ? 1 : 0;
      const walked = again ? 1 : 0;

      // ── the way there ──
      const f = strides(t, WALK[0], WALK[1] + 0.5, clock);
      const desk = walked || seg(t, 4.3, 5.4);
      const down = walked || seg(t, ...DOWN);
      const sits = walked || seg(t, 6.1, 7.2);
      const rolls = notes * span(beat, 8.3, 9.0, 9.9, 10.7);
      const dreams = now > THREE_OF_THEM ? span((now - THREE_OF_THEM) % 14, 5, 6.2, 11.5, 12.6) : 0;
      const one = {
        x: mix(mix(STAND.x, MONITOR.x, desk), SEAT.x, sits) + 0.62 * rolls,
        y: f.y * (1 - down) + SEAT.y * seg(sits, 0.55, 1),
        z: mix(mix(mix(STAND.z, 1.0, seg(t, 0.2, 1.2)), -0.3, desk), SEAT.z, sits) + 0.1 * rolls,
        turn: mix(mix(mix(0, Math.PI / 2, seg(t, 0.1, 0.8)), Math.PI, seg(t, 4.3, 5.1)), SEAT.turn, sits),
      };
      if (walked) one.turn = SEAT.turn;
      one.turn = mix(one.turn, BOARD_TURN - Math.PI * 2 + (near(BOARD_TURN) < 0 ? Math.PI * 2 : 0), rolls);
      one.turn = mix(one.turn, 3.35, dreams);
      const screen = blend(overhead(one, { tilt: f.tilt }), MONITOR, down);
      Object.assign(hero, placed(screen));

      // ── the room comes up ──
      if (!left) room.take(group);
      const offset = left ? 0 : away; // (left behind, the stage moves all of it)
      const done = again || now >= THREE_OF_THEM ? 3 : 0;
      const stuck = done || n + (notes && beat > 9.35 ? 1 : 0);
      if (room.holds(group)) room.draw({ at: offset, chair: sits > 0.6 ? { x: one.x, z: one.z, turn: one.turn } : SEAT, noted: stuck, clock });

      // ── what is on ──
      const came = left ? 0 : inner.take(group);
      if (!left) gone = clock; // left without taking it along: it dissolves at once
      const melt = Math.max(came * (1 - seg(e, 0.4, 1.2)), seg(clock - gone, 0, 0.5));
      if (!left && (!base || e < base.e)) base = { ...inner.time(), e, from: played(now) };
      if (!left) base.e = e;
      const run = base ? played(now) - base.from : 0;
      lens.on = inner.holds(group) && melt < 0.995 && out < 0.99;
      if (lens.on) {
        if (left) inner.on(clock);
        else inner.at(base.t + run, base.clock + run, clock);
        const stops = notes * Math.max(span(beat, 2.9, 3.05, 3.4, 3.55), span(beat, 6.6, 6.75, 10.75, 10.95));
        const marks = [0, 1, 2].map((i) => (done || i < n || (i === n && beat > 7.2 && notes) ? progress(base.t + i * ran(NOTING, LOOP) + ran(NOTING, STOP) - base.from) : -1));
        inner.show({ melt, lit: 0, says: 1 - stops, stops, bar: seg(t, 6.6, 7.4), marks });
      }

      // ── they write it down ──
      const writes = notes * span(beat, 7.0, 7.3, 8.1, 8.35);
      const holds = notes * seg(beat, 7.95, 8.25) * (1 - seg(beat, 9.35, 9.6));
      const puts = notes * seg(beat, 8.9, 9.35);
      const click = notes * Math.max(span(beat, 2.65, 2.85, 3.0, 3.3), span(beat, 6.35, 6.55, 6.7, 6.95));
      const mouse = [DESK.x + 1.5, DESK.y + 0.08, DESK.z + 0.42];
      // At rest: one hand on the desk, at the thing that stops it.
      const seated = { lx: -0.34, ly: 0.62, lz: 0.42, rx: 0.34, ry: 0.62, rz: 0.42 };
      const want = (to, k) => {
        const h = reach(one, to);
        ['rx', 'ry', 'rz'].forEach((d, i) => (seated[d] = mix(seated[d], h[i], k)));
      };
      want([mouse[0], mouse[1] - 0.05 * click, mouse[2]], (1 - dreams) * 0.98);
      want([PAD.x + 0.05 * Math.sin(clock * 13), PAD.y + 0.07, PAD.z + 0.03 * Math.sin(clock * 9)], writes);
      room.slip(Math.min(n, 2), spot);
      // Before them on the way, and then up against the board.
      held.set(one.x + Math.sin(one.turn) * 0.55, one.y + 0.95, one.z + Math.cos(one.turn) * 0.55).lerp(spot, puts);
      want([held.x, held.y - 0.1, held.z + 0.03], holds);
      if (dreams) Object.assign(seated, { lx: mix(seated.lx, -0.36, dreams), ly: mix(seated.ly, 1.16, dreams), lz: mix(seated.lz, -0.2, dreams), rx: mix(seated.rx, 0.36, dreams), ry: mix(seated.ry, 1.16, dreams), rz: mix(seated.rz, -0.2, dreams) });
      slips.forEach((o, i) => {
        const mine = i === n && notes && beat > 7.2 && beat <= 9.35;
        o.visible = !!mine && !left;
        if (!mine) return;
        const lifts = seg(beat, 8.05, 8.4);
        o.position.set(PAD.x, PAD.y + 0.01, PAD.z).lerp(held, lifts);
        o.rotation.set(mix(-Math.PI / 2, 0, lifts), -0.5 * puts, 0.1 * Math.sin(beat * 9) * (1 - puts));
        grow(o, seg(beat, 7.2, 7.6));
      });

      if (!left) who.take(group, clock, 0.6);
      if (who.holds(group)) {
        const h = grips(one, screen, down);
        const g = walked ? 0 : 1 - seg(t, 6.0, 6.35);
        const hands = {};
        for (const k in h) hands[k] = mix(mix({ lx: -0.4, ly: 0.55, lz: 0.12, rx: 0.4, ry: 0.55, rz: 0.12 }[k], seated[k], seg(sits, 0.6, 1)), h[k], g);
        const eyes = near(Math.atan2(MONITOR.x - one.x, MONITOR.z - one.z) - one.turn) * sits * (1 - rolls) * (1 - dreams);
        const close = notes * Math.max(span(beat, 4.6, 5.2, 6.4, 6.9), writes);
        who.put({
          ...one, ...hands, roll: f.roll * (1 - down), size: 1 - clamp(out * 1.4), bubble: 0, cam: walked ? 0 : 1 - seg(t, 6.2, 6.6),
          look: eyes + 0.5 * writes, down: 0.05 * sits + 1.0 * writes - 0.25 * dreams, lean: 0.06 + 0.3 * close + 0.25 * puts * (1 - seg(beat, 9.4, 9.8)) - 0.28 * dreams - 0.1 * sits * (1 - close),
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
