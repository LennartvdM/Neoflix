/**
 * spectacles.js: what the lawyer has on his nose (lawyer.js). "Give him annoying glasses" (the owner, 2026-12-31), and after a sheet of twelve pairs: "browline, but simplify it, no temples
 * and no under rim of the glass". So: two heavy brows, what holds them together, and the glass under them. They stay on by themselves, as everything does on him.
 *
 *   const specs = spectacles()       a group for on a head
 *   specs.slides(k, up)              0 where they belong, 1 down on his nose, if he had one; `up` (0..1): just pushed back, and then they gleam
 */
import * as THREE from 'three';
import { HEAD, ball, clamp, clay, mesh, mix, v3 } from './kit.js';

const [WIDE, HIGH, APART, Y, BROW] = [0.112, 0.09, 0.14, 0.09, 0.024];
/** A glass: rounder than a square, squarer than a circle. */
const SHAPE = Array.from({ length: 48 }, (_, i) => {
  const [c, s] = [Math.cos((i / 48) * Math.PI * 2), Math.sin((i / 48) * Math.PI * 2)];
  return v3(WIDE * Math.sign(c) * Math.abs(c) ** 0.7, HIGH * Math.sign(s) * Math.abs(s) ** 0.7, 0);
});
const tube = (points, r, stuff) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), points.length * 3, r, 12), stuff);

export function spectacles() {
  const g = new THREE.Group();
  const brows = clay('#4a5270');
  const pane = new THREE.MeshBasicMaterial({ color: '#b9d0f2', transparent: true, opacity: 0.62, depthWrite: false });
  const light = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.95, depthWrite: false });
  const front = Math.sqrt(HEAD.r ** 2 - APART ** 2 - Y ** 2) + 0.045;
  const gleams = [];
  for (const side of [-1, 1]) {
    const eye = new THREE.Group();
    const glass = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(SHAPE.map((p) => new THREE.Vector2(p.x, p.y)))), pane);
    const upper = SHAPE.slice(1, 24);
    const ends = [upper[0], upper.at(-1)].map((at) => { const o = ball(BROW, brows); o.position.copy(at); return o; });
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.022, HIGH * 1.1), light);
    strip.rotation.z = -0.42;
    strip.position.set(0, -0.012, 0.004);
    strip.renderOrder = 1;
    gleams.push(strip);
    eye.add(glass, strip, tube(upper, BROW, brows), ...ends);
    eye.position.set(side * APART, Y, front);
    eye.rotation.set(-0.05, side * 0.16, 0);
    g.add(eye);
  }
  const gap = APART - WIDE + 0.012;
  g.add(tube([v3(-gap, Y + 0.047, front), v3(0, Y + 0.065, front + 0.012), v3(gap, Y + 0.047, front)], 0.015, brows));
  g.rotation.z = 0.05;
  g.slides = (k, up = 0) => {
    g.rotation.x = 0.2 * clamp(k);
    gleams.forEach((o) => { o.position.x = WIDE * mix(-0.42, 0.42, up > 0 && up < 1 ? up : 0); });
  };
  g.slides(0.4);
  return g;
}
