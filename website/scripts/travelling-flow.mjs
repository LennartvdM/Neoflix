/**
 * travelling-flow.mjs — the whole visit, logged. The owner, 2026-12-24: "How
 * about you use animation loggers that check the flows so you don't just have
 * to rely on storyboards and keyframes. Such loggers could track intersections."
 *
 *   node website/scripts/travelling-flow.mjs [story] [ask] [back] [units] [here]      parts of the visit; none: all of it
 *   node website/scripts/travelling-flow.mjs <scene[:unit]>[@seconds[!]] …     or a way of your own (as film-strip.mjs takes it; `shown:0=`: opened by its address)
 *        [--as desk,tablet,phone] [--from 0] [--for 30] [--deep 0.1] [--shots dir] [--only through,pops,bare] [--all]
 *
 * It plays the film without drawing any, 15 pictures a second, in the very
 * frame the page gives it in such a window (captions.js), and looks at everything in it
 * that is in the picture, whether it has a name or not:
 *
 *   through   somebody, or the recording, goes through something solid: a wall, a door, a cabinet, a board, somebody
 *             (ground they share while the one moves past the other; who sits on a chair does not go through it)
 *   into      one thing is in another: a cable in a table, a lamp in a cupboard (the owner, the same day, of the tube that went
 *             through the table and the child: "I don't trust your intersect logger". It had only looked at people and the recording)
 *   pops      something that is there all at once, or gone all at once, in the middle of the picture
 *   bare      a recording that does not reach the edge of its screen
 *
 * Every line has the second, and what to photograph it with. `--shots`: does so (four pictures round each).
 * travelling-motion.mjs says how things move; this says what they meet.
 * Fails (exit 1) if there is anything but what `MEANT` lists, each with its reason and its size (`--all` shows those).
 */
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import { promisify } from 'node:util';
import os from 'node:os';

const { chromium } = createRequire(import.meta.url)('playwright');
const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name, other) => {
  const i = args.indexOf(`--${name}`);
  return i < 0 ? other : args.splice(i, 2)[1];
};
const WINDOWS = { desk: [1440, 900], tablet: [820, 1100], phone: [384, 832] };
const shapes = opt('as', 'desk,phone').split(',');
const [from, lasts, deep, shots] = [Number(opt('from', 0)), Number(opt('for', 30)), Number(opt('deep', 0.1)), opt('shots')];
const only = opt('only', '').split(',').filter(Boolean);

