/**
 * meeting.js — the table, and who sits round it (the owner, 2026-12-22:
 * "the meeting […] which is around table where they can ask questions and
 * where everyone finally alligns").
 *
 * One set for two scenes, like office.js: they watch it here (`together`)
 * and pack up what came of it (`packet`).
 *
 *   const room = meeting(scene)
 *   room.take(group)
 *   room.people[i]      sits on a stool: { p, x, z, turn, own }  (own: whose film it is; that one is thinker.js)
 *   room.draw({ at, here, rides })     rides: the stool of the one whose film it is stays under them, however far off the table is
 */
import * as THREE from 'three';
import { INK, ROLE, clay, grow, mesh, pill, person } from './kit.js';

/** Who comes: the one whose film it is, the colleague who saw it first (peer.js), and those it was about from the start (beside.js). */
export const TEAM = [ROLE.doctor, ROLE.nurse, ROLE.other, ROLE.guide, '#a5b4f5'];
export const TABLE = { x: 0, y: 0.53, z: 0.75, r: 1.75 };
export const STOOL = 0.18; // how much higher than standing
/** One stool. (The empty ones by the calendar had a leg that came up through the seat: pan lids with a knob, said somebody who saw them without the words.) */
export function seatFor() {
  const o = new THREE.Group();
  const seat = mesh(new THREE.CylinderGeometry(0.36, 0.33, 0.08, 40), clay('#c6d1f6'));
  seat.position.y = STOOL - 0.03;
  const leg = pill(0.07, 0.04, clay('#a9b8ea'));
  leg.position.y = 0.09;
  const base = mesh(new THREE.CylinderGeometry(0.28, 0.31, 0.05, 36), clay('#a9b8ea'));
  base.position.y = 0.025;
  o.add(seat, leg, base);
  return o;
}
/** Round the table, from where it is nearest to us; in front it stays free, so that we see what they see. */
const SEATS = [0.222, 0.362, -0.383, -0.217, 0.07].map((k) => k * Math.PI * 2);
/** Over head `i`: of those at the back a little to the side and higher, so that no one hangs before another, or before the screen. */
export const over = (i, { x, z }, o) => {
  const back = i === 1 || i === 2;
  return o.set(x + Math.sign(x) * (back ? 0.62 : i === 4 ? -0.2 : 0.1), STOOL + (back ? 2.55 : 2.02), z);
};
/** They sit turned to the screen, and to one another. */
export const VIEW = { x: 0, z: -1.9 };

const made = new WeakMap();
export function meeting(scene) {
  if (!made.has(scene)) made.set(scene, make());
  return made.get(scene);
}
function make() {
  const g = new THREE.Group();
  const top = mesh(new THREE.CylinderGeometry(TABLE.r, TABLE.r - 0.04, 0.09, 80), clay('#ffffff'));
  top.position.y = TABLE.y - 0.045;
  const post = mesh(new THREE.CylinderGeometry(0.16, 0.24, TABLE.y - 0.1, 40), clay(INK.mist));
  post.position.y = (TABLE.y - 0.1) / 2;
  const foot = mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.06, 60), clay(INK.mist));
  foot.position.y = 0.03;
  const table = new THREE.Group();
  table.position.set(TABLE.x, 0, TABLE.z);
  table.add(top, post, foot);
  g.add(table);
  const people = SEATS.map((a, i) => {
    const [x, z] = [TABLE.x + Math.sin(a) * (TABLE.r + 0.42), TABLE.z + Math.cos(a) * (TABLE.r + 0.42)];
    const stool = seatFor();
    stool.position.set(x, 0, z);
    g.add(stool);
    const p = i ? person({ tone: TEAM[i] }) : null;
    if (p) g.add(p);
    return { p, x, z, stool, own: !i, turn: Math.atan2(VIEW.x - x, VIEW.z - z) };
  });
  return {
    group: g,
    people,
    take(group) {
      if (g.parent !== group) group.add(g);
    },
    holds: (group) => g.parent === group,
    draw({ at = 0, here = 1, rides = false }) {
      g.visible = Math.abs(at) < 15 && here > 0.002;
      g.position.x = at;
      grow(table, here);
      people.forEach(({ stool, x, own }) => {
        grow(stool, here);
        if (own) stool.position.x = rides ? x - at : x;
      });
    },
  };
}
