/**
 * With the others: "Then watch it together. Now they see it too."
 *
 * JOURNEY. They get up, pull their notes off the board, stick them on the
 * screen and lift it over their head once more. Out of the office, along
 * the corridor, with the film still on. Three are waiting; it is put down
 * before them, and grows to what they need to see it.
 * PLACE. They have come round to the front, the one who made it too. Their
 * eyes go to the hand in the picture and go along with it; and in their
 * heads is now the same thread. The one whose hands they are looks down at
 * their own two; at the film; at their own again; and carefully tries it.
 */
import * as THREE from 'three';
import { HEAD, INK, ROLE, ball, clamp, ease, glow, grow, mix, person, seg, span, thread, v3 } from '../kit.js';
import { BOX, ROUND, path } from '../hero.js';
import { NOTE, NOTES, OPEN, SCREEN, headcam, note } from '../headcam.js';
import { blend, grips, overhead, placed, strides } from '../carry.js';
import { LONG } from '../building.js';
import { MONITOR, SEAT, office } from '../office.js';
import { notion, reach, thinker } from '../thinker.js';
import { BESIDE } from './beside.js';

const LOOP = ROUND * 2; // two rounds of the work, so the beats fall in with the hands
const WAITS = 1.5; // the building stands still until they have it
const LIFT = [0.75, 1.75];
const WALK = [1.5, 5.7];
const DOWN = [5.7, 6.8];
const JOURNEY = 7.8;
/** Who stands where; `units` takes them over from here. The last is the one whose film it is. */
export const WATCHERS = [
  { from: [-2.6, 0.3], to: [-3.0, 1.35], tone: BESIDE[0].tone, think: [-0.12, 2.12], start: 6.3 },
  { from: [2.35, 0.5], to: [2.0, 2.6], tone: BESIDE[1].tone, think: [0.02, 1.96], start: 6.2 },
  { from: [3.3, -0.2], to: [3.05, 1.55], tone: BESIDE[2].tone, think: [0.1, 2.42], start: 6.4 },
  { from: [0, 0.9], to: [-1.9, 2.55], tone: ROLE.doctor, start: 6.75, own: true },
];
/** The screen, standing before them, as large as `OPEN`. */
const STANDS = { x: 0, y: OPEN.y, z: (BOX.d / 2) * 0.85 * OPEN.s, rx: 0, ry: 0, rz: 0, s: OPEN.s };
export const facing = ([x, z], [tx, tz] = [0, 0.3]) => Math.atan2(tx - x, tz - z);

/** The same round of the work, small, before the one who does it along (from that person's own middle). */
const small = (k, out) => {
  path(((k % 1) + 1) % 1, out);
  return out.set(0.1 - out.z * 0.3, 0.98 + (out.y - 0.28) * 0.62, 0.78 + out.x * 0.5);
};

