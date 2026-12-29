/**
 * kept-locked.js — Vienna's part of `kept`: one computer, and only who belongs to it gets in.
 *
 * She shuts it: down goes the blind, and there falls the lock. Off she goes. Somebody comes who would like
 * to see it: looks up, looks whether there is a gap under it, tries four numbers. It shakes its head. Back she comes,
 * and as one does, they turn round while she types. So it opens, she has her look, and shuts it; and by the time they
 * dare to look, it is shut. From then on they wait, look for that gap again, ask her; and now and then she opens it, and they
 * turn round.
 *
 * (Vienna's page: "deidentified on password coded study team computer that is only accessible for study members". How long,
 * it does not say. Until 2026-12-25 we thought there was no answer, and somebody dusted an empty calendar.)
 *
 *   const vienna = locked(group)
 *   vienna.at(v)                    { blind }   how far it is down, `v` seconds into it
 *   vienna.draw(v, { … })
 */
import * as THREE from 'three';
import { leads } from '../pointing.js';
import { INK, ROLE, asDrawn, ball, clamp, clay, ease, grow, mesh, mix, person, pill, seg, slab, span, v3 } from '../kit.js';
import { BOX } from '../hero.js';
import { hold, poses } from '../acting.js';
import { improv, whole } from '../improv.js';
import { life, onFoot } from '../life.js';
import { gives } from '../notice.js';
import { chat } from './asks.js';

export const PAD = { x: 2.75, z: 0.95, ry: -0.12 };
const KEYS = [PAD.x, 0.98, PAD.z + 0.1];
const BACK = Math.PI;
const she = poses([
  [0, { x: PAD.x, z: 1.72, turn: BACK + 0.12, look: 0.5, down: -0.1, lean: 0 }], [0.6, { look: 0, down: 0.3 }], [1.4, { look: 0.55, down: -0.25 }], [2.5, { x: PAD.x, z: 1.72, turn: BACK + 0.12 }],
  [2.9, { turn: Math.PI / 2, look: 0, down: 0 }], [4.5, { x: 6.9, z: 1.72 }], [5, { turn: Math.PI * 1.5 }], [10.4, { x: 6.9, z: 1.72, turn: Math.PI * 1.5 }], [11.9, { x: PAD.x, z: 1.72, turn: Math.PI * 1.5 }],
  [12.3, { turn: BACK + 0.12, look: 0.35, down: 0 }], [12.9, { look: 0.35 }], [13.2, { look: 0, down: 0.3 }], [13.9, { down: 0.3 }], [14.4, { look: 0.55, down: -0.25 }],
  [16.1, { look: 0.55, down: -0.25 }], [16.4, { look: 0, down: 0.3 }], [16.8, { down: 0.3 }], [17.6, { look: 0.9, down: 0 }], [18.5, { look: 0.35, down: 0 }],
]);
const he = poses([
  [0, { x: 6.9, z: 2.6, turn: Math.PI * 1.5, look: 0, down: 0, lean: 0 }], [3.7, { x: 6.9 }], [5.8, { x: -0.5, z: 2.35, turn: Math.PI * 1.5 }], [6.2, { turn: BACK, down: -0.35 }], [6.7, { down: -0.35, lean: 0 }],
  [7.1, { down: 0.1, lean: 0.75 }], [7.7, { down: 0.1, lean: 0.75, look: 0.3 }], [8.0, { lean: 0, look: 0, turn: BACK, x: -0.5, z: 2.35 }], [8.3, { turn: Math.PI / 2 }], [9.1, { x: PAD.x, z: 1.72 }], [9.3, { turn: BACK + 0.12, down: 0.3 }],
  [10.1, { look: 0, down: 0.3 }], [10.35, { look: 0.55, down: -0.2 }], [10.9, { turn: BACK + 0.12, look: 0.55 }], [11.1, { turn: Math.PI * 1.5, look: 0, down: 0.2, x: PAD.x, z: 1.72 }], [11.9, { x: 1.1, z: 2.3, down: 0 }],
  [12.2, { turn: Math.PI * 0.72, look: 0 }], [12.75, { turn: Math.PI * 0.72 }], [13.15, { turn: 0.1, down: -0.05 }], [15.2, { look: 0 }], [15.7, { look: 0.35 }], [16.3, { look: 0.35, turn: 0.1 }], [16.9, { turn: BACK + 0.15 - Math.PI * 2, look: 0, down: -0.25 }],
  [17.6, { turn: BACK + 0.15 - Math.PI * 2, down: -0.25 }], [18.1, { turn: Math.PI * 0.72, down: 0 }], [18.5, { x: 1.1, z: 2.3, lean: 0, look: 0 }],
]);
const TOLD = 18.5;
const AGAIN = 12.3; // from here: she is there, and opens it once more
const WAITS = improv({ opens: [TOLD - AGAIN, TOLD - AGAIN], peeks: [2.4, 3.4], asks: [2.8, 3.8], sways: [3, 5] }, { seed: 57, pause: [1.2, 4], first: 'peeks' });
const TYPES = [[9.35, 1], [13.1, 0]]; // when, and who: he, she
const [DOT, EACH] = [0.17, 4]; // seconds, and how many

