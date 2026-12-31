/**
 * spectacles.js: what the lawyer has on his nose (lawyer.js). "Give him annoying glasses" (the owner, 2026-12-31), and after a sheet of twelve pairs: "browline, but simplify it, no temples
 * and no under rim of the glass". The first of those had dark heavy arcs that went down to his nose: "his current ones make him look evil". Nobody here has eyes, so a brow is all there is to
 * read, and one that is heavy and comes down in the middle is a scowl. So they hang at the outer ends. Then they were large and
 * round, and thick: "these look like lab glasses", "the blue rims help", "should be thin". So: small, a line of blue, and hardly a pane. A man who has read all of it.
 *
 *   const specs = spectacles()       a group for on a head
 *   specs.slides(k, up)              0 where they belong, 1 down on his nose, if he had one; `up` (0..1): just pushed back, and then they gleam
 */
import * as THREE from 'three';
import { HEAD, ball, clamp, clay, mesh, mix, v3 } from './kit.js';

/** A glass: `SQUARE` 1 is an oval, less is squarer. A brow goes over its top from the one degree of ARC to the other, and hangs at its outer end by TILT. */
const [WIDE, HIGH, SQUARE, APART, Y] = [0.105, 0.078, 0.62, 0.13, 0.065];
const [ARC, BROW, TILT, TONE, PANE] = [[16, 164], 0.009, 0.14, '#4a6fe3', 0.45];
const on = (deg) => {
  const [c, s] = [Math.cos((deg / 180) * Math.PI), Math.sin((deg / 180) * Math.PI)];
  return v3(WIDE * Math.sign(c) * Math.abs(c) ** SQUARE, HIGH * Math.sign(s) * Math.abs(s) ** SQUARE, 0);
};
const SHAPE = Array.from({ length: 48 }, (_, i) => on(i * 7.5));
const tube = (points, r, stuff) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), points.length * 3, r, 12), stuff);

export function spectacles() {
  const g = new THREE.Group();
  const brows = clay(TONE);
  const pane = new THREE.MeshBasicMaterial({ color: '#bcd4f5', transparent: true, opacity: PANE, depthWrite: false });
  const light = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.95, depthWrite: false });
  const front = Math.sqrt(HEAD.r ** 2 - APART ** 2 - Y ** 2) + 0.045;
  const gleams = [];
  for (const side of [-1, 1]) {
    const eye = new THREE.Group();
    const glass = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(SHAPE.map((p) => new THREE.Vector2(p.x, p.y)))), pane);
    const upper = Array.from({ length: 19 }, (_, i) => on(mix(ARC[0], ARC[1], i / 18)));
    const ends = [upper[0], upper.at(-1)].map((at) => { const o = ball(BROW, brows); o.position.copy(at); return o; });
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.022, HIGH * 1.1), light);
    strip.rotation.z = -0.42;
    strip.position.set(0, -0.012, 0.004);
    strip.renderOrder = 1;
    gleams.push(strip);
    eye.add(glass, strip, tube(upper, BROW, brows), ...ends);
    eye.position.set(side * APART, Y, front);
    // (The outer ends hang: turned the other way it is a scowl.)
    eye.rotation.set(-0.05, side * 0.16, -side * TILT);
    g.add(eye);
  }
  const inner = on(ARC[1]);
  const gap = APART + inner.x * Math.cos(TILT) + 0.004;
  const high = Y + inner.y * Math.cos(TILT) - inner.x * Math.sin(TILT);
  g.add(tube([v3(-gap, high, front), v3(0, high + 0.012, front + 0.012), v3(gap, high, front)], BROW * 0.85, brows));
  g.rotation.z = 0.05;
  g.slides = (k, up = 0) => {
    g.rotation.x = 0.2 * clamp(k);
    gleams.forEach((o) => { o.position.x = WIDE * mix(-0.42, 0.42, up > 0 && up < 1 ? up : 0); });
  };
  g.slides(0.4);
  return g;
}
