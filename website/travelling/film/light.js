/**
 * light.js — the shapes of the kit with a tenth of its facets, for what is
 * small, or far off, or there many times (passers.js, scenes/wider-acts.js).
 * `asIs`: `bake` (scenes/changed-bits.js) leaves them as they are.
 */
import * as THREE from 'three';
import { ball as round, mesh } from './kit.js';

/** Of something whose shape is there already (passers.js) nothing is worked out again: its parts are only names. */
let copy = false;
const NOTHING = new THREE.BufferGeometry();
export const copies = (yes) => (copy = yes);

export const plain = (geo, material) => {
  geo.userData.asIs = true;
  return mesh(geo, material);
};
export const ball = (r, material) => (copy ? mesh(NOTHING, material) : r > 0.18 ? round(r, material) : plain(new THREE.SphereGeometry(r, 14, 10), material));
export const pill = (r, length, material) => (copy ? mesh(NOTHING, material) : plain(new THREE.CapsuleGeometry(r, length, r > 0.1 ? 6 : 2, r > 0.1 ? 20 : 8), material));
export const hoop = (r, thick, material) => (copy ? mesh(NOTHING, material) : plain(new THREE.TorusGeometry(r, thick, 8, 36), material));
export function slab(w, h, d, material, { r = 0.08, bevel = Math.min(0.03, d * 0.35) } = {}) {
  if (copy) return mesh(NOTHING, material);
  const s = new THREE.Shape();
  const [x, y, c] = [w / 2 - bevel, h / 2 - bevel, Math.max(Math.min(r, w / 2, h / 2) - bevel, 0.001)];
  [[1, -1], [1, 1], [-1, 1], [-1, -1]].forEach(([i, j], n) => s.absarc(i * (x - c), j * (y - c), c, (n - 1) * (Math.PI / 2), n * (Math.PI / 2)));
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 4 });
  g.center();
  return plain(g, material);
}
/** Puts a thing somewhere, turned. */
export const put = (o, x, y, z, rx = 0, ry = 0, rz = 0) => {
  o.position.set(x, y, z);
  o.rotation.set(rx, ry, rz);
  return o;
};