/** Where in what is told it is; and what they do in between. */
const tells = (v) => {
  if (v <= TOLD) return { p: v, it: null };
  const it = WAITS(v - TOLD);
  return it.is === 'opens' ? { p: Math.min(AGAIN + it.k, TOLD), it: null } : { p: TOLD, it };
};
const down = (p) => seg(p, 1.0, 1.75) - seg(p, 14.15, 14.9) + seg(p, 16.45, 17.15);

export function locked(group) {
  const pad = new THREE.Group();
  const top = new THREE.Group();
  const keys = Array.from({ length: 9 }, (_, i) => {
    const o = slab(0.12, 0.1, 0.05, clay(i % 2 ? '#c6d2f6' : '#ffffff'), { r: 0.03, bevel: 0.012 });
    o.position.set(((i % 3) - 1) * 0.16, (1 - Math.floor(i / 3)) * 0.13, 0.07);
    return o;
  });
  top.add(slab(0.62, 0.52, 0.1, clay(INK.iris), { r: 0.1 }), ...keys);
  top.position.y = 0.92;
  top.rotation.x = -0.85;
  const pole = pill(0.05, 0.8, clay(INK.sky));
  pole.position.y = 0.45;
  const foot = mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.07, 32), clay(INK.sky));
  foot.position.y = 0.035;
  pad.add(top, pole, foot);

  // The lock: its bow goes up when it opens.
  const lock = leads(gives(new THREE.Group(), 'rattles', { foot: 0.4 }), 'lock'); // (it hangs by its bow)
  const bow = mesh(new THREE.TorusGeometry(0.17, 0.048, 14, 30, Math.PI), clay('#ffffff'));
  const legs = [-1, 1].map((side) => { const o = mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.18, 14), clay('#ffffff')); o.position.set(side * 0.17, -0.09, 0); return o; });
  const arch = new THREE.Group();
  arch.add(bow, ...legs);
  const hole = ball(0.065, clay(INK.indigo));
  hole.scale.z = 0.4;
  hole.position.set(0, 0.02, 0.12);
  const slit = pill(0.025, 0.09, clay(INK.indigo));
  slit.position.set(0, -0.07, 0.115);
  lock.add(slab(0.58, 0.46, 0.2, clay(INK.iris), { r: 0.12 }), arch, hole, slit);
  // What is typed: four dots, on the blind.
  const field = new THREE.Group();
  const dots = Array.from({ length: EACH }, (_, i) => { const o = ball(0.07, clay(INK.indigo)); o.scale.z = 0.5; o.position.set((i - (EACH - 1) / 2) * 0.24, 0, 0.05); return o; });
  field.add(slab(1.18, 0.34, 0.06, clay('#ffffff'), { r: 0.16 }), ...dots);
  const people = [person({ tone: ROLE.nurse, size: 0.94 }), person({ tone: ROLE.other, size: 0.96 })];
  const says = chat(0.72);
  group.add(pad, lock, field, says, ...people);
  const [a, b] = [v3(), v3()];

  return {
    pad,
    at: (v) => ({ blind: down(tells(v).p) }),
    /** `hero`: where the recording is; `k`: how much of it is there; `foot`: [off, comes] for each of the two. */
    draw(v, { hero, k, off, comes, clock, out }) {
      const { p, it } = tells(v);
      const front = hero.z + (BOX.d / 2) * hero.s;
      const foots = hero.y - (BOX.h / 2) * hero.s;
      const no = span(p, 10.1, 10.15, 10.55, 10.75) * Math.sin(p * 26);
      const shut = p < 13.8 ? seg(p, 1.8, 2.15) : p < 16 ? 1 - seg(p, 14.0, 14.25) : seg(p, 17.2, 17.55);
      const opens = p < 13.8 ? 1 - seg(p, 2.15, 2.28) : p < 16 ? seg(p, 13.85, 14.0, ease.out) : 1 - seg(p, 17.55, 17.68);
      lock.visible = shut * k > 0.01;
      lock.position.set(hero.x, foots + 0.2 + 0.5 * (1 - ease.in(shut)), front + 0.24);
      lock.rotation.z = 0.24 * no;
      lock.scale.setScalar(Math.max(1.25 * Math.min(shut * 3, 1) * k, 0.001));
      arch.position.set(0, 0.3 + 0.12 * opens, 0);
      // Four of them, one after another; and gone again.
      const [from, who] = TYPES[p < 12 ? 0 : 1];
      const typed = clamp((p - from) / DOT, 0, EACH);
      const seen = span(p, from - 0.3, from - 0.1, from + (who ? 1.35 : 0.75), from + (who ? 1.55 : 0.95));
      grow(field, seen * k);
      field.position.set(hero.x + 0.09 * no, hero.y + 0.18 * hero.s, front + 0.16);
      dots.forEach((o, i) => grow(o, clamp((typed - i) * 2.5), 1).scale.setZ(0.5));

      people.forEach((one, i) => {
        const does = i ? he : she;
        const [s, next] = [does(p), does(Math.min(p + 0.05, TOLD))];
        const walks = clamp(Math.hypot(next.x - s.x, next.z - s.z) / 0.06);
        const own = life(clock, 580 + i);
        const free = (1 - walks) * (i || p < 1 || p > 17.8 ? 1 : 0.3);
        const is = (name, up) => (it?.is === name ? whole(it, up) : 0);
        const [peeks, asks] = [is('peeks', 0.6), is('asks', 0.5)];
        const types = p > from - 0.25 && who === i ? span(p, from - 0.25, from, from + 0.7, from + 0.95) : 0;
        const presses = i ? 0 : span(p, 0.55, 0.8, 1.05, 1.4) + span(p, 16.05, 16.3, 16.55, 16.9);
        const shrugs = i ? span(p, 10.55, 10.75, 10.95, 11.15) : 0;
        const shakes = i ? 0 : asks * 0.4 * Math.sin((it?.k ?? 0) * 5.5) * seg(it?.k ?? 0, 1.2, 1.5);
        const step = 0.05 * walks;
        one.position.set(s.x, 0, s.z);
        one.rotation.set(step, s.turn + (i ? 0.75 * peeks : -0.55 * asks), 0.045 * walks * Math.sin((s.x + s.z) * 1.9) + own.roll * free);
        one.look(s.look + own.look * free * 0.7 + shakes, s.down + own.down * free * 0.6 - 0.1 * shrugs)
          .lean(s.lean + 0.1 * walks + 0.6 * peeks + 0.14 * asks * i);
        grow(one, 1 - out, i ? 0.96 : 0.94);
        one.scale.y *= 1 + 0.05 * shrugs + (own.tall - 1) * free;
        one.updateMatrixWorld(true);
        const into = (x, y, z) => asDrawn(one.parts.upper.worldToLocal(group.localToWorld(a.set(x, y, z))).toArray());
        const taps = 0.07 * Math.abs(Math.sin(((p - from) / DOT) * Math.PI)) * types;
        const at = into(KEYS[0] + 0.12 * Math.sin(Math.floor((p - from) / DOT) * 2.3) * types, KEYS[1] + 0.06 + taps, KEYS[2] + 0.12);
        // While she types: both hands before their face.
        const polite = i ? span(p, 13.0, 13.35, 15.3, 15.8) : 0;
        one.hands(
          hold([-0.4, 0.55, 0.12], [[shrugs, [-0.62, 0.85, 0.25]], [polite, [-0.17, 0.98, 0.5]]]),
          hold([0.4, 0.55, 0.12], [[Math.max(types, presses), at], [shrugs, [0.62, 0.85, 0.25]], [polite, [0.17, 0.98, 0.5]]]),
        );
        onFoot(one, off[i], 1, comes, 7);
        if (i) says.say(b.set(one.position.x, 1.5 * 0.96, one.position.z + 0.1), asks * (1 - out));
      });
    },
  };
}