/** What is meant or judged, and why: [who, the reason, how large it was then]. Larger than that: it is reported again. */
const MEANT = [
  [/wider person/, 'they hop on a stool, lie in a bed, are lifted'],
  [/together person #0\.7 × together #3|plan person #7\.0 × (together #8|peer #5)/, 'up, and down on their own stool or chair'],
  [/cloud/, 'what is said is swallowed by who hears it'],
  [/offer #1/, 'the camera is taken out of its box'],
  [/× wider #4\.0/, 'the ribbon round the packet'],
  [/recording # × kept person/, 'its edge is dusted', 0.07],
  [/recording # × kept #(2|16|20|21)$/, 'a loose leaf of the calendar, or the duster, brushes past it', 0.06],
  [/recording # × onfilm person/, 'his hands are on it, and it is before his face', 0.09],
  [/recorded picture/, 'the collage takes turns'],
  [/moment:0 moment (cable )?#[01] is there/, 'the visit opens: they grow'],
  [/moment:0 \(back\) moment cable #1 is there/, 'the cable: it grows out of the monitor (how far is in its shader, not to be measured here)', 0.19],
  // Looked at, 2026-12-24, on photographs: nothing of it is to be seen in the window.
  [/recorded:\d( \((back|here)\))? (building recording #|recorded #10|firstlook #1) is/, 'one dissolves into the other, or the collage lies over it', 0.45],
  [/firstlook #1 is/, 'the cover over the picture: it is clear by then', 0.32],
  [/room #[03] is/, 'the steps come up behind who sits there already', 0.37],
  [/room #[1567] is/, 'behind who sits there, or the picture; or at the very edge', 0.11],
  [/shown #3 is/, 'the second screen, beside the window on a phone', 0.25],
  [/shown #13 is/, 'behind the picture', 0.08],
  [/recorded person #0\.17 × recorded #0/, 'behind who stands at the table', 0.25],
  [/changed person #1\.8 × changed #1|teach person #8 × wider #[23]/, 'at the very edge of the window, on their way out', 0.27],
  [/recording # × (shown person #(6|0\.1\.1)|building passer bed #0\.28|room #6)/, 'its edge brushes past, deep in the room', 0.06],
  [/kept #8 is there/, 'it takes the place of the one in the drawer', 0.08],
  [/kept #[567] is|kept #(1[59]|22) is|beside #0 is gone|family #11 is gone/, 'behind something else, or no larger than a dot', 0.09],
  [/packet #0 is gone|wider #5 is there/, 'gone small by then; or beside the window', 0.23],
  // Looked at once more with everybody's heads as large as they are now (round 147).
  [/shown:2 → kept:2 \(back\) .*shown (person|building).*recording|kept:2 \(back\) .*shown person.*recording/, 'it is brought along behind them, in a tenth of a second', 0.36],
  [/shown person #6 is there/, 'half behind the picture', 0.03],
  [/moment person #0\.7 × moment #0\.1/, 'grown together with the table, coming back', 0.2],
  [/packet person #1\.[57] × packet (person )?#0/, 'a copy is handed over: from hand to hand', 0.18],
  [/staff person #14\.0 × staff #12/, 'the camera goes on his forehead', 0.27],
  [/staff person #(14\.0|0) × staff #1[12]|family person #0 × family #9/, 'the clipboard, held close', 0.19],
  [/together #[45] is|teach #10 is|teach person #\d is there|offer #4 is there/, 'behind the table; or at the very edge of the window', 0.04],
];

const WALLS = '(building #0\\.[0-9]+(\\.[0-9]+)?|(peer|desk|plan) #[05]\\.[0-6])';
MEANT.push(
  // One thing in another. (Looked at on photographs, 2026-12-24.)
  [new RegExp(`${WALLS} × ${WALLS}$`), 'one length of wall runs on into the next, a window into its frame; behind the haze it is one wall'],
  [/room #0 × room #7/, 'the hall sinks, and is under the floor by then', 0.1],
  [/kept #16 × kept #19/, 'the duster goes over the calendar', 0.17],
  [/packet #(0\.4|1\.4) × packet #(0\.5|1\.5)/, 'the case: its lid, and who sits on it to get it shut', 0.16],
);

const STORY = ['moment', 'beside', 'offer', 'rounds', 'onfilm', 'desk', 'notes', 'peer', 'plan', 'together', 'packet', 'wider', 'teach', 'units', 'fork'];
const ASK = ['recorded', 'firstlook', 'room', 'staff', 'family', 'kept', 'shown', 'changed'];
/** The ways: each a row of places, `stay` seconds apart. In pieces, so that they can be played side by side. */
const row = (names, stay, end = '') => ({ plan: names.map((n, i) => ({ name: n.split(':')[0], unit: Number(n.split(':')[1] ?? 0), at: i * stay, end: i && end ? 'end' : 'start' })), from: 0, lasts: names.length * stay });
const pieces = (names, n) => Array.from({ length: Math.ceil((names.length - 1) / n) }, (_, i) => names.slice(i * n, i * n + n + 1));
const PARTS = {
  story: () => pieces([...STORY, 'recorded'], 4).map((p) => row(p, 18)),
  ask: () => [0, 1, 2, 3].flatMap((u) => pieces([...ASK, 'yours'].map((n) => `${n}:${u}`), 4).map((p) => row(p, 18))),
  back: () => [...[0, 1, 2, 3].map((u) => row([...ASK].reverse().map((n) => `${n}:${u}`), 7, 'end')), ...pieces(['recorded', ...[...STORY].reverse()], 7).map((p) => row(p, 7, 'end'))],
  // Opened by its own address: nobody comes from anywhere, it is on already.
  here: () => [...ASK, 'yours'].flatMap((n) => [0, 1, 2, 3].filter((u) => n !== 'yours' || !u).map((unit) => ({ plan: [{ name: n, unit, at: 0, end: 'here' }], from: 0, lasts: 16 }))),
  units: () => ASK.map((n) => row([0, 1, 2, 3, 0, 2, 1, 3, 0].map((u) => `${n}:${u}`), 9)),
};
const said = args.filter((a) => !a.startsWith('--'));
const own = said.filter((a) => !PARTS[a]);
const jobs = own.length
  ? [{ plan: own.map((s) => { const [what, sec = '0'] = s.replace(/[!=]$/, '').split('@'); const [name, unit = '0'] = what.split(':'); return { name, unit: Number(unit), at: Number(sec), end: s.endsWith('!') ? 'end' : s.endsWith('=') ? 'here' : 'start' }; }), from, lasts }]
  : (said.length ? said : Object.keys(PARTS)).flatMap((p) => PARTS[p]());
const names = [...STORY, ...ASK, 'yours'];

const { outputFiles } = await build({
  stdin: {
    contents: `import { makeStage } from './travelling/film/stage.js';
      import { LINE } from './travelling/film/outline.js'; LINE.wide = 0; // (it is about who is there, not about their line)
      import * as THREE from 'three';
      import { BOX, SCREEN_DEEP } from './travelling/film/hero.js';
      import { STAGE, shapeStage } from './travelling/world.js';
      import { arrange } from './travelling/captions.js';
      ${names.map((n, i) => `import s${i} from './travelling/film/scenes/${n}.js';`).join('\n')}
      const titled = (name, make) => (o) => { const s = make(o); s.group.userData.scene = name; return s; };
      const scenes = { ${names.map((n, i) => `${JSON.stringify(n)}: titled(${JSON.stringify(n)}, s${i})`).join(', ')} };
      window.follow = ({ plan, from, lasts, deep, meets, window: [W, H] }) => {
        const FPS = 15; const found = {}; let t = 0; let on = false; let k = 0;
        const scale = shapeStage(W, H);
        const stage = makeStage(document.createElement('canvas'), scenes, { shadows: 64 });
        const seen = { looks: 0, things: new Set() };
        const tell = (kind, who, much, where) => (found[kind + '|' + who] ??= []).push([t, much, where]);
        const [a, b, c, p, q, ab, ac, bc, near] = Array.from({ length: 9 }, () => new THREE.Vector3());
        const [inv, box] = [new THREE.Matrix4(), new THREE.Box3()]; const tri = new THREE.Triangle();
        const size = (o) => { const e = o.matrixWorld.elements; return Math.hypot(e[4], e[5], e[6]); };
        // ── what things are called ──
        const titles = new WeakMap();
        const title = (o) => {
          if (titles.has(o)) return titles.get(o);
          const path = []; let x = o; let named = '';
          while (x && !x.isScene) {
            if (x.userData.scene) { path.unshift(x.userData.scene); break; }
            if (x.name && !named) named = x.name;
            path.unshift(x.parent ? x.parent.children.indexOf(x) : 0); x = x.parent;
          }
          const s = (typeof path[0] === 'string' ? path[0] : 'building') + (named ? ' ' + named : '') + ' #' + path.slice(1).join('.');
          titles.set(o, s); return s;
        };
        // ── what is solid: its triangles, in its own measure ──
        const shape = (m) => { const g = m.geometry; const v = g.attributes.position.version; if (g.userData.of !== v) { g.userData.of = v; g.userData.flat = g.userData.dots = null; } return (g.userData.flat ??= (() => {
          const at = m.geometry.attributes.position; const ix = m.geometry.index; const n = ix ? ix.count : at.count; const out = new Float32Array(n * 3);
          for (let i = 0; i < n; i += 1) { const j = ix ? ix.getX(i) : i; out[i * 3] = at.getX(j); out[i * 3 + 1] = at.getY(j); out[i * 3 + 2] = at.getZ(j); }
          m.geometry.computeBoundingBox(); m.geometry.computeBoundingSphere(); return out;
        })()); };
        const cable = (m) => m.parent?.name === 'cable' && m === m.parent.children[0]; // (drawn by a shader of its own, and as solid as the rest)
        const solid = (m) => cable(m) || m.isMesh && !m.isInstancedMesh && !m.isSkinnedMesh && m.geometry.attributes.position && !m.material.isShaderMaterial && !m.material.isShadowMaterial && !(m.material.transparent && m.material.opacity < 0.9) && m.name !== 'hand l' && m.name !== 'hand r';
        /** How deep a ball is in a mesh. */
        const depth = (m, [x, y, z, r]) => {
          const flat = shape(m); if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const e = m.matrixWorld.elements;
          const s = [Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])]; const big = Math.max(...s);
          if (big < 0.02) return 0;
          const ball = m.geometry.boundingSphere; q.copy(ball.center).applyMatrix4(m.matrixWorld);
          if (Math.hypot(q.x - x, q.y - y, q.z - z) > r + ball.radius * big) return 0;
          inv.copy(m.matrixWorld).invert(); p.set(x, y, z).applyMatrix4(inv);
          const bb = m.geometry.boundingBox; const [rx, ry, rz] = s.map((n) => r / Math.max(n, 1e-4));
          if (p.x + rx < bb.min.x || p.x - rx > bb.max.x || p.y + ry < bb.min.y || p.y - ry > bb.max.y || p.z + rz < bb.min.z || p.z - rz > bb.max.z) return 0;
          let best = r;
          for (let i = 0; i < flat.length; i += 9) {
            if (Math.min(flat[i], flat[i + 3], flat[i + 6]) > p.x + rx || Math.max(flat[i], flat[i + 3], flat[i + 6]) < p.x - rx) continue;
            if (Math.min(flat[i + 1], flat[i + 4], flat[i + 7]) > p.y + ry || Math.max(flat[i + 1], flat[i + 4], flat[i + 7]) < p.y - ry) continue;
            if (Math.min(flat[i + 2], flat[i + 5], flat[i + 8]) > p.z + rz || Math.max(flat[i + 2], flat[i + 5], flat[i + 8]) < p.z - rz) continue;
            tri.a.fromArray(flat, i); tri.b.fromArray(flat, i + 3); tri.c.fromArray(flat, i + 6);
            tri.closestPointToPoint(p, near); near.sub(p);
            best = Math.min(best, Math.hypot(near.x * s[0], near.y * s[1], near.z * s[2]));
          }
          return r - best;
        };
        // ── things: one in another ──
        /** Points all over it, evenly; of a cable those in the middle of it, but for its two ends: those are held. */
        const dots = (m) => { const flat = shape(m); return (m.geometry.userData.dots ??= (() => {
          const out = [];
          if (cable(m)) { const at = m.geometry.attributes.position; const row = 11; const n = at.count / row; for (let i = 4; i < n - 4; i += 1) { a.set(0, 0, 0); for (let j = 0; j < 10; j += 1) a.add(b.fromBufferAttribute(at, i * row + j)); a.divideScalar(10); out.push(a.x, a.y, a.z); } return out; }
          const areas = []; let all = 0;
          for (let i = 0; i < flat.length; i += 9) { a.fromArray(flat, i); b.fromArray(flat, i + 3).sub(a); c.fromArray(flat, i + 6).sub(a); all += b.cross(c).length(); areas.push(all); }
          let i = 0;
          for (let n = 0; n < 160; n += 1) { const want = ((n + 0.5) / 160) * all; while (areas[i] < want) i += 1; let [u, v] = [(n * 0.618) % 1, (n * 0.414) % 1]; if (u + v > 1) [u, v] = [1 - u, 1 - v]; for (let d = 0; d < 3; d += 1) out.push(flat[i * 9 + d] * (1 - u - v) + flat[i * 9 + 3 + d] * u + flat[i * 9 + 6 + d] * v); }
          return out;
        })()); };
        /** Is a point in it: how much of what is round that point is this mesh (all of it: 1), also when it has a hole somewhere. */
        const holds = (flat, p) => { let w = 0; for (let i = 0; i < flat.length; i += 9) { a.fromArray(flat, i).sub(p); b.fromArray(flat, i + 3).sub(p); c.fromArray(flat, i + 6).sub(p); const [x, y, z] = [a.length(), b.length(), c.length()]; w += Math.atan2(a.dot(ab.crossVectors(b, c)), x * y * z + a.dot(b) * z + b.dot(c) * x + c.dot(a) * y); } return Math.abs(w) / (2 * Math.PI); };
        const rel = new THREE.Matrix4(); const known = new Map();
        /** How far m is into o, in the world: the deepest of its points. */
        const into = (m, o) => {
          const [mine, flat] = [dots(m), shape(o)]; inv.copy(o.matrixWorld).invert(); rel.multiplyMatrices(inv, m.matrixWorld);
          const key = m.id + ' ' + o.id; const is = [...rel.elements.map((x) => Math.round(x * 250)), m.geometry.attributes.position.version, o.geometry.attributes.position.version].join();
          const was = known.get(key); if (was?.is === is) return was; // (as it stood)
          const bb = o.geometry.boundingBox; const s = size(o); const it = { is, much: 0, at: null, n: 0 };
          for (let i = 0; i < mine.length; i += 3) {
            p.fromArray(mine, i).applyMatrix4(rel); if (!bb.containsPoint(p) || holds(flat, p) < 0.6) continue;
            it.n += 1; let best = 9;
            for (let j = 0; j < flat.length; j += 9) { tri.a.fromArray(flat, j); tri.b.fromArray(flat, j + 3); tri.c.fromArray(flat, j + 6); tri.closestPointToPoint(p, near); best = Math.min(best, near.distanceTo(p)); }
            if (best * s > it.much) { it.much = best * s; it.at = p.clone().applyMatrix4(o.matrixWorld); }
          }
          known.set(key, it); return it;
        };
        /** What holds several things: a scene, a building, anything with people in it. A thing is what hangs in one of those. */
        const roomy = new WeakMap();
        const room = (g) => { if (!g || g.isScene || g.userData.scene) return true; if (!roomy.has(g)) { let any = false; if (g.name !== 'person' && !g.name.startsWith('passer')) g.traverse((x) => (any ||= x !== g && (x.name === 'person' || x.name.startsWith('passer')))); roomy.set(g, any); } return roomy.get(g); };
        const thing = (m) => { let x = m; while (!room(x.parent)) x = x.parent; return x; };
        const own = (o) => { for (let x = o; x; x = x.parent) if (x.name === 'its own') return true; return false; };
        // ── who moves: a few balls each ──
        const PERSON = [[0, 0.2, 0, 0.24], [0, 0.4, 0, 0.18], [0, 0.909, 0, 0.4]]; // (HEAD, in kit.js)
        const PANEL = []; for (let i = -4; i <= 4; i += 1) for (let j = -2; j <= 2; j += 1) PANEL.push([(i / 4) * (BOX.w / 2 - 0.06), (j / 2) * (BOX.h / 2 - 0.06), (BOX.d / 2) * (1 - SCREEN_DEEP), 0.06]);
        const balls = (o, list) => { const s = size(o); return list.map(([x, y, z, r]) => { p.set(x, y, z).applyMatrix4(o.matrixWorld); return [p.x, p.y, p.z, r * s]; }); };
        const past = new Map(); // of each pair: how they stood a moment ago
        const there = new Map(); // of each thing: how much of the picture it took
        const { renderer } = stage;
        renderer.setRenderTarget = () => {};
        renderer.render = (scene, camera) => {
          if (!on || !camera?.isPerspectiveCamera || !scene.children.some((o) => o.isMesh && o.material?.isShadowMaterial)) return;
          scene.updateMatrixWorld(); if (!camera.parent) camera.updateMatrixWorld();
          seen.looks += 1;
          const inside = (v, far = 1.02) => { q.copy(v).project(camera); return Math.abs(q.x) < far && Math.abs(q.y) < far && q.z < 1; };
          const movers = []; const solids = []; const things = [];
          const walk = (o, owner, lit) => {
            if (!o.visible) return;
            let mine = owner; const alpha = o.isMesh && o.material.transparent && 'opacity' in o.material ? o.material.opacity : 1;
            if (o.name === 'person') { mine = o; movers.push({ o, is: 'person', on: owner }); }
            else if (o.name === 'recording') { mine = o; if (o.getObjectByName('box').visible) movers.push({ o, is: 'recording', on: null }); }
            else if (o.name.startsWith('passer')) mine = o;
            if (solid(o) && size(o) > 0.02) solids.push({ m: o, of: mine });
            // The recording: does it reach the edge of its screen?
            const u = o.isMesh && o.material.uniforms;
            if (u?.halfOf && u.melt && u.melt.value < 0.5 && u.all.value < 0.5 && o.scale.x > 0.01) {
              const [m, h] = [u.mid.value, u.halfOf.value]; const short = Math.max(h.x - m.x, m.x + h.x - 1, h.y - m.y, m.y + h.y - 1) / Math.min(h.x, h.y);
              if (short > 0.01) tell('bare', title(o), short, '');
            }
            o.children.forEach((x) => walk(x, mine, lit));
          };
          scene.children.forEach((o) => walk(o, null, 1));
          if (!renderer.covered) {
            const all = (meets ? movers : []).filter((m) => size(m.o) > 0.3).map((m) => ({ ...m, balls: balls(m.o, m.is === 'person' ? PERSON : PANEL) })).filter((m) => m.balls.some((d) => inside(a.set(d[0], d[1], d[2]))));
            all.forEach((m) => {
              seen.things.add(m.o);
              for (const { m: mesh, of } of solids) {
                if (of === m.o || mesh.parent?.name === 'its own' || own(mesh) || (m.on && of === m.on) || (of?.name === 'person' && m.is === 'person' && m.on && m.on === of.parent)) continue;
                if (of?.name === 'person' && m.is === 'person' && m.o.id > of.id) continue; // (once each)
                let most = 0; for (const d of m.balls) { if (d[1] - d[3] < -0.5) continue; if (inside(a.set(d[0], d[1], d[2]))) most = Math.max(most, depth(mesh, d)); }
                const limit = m.is === 'recording' ? 0.025 : deep;
                if (most < limit) continue;
                // Past each other, or only at rest against each other?
                const key = m.o.id + ' ' + mesh.id; a.setFromMatrixPosition(m.o.matrixWorld); b.copy(mesh.geometry.boundingSphere.center).applyMatrix4(mesh.matrixWorld); c.subVectors(a, b);
                const was = past.get(key); past.set(key, { t, x: c.x, y: c.y, z: c.z, since: was && t - was.t < 0.2 ? was.since + Math.hypot(c.x - was.x, c.y - was.y, c.z - was.z) : 0 });
                const gone = past.get(key).since;
                if (was && t - was.t < 0.2 && gone > 0.12) tell('through', title(m.o) + ' × ' + title(of && of !== mesh ? of : mesh.parent?.isScene || mesh.parent?.userData.scene ? mesh : mesh.parent), most, [a.x, a.z].map((n) => n.toFixed(1)).join(','));
              }
            });
          }
          // ── one thing in another, three times a second ──
          if (meets && !renderer.covered && k % 5 === 0) {
            const those = solids.filter(({ m, of }) => of?.name !== 'person' && of?.name !== 'recording' && !own(m)).map(({ m }) => { shape(m); const ball = m.geometry.boundingSphere; const e = m.matrixWorld.elements; return { m, at: ball.center.clone().applyMatrix4(m.matrixWorld), r: ball.radius * Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])), is: thing(m) }; });
            const worst = new Map();
            those.forEach((x, i) => those.forEach((y, j) => {
              if (i === j || x.is === y.is || x.at.distanceTo(y.at) > x.r + y.r || (cable(y.m) && !cable(x.m))) return;
              const it = into(x.m, y.m); const much = cable(x.m) ? it.n * 0.05 : it.much; // (a cable is thin: how much of it, then)
              if (much < 0.09 || !inside(it.at)) return;
              const name = [title(x.is), title(y.is)].sort().join(' × ');
              if (much > (worst.get(name)?.much ?? 0)) worst.set(name, { much, at: it.at });
            }));
            worst.forEach(({ much, at }, name) => tell('into', name, much, at.toArray().map((n) => n.toFixed(1)).join(',')));
          }
          // ── what is there all at once ──
          const now = new Map();
          const area = (o) => {
            let [l, r, d, u, any] = [9, -9, 9, -9, 0];
            const go = (x, dim) => {
              if (!x.visible) return;
              const mat = x.isMesh ? x.material : null; const al = mat ? dim * (mat.uniforms?.melt ? 1 - mat.uniforms.melt.value : mat.transparent && 'opacity' in mat ? mat.opacity : 1) : dim;
              if (x.isMesh && x.material.clippingPlanes?.length && p.copy(box.setFromObject(x, false).max).y < 0.03) return; // (sunk into the floor)
              if (x.isMesh && !x.isInstancedMesh && x.material.depthTest !== false && x.geometry.attributes.position && al > 0.15) {
                x.geometry.boundingSphere || x.geometry.computeBoundingSphere();
                const ball = x.geometry.boundingSphere; const e = x.matrixWorld.elements; const s = Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]));
                p.copy(ball.center).applyMatrix4(x.matrixWorld).applyMatrix4(camera.matrixWorldInverse); const z = -p.z;
                if (z > 0.2 && s > 1e-3) { const rr = (ball.radius * s * 0.8) / z * camera.projectionMatrix.elements[5]; const rx = rr * camera.projectionMatrix.elements[0] / camera.projectionMatrix.elements[5]; p.applyMatrix4(camera.projectionMatrix); any = 1; l = Math.min(l, p.x - rx); r = Math.max(r, p.x + rx); d = Math.min(d, p.y - rr); u = Math.max(u, p.y + rr); }
              }
              x.children.forEach((y) => go(y, al));
            };
            go(o, 1);
            const edge = l < -0.98 || r > 0.98 || d < -0.98 || u > 0.98;
            return any ? { much: Math.max(0, Math.min(r, 1) - Math.max(l, -1)) * Math.max(0, Math.min(u, 1) - Math.max(d, -1)) / 4, edge, x: (l + r) / 2, y: (d + u) / 2 } : { much: 0, edge: false };
          };
          scene.children.forEach((g) => { if (g.isLight) return; if (g.userData.scene) g.children.forEach((o) => !o.isLight && now.set(o, g.visible && o.visible ? area(o) : { much: 0 })); else if (g.name === 'recording') now.set(g, area(g)); });
          const popped = [];
          if (!renderer.covered && there.when === k - 1) now.forEach((is, o) => {
            const was = there.get(o); if (!was) return;
            const [small, large] = [Math.min(is.much, was.much), Math.max(is.much, was.much)]; const big = is.much > was.much ? is : was;
            if (large > 0.02 && small < large * 0.12 && !big.edge) popped.push({ o, comes: is.much > was.much, large, x: big.x, y: big.y });
          });
          // (One takes the place of the other: that is not to be seen.)
          popped.forEach((d) => popped.some((f) => f.comes !== d.comes && Math.hypot(f.x - d.x, f.y - d.y) < 0.08 && Math.abs(f.large - d.large) < 0.35 * d.large) || tell('pops', title(d.o) + (d.comes ? ' is there' : ' is gone'), d.large, [d.x, d.y].map((n) => n.toFixed(1)).join(',')));
          there.clear(); if (!renderer.covered) { now.forEach((v, o) => there.set(o, v)); there.when = k; }
        };
        let next = 0;
        for (k = 0; k < (from + lasts) * FPS; k += 1) {
          t = k / FPS; on = t >= from && (next > 1 || plan[0].name === 'moment' || t > plan[0].at + 6 || plan.length === 1); // (nobody comes in on the first of a row like that)
          while (next < plan.length && plan[next].at <= t) {
            const { name, unit, end } = plan[next]; const { film } = arrange(name, unit);
            stage.size(STAGE.w, STAGE.h, scale, film); stage.go(name, unit, t, end); next += 1;
          }
          stage.draw(t);
        }
        stage.dispose?.();
        return { found, looks: seen.looks, things: seen.things.size };
      };`,
    resolveDir: site,
  },
  bundle: true, write: false, format: 'iife', target: 'es2022', define: { 'import.meta.env.BASE_URL': '"/"' },
});
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const todo = jobs.flatMap((job) => shapes.map((as) => ({ ...job, as })));
const lines = new Map();
let [looks, secs] = [0, 0];
const began = Date.now();
await Promise.all(Array.from({ length: Math.min(todo.length, Math.max(1, os.cpus().length - 1)) }, async () => {
  while (todo.length) {
    const job = todo.shift();
    const page = await browser.newPage();
    page.on('pageerror', (e) => console.log('ERR', e.message));
    await page.setContent('<body></body>');
    await page.addScriptTag({ content: outputFiles[0].text });
    const r = await page.evaluate((o) => window.follow(o), { ...job, deep, meets: job.as === shapes[0], window: WINDOWS[job.as] });
    await page.close();
    looks += r.looks;
    secs += job.lasts;
    for (const [key, at] of Object.entries(r.found)) {
      const [kind, who] = key.split('|');
      const times = [];
      for (const [t, much, where] of at) {
        const last = times.at(-1);
        if (last && t - last.to < 0.5) Object.assign(last, { to: t, much: Math.max(last.much, much) });
        else times.push({ from: t, to: t, much, where });
      }
      for (const s of times) {
        const i = job.plan.findLastIndex((p) => p.at <= s.from);
        const [a, b] = [job.plan[i - 1], job.plan[i]];
        const way = `${a ? `${a.name}:${a.unit} → ` : ''}${b.name}:${b.unit}${b.end === 'end' ? ' (back)' : b.end === 'here' ? ' (here)' : ''}`;
        const line = `${kind.padEnd(8)}${way.padEnd(34)} +${(s.from - b.at).toFixed(1)}–${(s.to - b.at).toFixed(1)} s  ${who}  ${s.much.toFixed(2)}${s.where ? ` at ${s.where}` : ''}`;
        const same = `${kind}|${way.replace(/:\d/g, '')}|${who}`; // (what goes wrong in every unit goes wrong once)
        const had = lines.get(same);
        if (had) { had.as.add(job.as); had.ways.add(way); if (s.much > had.much) Object.assign(had, { line, much: s.much }); } else lines.set(same, { kind, line, much: s.much, as: new Set([job.as]), ways: new Set([way]), shot: { plan: job.plan.slice(Math.max(0, i - 1), i + 1), t: (s.from + s.to) / 2 }, meant: false });
      }
    }
  }
}));
await browser.close();
for (const l of lines.values()) l.meant = MEANT.find(([who, , upTo = 9]) => who.test(l.line.replace(/\+[\d.–]+ s/, '').replace(/ {2}\d\.\d\d.*$/, '').replace(/\s+/g, ' ').trim()) && l.much <= upTo);
if (args.includes('--all')) [...lines.values()].filter((l) => l.meant).forEach((l) => console.log(`· ${l.line} (${l.meant[1]})`));
const all = [...lines.values()].filter((l) => !l.meant && (!only.length || only.includes(l.kind))).sort((a, b) => a.kind.localeCompare(b.kind) || b.much - a.much);
all.forEach((l, i) => console.log(`✗ ${String(i + 1).padStart(3)} ${l.line}  [${[...l.as].join(' ')}]${l.ways.size > 1 ? ` ×${l.ways.size}` : ''}`));
if (shots) { // the moment itself, and just before and after
  fs.mkdirSync(shots, { recursive: true });
  const left = all.map((l, i) => [l, i]);
  await Promise.all([0, 1, 2].map(async () => {
    while (left.length) {
      const [{ line, shot: { plan, t } }, i] = left.shift();
      const base = plan[0].at;
      const way = plan.map((p) => `${p.name}:${p.unit}@${p.at - base}${p.end === 'here' ? '=' : p.end === 'end' && p !== plan[0] ? '!' : ''}`);
      const at = [-0.3, -0.1, 0.1, 0.3].map((d) => Math.max(0, t - base + d).toFixed(2)).join(',');
      const out = resolve(shots, `${String(i + 1).padStart(3, '0')}-${line.split(' ')[0]}.png`);
      await promisify(execFile)('node', [resolve(site, 'scripts/film-strip.mjs'), out, ...way, '--at', at, '--cols', '4', '--size', '480x310']).catch((e) => console.log(`(no picture of ${i + 1}: ${e.message.slice(0, 80)})`));
    }
  }));
}
console.log(`[travelling-flow] ${looks} pictures of ${Math.round(secs)} s of film, as ${shapes.join(' and ')}, in ${Math.round((Date.now() - began) / 1000)} s: ${all.length ? `${all.length} things` : 'nothing goes through anything, pops, or is left bare'}`);
process.exit(all.length ? 1 : 0);
