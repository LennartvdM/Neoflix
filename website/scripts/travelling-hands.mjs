/**
 * travelling-hands.mjs — what they carry: is it in their hand, and is it out of their face?
 *
 *   node website/scripts/travelling-hands.mjs                       the whole film (a minute and a half)
 *   node website/scripts/travelling-hands.mjs <scene[:unit]> …      some of it
 *        [--for 26] seconds of each    [--least 0.09] how far off a hand it may be    [--all] what is judged too (`MEANT`)
 *
 * Made in round 152, after three things (a tray, a log, a clipboard) were found by chance that still hung
 * where hands were before everybody got a small body: the hand came down, the thing did not. It draws nothing.
 *
 *   floats   a thing goes the way a hand goes, for half a second or longer, and does not touch it (nor another hand)
 *   covers   a thing close to somebody is before most of a face that is turned to us, for more than two seconds
 *   flips    a hand on its own owner's head is somewhere else on it a fortieth of a second later (65 degrees or more; a quick wave is 50): it went through (kit.js pushes it out)
 *   into     a hand is in its own owner's body
 */
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';

const { chromium } = createRequire(import.meta.url)('playwright');
const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name, other) => { const i = args.indexOf(`--${name}`); return i < 0 ? other : args.splice(i, 2)[1]; };
const [lasts, least] = [Number(opt('for', 26)), Number(opt('least', 0.09))];
const all = args.includes('--all');
/** Looked at, and as it should be: [what, why]. */
const MEANT = [
  // (On photographs, 2026-12-24.)
  [/beside:0 covers .*cloud/, 'what is said is on its way to who hears it, and swallowed'],
  [/onfilm:0 covers recording/, 'they put the recording up before them'],
  [/yours:0 covers yours #1/, 'the pale one brings a screen in, and cannot see past it'],
  [/(recorded:\d|changed:0) covers .*#0 #[02]/, 'bent over the child on the table'],
  [/wider:0 floats wider #0 #2 #4/, 'a room that comes forward, and everything in it'],
  [/wider:0 covers/, 'a room, and who is in it, before the next room: they mask each other'],
  [/teach:0 floats teach #2/, 'the marker, on the edge of the board that they push'],
  [/kept:\d floats/, 'a drawer, a calendar on its foot: pushed, not carried'],
  [/family:1 (covers|floats) family #13/, 'the mother reads what she signs'],
  [/shown:0 covers shown #[24]/, 'the copy comes down before him, into his hands'],
  [/changed:1 covers changed #1 #[13]/, 'they take their things off the table'],
  // (On photographs, 2026-12-25.)
  [/packet:0 covers packet #1 #1 .*person #6/, 'the other group, bent over it, and as they turn it over'],
  [/packet:0 floats packet #1 #9/, 'what the other group stands on, up out of the floor'],
  [/(packet|peer|plan|notes):0 flips/, 'a leap, or a spin in a chair, with the hands behind it: quick, and round it'],
  [/(staff:[03]|family:2) into .*#0 hand r/, 'on its way to the blind, behind him: not to be seen'],
  [/(family:0|recorded:3) into/, 'against the front of them'],
];
const STORY = ['moment', 'beside', 'offer', 'onfilm', 'desk', 'notes', 'peer', 'plan', 'together', 'packet', 'wider', 'teach', 'units', 'fork', 'yours'];
const ASK = ['recorded', 'firstlook', 'room', 'staff', 'family', 'kept', 'shown', 'changed'];
const said = args.filter((a) => !a.startsWith('--'));
const todo = (said.length ? said : [...STORY, ...ASK.flatMap((n) => [0, 1, 2, 3].map((u) => `${n}:${u}`))]).map((s) => { const [name, unit = 0] = s.split(':'); return { name, unit: Number(unit) }; });
const names = [...STORY, ...ASK];

const { outputFiles } = await build({
  stdin: {
    contents: `import { makeStage } from './travelling/film/stage.js';
      import { LINE } from './travelling/film/outline.js'; LINE.wide = 0; // (it is about who is there, not about their line)
      import * as THREE from 'three';
      import { HEAD, PALM } from './travelling/film/kit.js';
      import { STAGE, shapeStage } from './travelling/world.js';
      import { arrange } from './travelling/captions.js';
      ${names.map((n, i) => `import s${i} from './travelling/film/scenes/${n}.js';`).join('\n')}
      const titled = (name, make) => (o) => { const s = make(o); s.group.userData.scene = name; return s; };
      const scenes = { ${names.map((n, i) => `${JSON.stringify(n)}: titled(${JSON.stringify(n)}, s${i})`).join(', ')} };
      window.follow = ({ name, unit, lasts, least }) => {
        const FPS = 40; const SPAN = 5; let whole = true; let t = 0; let k = 0; const found = {}; const track = new Map(); const near_ = new Map();
        const tell = (kind, who, much) => (found[kind + '|' + who] ??= []).push([t, much]);
        const stage = makeStage(document.createElement('canvas'), { [name]: scenes[name] }, { shadows: 64 });
        const [p, q, dir] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]; const ray = new THREE.Raycaster();
        const size = (o) => { const e = o.matrixWorld.elements; return Math.hypot(e[4], e[5], e[6]); };
        const title = (o) => { const path = []; let x = o; while (x && !x.isScene) { if (x.userData.scene) { path.unshift(x.userData.scene); break; } path.unshift((x.name ? x.name + ' ' : '') + '#' + (x.parent ? x.parent.children.indexOf(x) : 0)); x = x.parent; } return path.join(' '); };
        const roomy = new WeakMap();
        const room = (g) => { if (!g || g.isScene || g.userData.scene) return true; if (!roomy.has(g)) { let any = false; if (g.name !== 'person') g.traverse((x) => (any ||= x !== g && x.name === 'person')); roomy.set(g, any); } return roomy.get(g); };
        const seen = (m) => m.isMesh && !m.isInstancedMesh && m.geometry.attributes.position && !m.material.isShadowMaterial && !(m.material.transparent && m.material.opacity < 0.4);
        const { renderer } = stage; renderer.setRenderTarget = () => {};
        renderer.render = (scene, camera) => { // (80: the stage's own camera, not those that are in a scene)
          if (!camera?.isPerspectiveCamera || camera.far !== 80 || !scene.children.some((o) => o.isMesh && o.material?.isShadowMaterial) || renderer.covered) return;
          scene.updateMatrixWorld(); if (!camera.parent) camera.updateMatrixWorld();
          const people = []; const things = new Map();
          const walk = (o, who) => {
            if (!o.visible || o.name.startsWith('passer')) return;
            if (o.name === 'person') { if (size(o) > 0.3) people.push(o); return; }
            if (seen(o) && size(o) > 0.05) { let x = o; while (!room(x.parent)) x = x.parent; if (!things.has(x)) things.set(x, []); things.get(x).push(o); }
            o.children.forEach((x) => walk(x, who));
          };
          scene.children.forEach((o) => walk(o));
          const hands = people.flatMap((g) => ['hand l', 'hand r'].map((n) => { const h = g.getObjectByName(n); return { g, h, at: new THREE.Vector3().setFromMatrixPosition(h.matrixWorld), r: PALM * size(h) }; }));
          const inside = (v) => { p.copy(v).project(camera); return Math.abs(p.x) < 1 && Math.abs(p.y) < 1 && p.z < 1; };
          // Their own head, and their own body.
          for (const { g, h, at } of hands) {
            const head = g.getObjectByName('head'); const { body } = g.parts ?? {}; if (!head || !body || !inside(at)) continue;
            const v = h.position.clone().sub(head.position); const d = v.length(); v.normalize();
            const was = near_.get(h); near_.set(h, { t, v, d });
            if (was && t - was.t < 1.5 / FPS && Math.min(d, was.d) < (HEAD.r + PALM) * 1.25) { const turn = (Math.acos(Math.min(1, Math.max(-1, v.dot(was.v)))) * 180) / Math.PI; if (turn > 65) tell('flips', title(g) + ' ' + h.name, turn); }
            const points = body.geometry.parameters.points; if (!points || !whole) continue;
            p.copy(at).applyMatrix4(body.matrixWorld.clone().invert());
            const i = points.findIndex((o, n) => n && (points[n - 1].y - p.y) * (o.y - p.y) <= 0 && Math.max(o.x, points[n - 1].x) > 0.1); if (i < 1) continue;
            const deep = Math.max(points[i].x, points[i - 1].x) - Math.hypot(p.x, p.z); if (deep > 0.03) tell('into', title(g) + ' ' + h.name, deep);
          }
          if (!whole) return; // (the rest ten times a second)
          const boxes = [];
          things.forEach((meshes, o) => {
            const list = meshes.map((m) => { m.geometry.boundingBox || m.geometry.computeBoundingBox(); return m; });
            boxes.push({ o, meshes: list, at: new THREE.Vector3().setFromMatrixPosition(o.matrixWorld) });
          });
          /** How far a point is from a thing: to the boxes of its parts, each in its own measure. */
          const off = (meshes, at) => { let best = 9; for (const m of meshes) { const e = m.matrixWorld.elements; p.copy(at).applyMatrix4(m.matrixWorld.clone().invert()); m.geometry.boundingBox.clampPoint(p, q); p.sub(q); best = Math.min(best, Math.hypot(p.x * Math.hypot(e[0], e[1], e[2]), p.y * Math.hypot(e[4], e[5], e[6]), p.z * Math.hypot(e[8], e[9], e[10]))); } return best; };
          const here = new Map(); [...hands.map((h) => [h.h, h.at]), ...boxes.map((b) => [b.o, b.at])].forEach(([o, at]) => { const was = track.get(o)?.was ?? []; here.set(o, { was: [...was.slice(-SPAN), { k, at }] }); });
          track.clear(); here.forEach((v, o) => track.set(o, v));
          const ago = (o) => { const was = here.get(o).was; return was.length > SPAN && was[0].k === k - SPAN ? was[0].at : null; };
          for (const b of boxes) {
            const from = ago(b.o); if (!from || !inside(b.at)) continue;
            const went = b.at.clone().sub(from); if (went.length() < 0.15) continue;
            // (Three things and more that go the same way: that is the place itself, as they come in.)
            if (boxes.filter((o) => { const was = ago(o.o); return was && o.at.clone().sub(was).sub(went).length() < 0.1 * went.length(); }).length > 2) continue;
            const along = hands.filter((h) => { const was = ago(h.h); return was && h.at.clone().sub(was).sub(went).length() < 0.12 * went.length() && h.at.distanceTo(b.at) < 1.6; });
            if (!along.length) continue;
            const near = Math.min(...hands.map((h) => off(b.meshes, h.at) - h.r));
            if (near > least) tell('floats', title(b.o), near);
          }
          if (k % 3 === 0) for (const g of people) { // (three times a second: it is about seconds)
            const head = g.getObjectByName('head'); const s = size(g);
            const c = new THREE.Vector3().setFromMatrixPosition(head.matrixWorld); if (!inside(c)) continue;
            dir.set(0, 0, 1).transformDirection(head.matrixWorld); const eye = new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld);
            if (dir.dot(eye.clone().sub(c).normalize()) < 0.15) continue;
            const right = new THREE.Vector3(1, 0, 0).transformDirection(head.matrixWorld); const r = HEAD.r * s;
            const close = boxes.filter((b) => off(b.meshes, c) < 1.1 * s).flatMap((b) => b.meshes.filter((m) => !m.material.isShaderMaterial).map((m) => [m, b.o]));
            if (!close.length) continue;
            let hid = 0; let by = null;
            for (const [x, y] of [[0, 0], [-0.4, 0], [0.4, 0], [0, -0.45], [0, 0.35], [-0.3, -0.35], [0.3, -0.35]]) {
              const at = c.clone().addScaledVector(dir, r * 0.85).addScaledVector(right, x * r); at.y += y * r;
              const far = at.distanceTo(eye); ray.set(eye, at.clone().sub(eye).normalize()); ray.near = 0.1; ray.far = far - 0.02;
              const hit = close.find(([m]) => ray.intersectObject(m, false).length); if (hit) { hid += 1; by = hit[1]; }
            }
            if (hid >= 4) tell('covers', title(by) + ' × ' + title(g), hid / 7);
          }
        };
        stage.size(STAGE.w, STAGE.h, shapeStage(1440, 900), arrange(name, unit).film); stage.go(name, unit, 0, 'start');
        for (let n = 0; n < lasts * FPS; n += 1) { t = n / FPS; whole = n % 4 === 0; k = Math.floor(n / 4); stage.draw(t); }
        stage.dispose?.(); return found;
      };`,
    resolveDir: site,
  },
  bundle: true, write: false, format: 'iife', target: 'es2022', define: { 'import.meta.env.BASE_URL': '"/"' },
});
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const lines = [];
let judged = 0;
const began = Date.now();
await Promise.all(Array.from({ length: Math.min(todo.length, Math.max(1, os.cpus().length - 1)) }, async () => {
  while (todo.length) {
    const job = todo.shift(); const page = await browser.newPage();
    page.on('pageerror', (e) => lines.push([job.name, `ERR ${e.message}`]));
    await page.setContent('<body></body>'); await page.addScriptTag({ content: outputFiles[0].text });
    const found = await page.evaluate((o) => window.follow(o), { ...job, lasts, least }); await page.close();
    for (const [key, at] of Object.entries(found)) {
      const [kind, who] = key.split('|');
      const long = (at.length / 10) * (kind === 'covers' ? 3 : 1); if (long < ({ covers: 2, flips: 0, into: 0.15 }[kind] ?? 0.3)) continue;
      const why = MEANT.find(([re]) => re.test(`${job.name}:${job.unit} ${kind} ${who}`));
      if (why) judged += 1; if (why && !all) continue;
      lines.push([`${job.name}:${job.unit}`, `${why ? '·' : '✗'} ${kind}  ${`${job.name}:${job.unit}`.padEnd(12)} ${who.padEnd(46)} ${long.toFixed(1)} s, from ${at[0][0].toFixed(1)}  most ${Math.max(...at.map((x) => x[1])).toFixed(2)} at ${at.reduce((a, b) => (b[1] > a[1] ? b : a))[0].toFixed(1)}${why ? `  (${why[1]})` : ''}`]);
    }
  }
}));
await browser.close();
lines.sort((a, b) => a[0].localeCompare(b[0])).forEach(([, l]) => console.log(l));
const wrong = lines.filter(([, l]) => !l.startsWith('·')).length;
console.log(`[travelling-hands] ${Math.round((Date.now() - began) / 1000)} s: ${wrong ? `${wrong} things` : 'all of it is in a hand, and out of their faces'}${judged ? ` (${judged} judged)` : ''}`);
process.exit(wrong ? 1 : 0);
