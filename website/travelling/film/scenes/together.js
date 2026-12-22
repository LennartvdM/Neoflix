/**
 * Round the table: "Then watch it together. They ask. Now they see it too."
 *
 * JOURNEY. The day has come. They lift the screen over their head once
 * more, and this time someone is waiting: four people round a table, with
 * one stool free. The screen goes to the head of the table, and they sit
 * down among the others.
 * PLACE. They watch. Over every head is now what each makes of it, and it is
 * not the same: one has it upside down, one only half. A hand goes up. The
 * film stops, everyone turns; there is an answer, with two hands; it is run
 * back. And then, one after another, the threads over their heads turn
 * until they are all alike.
 *
 * How to run a session is not told here (the owner: "half of veerles film is
 * about how to handle that meeting which isn't fun").
 */
import * as THREE from 'three';
import { INK, HEAD, clamp, clay, ease, grow, mix, pill, seg, span, thread, v3, voice } from '../kit.js';
import { path } from '../hero.js';
import { headcam } from '../headcam.js';
import { blend, grips, overhead, placed, strides } from '../carry.js';
import { playback } from '../playback.js';
import { STOOL, meeting, over } from '../meeting.js';
import { notion, thinker } from '../thinker.js';
import { LEFT_AT, PLANNER } from './plan.js';

