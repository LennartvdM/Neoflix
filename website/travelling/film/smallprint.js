/**
 * smallprint.js: the sheet the lawyer reads from (lawyer.js), and the ones the two behind him read. One plain white sheet, three thick lines, one bend; nothing on it moves. It has been a pile, a scroll and a
 * document with a heading and curls, and every time it was too much: "too much paper and too detailed, it's still just classic southpark fidelity"; "his paper still looks overwrought" (the owner, 2026-12-31).
 * It is to be as simple as the people who hold it. Upright: wider than it is high it was a newspaper.
 *
 *   const print = smallprint()
 *   print.group
 *   print.shows({ top, foot, faces, big })
 *        `top`: the middle of its top; `foot`: how high the bottom edge of the picture is there; `big`: how large it is; `faces`: which way, 0 is at us
 *   leaf()                           one by itself, its middle in the middle
 */
import * as THREE from 'three';
import { clamp, clay, mesh, mix } from './kit.js';

const [WIDE, HIGH] = [0.44, 0.62];

/** Three thick lines, and an edge as everybody here has. (Drawn by number: no picture, and a script without a window can make it too.) */
let drawn = null;
function print() {
  if (drawn) return drawn;
  const [w, h] = [220, 310];
  const px = WIDE / w;
  const inside = (x, y, a, b, r) => r - Math.hypot(Math.max(Math.abs(x) - a + r, 0), Math.max(Math.abs(y) - b + r, 0)); // how far within a rounded one of half `a` by half `b`
  const [paper, edge, ink] = ['#ffffff', '#7484b4', '#b4c0da'].map((c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; });
  const data = new Uint8Array(w * h * 4);
  for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) {
    const [x, y] = [(i + 0.5) * px - WIDE / 2, (j + 0.5) * px - HIGH / 2];
    const rim = clamp((inside(x, y, WIDE / 2, HIGH / 2, 0.035) - 0.01) / px + 0.5);
    const line = Math.max(...[[0.14, 0.14], [0.14, 0], [0.08, -0.14]].map(([half, at]) => clamp(inside(x - half + 0.14, y - at, half, 0.024, 0.024) / px + 0.5)));
    const c = paper.map((v, n) => mix(mix(edge[n], v, rim), ink[n], line * rim));
    data.set([...c, 255], (j * w + i) * 4);
  }
  drawn = new THREE.DataTexture(data, w, h);
  Object.assign(drawn, { colorSpace: THREE.SRGBColorSpace, wrapT: THREE.RepeatWrapping, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 4, needsUpdate: true });
  return drawn;
}
const stuff = () => clay('#ffffff', { map: print(), side: THREE.DoubleSide, roughness: 0.8 });

/** It bends one way, a little, as a sheet does that is held at its sides. `long`: how much of it there is, from its top. */
const [ACROSS, BEND] = [10, 0.07];
function sheet() {
  const g = new THREE.PlaneGeometry(WIDE, HIGH, ACROSS, 1);
  const { position, uv } = g.attributes;
  for (let n = 0; n < position.count; n += 1) position.setZ(n, BEND * (1 - ((2 * position.getX(n)) / WIDE) ** 2));
  g.computeVertexNormals();
  g.ends = (long) => {
    for (let n = ACROSS + 1; n < position.count; n += 1) {
      position.setY(n, HIGH * (0.5 - long));
      uv.setY(n, 1 - long);
    }
    [position.needsUpdate, uv.needsUpdate] = [true, true];
  };
  return g;
}
export const leaf = () => mesh(sheet(), stuff(), { cast: false, take: false });

export function smallprint() {
  const all = leaf();
  all.frustumCulled = false;
  return {
    group: all,
    shows({ top, foot, faces, big }) {
      all.visible = big > 0.01 && top.y > foot.y;
      if (!all.visible) return;
      all.geometry.ends(Math.min(1, (top.y - foot.y) / (HIGH * big))); // (on a phone it ends where the picture does)
      all.position.copy(top);
      all.position.y -= (HIGH / 2) * big;
      all.rotation.y = faces;
      all.scale.setScalar(big);
    },
  };
}
