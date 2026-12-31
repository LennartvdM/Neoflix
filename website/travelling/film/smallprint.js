/**
 * smallprint.js: what the lawyer reads from (lawyer.js). It is one sheet when he holds it up, and it goes on: it hangs from his hand in one long wave, flaps along with every sweep of his arm,
 * and piles up at the edge of the picture. "The small print grows" (the owner, 2026-12-31). A few large plain sheets with three thick lines: the first was thirty of them, written full,
 * and that was "too much paper and too detailed, it's still just classic southpark fidelity". And it is paper: "it shouldn't be tablets. They can bend and such, like actual paper".
 *
 *   const print = smallprint()
 *   print.group
 *   print.shows({ top, foot, eye, leaves, big, far, sways, clock, flees, size })
 *        `top`: his hand; `foot`: where the pile stands; `leaves`: how many there are by now; `big`: how large one is at the hand, `far` at the pile; `sways`: which way his hand goes, -1..1;
 *        `flees`: 0..1, they all run after him, out of the picture on our right, the top one first
 *   leaf()                           one of them by itself, to hold between two hands
 */
import * as THREE from 'three';
import { clamp, clay, ease, mesh, mix, rnd, seg, v3 } from './kit.js';

const [WIDE, HIGH] = [0.54, 0.42];
const HANGS = 3; // so many of them at most hang between his hand and the pile
const PILES = 5;
const THICK = 0.055; // what one of them adds to the pile
const RUNS = 4.8;

/** Three thick lines, and an edge as everybody here has. (Drawn by number: no picture, and a script without a window can make it too.) */
let drawn = null;
function print() {
  if (drawn) return drawn;
  const [w, h] = [270, 210];
  const px = WIDE / w;
  const inside = (x, y, a, b, r) => r - Math.hypot(Math.max(Math.abs(x) - a + r, 0), Math.max(Math.abs(y) - b + r, 0)); // how far within a rounded one of half `a` by half `b`
  const [paper, edge, ink] = ['#ffffff', '#7484b4', '#b4c0da'].map((c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; });
  const data = new Uint8Array(w * h * 4);
  for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) {
    const [x, y] = [(i + 0.5) * px - WIDE / 2, (j + 0.5) * px - HIGH / 2];
    const rim = clamp((inside(x, y, WIDE / 2, HIGH / 2, 0.035) - 0.012) / px + 0.5);
    const line = Math.max(...[0.18, 0.18, 0.1].map((half, n) => clamp(inside(x - half + 0.18, y - 0.1 + n * 0.1, half, 0.017, 0.017) / px + 0.5)));
    const c = paper.map((v, n) => mix(mix(edge[n], v, rim), ink[n], line * rim));
    data.set([...c, 255], (j * w + i) * 4);
  }
  drawn = new THREE.DataTexture(data, w, h);
  Object.assign(drawn, { colorSpace: THREE.SRGBColorSpace, wrapT: THREE.RepeatWrapping, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 4, needsUpdate: true });
  return drawn;
}
const stuff = () => clay('#ffffff', { map: print(), side: THREE.DoubleSide, roughness: 0.8 });

/** A sheet, in so many steps; `bends(u, k, p)`: where it is, `u` across it from -1 to 1, `k` down it from 0 to 1. */
function sheet(rows, cols = 8) {
  const g = new THREE.PlaneGeometry(1, 1, cols, rows);
  const { position, uv } = g.attributes;
  const p = v3();
  g.bends = (bends, long = 1) => {
    for (let j = 0, n = 0; j <= rows; j += 1) for (let i = 0; i <= cols; i += 1, n += 1) {
      bends((2 * i) / cols - 1, j / rows, p.set(0, 0, 0));
      position.setXYZ(n, p.x, p.y, p.z);
      uv.setXY(n, i / cols, 1 - (j / rows) * long);
    }
    [position.needsUpdate, uv.needsUpdate] = [true, true];
    g.computeVertexNormals();
    return g;
  };
  return g;
}
/** Held at its sides: it sags between the hands, and its top falls over backwards. */
export function leaf() {
  return mesh(sheet(8).bends((u, k, p) => {
    const over = (1 - seg(k, 0, 0.45, ease.sine)) ** 2;
    p.set((u * WIDE) / 2, HIGH * (0.5 - k) - 0.05 * over, -0.07 * (1 - u * u) - 0.08 * over + 0.05 * k * k);
  }), stuff());
}
/** On the pile: none lies flat, and a corner stands up; of all of them the same one, or they would go through each other. */
const lying = (n) => sheet(8).bends((u, k, p) => {
  const corner = clamp(-u * 0.5 + 0.5 + k - 1.25, 0, 1);
  p.set((u * WIDE) / 2 - 0.05 * corner, 0.016 * Math.sin(u * 2.6 + n * 0.7) + 0.01 * Math.sin(k * 5 + n * 0.8) + (0.12 + 0.03 * n) * corner ** 1.6, HIGH * (k - 0.5) - 0.04 * corner);
});