const LIFT = [0.5, 1.4];
const WALK = [1.0, 4.9];
const DOWN = [4.7, 5.8];
const JOURNEY = 7.2;
const DONE = 8;
const LOOP = 13;
/** The screen, at the head of the table; `packet` takes it from there. */
export const STANDS = { x: 0, y: 2.95, z: -2.0, rx: 0, ry: 0, rz: 0, s: 1.12 };
const SPEEDS = [[0, 1], [1.3, 0], [3.7, -1.7], [4.6, 0], [4.8, 1]];
/** What each makes of it at first: how it is turned, how large, how much of it. */
const MAKES = [null, [0.5, 0.95, 1], [-1.9, 0.8, 0.72], [2.7, 1, 0.9], [1.2, 0.7, 0.6]];
export const facing = ([x, z], [tx, tz] = [0, 0.3]) => Math.atan2(tx - x, tz - z);
/** Round someone, not through them. */
const bend = (a, by, b, k) => mix(mix(a, by, k), mix(by, b, k), k);
const near = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export default function together({ scene }) {
  const group = new THREE.Group();
  const inner = headcam(scene);
  const film = playback(inner, SPEEDS);
  const lens = { ...inner, of: 'together', on: false, whole: false };
  const who = thinker(scene);
  const room = meeting(scene);
  if (!room.group.parent) room.take(group);
  const minds = room.people.map(({ own }) => {
    if (own) return null;
    const mark = thread({ r: 0.052, closed: true, steps: 70 });
    mark.run(Array.from({ length: 32 }, (_, i) => path(i / 32)).map((o) => o.set((o.x + 0.06) * 0.85, (o.y - 0.25) * 0.95, o.z * 0.2)));
    const inside = new THREE.Group();
    inside.add(mark);
    const o = notion(inside);
    group.add(o);
    return { o, mark, inside };
  });
  const pole = pill(0.05, STANDS.y - 0.4, clay(INK.sky));
  pole.position.set(0, (STANDS.y - 0.4) / 2, STANDS.z - 0.1);
  const ask = voice({ rings: 3, r: 0.5 });
  group.add(pole, ask);
  const mine = room.people[0];
  const from = v3();

  return {
    group,
    lens,
    waits: 1.1,
    arrive: WALK[1] - 1.1,
    journey: JOURNEY,
    still: JOURNEY + 6.6,
    update({ t, entered: e, out, left, clock, hero, cam, away }) {
      const again = t - e > 0.5;
      const goes = again ? 1 : 0;
      const now = t - JOURNEY + (again ? DONE : 0);
      const here = 1 - out;
      // Later on someone else has a question.
      const later = now > DONE + 3 ? (now - DONE - 3) % LOOP : -1;
      const turn = later < 0 ? 3 : [4, 1, 2, 3][Math.floor((now - DONE - 3) / LOOP) % 4];
      const s = later < 0 ? now : later < 7 ? later : -1; // seconds into a question
      const asks = span(s, 0.7, 1.1, 2.2, 2.6);
      const answers = span(s, 2.2, 2.6, 4.4, 4.9);

      // ── they carry it over ──
      const f = strides(t, WALK[0], WALK[1], clock);
      const up = goes || seg(t, ...LIFT);
      const down = goes || seg(t, ...DOWN);
      const off = goes || seg(t, 1.0, 2.0);
      const sits = goes || seg(t, 5.6, 7.1, ease.sine);
      const seated = goes || seg(t, 6.75, 7.15);
      const round = Math.sin(Math.PI * sits);
      const one = {
        x: bend(mix(PLANNER.x, 0, off), 3.6, mine.x, sits),
        y: f.y * (1 - down) + STOOL * seated + 0.035 * Math.abs(Math.sin(sits * Math.PI * 5)) * round,
        z: bend(mix(PLANNER.z, -1.3, off), -2.6, mine.z, sits),
        turn: mix(mix(mix(PLANNER.turn, Math.PI / 2, seg(t, 0.7, 1.3)), 0, seg(t, 4.4, 5.1) * (1 - seg(t, 5.6, 6.0))), mine.turn, seg(t, 6.4, 7.1)),
      };
      if (goes) one.turn = mine.turn;
      let screen = blend(LEFT_AT, overhead(one, { tilt: f.tilt }), up);
      screen = blend(screen, STANDS, down);
      Object.assign(hero, placed(screen));
      const at = left || again ? 0 : away;
      if (!left) room.take(group);
      if (room.holds(group)) room.draw({ at, here });
      grow(pole, goes ? seg(e, 0.2, 0.9) : seg(t, DOWN[0], DOWN[1]) * here);

      // ── what is on ──
      const came = left ? 0 : inner.take(group);
      const melt = Math.max(came * (1 - seg(e, 0.4, 1.2)), clamp(out * 1.6));
      film.put(group, { e, now, left, clock });
      lens.on = inner.holds(group) && melt < 0.995;
      if (lens.on) {
        const stops = later < 0 && !again ? span(now, 1.3, 1.45, 3.6, 3.8) : 0;
        inner.show({ melt, lit: 0, says: 0, stops, bar: later < 0 && !again ? span(now, 1.0, 1.4, 5.4, 6.2) : 0, noted: 3 });
      }

      // ── who sits there ──
      if (!left) who.take(group, clock, 0.6);
      const ours = room.holds(group); // `packet` goes on with the same people
      room.people.forEach(({ p, x, z, turn: seat, own }, i) => {
        const to = (n) => near(facing([x, z], [room.people[n].x, room.people[n].z]) - seat);
        // To who asks; to who answers; to the screen.
        const eyes = i === turn ? to(0) * 0.7 * answers : to(turn) * 0.75 * asks + (own ? 0 : to(0) * 0.75 * answers);
        // They see it coming, over someone's head.
        const waits = again ? 0 : 1 - seg(t, 4.6, 5.6);
        if (own) {
          if (!who.holds(group)) return;
          const g = again ? 0 : seg(t, 0.35, 0.6) * (1 - seg(t, DOWN[1] - 0.2, DOWN[1] + 0.15));
          const h = grips(one, screen, 1 - Math.min(up, 1 - down * 0.9));
          const w = clock * 4.4;
          const slack = { lx: mix(-0.38, -0.26 + 0.12 * Math.sin(w), answers), ly: mix(0.6, 0.84 + 0.09 * Math.sin(w * 2), answers), lz: mix(0.2, 0.55, answers), rx: mix(0.38, 0.26 + 0.12 * Math.sin(w), answers), ry: mix(0.6, 0.86 - 0.09 * Math.sin(w * 2), answers), rz: mix(0.2, 0.55, answers) };
          for (const k in slack) slack[k] = mix(slack[k], h[k], g);
          who.put({ ...one, ...slack, roll: f.roll * (1 - down), size: 1 - clamp(out * 1.4), bubble: 0, look: (to(turn) * 0.8 * Math.max(asks, answers)) * sits, down: 0.02, lean: 0.12 * sits + 0.15 * answers }, clock);
          return;
        }
        if (ours) {
        const nods = span(s, 5.0 + i * 0.1, 5.2 + i * 0.1, 5.25 + i * 0.1, 5.5 + i * 0.1);
        const hand = i === turn ? asks : 0;
        p.position.set(x, STOOL, z);
        p.rotation.y = seat - near(seat - facing([x, z], [0, 1])) * 0.4 * waits;
        p.look(eyes + waits * (Math.sin(clock * 0.7 + i * 2) * 0.35), 0.5 * nods + 0.12 * waits).lean(0.12 + 0.05 * Math.sin(clock * 0.45 + i * 2) + 0.12 * hand).bob(clock, i);
        p.hands([-0.38, 0.6, 0.2], [mix(0.38, 0.42, hand), mix(0.6, 1.5, hand), mix(0.2, 0.16, hand)]);
        grow(p, 1 - clamp(out * 1.3));
        }
        // What they make of it; and then the same.
        const mind = minds[i];
        const [rolled, size, part] = MAKES[i];
        const same = again ? 1 : seg(now, 4.4 + i * 0.22, 5.5 + i * 0.22);
        over(i, { x, z }, mind.o.position).add(from.set(at, 0.03 * Math.sin(clock * 1.3 + i), 0));
        mind.o.rotation.z = 0.03 * Math.sin(clock + i);
        mind.inside.rotation.z = rolled * (1 - same);
        mind.inside.scale.setScalar(mix(size, 1, same));
        mind.mark.show(0, mix(part, 1, same), 1, 0);
        const lights = seg(same, 0.7, 1) * (1 - 0.5 * seg(now, 7, 9));
        grow(mind.o, seg(now, 0.05 + i * 0.12, 0.7 + i * 0.12, ease.out) * (1 - clamp(out * 4)), 0.4 * (1 + 0.1 * Math.sin(Math.PI * clamp(lights))));
      });
      const asker = room.people[turn];
      from.set(asker.x, STOOL + HEAD.y, asker.z);
      ask.position.copy(from);
      ask.rotation.y = facing([asker.x, asker.z], [mine.x, mine.z]);
      ask.translateZ(0.42);
      ask.say(clock, asks * here);

      const back = goes || seg(t, 3.6, 6.4);
      Object.assign(cam, {
        x: mix(0.1, 0.15, back) + 0.25 * Math.sin(clock * 0.16) * back,
        y: mix(2.4, 3.55, back),
        z: mix(11.4, 12.6, back),
        tx: 0,
        ty: mix(1.85, 1.95, back),
        tz: 0,
      });
    },
  };
}
