/**
 * travelling-corridors.mjs — whoever wears the camera walks round people,
 * never through them (the owner, 2026-12-22: "make sure the first person
 * corridor walk avoids the npcs, doesn't clip through them, he's not in a
 * rush to get around them").
 *
 *   node website/scripts/travelling-corridors.mjs [minutes]
 *
 * Walks the endless corridors (film/corridors.js) without drawing them, goes
 * in at a door every so often, and measures how much room there is between
 * the eyes and everyone's own size. Part of `build.sh`: it fails under `FREE`.
 */
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { rmSync } from 'node:fs';

const FREE = 0.42; // metres, from the middle of the one who walks (their own shoulders are in that)
const minutes = Number(process.argv[2] || 12);
const site = join(dirname(fileURLToPath(import.meta.url)), '..');
const outfile = join(tmpdir(), `corridors-${process.pid}.mjs`);
await build({ stdin: { contents: "export { corridors } from './travelling/film/corridors.js'; export * as THREE from 'three';", resolveDir: site }, bundle: true, format: 'esm', platform: 'node', outfile, logLevel: 'error' });
const { corridors, THREE } = await import(outfile);
rmSync(outfile);

const [NEAR, END] = [2.6, 1.0];
const halls = corridors({ near: NEAR, end: END });
const walk = { at: new THREE.Vector3(), ahead: new THREE.Vector3() };
const sizes = new Map();
const [p, inv, s1] = [new THREE.Vector3(), new THREE.Matrix4(), new THREE.Vector3()];
/** How large someone is, in their own space, without the shadow at their feet. */
const size = (o) => {
  const as = `${o.uuid}${o.userData.wall}`; // (who helps grandmother walks now on this side of her, now on that)
  if (!sizes.has(as)) {
    const all = new THREE.Box3();
    inv.copy(o.matrixWorld).invert();
    o.traverse((m) => {
      if (!m.isMesh || m.geometry.type === 'CircleGeometry') return;
      const { position } = m.geometry.attributes;
      for (let i = 0; i < position.count; i += 1) all.expandByPoint(p.fromBufferAttribute(position, i).applyMatrix4(m.matrixWorld).applyMatrix4(inv));
    });
    sizes.set(as, all);
  }
  return sizes.get(as);
};
const worst = {};
const look = (when) => {
  halls.group.updateMatrixWorld(true);
  for (const o of halls.people()) {
    if (!o.visible || o.scale.x < 0.05 || !halls.group.visible) continue;
    s1.setFromMatrixScale(o.matrixWorld);
    const b = size(o);
    p.copy(walk.at).applyMatrix4(inv.copy(o.matrixWorld).invert());
    const free = Math.hypot(Math.max(b.min.x - p.x, 0, p.x - b.max.x), Math.max(b.min.z - p.z, 0, p.z - b.max.z)) * s1.x;
    const kind = o.userData.kind || 'one at the wall';
    const w = (worst[kind] ??= { free: 9, when: '', close: 0 });
    if (free < FREE) w.close += 1;
    if (free < w.free) Object.assign(w, { free, when });
    // And nobody sticks into a wall.
    const { along } = o.userData;
    if (!along) continue;
    for (const x of [b.min.x, b.max.x])
      for (const z of [b.min.z, b.max.z]) {
        p.set(x, 0, z).applyMatrix4(o.matrix);
        const room = along.half - Math.abs((p.x - along.x) * -along.dz + (p.z - along.z) * along.dx);
        w.wall = Math.min(w.wall ?? 9, room);
      }
  }
};
let [fast, slow, was, turn, at] = [0, 9, null, 0, 0];
for (let c = 0; c < minutes * 60; c += 0.1) {
  halls.roam(c, walk);
  if (was) {
    const v = Math.hypot(walk.at.x - was.x, walk.at.z - was.z) / 0.1;
    if (v > fast) at = c;
    [fast, slow] = [Math.max(fast, v), Math.min(slow, v)];
    turn = Math.max(turn, Math.acos(Math.min(1, walk.ahead.dot(was.ahead))) / 0.1);
  }
  was = { x: walk.at.x, z: walk.at.z, ahead: walk.ahead.clone() };
  look(`${c.toFixed(1)} s`);
}
for (let c = 1; c < minutes * 60; c += 3.7) {
  const way = halls.door(c);
  for (let e = 0; e < way.T + 0.2; e += 0.1) {
    halls.enter(way, e, c + e, walk);
    look(`door at ${c.toFixed(1)} s, ${e.toFixed(1)} s on`);
  }
}
let wrong = 0;
for (const [kind, { free, when, close, wall = 9 }] of Object.entries(worst).sort((a, b) => a[1].free - b[1].free)) {
  const bad = free < FREE || wall < 0;
  wrong += bad;
  console.log(`${bad ? '✗' : ' '} ${kind.padEnd(16)} ${free.toFixed(2)} m  ${wall < 9 ? `(${wall.toFixed(2)} from the wall)  ` : ''}${when}${bad ? `  (${close}×)` : ''}`);
}
console.log(`[travelling-corridors] ${minutes} minutes, ${slow.toFixed(2)} to ${fast.toFixed(2)} m/s (${at.toFixed(1)} s), turns at most ${turn.toFixed(1)} rad/s: ${wrong ? `${wrong} kinds are walked into, or into a wall` : 'everyone is walked round'}`);
if (wrong) process.exit(1);
