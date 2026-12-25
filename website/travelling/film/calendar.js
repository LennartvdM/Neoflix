/**
 * calendar.js — time that goes by, as everybody knows it: a block of leaves on
 * a foot. One is torn off, comes down, and lies there.
 *
 * (Until 2026-12-23 `kept` had rings of beads for this. The owner, of the gates in `staff`:
 * "very cerebral". A calendar needs no explaining.)
 *
 *   const c = makeCalendar({ word: 'DAY', heads: ['1', '2', …] })   `size` of what is on it; `marks(i)`: a leaf that is circled in colour
 *   c.day(d, { per, on, lift })   `d` leaves are off (2.5: the third is halfway); one takes `per` seconds;
 *                                 `on`: since the counting stopped; `lift`: somebody looks under the top one;
 *                                 or `since(j)`: for how long leaf `j` has been off, when they do not go at one speed
 */
import * as THREE from 'three';
import { INK, clamp, clay, ease, mesh, mix, rnd, slab } from './kit.js';
import { pill } from './light.js';

const [W, H] = [0.92, 0.94];
const LEAF = { w: W - 0.1, h: H - 0.24 };
const LIES = 9; // so many leaves are seen at most, in the air and on the floor
const FALLS = 1.5;
const [WHITE, SHADE] = [new THREE.Color('#ffffff'), new THREE.Color('#cfdaf3')];

export function makeCalendar({ word = '', heads = [''], y = 2.45, size = 82, marks = () => false } = {}) {
  const g = new THREE.Group();
  const n = heads.length;
  const cols = Math.ceil(Math.sqrt(n));
  const rows = Math.ceil(n / cols);
  const cell = 128;
  const drawn = (w, h, how) => {
    const c = document.createElement('canvas');
    [c.width, c.height] = [w, h];
    const ink = c.getContext('2d');
    ink.textAlign = 'center';
    ink.textBaseline = 'middle';
    how(ink);
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  };
  const sheet = drawn(cell * cols, cell * rows, (ink) => {
    ink.fillStyle = '#ffffff';
    ink.fillRect(0, 0, cell * cols, cell * rows);
    ink.font = `600 ${size}px "Space Grotesk", sans-serif`;
    heads.forEach((head, i) => {
      const [x, y_] = [cell * (i % cols), cell * Math.floor(i / cols)];
      if (marks(i)) {
        ink.fillStyle = INK.teal;
        ink.fillRect(x, y_, cell, cell);
      }
      ink.fillStyle = marks(i) ? '#ffffff' : INK.indigo;
      ink.fillText(head, x + cell / 2, y_ + cell * 0.54);
    });
  });
  const flat = new THREE.PlaneGeometry(LEAF.w, LEAF.h);
  const hangs = flat.clone().translate(0, -LEAF.h / 2, 0);
  const leaf = (shape) => {
    const map = sheet.clone();
    map.repeat.set(1 / cols, 1 / rows);
    const o = new THREE.Mesh(shape, new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide }));
    o.shows = (i) => map.offset.set((i % cols) / cols, 1 - (Math.floor(i / cols) + 1) / rows);
    return o;
  };
  const block = new THREE.Group();
  const back = slab(W, H, 0.1, clay('#ffffff'), { r: 0.08, bevel: 0.02 });
  const top = slab(W, 0.25, 0.13, clay(INK.iris), { r: 0.06, bevel: 0.02 });
  top.position.set(0, H / 2 - 0.05, 0.01);
  const [under, over] = [leaf(hangs), leaf(hangs)];
  under.position.set(0, H / 2 - 0.18, 0.074);
  over.position.set(0, H / 2 - 0.18, 0.084);
  block.add(back, top, under, over);
  if (word) {
    const name = drawn(256, 56, (ink) => {
      ink.fillStyle = '#ffffff';
      ink.font = '700 38px "Space Grotesk", sans-serif';
      ink.fillText(word, 128, 30);
    });
    const o = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.86 * (56 / 256)), new THREE.MeshBasicMaterial({ map: name, transparent: true }));
    o.position.set(0, H / 2 - 0.045, 0.1);
    block.add(o);
  }
  block.position.y = y;
  const pole = pill(0.045, y, clay(INK.sky));
  pole.position.y = y / 2;
  const foot = mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.07, 32), clay(INK.sky));
  foot.position.y = 0.035;
  const loose = Array.from({ length: Math.min(LIES, n - 1) }, () => leaf(flat));
  loose.forEach((o) => (o.rotation.order = 'YXZ'));
  g.add(block, pole, foot, ...loose);

  g.day = (d, { per = 0.15, on = 0, lift = 0, since = null } = {}) => {
    const i = Math.min(Math.floor(d), n - 1);
    const k = i < n - 1 ? d - i : 0;
    under.shows(Math.min(i + 1, n - 1));
    over.shows(i);
    over.rotation.x = -k * 2.2 - lift;
    under.material.color.copy(WHITE).lerp(SHADE, clamp(lift)); // the shade of the one above it
    loose.forEach((o, slot) => {
      // The last one that was torn off in this one's turn.
      const m = loose.length;
      const j = i - 1 - ((((i - 1 - slot) % m) + m) % m);
      o.visible = j >= 0;
      if (!o.visible) return;
      const age = clamp((since ? since(j) : (d - j - 1) * per + on) / FALLS);
      const [a, b, c] = [rnd(j + 0.3) - 0.5, rnd(j + 7.1), rnd(j + 3.7) - 0.5];
      const down = ease.in(age);
      const swing = Math.sin(age * 9 + j) * (1 - age);
      o.shows(j);
      o.position.set((Math.sign(a) * (0.42 + 0.4 * Math.abs(a))) * ease.out(clamp(age * 1.6)) + 0.12 * swing, mix(y + 0.45, 0.02 + 0.006 * (j % m), down), 0.2 + (0.35 + 0.5 * b) * age);
      o.rotation.set(mix(-2.2, -Math.PI / 2, age) + 0.5 * swing, c * 2.4 * age, 0.3 * swing);
    });
    return g;
  };
  return g;
}
