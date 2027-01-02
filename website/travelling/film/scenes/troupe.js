/**
 * troupe.js — what the first three scenes need to have several people act at
 * once, on top of `acting.js`: how someone stands (`s`) is a plain set of
 * numbers, and from it one knows where in the room their hand, their mouth,
 * their forehead is.
 *
 *   from(s, [x, y, z], out)     where in the room that is, seen from who stands like `s` (`grasp`, the other way round)
 *   onHead(s, [x, y, z], out)   the same, on their head
 *   before(at, w, h, [s, …])   what is flat and faces us (half `w` wide, `h` high) and comes by a head goes by the front of it, and never through it
 *   toward(s, x, z)             how far to turn their head to look there
 *   since(e, clock)             from when on a scene has them, for `take`: a single picture (`still`) has no time to blend in
 *   springs(k)                  coming up out of the floor: { size, tall }
 *   stands(person, s, clock, n) puts a `person` like that
 *   stretched(them)             the three of company.js, who can now stretch (`tall`) and hold their head to one side (`tilt`)
 */
import * as THREE from 'three';
import { HEAD, ago, asDrawn, clamp, ease, grow, mix, onBody, seg, v3 } from '../kit.js';
import { wide } from '../acting.js';

export const REST = { x: 0, y: 0, z: 0, turn: 0, roll: 0, look: 0, down: 0, tilt: 0, lean: 0, tall: 1, size: 1 };
/** Both hands, hanging. */
export const EASY = { l: [-0.4, 0.55, 0.12], r: [0.4, 0.55, 0.12] };

const stand = new THREE.Object3D();
stand.rotation.order = 'YXZ';
export function from({ x, y = 0, z, turn = 0, lean = 0, roll = 0, tall = 1 }, place, out = v3()) {
  stand.position.set(x, y, z);
  stand.rotation.set(lean * 0.3, turn, roll);
  stand.scale.set(wide(tall), tall, wide(tall));
  stand.updateMatrix();
  return out.set(...onBody(place)).applyMatrix4(stand.matrix);
}
const e3 = new THREE.Euler(0, 0, 0, 'YXZ');
const p3 = v3();
/** (As `look` in kit.js holds a head.) */
export function onHead(s, [x, y, z], out = v3()) {
  const { look = 0, down = 0, tilt = 0 } = s;
  p3.set(x, y, z).applyEuler(e3.set(down * 0.5, look, tilt));
  return from(s, asDrawn([p3.x + Math.sin(look) * 0.05, p3.y + HEAD.y - down * 0.04, p3.z + Math.cos(look) * 0.03 + down * 0.09]), out);
}
const h3 = v3();
const FREE = 0.12; // between it and a head
export function before(at, w, h, whose) {
  for (const s of whose) {
    from(s, [0, 1.2, 0.03], h3);
    const need = HEAD.r * (s.size ?? 1) + FREE;
    const far = Math.hypot(Math.max(Math.abs(at.x - h3.x) - w, 0), Math.max(Math.abs(at.y - h3.y) - h, 0));
    const to = h3.z + Math.sqrt(Math.max(need * need - far * far, 0));
    if (to > at.z) at.z = mix(at.z, to, 1 - seg(far, need, need * 1.5, ease.sine));
  }
  return at;
}
export const toward = ({ x, z, turn = 0 }, tx, tz) => {
  const a = Math.atan2(tx - x, tz - z) - turn;
  return clamp(Math.atan2(Math.sin(a), Math.cos(a)), -1.25, 1.25);
};

export const since = (entered, clock) => (entered > 1 ? clock - 9 : clock);

/** Up, a little too far, a little too short, and there. */
export const springs = (k) => ({
  size: seg(k, 0, 0.5, ease.out),
  tall: 1 + 0.2 * seg(k, 0, 0.32) * (1 - seg(k, 0.34, 0.6)) - 0.12 * seg(k, 0.4, 0.62) * (1 - seg(k, 0.66, 0.86)) + 0.03 * seg(k, 0.68, 0.86) * (1 - seg(k, 0.86, 1)),
});

const hold = ({ scale, parts }, tall = 1, tilt = 0) => {
  scale.set(scale.x * wide(tall), scale.y * tall, scale.z * wide(tall));
  parts.head.rotation.z = tilt;
};
export function stands(p, how, clock, n = 0) {
  const s = { ...REST, ...EASY, ...how };
  grow(p, s.size);
  p.position.set(s.x, s.y, s.z);
  p.rotation.y = s.turn;
  p.rotation.z = s.roll;
  p.look(s.look, s.down).lean(s.lean).hands(s.l, s.r).bob(clock, n);
  hold(p, s.tall, s.tilt);
  return p;
}

/** One for the whole film, as they are themselves: who takes over goes on from how they stood. */
const made = new WeakMap();
const TAKEN = 0.7; // as company.js
export function stretched(them) {
  if (made.has(them)) return made.get(them);
  const people = them.heard[0].parent.children.slice(0, them.heard.length); // (they come first in it)
  let since = -9;
  let was = null;
  const now = people.map(() => ({ tall: 1, tilt: 0 }));
  const o = {
    ...them,
    take(group, clock) {
      const other = !them.holds(group);
      const on = them.take(group, clock);
      if (other) {
        since = clock;
        was = on ? now.map((s) => ({ ...s })) : null;
      }
      return on;
    },
    put(i, { l = EASY.l, r = EASY.r, tilt = 0, tall = 1, ...how }, clock) {
      them.put(i, { ...how, lx: l[0], ly: l[1], lz: l[2], rx: r[0], ry: r[1], rz: r[2] }, clock);
      const k = was ? ease.io(clamp(ago(clock, since) / TAKEN)) : 1;
      now[i] = { tall: k < 1 ? mix(was[i].tall, tall, k) : tall, tilt: k < 1 ? mix(was[i].tilt, tilt, k) : tilt };
      hold(people[i], now[i].tall, now[i].tilt);
    },
  };
  made.set(them, o);
  return o;
}
