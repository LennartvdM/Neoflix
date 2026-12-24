/**
 * cable.js — a cable that hangs as one does: as long as it is, stiff enough to
 * stand up in an arc, and a moment later than the hand that holds it.
 *
 * (The owner, 2026-12-24: "The tube intersects through the table and the baby
 * which means we need better tube physics (and probably a convenient arc above
 * everything to avoid most of the problems)". It was four points on the floor.)
 *
 *   const c = cable({ long, color })
 *   c.hangs(from, up, to, into, late)
 *        from, up      where it is fixed, and which way it leaves
 *        to, into      where it is held, and which way it comes in (towards the hand)
 *        late          where that hand was a moment ago: the middle still follows it
 *        heads         [{ x, y, z, r }]: round things under it, that lift it when they come up
 *   c.show(…)          as a `thread`
 *
 * Its length never changes. So when the hand comes nearer the arc goes up, and when
 * it goes away the arc comes down; that is worked out here, not drawn.
 */
import * as THREE from 'three';
import { thread, v3 } from './kit.js';

const STEPS = 72;

export function cable({ long, r = 0.022, color = '#9fb0dc' }) {
  const g = thread({ r, from: color, to: color, steps: STEPS });
  g.children[1].visible = false; // (no glow: it is a thing)
  g.name = 'cable'; // (scripts/travelling-flow.mjs: solid, though a shader draws it)
  const curve = new THREE.CubicBezierCurve3(v3(), v3(), v3(), v3());
  const points = Array.from({ length: 25 }, () => v3());
  const lag = v3();
  const lay = (from, up, to, into, k) => {
    curve.v0.copy(from);
    curve.v1.copy(from).addScaledVector(up, k);
    curve.v2.copy(to).addScaledVector(into, -k);
    curve.v3.copy(to);
    let sum = 0;
    points.forEach((p, i) => {
      curve.getPoint(i / 24, p);
      if (i) sum += p.distanceTo(points[i - 1]);
    });
    return sum;
  };
  g.hangs = (from, up, to, into, late = to, heads = []) => {
    // How far it bends out: until it is as long as it is.
    let [low, high] = [0, long * 2];
    for (let i = 0; i < 18; i += 1) {
      const k = (low + high) / 2;
      if (lay(from, up, to, into, k) < long) low = k;
      else high = k;
    }
    lag.copy(late).sub(to);
    points.forEach((p, i) => {
      const loose = Math.sin(Math.PI * (i / 24)) ** 2; // (its ends are held)
      p.addScaledVector(lag, loose * 0.9);
      heads.forEach((o) => {
        const d = Math.hypot(p.x - o.x, p.z - o.z) / (o.r + r);
        const lies = o.y + (o.r + r * 2) * (d < 0.8 ? Math.sqrt(1 - d * d) : 0.6 - (d - 0.8) * 1.1); // on it; and beside it, down off it as stiff as it is
        if (d < 3) p.y += Math.max(lies - p.y, 0) * Math.min(loose * 3, 1);
      });
    });
    return g.run(points);
  };
  return g;
}
