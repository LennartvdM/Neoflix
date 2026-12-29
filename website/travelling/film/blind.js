/**
 * blind.js — what can hang on the screen the recording is on: a blind, for
 * when it is not to be seen, and three plates for the three times that is asked (scenes/asks.js).
 *
 * It belongs to the screen, as its foot does (stand.js): it goes where that goes, and
 * is rolled away on the way out. While it was its scene's, it stayed hanging in the
 * room that was left (2026-12-23).
 *
 *   blind.on(hero)   `shade` how far it is there, `blind` how far it is down, `locked`: and stays,
 *                    `plates` how far those are there, `yes0`…`yes2` their ticks
 */
import * as THREE from 'three';
import { INK, clamp, clay, ease, grow, mesh, mix, seg } from './kit.js';
import { pill } from './light.js';
import { BOX } from './hero.js';
import { gives } from './notice.js';

const PEEK = 0.3; // so much of it
const falls = (k) => (k < 0.62 ? (k / 0.62) ** 2 : 1 - 0.16 * Math.sin((Math.PI * (k - 0.62)) / 0.38));

export const bar = (r, long, stuff, x, y, turn) => {
  const o = pill(r, long, stuff);
  o.position.set(x, y, 0);
  o.rotation.z = turn;
  return o;
};
/** Yes. */
export function tick(stuff, k = 1) {
  const g = new THREE.Group();
  g.add(bar(0.045 * k, 0.14 * k, stuff, -0.115 * k, -0.035 * k, 0.75), bar(0.045 * k, 0.32 * k, stuff, 0.06 * k, 0.03 * k, -0.62));
  return g;
}

export function makeBlind() {
  const all = new THREE.Group();
  const g = new THREE.Group();
  const [w, h] = [BOX.w - 0.16, BOX.h - 0.14];
  const roll = mesh(new THREE.CapsuleGeometry(0.1, w - 0.1, 8, 20), clay('#eef3fb'));
  roll.rotation.z = Math.PI / 2;
  const cloth = mesh(new THREE.BoxGeometry(w, 1, 0.03, 1, 1, 1), clay('#c9d6f4'));
  const folds = Array.from({ length: 6 }, () => {
    const o = mesh(new THREE.BoxGeometry(w, 0.018, 0.012), clay('#b3c3ea'), { cast: false });
    g.add(o);
    return o;
  });
  const hem = mesh(new THREE.CapsuleGeometry(0.045, w - 0.06, 6, 14), clay('#ffffff'));
  hem.rotation.z = Math.PI / 2;
  g.add(roll, cloth, hem);
  const teal = clay(INK.teal);
  const plates = [-1, 0, 1].map((side) => {
    const p = new THREE.Group();
    const o = mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.07, 40), clay('#ffffff'));
    o.rotation.x = Math.PI / 2;
    const stem = pill(0.03, 0.16, clay(INK.sky));
    stem.position.y = -0.3;
    p.is = tick(teal);
    p.is.position.z = 0.07;
    p.add(o, stem, p.is);
    p.side = side;
    return p;
  });
  all.add(g, ...plates);
  all.on = (box) => {
    const [k, there] = [box.blind ?? 0, box.shade ?? 0];
    all.visible = there > 0.01;
    if (!all.visible) return all;
    // Along the top edge, on the middle of the box.
    plates.forEach((p, i) => {
      const [x, z] = [(p.side * 0.68 * BOX.w * box.s) / 2, (BOX.d / 2 - 0.55) * box.s];
      p.position.set(box.x + x * Math.cos(box.ry) + z * Math.sin(box.ry), box.y + (BOX.h / 2) * box.s + 0.42, box.z + z * Math.cos(box.ry) - x * Math.sin(box.ry));
      p.rotation.y = box.ry;
      grow(p, box.plates);
      const yes = box[`yes${i}`];
      grow(p.is, yes * (1 + 0.5 * Math.sin(Math.PI * clamp(yes))));
    });
    g.position.set(box.x, box.y, box.z);
    g.rotation.set(0, box.ry, 0);
    g.scale.setScalar(box.s);
    roll.position.set(0, BOX.h / 2 + mix(-0.12, 0.06, there), BOX.d / 2 + mix(-0.12, 0.03, there));
    down = clamp(k);
    held = box.locked ?? 0;
    hangs(down);
    hem.visible = cloth.visible = there > 0.9;
    folds.forEach((o) => (o.visible &&= there > 0.9));
    return all;
  };
  let [down, held] = [0, 0];
  /** So far down. */
  const hangs = (k) => {
    const long = Math.max(k * h, 0.03);
    const z = BOX.d / 2 + 0.07;
    cloth.scale.y = long;
    cloth.position.set(0, BOX.h / 2 - long / 2, z);
    hem.position.set(0, BOX.h / 2 - long, z + 0.01);
    // It comes off the roll: the folds come down with it.
    folds.forEach((o, i) => {
      const y = long - ((i + 1) * h) / 7;
      o.visible = y > 0.02;
      o.position.set(0, BOX.h / 2 - y, z + 0.018);
    });
  };
  // Somebody touches it: up it goes a little way, and down again. One doesn't get to see it like that (and with a lock on it, it hardly moves).
  const { gives: how } = gives(g, 'peeks').userData;
  how.covers = () => down > 0.6;
  how.does = (u) => how.covers() && hangs(down - mix(PEEK, 0.02, held) * (u < 0.55 ? ease.out(seg(u, 0, 0.3)) : 1 - falls(seg(u, 0.55, 1))));
  all.touch = g; // what of it is touched (stage.js)
  all.ticks = plates; // and what somebody may want to read more about
  return all;
}
