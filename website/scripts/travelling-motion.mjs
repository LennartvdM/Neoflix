/**
 * travelling-motion.mjs — reads how the film MOVES, which no strip of
 * pictures tells (the owner, 2026-12-22: "the hand movements are a jittery
 * mess that you probably aren't catching from the screenshots alone. This is a
 * good moment to apply motion loggers").
 *
 *   node website/scripts/travelling-motion.mjs <scene[:unit]>[@seconds] … [--from 0] [--for 30] [--only glove,finger] [--plot out.png] [--log out.json]
 *
 *   node website/scripts/travelling-motion.mjs moment --from 60 --for 20      after a minute of standing there
 *   node website/scripts/travelling-motion.mjs desk peer@20 --from 20         the way from the one to the other
 *
 * It plays the film at 60 pictures a second without drawing any, and follows
 * everything that has a name (heads, hands, gloves, every fingertip, what they
 * hold), and both cameras. What the camera on the forehead records is followed
 * as it is seen: before that camera. Per track it says:
 *
 *   way        how far it goes in a second, on average; `still` the part of the time it does nothing
 *   snap       the sharpest change of speed (units/s²), and when. A hand that is put somewhere at once has thousands
 *   leaps      pictures in which it is suddenly somewhere else
 *   shakes     seconds in which it trembles: quick, small, to and fro (more than 3 a second), and how far
 *   again      after how many seconds it does the very same again, if it does
 *
 * Fails (exit 1) on leaps and on shakes; what means to shake (a "no" with a
 * finger) is slower than that, or a leap of what is listed in `MEANT`.
 */
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const { chromium } = createRequire(import.meta.url)('playwright');
const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name, other) => {
  const i = args.indexOf(`--${name}`);
  return i < 0 ? other : args.splice(i, 2)[1];
};
const [from, lasts] = [Number(opt('from', 0)), Number(opt('for', 30))];
const only = opt('only', '').split(',').filter(Boolean);
const [plot, log] = [opt('plot'), opt('log')];
const plan = args.map((s) => {
  const [what, sec = '0'] = s.replace(/!$/, '').split('@');
  const [name, unit = '0'] = what.split(':');
  return { name, unit: Number(unit), at: Number(sec), end: s.endsWith('!') ? 'end' : 'start' };
});
const names = [...new Set(plan.map((p) => p.name))];
const { outputFiles } = await build({
  stdin: {
    contents: `import { makeStage } from './travelling/film/stage.js';
      import { LINE } from './travelling/film/outline.js'; LINE.wide = 0; // (it is about who is there, not about their line)
      import * as THREE from 'three';
      ${names.map((n, i) => `import s${i} from './travelling/film/scenes/${n}.js';`).join('\n')}
      const stage = makeStage(document.createElement('canvas'), { ${names.map((n, i) => `${JSON.stringify(n)}: s${i}`).join(', ')} }, { shadows: 64 });
      stage.size(640, 400, 1);
      const FPS = 60;
      window.follow = (plan, from, lasts, only) => {
        const tracks = {}; const ids = new WeakMap(); const count = {};
        const [v, q, m, m2] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Matrix4(), new THREE.Matrix4()];
        let frame = -1; let target = null; const targets = [];
        const { renderer } = stage;
        renderer.setRenderTarget = (t) => { target = t; };
        const put = (key, x, y, z) => { (tracks[key] ??= {})[frame] = [x, y, z]; };
        renderer.render = (scene, camera) => {
          if (!camera?.isPerspectiveCamera) return; // (the line round things, drawn afterwards)
          scene.updateMatrixWorld(); if (!camera.parent) camera.updateMatrixWorld();
          if (frame < 0) return;
          const main = scene.children.includes(scene.children.find((o) => o.isMesh && o.material?.isShadowMaterial));
          if (main && renderer.covered) return; // there is only a recording to be seen: where the camera stands meanwhile is its own business
          let where = '';
          if (!main) { const into = renderer.into ?? target; if (!targets.includes(into)) targets.push(into); where = 'film ' + (targets.indexOf(into) + 1) + ' · '; m.copy(camera.matrixWorld).invert(); }
          const c = camera.matrixWorld.elements; // where it is, and where it looks, ten units on
          put(where + 'camera', c[12], c[13], c[14]); put(where + 'camera looks', c[12] - c[8] * 10, c[13] - c[9] * 10, c[14] - c[10] * 10);
          const walk = (o, up) => {
            if (!o.visible) return;
            let mine = up;
            if (o.name) {
              if (!ids.has(o)) { const n = up + o.name; count[n] = (count[n] || 0) + 1; ids.set(o, up ? o.name : o.name + ' ' + count[n]); }
              mine = up + ids.get(o) + ' · ';
              v.setFromMatrixPosition(o.matrixWorld); if (!main) v.applyMatrix4(m);
              // Only what can be seen: what is laid ready behind a wall may be put where it likes.
              const s = q.copy(v); if (main) s.applyMatrix4(m2.copy(camera.matrixWorld).invert()); const z = -s.z; s.applyMatrix4(camera.projectionMatrix);
              if (z > 0.1 && Math.abs(s.x) < 1.1 && Math.abs(s.y) < 1.15) put(where + up + ids.get(o), v.x, v.y, v.z);
            }
            o.children.forEach((c) => walk(c, mine));
          };
          scene.children.forEach((o) => walk(o, ''));
        };
        let next = 0;
        for (let i = 0; i < (from + lasts) * FPS; i += 1) {
          const t = i / FPS;
          while (next < plan.length && plan[next].at <= t) { stage.go(plan[next].name, plan[next].unit, t, plan[next].end); next += 1; }
          frame = t >= from ? i - Math.ceil(from * FPS) : -1;
          stage.draw(t);
        }
        const keep = Object.entries(tracks).filter(([k]) => !only.length || only.some((o) => k.includes(o)));
        return keep.map(([name, at]) => ({ name, at: Object.keys(at).map(Number), p: Object.values(at).map((q) => q.map((n) => Math.round(n * 1e5) / 1e5)) }));
      };`,
    resolveDir: site,
  },
  bundle: true, write: false, format: 'iife', target: 'es2022', define: { 'import.meta.env.BASE_URL': '"/"' },
});
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.log('ERR', e.message));
await page.setContent('<body></body>');
await page.addScriptTag({ content: outputFiles[0].text });
const tracks = await page.evaluate(([p, f, l, o]) => window.follow(p, f, l, o), [plan, from, lasts, only]);
await browser.close();
if (log) fs.writeFileSync(log, JSON.stringify(tracks));

