/**
 * full.js — two who have their hands full: a pile of towels, and a tray (Vienna, in staff.js).
 *
 * What they carry hangs on the one who carries it, so it goes where they go. The topmost towel can
 * come off: `load.off` 0 on the pile, 1 in the hand of whoever caught it (`load.by`: where that is).
 * `load.k`: how much of it all is there; `load.shakes`: [the pile, the tray].
 *
 *   const load = makeLoads(group, [one, other]);   load.draw(s.load, clock)
 */
import * as THREE from 'three';
import { INK, asDrawn, clay, ease, grow, mesh, mix, seg, slab, v3 } from '../kit.js';

const [DEEP, HIGH, THICK, PILE] = [0.7, 0.47, 0.105, 7];
/** Their hands, under it, and at both ends of the tray. */
export const UNDER = { l: asDrawn([-0.24, HIGH - 0.05, DEEP - 0.1]), r: asDrawn([0.24, HIGH - 0.05, DEEP - 0.1]) };
export const ENDS = { l: asDrawn([-0.42, HIGH + 0.02, DEEP - 0.08]), r: asDrawn([0.42, HIGH + 0.02, DEEP - 0.08]) };

/** Where nobody carries anything. */
export const NO_LOAD = { k: 0, off: 0, shakes: [0, 0], by: [1.6, 1.2, 0.3], ry: 0.95 };

function towel(tone) {
  const g = new THREE.Group();
  const [body, fold] = [slab(0.56, THICK - 0.012, 0.4, clay(tone), { r: 0.045, bevel: 0.02 }), slab(0.57, 0.014, 0.41, clay('#ffffff'), { r: 0.006, bevel: 0.003 })];
  g.add(body, fold);
  return g;
}

export function makeLoads(group, [one, other]) {
  const pile = new THREE.Group();
  const towels = Array.from({ length: PILE }, (_, i) => towel(i % 2 ? '#c6d2f6' : i % 4 ? INK.mint : '#eef3fb'));
  const top = towels.pop();
  pile.add(...towels);
  const spot = new THREE.Object3D(); // where the topmost belongs
  pile.add(spot);
  one.parts.upper.add(pile);
  group.add(top);

  const tray = new THREE.Group();
  const things = [[-0.2, 0.2, INK.iris], [0.02, 0.15, INK.teal], [0.21, 0.24, '#ffffff']].map(([x, h, tone]) => {
    const o = new THREE.Group();
    const cup = mesh(new THREE.CylinderGeometry(0.075, 0.065, h, 24), clay(tone));
    const cap = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 20), clay(INK.sky));
    cup.position.y = h / 2;
    cap.position.y = h + 0.02;
    o.add(cup, cap);
    o.position.set(x, 0.03, 0);
    tray.add(o);
    return o;
  });
  tray.add(slab(0.78, 0.05, 0.42, clay('#eef3fb'), { r: 0.02, bevel: 0.01 }));
  tray.position.set(0, HIGH + 0.02, DEEP);
  other.parts.upper.add(tray);

  const [at, turn, was] = [v3(), new THREE.Quaternion(), new THREE.Quaternion()];
  return {
    draw({ k = 0, off = 0, shakes = [0, 0], by = [0, 1, 0], ry = 0 } = {}, clock, much = 1) {
      grow(pile, k);
      grow(tray, k);
      const sway = 0.02 * Math.sin(clock * 0.9) + 0.07 * shakes[0] * Math.sin(clock * 9);
      // Each a little further than the one under it.
      const at_ = (o, i) => {
        o.position.set(sway * (i / PILE) ** 1.4 * 1.6 + 0.014 * Math.sin(i * 2.4), HIGH + THICK * (i + 0.5), DEEP + 0.01 * Math.sin(i * 1.7));
        o.rotation.set(0, 0.07 * Math.sin(i * 3.1), -sway * (i / PILE) * 1.2);
      };
      towels.forEach(at_);
      at_(spot, PILE - 1);
      things.forEach((o, i) => { o.rotation.z = 0.16 * shakes[1] * Math.sin(clock * 17 + i * 2); o.rotation.x = 0.1 * shakes[1] * Math.cos(clock * 15 + i); });
      top.visible = one.visible && k * much > 0.01;
      if (!top.visible) return;
      one.updateWorldMatrix(true, true);
      group.worldToLocal(spot.getWorldPosition(at));
      spot.getWorldQuaternion(turn);
      top.scale.setScalar(Math.max(k * much, 0.001));
      const lifts = 0.16 * Math.sin(Math.PI * off);
      top.position.set(mix(at.x, by[0], off), mix(at.y, by[1], ease.in(off)) + lifts, mix(at.z, by[2], off));
      was.setFromEuler(new THREE.Euler(0.25 * seg(off, 0, 1), ry, 0.12 * off, 'YXZ'));
      top.quaternion.copy(turn).slerp(was, off);
    },
  };
}
