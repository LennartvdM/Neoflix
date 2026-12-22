/**
 * In the moment: "What you do well, you do without thinking."
 *
 * The first thing anyone sees. Two hands at work round a child; the
 * working hand draws a thread of light, and a moment later it is gone.
 * Nothing keeps it. Every few rounds the last of it comes apart in beads
 * that sink and go out: what you know, lost as you do it.
 */
import * as THREE from 'three';
import { INK, clamp, motes, seg, wave, rnd } from '../kit.js';
import { ROUND, path } from '../hero.js';

const N = 90;

export default function moment() {
  const group = new THREE.Group();
  const lost = motes(N, INK.iris, 0.03);
  group.add(lost);
  return {
    group,
    journey: 2.4,
    still: 4,
    update({ t, out, clock, hero, cam }) {
      Object.assign(hero, { box: 0, glass: 0, keep: 0, light: 0, s: 1.45, y: 1.62, doing: seg(t, 0, 1.6) });
      Object.assign(cam, { x: -0.7 + wave(t, 22) * 1.4, y: 2.2, z: 11.6, ty: 1.3 });
      // Beads let go where the thread fades, about a third of a round behind the hand.
      const here = seg(t, 1.6, 2.6) * (1 - out);
      lost.set((i, p) => {
        const life = 2.6;
        const born = (i / N) * life;
        const age = (((clock - born) % life) + life) % life;
        const where = (clock - age) / ROUND - 0.3 - rnd(i) * 0.08;
        path(((where % 1) + 1) % 1, p);
        const k = age / life;
        p.multiplyScalar(1.45);
        p.y += 1.62 + (-1.075 + 0.12 + 0.62) * 1.45 - k * k * (0.9 + rnd(i + 9) * 0.7);
        p.x += (rnd(i + 3) - 0.5) * 0.5 * k;
        p.z += -0.29 + (rnd(i + 5) - 0.5) * 0.5 * k;
        return here * Math.sin(Math.PI * clamp(k * 1.02)) * (0.35 + rnd(i + 1) * 0.6);
      });
    },
  };
}