/** What may shake: a "no", a drum, a tick. By name of the track, in the order of what is tested. */
/** Who may leap: a glove that is let go of snaps. (Shaking is never meant.) */
const MEANT = ['glove'];
const hyp = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export function read({ name, at, p }) {
  const step = at.length > 1 ? Math.max(1, Math.round((at.at(-1) - at[0]) / (at.length - 1))) : 1; // some are recorded every other picture
  const dt = step / 60;
  const v = p.slice(1).map((q, i) => (at[i + 1] - at[i] > step * 2 ? null : hyp(q, p[i]) / dt));
  const moves = v.filter((x) => x != null);
  let snap = [0, 0];
  const leaps = [];
  for (let i = 1; i < p.length - 2; i += 1) {
    if (v[i - 1] == null || v[i] == null || v[i + 1] == null) continue;
    const a = Math.hypot(...[0, 1, 2].map((d) => p[i + 1][d] - 2 * p[i][d] + p[i - 1][d])) / (dt * dt);
    if (a > snap[0]) snap = [a, at[i] / 60];
    if (at[i + 2] - at[i - 1] > step * 5) continue;
    if (v[i] * dt > 0.035 && v[i] > 3.2 * Math.max(v[i - 1], v[i + 1])) leaps.push(at[i] / 60);
  }
  // To and fro: what is left without the slow part of it.
  const half = Math.max(1, Math.round(0.17 / dt));
  const shakes = [];
  for (const d of [0, 1, 2]) {
    const rest = p.map((q, i) => {
      let [s, n] = [0, 0];
      for (let j = Math.max(0, i - half); j <= Math.min(p.length - 1, i + half); j += 1) { s += p[j][d]; n += 1; }
      return q[d] - s / n;
    });
    const w = Math.round(0.8 / dt);
    for (let i = 0; i + w < rest.length; i += Math.round(w / 2)) {
      const part = rest.slice(i, i + w);
      const far = Math.sqrt(part.reduce((a, b) => a + b * b, 0) / w);
      // (Only what really goes over to the other side: one quick move is no shaking.)
      let [side, over] = [0, 0];
      for (const x of part) if (Math.abs(x) > 0.7 * far && Math.sign(x) !== side) [side, over] = [Math.sign(x), over + 1];
      const turns = (over - 1) / 0.8 / 2;
      if (far > 0.006 && turns > 3) shakes.push({ t: at[i] / 60, far, turns });
    }
  }
  // The very same again?
  let again = null;
  const size = Math.sqrt(p.reduce((s, q) => s + [0, 1, 2].reduce((a, d) => a + (q[d] - p[0][d]) ** 2, 0), 0) / p.length);
  if (size > 0.03) for (let lag = Math.round(2 / dt); lag < p.length * 0.6; lag += 1) {
    let e = 0; let n = 0;
    for (let i = 0; i + lag < p.length; i += 5) { e += hyp(p[i], p[i + lag]) ** 2; n += 1; }
    e = Math.sqrt(e / n) / size;
    if (e < 0.12) { again = lag * dt; break; }
  }
  return { name, n: p.length, way: moves.reduce((a, b) => a + b, 0) / (moves.length || 1), still: moves.filter((x) => x < 0.02).length / (moves.length || 1), snap, leaps, shakes, again };
}
/** What is nowhere at all (NaN) is not seen, and so not missed: a whole class of hands, once. */
const nowhere = tracks.filter((t) => t.p.some((q) => q && !q.every(Number.isFinite))).map((t) => t.name);
if (nowhere.length) {
  console.log(`✗ nowhere (NaN): ${nowhere.join(', ')}`);
}
const all = tracks.filter((t) => t.p.length > 30).map(read);
const wide = Math.min(52, Math.max(...all.map((r) => r.name.length)));
const sec = (list) => [...new Set(list.map((t) => (from + t).toFixed(1)))].slice(0, 5).join(' ') + (list.length > 5 ? ' …' : '');
console.log(`${'track'.padEnd(wide)}   way  still   snap (at)        leaps, shakes, again`);
let wrong = 0;
for (const r of all.sort((a, b) => b.shakes.length + b.leaps.length * 3 - a.shakes.length - a.leaps.length * 3)) {
  const bad = r.shakes.length || (r.leaps.length && !MEANT.some((q) => r.name.includes(q)));
  wrong += bad ? 1 : 0;
  const far = Math.max(0, ...r.shakes.map((s) => s.far));
  console.log(`${r.name.slice(-wide).padEnd(wide)} ${r.way.toFixed(2).padStart(5)} ${String(Math.round(r.still * 100)).padStart(4)}% ${r.snap[0].toFixed(0).padStart(6)} (${(from + r.snap[1]).toFixed(1)})`.padEnd(wide + 32)
    + [r.leaps.length ? `✗ leaps ${r.leaps.length}: ${sec(r.leaps)}` : '', r.shakes.length ? `✗ shakes ${r.shakes.length}× up to ${far.toFixed(3)}, ${Math.max(...r.shakes.map((s) => s.turns)).toFixed(0)}/s: ${sec(r.shakes.map((s) => s.t))}` : '', r.again ? `again after ${r.again.toFixed(1)} s` : ''].filter(Boolean).join('   '));
}
console.log(`[travelling-motion] ${all.length} tracks, ${wrong ? `${wrong} that leap or shake` : 'all good'}`);
if (plot) {
  fs.writeFileSync(`${plot}.json`, JSON.stringify(tracks));
  execFileSync('python3', ['-I', '-c', `
import json,sys
from PIL import Image, ImageDraw
T=json.load(open(sys.argv[1]));W,H=1500,92
o=Image.new('RGB',(W,H*len(T)),'white');d=ImageDraw.Draw(o)
last=max(t['at'][-1] for t in T)
for n,t in enumerate(T):
    y0=n*H;d.line([(0,y0),(W,y0)],fill='#ccd')
    d.text((6,y0+3),t['name'],fill='#223')
    for s in range(0,int(last/60)+1): d.line([(s*60*W/last,y0+H-6),(s*60*W/last,y0+H)],fill='#889')
    span=max(max(q[k] for q in t['p'])-min(q[k] for q in t['p']) for k in range(3)) or 1
    for k,c in enumerate(['#d23','#291','#24d']):
        lo=min(q[k] for q in t['p'])
        d.line([(a*W/last,y0+H-8-(q[k]-lo)/max(span,.05)*(H-24)) for a,q in zip(t['at'],t['p'])],fill=c)
    d.text((W-90,y0+3),'%.2f'%span,fill='#667')
o.save(sys.argv[2])`, `${plot}.json`, plot]);
  fs.unlinkSync(`${plot}.json`);
}
process.exit(wrong || nowhere.length ? 1 : 0);
