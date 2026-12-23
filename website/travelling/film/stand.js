/**
 * stand.js — what a screen stands on: a pole on five wheels, as everything
 * that has to go along in a hospital. So a recording never hangs in the air
 * by itself, in a room or in the corridor.
 *
 *   const stand = makeStand()
 *   stand.under({ x, y, z, ry, s }, up)   under a flat screen whose box (hero.js, carry.js) is there; `up` 0..1:
 *                                         0 it is folded up behind the screen, 1 it stands on the floor
 *
 * The pole is as long as it has to be. Behind the screen, so nothing of the picture is covered.
 */
import * as THREE from 'three';
import { BOX, SCREEN_DEEP } from './hero.js';
import { INK, clamp, clay, ease, mesh, mix, seg } from './kit.js';
import { ball, pill } from './light.js';

const TOP = 0.42; // how far the foot reaches, for a screen of size 1
export function makeStand() {
  const g = new THREE.Group();
  const [metal, dark] = [clay(INK.sky), clay(INK.slate)];
  const pole = mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 24), metal);
  const foot = new THREE.Group();
  const hub = mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.1, 24), metal);
  hub.position.y = 0.15;
  foot.add(hub);
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2 + Math.PI / 2;
    const arm = pill(0.045, TOP, metal);
    arm.rotation.set(0, -a, Math.PI / 2, 'YXZ');
    arm.position.set((Math.cos(a) * TOP) / 2, 0.13, (Math.sin(a) * TOP) / 2);
    const wheel = ball(0.065, dark);
    wheel.position.set(Math.cos(a) * TOP, 0.065, Math.sin(a) * TOP);
    foot.add(arm, wheel);
  }
  g.add(pole, foot);
  g.under = ({ x, y, z, ry = 0, s }, up = 1) => {
    const k = clamp(up);
    g.visible = k > 0.01 && s > 0.05;
    if (!g.visible) return g;
    const back = (BOX.d / 2 - BOX.d * SCREEN_DEEP) * s - 0.04;
    // First down, then its legs out.
    const low = mix(y - 0.2 * s, 0, ease.io(clamp(k / 0.75)));
    const out = seg(k, 0.5, 1);
    const size = mix(0.85, 1.15, clamp(s - 0.3));
    g.position.set(x + Math.sin(ry) * back, 0, z + Math.cos(ry) * back);
    g.rotation.y = ry;
    pole.position.y = (y + low + 0.12) / 2;
    pole.scale.set(size, Math.max(y - low - 0.12, 0.01), size);
    foot.position.y = low;
    foot.scale.set(size * mix(0.15, 1, out), size, size * mix(0.15, 1, out));
    return g;
  };
  return g;
}
