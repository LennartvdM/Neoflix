/**
 * suitcase.js — for who would take the recording out of the house (Melbourne, in family.js).
 *
 *   const one = makeCase(tone);   one.open(k)   its lid, 0..1
 *   SLOT                          how high its mouth is; GRIP where a hand has it, from its middle on the floor
 */
import * as THREE from 'three';
import { gives } from '../notice.js';
import { leads } from '../pointing.js';
import { INK, ball, clay, pill, slab } from '../kit.js';

const [W, H, D, FEET] = [0.66, 0.5, 0.28, 0.09];
export const SLOT = FEET + H;
export const GRIP = [0, 0.93, -0.1];

export function makeCase(tone) {
  const g = leads(gives(new THREE.Group(), 'rocks'), 'suitcase');
  const [shell, white, dark] = [clay(tone), clay('#ffffff'), clay(INK.slate)];
  const body = slab(W, H, D, shell, { r: 0.09, bevel: 0.03 });
  body.position.y = FEET + H / 2;
  const inside = slab(W - 0.1, 0.02, D - 0.08, dark, { r: 0.009, bevel: 0.004 });
  inside.position.y = SLOT + 0.03;
  const belts = [-0.17, 0.17].map((x) => { const o = slab(0.06, H - 0.03, 0.02, white, { r: 0.02, bevel: 0.006 }); o.position.set(x, FEET + H / 2, D / 2 + 0.03); return o; });
  const lid = new THREE.Group();
  const top = slab(W + 0.02, 0.1, D + 0.02, shell, { r: 0.045, bevel: 0.03 });
  top.position.set(0, 0.06, D / 2);
  lid.add(top);
  lid.position.set(0, SLOT + 0.03, -D / 2);
  const bars = [-0.13, 0.13].map((x) => { const o = pill(0.018, GRIP[1] - SLOT, clay(INK.sky)); o.position.set(x, (GRIP[1] + SLOT) / 2, GRIP[2] - 0.09); return o; });
  const grip = pill(0.034, 0.24, dark);
  grip.rotation.z = Math.PI / 2;
  grip.position.set(0, GRIP[1], GRIP[2] - 0.09);
  const wheels = [-1, 1].flatMap((x) => [-1, 1].map((z) => { const o = ball(0.055, dark); o.position.set(x * (W / 2 - 0.09), 0.055, z * (D / 2 - 0.05)); return o; }));
  g.add(body, inside, ...belts, lid, ...bars, grip, ...wheels);
  g.open = (k) => { lid.rotation.x = -1.25 * k; };
  return g;
}
