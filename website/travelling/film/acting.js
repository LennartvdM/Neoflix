/**
 * acting.js — for a scene in which someone really acts: poses in a row,
 * and hands that take hold of things.
 *
 * The owner, 2026-12-22: "Let's not be mean and meagre about the
 * animations, it's fun to see these simple characters do sophisticated
 * pixar manouvres." So: they gather before they go, stretch on the way,
 * squash when they land (`tall` in thinker.js), and settle.
 *
 *   const body = poses([[second, { x, turn, … }, ease], …])   each value is reached at that second, from where it was last named
 *   body(t)                      everything named, at t
 *   grasp(s, [x, y, z])          that place in the room, for a hand of someone who stands, leans and stretches like `s`
 *                                (`size`: of who is drawn that much smaller, or larger)
 *   hold(rest, [[k, to], …])     one hand: from `rest` to each in turn, as far as k
 */
import * as THREE from 'three';
import { clamp, ease, mix, asDrawn } from './kit.js';

export function poses(rows) {
  const tracks = {};
  for (const [t, values, how = ease.sine] of rows) for (const f in values) (tracks[f] ??= []).push([t, values[f], how]);
  return (t) => {
    const s = {};
    for (const f in tracks) {
      const row = tracks[f];
      let i = row.findIndex(([at]) => at > t);
      if (i < 0) i = row.length;
      if (!i) s[f] = row[0][1];
      else if (i === row.length) s[f] = row[i - 1][1];
      else {
        const [[a, from], [b, to, how]] = [row[i - 1], row[i]];
        s[f] = mix(from, to, how((t - a) / (b - a)));
      }
    }
    return s;
  };
}

const stand = new THREE.Object3D();
stand.rotation.order = 'YXZ';
const at = new THREE.Vector3();
/** How wide someone is who is that `tall`: what goes up comes from the sides. */
export const wide = (tall = 1) => 1 / Math.sqrt(tall);
export function grasp({ x, y = 0, z, turn = 0, lean = 0, roll = 0, tall = 1 }, to, size = 1) {
  stand.position.set(x, y, z);
  stand.rotation.set(lean * 0.3, turn, roll);
  stand.scale.set(wide(tall), tall, wide(tall));
  stand.updateMatrix();
  return asDrawn(at.set(...to).applyMatrix4(stand.matrix.invert()).divideScalar(size).toArray());
}
export const hold = (rest, holds) => holds.reduce((h, [k, to]) => (k > 0.001 ? past(h, to, k, Math.sign(rest[0])) : h), rest);
/** The same for where somebody looks: [sideways, down]. (Not `hold`: a hand goes round a head, in three directions; with two there came no number out, and the whole head was gone.) */
export const gaze = (rest, looks) => looks.reduce((h, [k, to]) => h.map((v, i) => mix(v, to[i], k)), rest);
/**
 * From the one place to the other (as a scene writes them), `k` of the way, and not through their own head: where the straight
 * way would, it is a bow, by the front and by the hand's own side (`side`). Everybody's head became that large that nearly
 * every way up went through it: the hand was pushed out (kit.js), and was on the other side of it from one picture to the next.
 */
const ROOM = 0.6; // how far off its middle a hand goes by
export const past = (from, to, k, side) => {
  const d = to.map((v, i) => v - from[i]);
  // (The middle of a head is at 1.2 there, and its height counts for more: see `onBody`.)
  const [fy, dy] = [(from[1] - 1.2) * 1.4, d[1] * 1.4];
  const near = clamp(-(from[0] * d[0] + fy * dy + from[2] * d[2]) / (d[0] ** 2 + dy ** 2 + d[2] ** 2 + 1e-6));
  const off = Math.hypot(from[0] + d[0] * near, fy + dy * near, from[2] + d[2] * near);
  const bow = Math.max(ROOM - off, 0) * 4 * k * (1 - k) * Math.min(4 * near * (1 - near), 1);
  return from.map((v, i) => mix(v, to[i], k) + bow * [side * 0.85, 0, 0.5][i]);
};
