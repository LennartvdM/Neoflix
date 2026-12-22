/**
 * In your head: "The best of what you know happens in your head. Nobody
 * else can see it."
 *
 * The first thing anyone sees. Someone at work, bent over a child; the
 * hand draws a thread, and it is gone as it goes. Above them, in a
 * thought, is all of it: what they see, where the hand goes, and there
 * the thread stays. Across the table stands someone who wants to learn it:
 * looks at the hands, looks at the face, looks at the hands.
 */
import * as THREE from 'three';
import { INK, ROLE, clay, ease, grow, infant, person, seg, slab, thread, v3 } from '../kit.js';
import { ROUND, path } from '../hero.js';
import { jumps } from '../handheld.js';
import { thinker } from '../thinker.js';

const TABLE = { x: 0.1, z: 0.7, y: 0.72, s: 0.62 };
/** At the side of it, turned halfway to us: one sees the hands. */
const AT = { x: -0.86, z: 0.25, turn: 1.02 };

export default function moment({ scene }) {
  const group = new THREE.Group();
  const who = thinker(scene);
  const table = new THREE.Group();
  const top = slab(1.3, 0.74, 0.08, clay('#ffffff'), { r: 0.2 });
  top.rotation.x = -Math.PI / 2;
  const post = slab(0.24, 0.72, 0.24, clay(INK.mist), { r: 0.1 });
  post.position.y = -0.38;
  const child = infant({ size: TABLE.s });
  child.position.y = 0.05;
  table.add(top, post, child);
  table.position.set(TABLE.x, TABLE.y, TABLE.z);
  const learner = person({ tone: ROLE.other });
  learner.position.set(1.2, 0, 0.35);
  const line = thread({ r: 0.016, steps: 80 });
  const points = Array.from({ length: 24 }, () => v3());
  group.add(table, learner, line);
  const lens = who.lens('moment');
  /** Where the working hand is, `k` of the way round, over the child. */
  const goes = (k, o) => {
    path(((k % 1) + 1) % 1, o);
    return o.set(TABLE.x + o.x * 0.55, TABLE.y + 0.42 + (o.y - 0.25) * 0.55, TABLE.z - 0.12 + o.z * 0.3);
  };
  const hand = v3();
  /** A place in the room, as they reach for it. */
  const from = (x, y, z) => {
    const [c, s] = [Math.cos(AT.turn), Math.sin(AT.turn)];
    const [dx, dz] = [x - AT.x, z - AT.z];
    return [dx * c - dz * s, y, dx * s + dz * c];
  };
  return {
    group,
    lens,
    journey: 2.4,
    still: 4,
    update({ t, entered: e, out, left, clock, hero, cam }) {
      Object.assign(hero, { box: 0, tone: 0, doing: 0, hands: 0, glass: 0, light: 0, s: 1, y: 1.4 });
      Object.assign(cam, { x: -0.5 + 0.5 * Math.sin(clock * 0.25), y: 2.05, z: 9.6, tx: 0.1, ty: 1.72, tz: 0 });
      const here = seg(e, 0, 1) * (1 - out);
      grow(table, here);
      const u = clock / ROUND;
      goes(u, hand);
      if (!left) who.take(group, clock);
      if (who.holds(group)) {
        const looks = Math.sin(u * Math.PI * 2 - 0.3);
        const [lx, ly, lz] = from(hand.x, hand.y, hand.z);
        const [rx, ry, rz] = from(TABLE.x - 0.3, TABLE.y + 0.26, TABLE.z + 0.16);
        const on = who.put({
          x: AT.x, z: AT.z, size: here, turn: AT.turn, lean: 0.3, down: 0.85, look: looks * 0.2,
          // Their hands are round balls of their own size; the one goes, the other holds.
          lx, ly, lz, rx, ry, rz,
          bx: 1.35, by: 2.66, bz: -0.5, bubble: 1.0 * seg(t, 0.5, 1.7, ease.out) * (1 - out),
        }, clock);
        lens.on = on && out < 0.99;
      } else lens.on = false;
      points.forEach((p, i) => goes(u - 0.3 * (1 - i / 23), p));
      line.run(points).show(0, 1, seg(t, 1.2, 2.2) * (1 - out), 0.9);

      // They look for it in the hands, and in the face. It is in neither.
      const beat = clock % 9;
      const [side, down] = jumps(beat, [[0, [0, 0.75]], [3.2, [0.12, -0.35]], [5.0, [0, 0.8]], [6.6, [0.1, -0.3]], [7.8, [0, 0.75]]], { pace: 6 });
      learner.rotation.y = -1.0;
      learner.look(side, down).lean(0.3 + 0.12 * Math.sin(clock * 0.5)).bob(clock, 1);
      grow(learner, seg(t, 0.4, 1.4) * here);
    },
  };
}
