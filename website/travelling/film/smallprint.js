/**
 * smallprint.js: what the lawyer reads from (lawyer.js): a small stack of printed A4's; and the sheets the two behind him read. Plain white, three thick lines, one bend. It has been a pile, a scroll and a
 * document with a heading and curls, and every time it was too much: "too much paper and too detailed, it's still just classic southpark fidelity"; "his paper still looks overwrought" (the owner, 2026-12-31).
 * It is to be as simple as the people who hold it. What does happen: now and then he has finished a page. "You browse it like a deck of
 * card. Front page goes up, and keeps facing the same way while being shoved behind the rest" (the owner). The front is
 * his: the page before his eyes goes to the back of his stack, and that is our side.
 *
 *   const print = smallprint()
 *   print.group
 *   print.shows({ top, foot, faces, roll, big, flips })
 *        `top`: the middle of its top; `foot`: how high the bottom edge of the picture is there (it ends there); `big`: how large it is; `faces`: which way, 0 is at us; `flips`: how far a page is on its way to the back, 0..1
 *   print.edge(out)                  where the side of the page that is on its way is, for the hand that has it
 *   leaf()                           one by itself, its middle in the middle
 */
import * as THREE from 'three';
import { clamp, ease, mesh, mix, v3 } from './kit.js';

const [WIDE, HIGH] = [0.44, 0.62];

/** (All of it very light: the lawyer's words stand over it when a page goes up. "The dark border of the paper and the white paper itself feel weird and interfere with the text", the owner.) Three thick lines, and an edge as everybody here has. (Drawn by number: no picture, and a script without a window can make it too.) */
let drawn = null;
function print() {
  if (drawn) return drawn;
  const [w, h] = [220, 310];
  const px = WIDE / w;
  const inside = (x, y, a, b, r) => r - Math.hypot(Math.max(Math.abs(x) - a + r, 0), Math.max(Math.abs(y) - b + r, 0)); // how far within a rounded one of half `a` by half `b`
  const [paper, edge, ink] = ['#f4f7fd', '#d3dcee', '#d9e2f3'].map((c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; });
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
/** Of the very colour it is drawn in: in the light of the room it was a white hole. */
const stuff = () => new THREE.MeshBasicMaterial({ map: print(), side: THREE.DoubleSide, toneMapped: false });

/** It bends one way, a little, as a sheet does that is held at its sides. `long`: how much of it there is, from its top. */
const [ACROSS, BEND] = [10, 0.07];
function sheet() {
  const g = new THREE.PlaneGeometry(WIDE, HIGH, ACROSS, 1);
  const { position, uv } = g.attributes;
  for (let n = 0; n < position.count; n += 1) position.setZ(n, BEND * (1 - ((2 * position.getX(n)) / WIDE) ** 2));
  g.computeVertexNormals();
  return g;
}
export const leaf = () => mesh(sheet(), stuff(), { cast: false, take: false });

/** The page he has read: up on his side until it is clear of the rest, and down again on ours. It is never turned. */
const CLEAR = HIGH * 1.03;
const lift = (flips) => CLEAR * (flips < 0.5 ? ease.sine(clamp(flips / 0.46)) : 1 - ease.sine(clamp((flips - 0.54) / 0.46)));
const HELD = 0.307; // so far under its top a hand has it (PAPER.hands in lawyer.js)
export function smallprint() {
  const all = new THREE.Group();
  const material = stuff();
  const ends = new THREE.Plane(v3(0, 1, 0), 99);
  material.clippingPlanes = [ends];
  const one = () => { const o = leaf(); o.material = material; o.frustumCulled = false; return o; };
  const stack = [one(), one(), one()];
  stack.forEach((o, n) => {
    o.position.set([0, 0.012, -0.01][n], -HIGH / 2, -0.022 * n);
    o.rotation.z = [0, 0.028, -0.022][n];
  });
  const page = one();
  all.add(...stack, page);
  return {
    group: all,
    shows({ top, foot, faces, roll = 0, big, flips = 0 }) {
      page.visible = flips > 0 && flips < 1;
      all.visible = big > 0.01 && top.y + (page.visible ? lift(flips) * big : 0) > foot.y;
      ends.constant = -foot.y;
      all.position.copy(top);
      all.rotation.set(0, faces, roll, 'YXZ');
      all.scale.setScalar(Math.max(big, 0.001));
      const up = lift(flips);
      page.position.set(0, up - HIGH / 2, mix(-0.066, 0.014, ease.sine(clamp((flips - 0.46) / 0.08))));
      page.rotation.z = 0.05 * (up / CLEAR); // (one hand has it, at its side)
    },
    edge(out) {
      all.updateMatrix();
      page.updateMatrix();
      return out.set(-WIDE * 0.515, HIGH / 2 - HELD, 0.03).applyMatrix4(page.matrix).applyMatrix4(all.matrix);
    },
  };
}