export function smallprint() {
  const all = new THREE.Group();
  const material = stuff();
  const long = mesh(sheet(36), material);
  long.frustumCulled = false;
  const pile = Array.from({ length: PILES }, (_, i) => mesh(lying(i), material));
  all.add(long, ...pile);
  const [drop, side, out, at, end] = Array.from({ length: 5 }, () => v3());
  return {
    group: all,
    shows({ top, foot, eye, leaves, big, far, sways = 0, clock = 0, flees = 0, size = 1 }) {
      all.visible = size > 0.01 && leaves > 0 && flees < 1;
      if (!all.visible) return;
      const lies = Math.max(0, leaves - HANGS);
      out.copy(eye).sub(foot).setY(0).normalize();
      const yaw = Math.atan2(out.x, out.z);
      const runs = (i) => seg(flees, (PILES - 1 - i) * 0.07, 0.68 + (PILES - 1 - i) * 0.07, (v) => v * v);
      pile.forEach((one, i) => {
        one.visible = lies > i;
        // (Who comes last comes down on the one before it, and then that one is under it.)
        const goes = runs(i);
        one.position.copy(foot).add(at.set((rnd(i + 40) - 0.5) * 0.1 * far + RUNS * goes, (Math.min(i + 0.5, Math.max(lies - 0.5, 0.2)) * THICK + 0.7 * Math.sin(Math.PI * Math.min(goes * 1.6, 1)) * (0.4 + 0.6 * rnd(i))) * far, 0));
        one.rotation.set(0.1 + goes * 2 * rnd(i + 7), yaw + (rnd(i + 3) - 0.5) * 0.3, -goes * (1 + 2 * rnd(i + 9)));
        one.scale.setScalar(far * size);
      });
      // From his hand to the pile, in waves: the nearer his hand is, the deeper they are. Further off than it is long, it is pulled along.
      const hangs = Math.min(leaves, HANGS);
      end.copy(foot);
      end.y += Math.min(lies, PILES) * THICK * far;
      end.x += RUNS * runs(PILES - 1);
      const much = hangs * HIGH * mix(big, far, 0.5) * size;
      drop.copy(end).sub(top);
      const free = drop.length();
      const rests = clamp(hangs / HANGS) ** 2; // (short, it just hangs)
      if (free > much) drop.multiplyScalar(much / free).lerp(at.set(0, -much, 0), 1 - rests);
      const taut = Math.min(drop.length() / much, 1);
      const wave = (0.62 * much * Math.sqrt(1 - taut ** 2)) / hangs;
      side.set(out.z, 0, -out.x);
      const flaps = clamp(Math.abs(sways) * 1.4);
      long.geometry.bends((u, k, p) => {
        const s = mix(big, far, k) * size;
        const loose = Math.sin(Math.PI * Math.min(k, mix(0.55, 1, rests))); // (its end is free as long as it hasn't come down)
        const ripple = Math.sin(clock * 9 - k * 7) * flaps * 0.07 * loose + Math.sin(clock * 1.7 - k * 4) * 0.012 * loose;
        // Where he has it the corners hang down; and nowhere is it quite straight across.
        const sags = (1 - seg(k, 0, 0.3)) * u * u;
        const twist = 0.5 * sways * loose + 0.12 * Math.sin(k * 6 + 1);
        const across = (u * WIDE * s) / 2;
        const deep = wave * Math.sin(Math.PI * hangs * k) + ripple + 0.045 * s * (1 - u * u) - 0.09 * s * sags + across * Math.sin(twist);
        p.copy(top).addScaledVector(drop, k).addScaledVector(side, across * Math.cos(twist) * (1 - 0.1 * sags) + sways * 0.32 * loose).addScaledVector(out, deep);
        p.y -= 0.12 * s * sags + 0.03 * s * u * Math.sin(k * 5 + clock * 1.3) * loose;
      }, hangs);
    },
  };
}
