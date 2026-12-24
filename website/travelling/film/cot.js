/**
 * cot.js — a child in a cot, on wheels: what "the family" is about.
 *
 *   const cot = makeCot({ seed })     at 0, 0, 0; the head to the left
 *   cot.sleeps(clock)                 it breathes, wriggles, and now and then a hand comes out and waves about a bit
 *   RAIL                              how high its edge is: for whoever lays a hand on it
 */
import * as THREE from 'three';
import { INK, breath, clay, grow, infant, mesh, rim, slab, span } from './kit.js';
import { ball, pill } from './light.js';
import { improv } from './improv.js';

const [L, W, TOP] = [1.3, 0.74, 0.62];
export const RAIL = TOP + 0.2;
export function makeCot({ seed = 5 } = {}) {
  const g = new THREE.Group();
  const [white, metal, dark] = [clay('#f6f9ff'), clay(INK.sky), clay(INK.slate)];
  const lies = (o, y) => { o.rotation.x = -Math.PI / 2; o.position.y = y; return o; };
  const tub = lies(slab(L, W, 0.12, white, { r: 0.24, bevel: 0.04 }), TOP - 0.02);
  const edge = lies(rim(L, W, 0.26, 0.06, white, { r: 0.24, bevel: 0.02 }), TOP + 0.09);
  const soft = lies(slab(L - 0.16, W - 0.16, 0.1, clay('#c9d8f4'), { r: 0.17, bevel: 0.04 }), TOP + 0.05);
  const pole = mesh(new THREE.CylinderGeometry(0.055, 0.055, TOP - 0.2, 24), metal);
  pole.position.y = (TOP - 0.2) / 2 + 0.13;
  const foot = [-1, 1].flatMap((side) => {
    const bar = pill(0.045, W - 0.1, metal);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(side * 0.42, 0.14, 0);
    return [bar, ...[-1, 1].map((k) => { const o = ball(0.065, dark); o.position.set(side * 0.42, 0.065, k * (W / 2 - 0.07)); return o; })];
  });
  const long = pill(0.045, 0.84, metal);
  long.rotation.z = Math.PI / 2;
  long.position.y = 0.14;
  const child = infant({ size: 0.92 });
  child.parts.wrap.material.color.set('#a9c4f7'); // (seen against the white)
  child.position.set(0.02, TOP + 0.04, 0);
  const fist = ball(0.062, clay('#ffffff'));
  g.add(tub, edge, soft, pole, long, ...foot, child, fist);
  // What it does: mostly nothing.
  const does = improv({ wriggles: [2.4, 3.6], waves: [2.8, 4.2], stretches: [2.2, 3] }, { seed, pause: [2.5, 6] });
  g.child = child;
  g.sleeps = (clock) => {
    const it = does(clock);
    const w = (name) => (it.is === name ? span(it.k, 0, 0.5, it.lasts - 0.6, it.lasts) : 0);
    const [wriggle, wave, stretch] = [w('wriggles'), w('waves'), w('stretches')];
    child.breathe(0.6 * breath(clock, 3.4));
    child.rotation.set(0.12 * wriggle * Math.sin(it.k * 5.2), 0.06 * wriggle * Math.sin(it.k * 2.6), 0.05 * stretch);
    child.parts.head.position.z = child.parts.cap.position.z = 0.03 * wriggle * Math.sin(it.k * 2.6 + 1);
    const out = Math.max(wave, stretch);
    grow(fist, out);
    fist.position.set(-0.12 + 0.05 * wave * Math.sin(it.k * 4.4), TOP + 0.24 + 0.24 * out + 0.05 * wave * Math.sin(it.k * 6.1), 0.14);
  };
  return g;
}
