/**
 * megaphone.js — to tell people something, not to ask them (Philadelphia, in staff.js).
 *
 * It stands on its mouth on the floor, and goes up from there in a hand. Its middle is where it is held.
 *
 *   horn.draw({ k, up, at: [x, y, z], ry }, much)   `up` 0 on its mouth, 1 before a face; `at`: where it is held
 */
import * as THREE from 'three';
import { gives } from '../notice.js';
import { leads } from '../pointing.js';
import { INK, clay, grow, mesh, pill } from '../kit.js';

const BIG = 1.28;
const LONG = 0.42; // from where it is held to its mouth
/** Where it stands, and so where a hand has to be to take it. */
export const STANDS = [1.6, (LONG + 0.03) * BIG, -0.4];

/** Where there is none. */
export const NO_HORN = { k: 0, up: 0, ry: 0, at: STANDS };

export function makeHorn() {
  const g = leads(gives(new THREE.Group(), 'rocks'), 'megaphone');
  const part = (geo, tone, z) => {
    const o = mesh(geo, clay(tone));
    o.rotation.x = Math.PI / 2;
    o.position.z = z;
    g.add(o);
    return o;
  };
  const cone = part(new THREE.CylinderGeometry(0.27, 0.075, 0.46, 44, 1, true), '#b4c4f7', LONG - 0.23);
  cone.material.side = THREE.DoubleSide;
  part(new THREE.CylinderGeometry(0.078, 0.078, 0.16, 28), '#ffffff', -0.1);
  part(new THREE.CylinderGeometry(0.1, 0.06, 0.07, 28), INK.iris, -0.2);
  const lip = mesh(new THREE.TorusGeometry(0.27, 0.035, 12, 48), clay('#ffffff'));
  lip.position.z = LONG;
  const grip = pill(0.04, 0.12, clay(INK.iris));
  grip.position.set(0, -0.12, 0);
  // To carry it by; on the floor it is on our side.
  const loop = mesh(new THREE.TorusGeometry(0.1, 0.026, 10, 24, Math.PI), clay(INK.iris));
  loop.rotation.y = Math.PI / 2;
  loop.position.set(0, 0.11, 0.06);
  g.add(lip, grip, loop);
  const [from, to] = [new THREE.Quaternion(), new THREE.Quaternion()];
  g.draw = ({ k = 0, up = 0, at = STANDS, ry = 0 } = {}, much = 1) => {
    grow(g, k * much, BIG);
    g.position.set(at[0], at[1] * (1 - (1 - k * much) * (1 - up)), at[2]); // (it comes up out of the floor, its mouth on it)
    from.setFromEuler(new THREE.Euler(Math.PI / 2, ry, 0, 'YXZ'));
    to.setFromEuler(new THREE.Euler(-0.06, ry, 0, 'YXZ'));
    g.quaternion.copy(from).slerp(to, up);
  };
  return g;
}
