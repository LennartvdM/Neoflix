/**
 * travelling-heads-passers.mjs — whoever goes by in the building (film/passers.js), each on their own, through everything they do: does anything of it
 * come into a head? The film shows only some of that (travelling-heads.mjs); this takes seconds.
 *
 *   node scripts/travelling-heads-passers.mjs [minutes of each, 3]
 */
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { rmSync } from 'node:fs';

const MOST = 0.2; // of a head, deep; less is a touch
const minutes = Number(process.argv[2] || 3);
const site = join(dirname(fileURLToPath(import.meta.url)), '..');
const outfile = join(tmpdir(), `heads-${process.pid}.mjs`);
await build({ stdin: { contents: "export { KINDS, passer } from './travelling/film/passers.js'; export { HEAD, clay } from './travelling/film/kit.js'; export { heads } from './scripts/lib/heads.js'; export * as THREE from 'three';", resolveDir: site }, bundle: true, format: 'esm', platform: 'node', outfile, logLevel: 'error' });
const { KINDS, passer, HEAD, clay, heads, THREE } = await import(outfile);
rmSync(outfile);
const { look } = heads({ THREE, HEAD });
const camera = new THREE.PerspectiveCamera(40, 1.6, 0.1, 80); camera.position.set(0, 1.2, 14); camera.lookAt(0, 1, 0); camera.updateMatrixWorld();
let wrong = 0;
for (const kind of Object.keys(KINDS)) {
  const scene = new THREE.Scene(); const p = passer(kind, clay('#ffffff')); scene.add(p); const worst = {}; let n = 0;
  for (let t = 0; t < minutes * 60; t += 0.1, n += 1) {
    const way = Math.floor(t / 20) % 3; // nobody there; they look at somebody; from the other side
    p.act({ d: KINDS[kind].pace * t, clock: t, look: way ? 0.9 * Math.sin(t * 0.8) : 0, wall: way === 1 ? -1 : 1 });
    scene.updateMatrixWorld(true);
    for (const r of look(scene, camera, 1440, 900, { full: false })) { const w = (worst[r.id] ??= { deep: 0, long: 0 }); if (r.deep > MOST) w.long += 0.1; if (r.deep > w.deep) Object.assign(w, { deep: r.deep, t, at: r.at }); }
  }
  const bad = Object.entries(worst).filter(([, w]) => w.deep > MOST); wrong += bad.length;
  console.log(`${bad.length ? '✗' : ' '} ${kind}`); bad.sort((a, b) => b[1].deep - a[1].deep).forEach(([id, w]) => console.log(`    ${id}: ${w.deep.toFixed(2)} deep, ${((100 * w.long) / (minutes * 60)).toFixed(0)}% of the time, most at ${w.t.toFixed(1)} s, ${w.at}`));
}
console.log(`[travelling-heads-passers] ${wrong ? `${wrong} things in a head` : 'nothing in a head'}`);
process.exit(wrong ? 1 : 0);
