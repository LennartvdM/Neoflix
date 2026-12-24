/**
 * work.js — the table where it happens: a child on it, and the one who is
 * good at it (thinker.js) bent over it. The film begins here (`moment`)
 * and ends here (`yours`).
 *
 *   const table = work()
 *   table.pose(clock)                 how they stand and where their hands are, for `one.put`
 *   table.show({ here, keep, ink }, clock)  keep: how much of the thread stays (0.3 lost as it goes, 1 all of it)
 */
import * as THREE from 'three';
import { INK, asDrawn, clay, grow, infant, slab, thread, v3 } from './kit.js';
import { ROUND, path } from './hero.js';

const TABLE = { x: 0.1, z: 0.7, y: 0.39, s: 0.62 }; // (furniture for these people: under their chin, kit.js)
/** At the side of it, turned halfway to us: one sees the hands. */
const AT = { x: -0.86, z: 0.25, turn: 1.02 };
const N = 48;

/** Where the working hand is, `k` of the way round, over the child. */
const goes = (k, o) => {
  path(((k % 1) + 1) % 1, o);
  return o.set(TABLE.x + o.x * 0.55, TABLE.y + 0.34 + (o.y - 0.25) * 0.5, TABLE.z - 0.12 + o.z * 0.3);
};
/** A place in the room, as they reach for it. */
const from = (x, y, z) => {
  const [c, s] = [Math.cos(AT.turn), Math.sin(AT.turn)];
  const [dx, dz] = [x - AT.x, z - AT.z];
  return asDrawn([dx * c - dz * s, y, dx * s + dz * c]);
};

export function work() {
  const group = new THREE.Group();
  const table = new THREE.Group();
  const top = slab(1.3, 0.74, 0.08, clay('#ffffff'), { r: 0.2 });
  top.rotation.x = -Math.PI / 2;
  const post = slab(0.24, TABLE.y, 0.24, clay(INK.mist), { r: 0.1 });
  post.position.y = -TABLE.y / 2 - 0.02;
  const child = infant({ size: TABLE.s });
  child.position.y = 0.05;
  table.add(top, post, child);
  table.position.set(TABLE.x, TABLE.y, TABLE.z);
  const line = thread({ r: 0.016, steps: 120 });
  const points = Array.from({ length: N }, () => v3());
  group.add(table, line);
  const hand = v3();
  return {
    group,
    pose(clock) {
      const u = clock / ROUND;
      goes(u, hand);
      const [lx, ly, lz] = from(hand.x, hand.y, hand.z);
      const [rx, ry, rz] = from(TABLE.x - 0.3, TABLE.y + 0.26, TABLE.z + 0.16);
      return { ...AT, mask: 1, lean: 0.3, down: 0.85, look: Math.sin(u * Math.PI * 2 - 0.3) * 0.2, lx, ly, lz, rx, ry, rz };
    },
    show({ here, keep = 0.3, ink }, clock) {
      grow(table, here);
      points.forEach((p, i) => goes(clock / ROUND - keep * (1 - i / (N - 1)), p));
      line.run(points).show(0, 1, ink, 0.9 * (1 - keep) + 0.1);
    },
  };
}