export default function together({ scene }) {
  const group = new THREE.Group();

  const inner = headcam(scene);
  const lens = { ...inner, of: 'together', on: false, whole: false };
  const who = thinker(scene);
  const room = office(scene);
  if (!room.group.parent) room.take(group); // so that it can be made ready with the scene
  const slips = NOTES.map(({ tone }) => {
    const o = note(tone);
    group.add(o);
    return o;
  });

  const people = WATCHERS.map((w) => {
    const p = w.own ? who.one : person({ tone: w.tone });
    const sight = thread({ r: 0.013, from: INK.teal, to: INK.teal, steps: 36 });
    group.add(sight);
    if (!w.own) group.add(p);
    // What the others have in their heads now: the same thread.
    let got = null;
    if (w.think) {
      const mark = thread({ r: 0.05, closed: true, steps: 70 });
      mark.run(Array.from({ length: 32 }, (_, i) => path(i / 32)).map((o) => o.set(o.x * 0.85, (o.y - 0.3) * 0.85, o.z * 0.2)));
      got = notion(mark);
      group.add(got);
    }
    return { ...w, got, p, sight, line: [v3(), v3(), v3()] };
  });
  // Where all those eyes meet.
  const meet = ball(0.062, glow(INK.teal, 0.5));
  meet.castShadow = false;
  // The one whose hands they are does it along, small, in the air.
  const also = thread({ r: 0.018, steps: 90 });
  also.points = Array.from({ length: 30 }, () => v3());
  group.add(meet, also);
  const [at, eye, own, spot, hand, slot] = [v3(), v3(), v3(), v3(), v3(), v3()];
  const FRONT = v3(0, OPEN.y, SCREEN.z + 0.03);

  return {
    group,
    lens,
    waits: WAITS,
    arrive: WALK[1] - WAITS,
    journey: JOURNEY,
    still: JOURNEY + 4.4,
    update({ t, entered: e, out, left, clock, hero, cam, away }) {
      const again = t - e > 0.5; // from the other side
      const here = 1 - out;
      const settled = seg(e, 1.3, 2.3) * (1 - clamp(out * 1.4));
      const now = t - JOURNEY;
      const beat = now > 0 ? now % LOOP : 0;
      const round = now > 0 ? 1 : 0;

      // ── they carry it over ──
      const goes = again ? 1 : 0;
      const f = strides(t, WALK[0], WALK[1], clock);
      const up = goes || seg(t, ...LIFT);
      const down = goes || seg(t, ...DOWN);
      const stood = goes || seg(t, 0.05, 0.6);
      const off = goes || seg(t, 1.3, 2.5);
      const mine = WATCHERS[3];
      const last = goes || seg(t, mine.start, mine.start + 1.1, ease.sine);
      // Round the side of it, not through it.
      const round_ = Math.sin(Math.PI * last);
      const face = facing(mine.to, [0.2, 1.5]);
      const one = {
        x: mix(mix(mix(SEAT.x, MONITOR.x, stood), mine.from[0], off), mine.to[0], last) - 0.9 * round_,
        y: SEAT.y * (1 - stood) + f.y * (1 - down) + 0.035 * Math.abs(Math.sin(last * Math.PI * 4)) * round_,
        z: mix(mix(mix(SEAT.z, -0.35, stood), mine.from[1], off), mine.to[1], last),
        turn: mix(mix(mix(mix(SEAT.turn, Math.PI, stood), Math.PI / 2, seg(t, 1.3, 2.1)), 0, seg(t, 5.3, 6.0)), face, last),
      };
      if (goes) one.turn = face;
      let screen = blend(MONITOR, overhead(one, { tilt: f.tilt }), up);
      screen = blend(screen, STANDS, down);
      Object.assign(hero, placed(screen));
      const from = away - LONG; // the desk is where we came from
      if (!left && !again) room.take(group);
      if (room.holds(group)) room.draw({ at: again ? -99 : from, chair: { ...SEAT, turn: mix(SEAT.turn, 4.9, seg(t, 0.1, 1.0)) }, noted: 0, clock });

      // ── the film goes on ──
      const came = left ? 0 : inner.take(group);
      const melt = Math.max(came * (1 - seg(e, 0.4, 1.2)), clamp(out * 1.6));
      lens.on = inner.holds(group) && melt < 0.995;
      if (lens.on) {
        if (!left) inner.on(clock);
        inner.show({ melt, lit: 0, noted: again || t > 0.7 ? 3 : 0 });
      }
      // Their notes come along: off the board, onto its edge.
      slips.forEach((o, i) => {
        const k = seg(t, 0.02 + i * 0.06, 0.55 + i * 0.07);
        o.visible = !again && t <= 0.7;
        if (!o.visible) return;
        slot.copy(inner.noteAt(i)).multiplyScalar(screen.s / OPEN.s).add(own.set(screen.x, screen.y, screen.z + 0.1));
        o.position.copy(room.slip(i, at)).lerp(slot, k);
        o.position.y += 0.35 * Math.sin(Math.PI * k);
        o.rotation.set(0, -0.5 * (1 - k), NOTES[i].roll + Math.sin(Math.PI * k) * 0.8);
        o.scale.setScalar(mix(1, (NOTE.on * screen.s) / OPEN.s, k));
      });

      {
        // And then it stands still.
        const drift = now > 7.6 ? clamp(((now - 7.6) % LOOP) / 7.8) : 0;
        const over = goes || seg(t, 0.3, 2.4);
        const back = goes || seg(t, 5.4, 7.4);
        Object.assign(cam, {
          x: mix(mix(1.1, 0.3, over), -0.5, back) + Math.sin(drift * Math.PI) ** 2 * 0.45,
          y: mix(mix(3.0, 2.2, over), 2.55, back),
          z: mix(mix(10.2, 10.9, over), 11.7, back),
          tx: mix(mix(0.25, 0.2, over), 0, back),
          ty: mix(mix(1.75, 1.85, over), 1.4, back),
          tz: mix(-1, 0, over),
        });
      }

      // ── who looks ──
      const film = inner.time().clock;
      const head = (((film / ROUND) % 1) + 1) % 1;
      // The hand, where it is in the picture.
      if (lens.on && settled > 0) inner.spot(spot);
      hand.copy(spot).add(FRONT);
      let met = 0;
      let mirror = 0;
      if (!left) who.take(group, clock, 0.6);
      const has = who.holds(group);
      people.forEach(({ p, got, think, from: was, to, start, own: mine, sight, line: pts }, i) => {
        const go = again ? 1 : seg(t, start, start + 1.2, ease.sine);
        const step = Math.sin(Math.PI * go);
        const [x, z] = mine ? [one.x, one.z] : [mix(was[0], to[0], go) + (again ? 0 : away), mix(was[1], to[1], go)];
        const there = again ? seg(e, 0.55 + i * 0.12, 1.4 + i * 0.12) : Math.abs(away) < 14 ? 1 : 0;
        if (!mine) grow(p, there * (1 - seg(out, 0.02 + i * 0.04, 0.5 + i * 0.04)));
        // They see it coming, over someone's head; and turn round to it when it stands.
        const turn = mix(facing([x, z], [0, 1.6]), facing(to, [0, 0.2]), go);
        if (!mine) {
          p.position.set(x, 0.035 * Math.abs(Math.sin(go * Math.PI * 4)) * step, z);
          p.rotation.y = turn;
        }

        const drawn = 0.25;
        let lean = drawn;
        let eyes = 0; // the owner's, on their own hands
        let [l, r] = [[-0.4, 0.55, 0.12], [0.4, 0.55, 0.12]];
        if (mine) {
          // Their own two hands. The film. Their own two hands.
          const hold = span(beat, 2.6, 3.3, 9.0, 10.0) * round * settled;
          eyes = (span(beat, 3.3, 3.75, 4.8, 5.25) + span(beat, 6.05, 6.5, 8.7, 9.4)) * round;
          // And then, carefully, the right one tries.
          const tries = span(beat, 7.3, 7.9, 8.9, 9.6) * round * settled;
          lean = 0.15 * last + 0.15 * seg(now, 2.0, 3.0);
          small(head, own);
          r = [mix(mix(0.4, 0.17, hold), own.x, tries), mix(mix(0.55, 0.78, hold), own.y, tries), mix(mix(0.12, 0.62, hold), own.z, tries)];
          l = [mix(-0.4, -0.2, hold), mix(0.55, 0.74, hold), mix(0.12, 0.6, hold)];
          mirror = tries;
        } else {
          lean = mix(drawn, 0.35, go) + 0.12 * Math.sin(clock * 0.45 + i * 2);
        }
        const follow = Math.sin(head * Math.PI * 2 - 0.4) * 0.3;
        lean = mix(lean, 0.3, clamp(out * 6));
        if (mine) {
          const held = 1 - seg(t, DOWN[1] - 0.25, DOWN[1] + 0.15);
          const h = grips(one, screen, 1 - Math.min(up, 1 - down * 0.9));
          const g = again ? 0 : seg(t, 0.4, 0.75) * held;
          const slack = { lx: l[0], ly: l[1], lz: l[2], rx: r[0], ry: r[1], rz: r[2] };
          for (const k in slack) slack[k] = mix(slack[k], h[k], g);
          if (has) who.put({ ...one, ...slack, roll: f.roll * (1 - down), size: 1 - clamp(out * 1.4), bubble: 0, look: 0.5 * last * (1 - eyes), down: mix(mix(0.1, -0.05, last), 1.5, eyes), lean }, clock);
        } else {
          const side = (1 - go) * Math.sin(clock * 0.6 + i) * 0.15;
          p.look(side - go * follow, mix(-0.5, 0.12, go)).lean(lean).hands(l, r).bob(clock, i);
        }

        if (got) {
          got.position.set(x + think[0], think[1] + 0.03 * Math.sin(clock * 1.3 + i), z);
          got.rotation.z = 0.04 * Math.sin(clock + i);
          grow(got, seg(now, 1.6 + i * 0.5, 2.2 + i * 0.5, ease.out) * settled * (1 - clamp(out * 4)), 0.36);
        }

        // Their eyes go in, and go along the thread behind the hand.
        const sees = mine ? span(beat, 0.6, 1.5, 2.3, 3.0) * round : span(beat, 0.2 + i * 0.3, 1.2 + i * 0.3, 2.4, 3.1) * round;
        const k = sees * settled;
        at.copy(hand);
        eye.set(x, HEAD.y + 0.02, z).addScaledVector(own.set(at.x - x, 0, at.z - z).normalize(), 0.36);
        pts[0].copy(eye);
        pts[1].copy(eye).lerp(at, 0.5).y += 0.1;
        pts[2].copy(at);
        sight.visible = k > 0.004;
        if (sight.visible) sight.run(pts);
        sight.show(0, k * 1.02, k > 0.01 ? 0.8 : 0, 0.5);
        met = Math.max(met, seg(k, 0.85, 1));
        if (!mine) return;
        also.visible = mirror > 0.01;
        if (!also.visible) return;
        p.updateMatrixWorld(true);
        also.points.forEach((o, n) => small(head - 0.86 * (1 - n / 29), o).applyMatrix4(p.matrixWorld));
        also.run(also.points).show(0, 1, seg(mirror, 0.5, 1) * here, 0.4);
      });
      at.copy(hand);
      meet.position.copy(at);
      grow(meet, met);
    },
  };
}
