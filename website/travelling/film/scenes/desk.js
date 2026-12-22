/**
 * Their own desk: "You see it first. And now?"
 *
 * (The owner, 2026-12-22: "the doctor who 'owns' his own recording is free
 * to first evaluate it himself. Before sharing. But then he still has to do
 * the act of taking the footage to his own secluded and comfortable desk
 * (overlooking the city)"; and later that day: "Before that step he doesn't
 * yet know what to do, he watches it, gets bored, spins his chair, starts
 * walking to the back, to the window, gazing outside. Sips a cup of coffee,
 * notices its cold gets a fresh cup of coffee, arbitrarily repeats these
 * motions in random order because he's idle until the next scroll".)
 *
 * JOURNEY. With the screen over their head they walk through the building,
 * and it is still on. Who is about looks up at it. Where the wall opens
 * this time there is a window, a city, and it is day. They put it on the
 * desk, take the camera off, sit down.
 * PLACE. And now? They watch, alone. Everything after that is in idle.js, and
 * goes on for as long as we stay. The board stays empty, and nothing is noted:
 * that is what comes next (`notes`). Who comes back from there finds it so
 * again: what was drawn and stuck on goes, softly.
 */
import * as THREE from 'three';
import { clamp, mix, seg, span } from '../kit.js';
import { headcam } from '../headcam.js';
import { blend, grips, overhead, placed, strides } from '../carry.js';
import { playback } from '../playback.js';
import { MONITOR, SEAT, office } from '../office.js';
import { thinker } from '../thinker.js';
import { STAND } from './onfilm.js';
import { idler, leaves, stands, steams } from './idle.js';

const WALK = [0.45, 4.9];
const DOWN = [5.0, 6.1];
const JOURNEY = 7.6;

export default function desk({ scene }) {
  const group = new THREE.Group();
  const inner = headcam(scene);
  const day = idler();
  const film = playback(inner, day.speeds);
  const who = thinker(scene);
  const room = office(scene);
  if (!room.group.parent) room.take(group); // so that it can be made ready with the scene
  const lens = { ...inner, of: 'desk', on: false, whole: false };
  let gone = 0;
  let had = { ink: 0, notes: 0 }; // drawn and stuck on, when we came back

  return {
    group,
    lens,
    waits: 0.25,
    arrive: WALK[1] - 0.25,
    journey: JOURNEY,
    still: JOURNEY + 5.2,
    update({ t, entered: e, out, left, clock, hero, cam, away }) {
      const again = t - e > 0.5; // from the other side
      const now = t - JOURNEY; // since they sit there
      const walked = again ? 1 : 0;
      const s = day.at(now);
      const life = stands(s, Math.max(now, 0), clock);
      const warm = day.warm(now);

      // ── the way there ──
      const f = strides(t, WALK[0], WALK[1] + 0.5, clock);
      const desk = walked || seg(t, 4.3, 5.4);
      const down = walked || seg(t, ...DOWN);
      const sits = walked || seg(t, 6.1, 7.2);
      const lives = now > 0;
      const one = lives ? life.one : {
        x: mix(mix(STAND.x, MONITOR.x, desk), SEAT.x, sits),
        y: f.y * (1 - down) + SEAT.y * seg(sits, 0.55, 1),
        z: mix(mix(mix(STAND.z, 1.0, seg(t, 0.2, 1.2)), -0.3, desk), SEAT.z, sits),
        turn: mix(mix(mix(0, Math.PI / 2, seg(t, 0.1, 0.8)), Math.PI, seg(t, 4.3, 5.1)), SEAT.turn, sits),
        tall: 1, lean: 0.06, roll: f.roll * (1 - down), look: life.one.look * sits, down: life.one.down * sits,
      };
      const screen = blend(overhead(one, { tilt: f.tilt }), MONITOR, down);
      Object.assign(hero, placed(lives ? MONITOR : screen));

      // ── the room comes up ──
      if (!left && !room.holds(group)) {
        had = again ? { ink: room.drawn(), notes: inner.noted() } : { ink: 0, notes: 0 };
        room.take(group);
      }
      const offset = left ? 0 : away; // (left behind, the stage moves all of it)
      // What was on the board, and on the edge of the screen, is not there yet.
      const wiped = 1 - seg(e, 0.2, 1.4);
      if (room.holds(group)) room.draw({ at: offset, chair: lives ? life.chair : sits > 0.6 ? one : SEAT, ink: had.ink * (wiped > 0 ? 1 : 0), fades: wiped, cup: { ...life.cup, warm: steams(warm) }, pours: life.pours, clock });

      // ── what is on ──
      const came = left ? 0 : inner.take(group);
      if (!left) gone = clock; // left without taking it along: it dissolves at once
      const melt = Math.max(came * (1 - seg(e, 0.4, 1.2)), seg(clock - gone, 0, 0.5));
      film.put(group, { e, now, left, clock });
      lens.on = inner.holds(group) && melt < 0.995 && out < 0.99;
      if (lens.on) {
        const stops = Math.max(0, ...day.stops.map(([a, b]) => span(now, a, a + 0.15, b, b + 0.2)));
        inner.show({ melt, lit: 0, says: 1 - stops, stops, bar: seg(t, 6.6, 7.4), noted: had.notes * wiped });
      }

      // ── who carries it, sits down, and does not know ──
      if (!left) who.take(group, clock, 0.6);
      if (who.holds(group)) {
        // They turn round under it: their hands change places there.
        const at = grips(one, screen, down);
        const sides = walked || seg(t, 4.2, 4.8);
        const was = Math.cos(one.turn) < -0.01 ? ['r', 'l'] : ['l', 'r'];
        const g = walked ? 0 : 1 - seg(t, 6.0, 6.35);
        const rest = { lx: -0.4, ly: 0.55, lz: 0.12, rx: 0.4, ry: 0.55, rz: 0.12 };
        const hands = {};
        if (!lives) for (const k of 'xyz') for (const [h, a, b] of [['l', 0, 1], ['r', 1, 0]]) {
          hands[h + k] = mix(mix(rest[h + k], life.one[h + k], seg(sits, 0.6, 1)), mix(at[was[a] + k], at[was[b] + k], sides), g);
        }
        who.put({ ...one, ...hands, size: 1 - clamp(out * 1.4), bubble: 0, cam: walked ? 0 : 1 - seg(t, 6.2, 6.6) }, clock);
        if (lives) {
          who.one.parts.head.rotation.z = life.tilt;
          if (!left) leaves(scene, { s, clock, warm: (after) => day.warm(now + after) });
        }
      }

      const near_ = walked || seg(t, 5.0, 5.3);
      // Where they go the camera goes, a little.
      const back = seg(-s.z, 2.4, 3.4);
      cam.beat = lives ? 10 + day.beat(now) + (back > 0.5 ? 1 : 0) : 0;
      Object.assign(cam, {
        x: mix(0.3, 1.1, near_) + 0.15 * back,
        y: mix(2.2, 3.0, near_),
        z: mix(10.9, 10.2, near_) - 0.7 * back,
        tx: mix(0.2, 0.25, near_) + 0.2 * back,
        ty: mix(1.85, 1.75, near_),
        tz: mix(0, -1, near_),
      });
    },
  };
}
