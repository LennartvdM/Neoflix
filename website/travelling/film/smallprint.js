/**
 * smallprint.js: the script the lawyer reads from (lawyer.js). It is one long sheet: he holds its top up before him, and it hangs down from there, and gets longer until it goes out of the picture. "The small print grows"
 * (the owner, 2026-12-31). There is no pile and nothing flies about ("too much paper and too detailed, it's still just classic southpark fidelity"; "a mess"); three thick lines to a sheet, and it is
 * paper: "it shouldn't be tablets. They can bend and such, like actual paper".
 *
 *   const print = smallprint()
 *   print.group
 *   print.shows({ top, foot, eye, leaves, big, clock, size, along })
 *        `top`: his hand; `foot`: how high the bottom edge of the picture is there; `leaves`: how long it is, in sheets; `big`: how large one is; `along`: how far it is pulled to our right, out of the picture
 *   leaf()                           one sheet by itself, to hold between two hands
 */
import * as THREE from 'three';
import { clamp, clay, ease, mesh, mix, seg, v3 } from './kit.js';

const [WIDE, HIGH] = [0.54, 0.42];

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
export function smallprint() {
  const all = mesh(sheet(44), stuff());
  all.frustumCulled = false;
  const [side, out] = [v3(), v3()];
  return {
    group: all,
    shows({ top, foot, eye, leaves, big, clock = 0, along = 0, size = 1 }) {
      const s = big * size;
      all.visible = s > 0.01 && leaves > 0.01 && top.y > foot.y;
      if (!all.visible) return;
      out.copy(eye).sub(top).setY(0).normalize();
      side.set(out.z, 0, -out.x);
      const long = Math.min(leaves * HIGH * s, Math.max(top.y - foot.y, 0.05)); // (on a phone it ends where the picture does)
      const free = clamp((leaves * HIGH * s - long) / (0.1 * s)); // 0 while its end hangs there to be seen: that curls up
      all.geometry.bends((u, k, p) => {
        const d = k * long;
        const across = (u * WIDE * s) / 2;
        // He has it by the middle of its top: there its corners hang down a little; and it is never quite flat.
        const sags = (1 - seg(d, 0, 0.36 * s)) * u * u;
        const curls = (1 - free) * seg(k, 0.6, 1) ** 2;
        const ripple = 0.035 * s * Math.sin(d * 6 - clock * 1.5) * clamp(d * 3) + 0.03 * s * u * Math.sin(d * 3.5 + clock * 1.1) * clamp(d * 3);
        p.copy(top).addScaledVector(side, across + along).addScaledVector(out, 0.05 * s * (1 - u * u) - 0.07 * s * sags + ripple + 0.17 * s * curls);
        p.y -= d + 0.06 * s * sags - 0.1 * s * curls;
      }, long / (HIGH * s));
    },
  };
}
