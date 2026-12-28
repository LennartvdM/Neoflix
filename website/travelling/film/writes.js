/**
 * writes.js — a whiteboard one can write on.
 *
 * Whoever goes over an empty board with the pointer leaves a line on it, as with a marker; it rubs itself out from where it began. So the board in
 * the story is a board for the visitor as well (the owner, 2026-12-27: "you can simply hover into the story (scenes respond to hover …)").
 *
 *   writable(o, { w, h, z })                said where the board is made: so large, and its face at `z` (in its own space, about its middle)
 *   const line = o.userData.writes
 *   line.goes(at, t)                        `at` where on the board the pointer is ({ x, y }; null: not on it), and what is left of the line
 *   line.busy()                             there is still something on it
 */
import * as THREE from 'three';
import { INK, clamp, thread } from './kit.js';

const LASTS = 2.6; // a second: so long a stroke is there
const STEP = 0.06; // so far on is a point of it
const EDGE = 0.08; // so far from the edge of the board one can come
const MOST = 70;
const JUMP = 0.9; // further than that in one go is not a stroke

export function writable(o, { w, h, z }) {
  // (Two: a stroke that is still going when the next one is begun.)
  const strokes = [0, 1].map(() => {
    const line = thread({ r: 0.034, from: INK.indigo, to: INK.indigo, steps: 110 });
    line.children[1].visible = false; // no glow: it is a marker
    line.scale.z = 0.03;
    line.position.z = z;
    line.visible = false;
    o.add(line);
    return { line, points: [] };
  });
  let down = false;
  const writes = {
    w: w / 2 - EDGE,
    h: h / 2 - EDGE,
    z,
    full: false, // (somebody else's drawing is on it: that one is to be looked at)
    busy: () => strokes.some((s) => s.points.length),
    goes(at, t) {
      if (at) {
        const last = strokes[0].points.at(-1);
        const far = last ? Math.hypot(at.x - last.p.x, at.y - last.p.y) : Infinity;
        if (!down || far > JUMP) {
          strokes.reverse();
          strokes[0].points = [];
        }
        if (!strokes[0].points.length || far > STEP) strokes[0].points.push({ p: new THREE.Vector3(at.x, at.y, 0), t });
      }
      down = !!at;
      for (const s of strokes) {
        while (s.points.length && (t - s.points[0].t > LASTS || t < s.points[0].t || s.points.length > MOST)) s.points.shift();
        const n = s.points.length;
        s.line.visible = n > 2;
        if (n > 2) s.line.run(s.points.map((q) => q.p)).show(0, 1, clamp((LASTS - (t - s.points[n - 1].t)) / 0.5), 0.3);
      }
    },
  };
  o.userData.writes = writes;
  return o;
}
