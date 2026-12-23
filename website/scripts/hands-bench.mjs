/**
 * hands-bench.mjs — the two hands of the recording and nothing else, large,
 * from where one never sees them: whether they hold what they hold, and
 * where their elbows are.
 *
 *   node scripts/hands-bench.mjs <out.png> [--at 0,1.6,3.2] [--unit 0] [--views eye,side,top,grip,thumb] [--size 420x330] [--holds 0.5] [--dress 2.6]
 *
 * Each row a view, each column a second. `eye` as in the film; `grip` and
 * `thumb` close by, from their own side and from the other.
 */
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name, other) => {
  const i = args.indexOf(`--${name}`);
  return i < 0 ? other : args.splice(i, 2)[1];
};
const at = opt('at', '0,1.6,3.2,4.8').split(',').map(Number);
const views = opt('views', 'eye,side,top,grip,thumb').split(',');
const [w, h] = opt('size', '420x330').split('x').map(Number);
const unit = Number(opt('unit', 0));
const holds = Number(opt('holds', 1));
const dress = opt('dress', '');
const [out] = args;
const { outputFiles } = await build({
  stdin: {
    contents: `import * as THREE from 'three';
      import { handiwork, lingers } from './travelling/film/handiwork.js';
      import { INK, clay, infant, slab, thread, v3 } from './travelling/film/kit.js';
      import { ROUND } from './travelling/film/hero.js';
      import { TAKES } from './travelling/film/headcam.js';
      const path = (k, o = v3()) => TAKES[${unit}].path(k * Math.PI * 2, o);
      const [w, h] = [${w}, ${h}];
      const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
      r.setSize(w, h); r.setClearColor('#e6edf8'); r.shadowMap.enabled = true;
      const s = new THREE.Scene();
      s.add(new THREE.HemisphereLight('#f4f8ff', '#8fa0cc', 1.6));
      const key = new THREE.DirectionalLight('#fff', 2.4); key.position.set(-2, 5, 2.5); key.castShadow = true;
      Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 }); s.add(key);
      const bed = slab(1.62, 0.78, 0.14, clay(INK.mist), { r: 0.3, bevel: 0.05 }); bed.rotation.x = -Math.PI / 2; bed.position.y = 0.09;
      const table = slab(2.4, 1.48, 0.12, clay('#c3d0ee'), { r: 0.3 }); table.rotation.x = -Math.PI / 2; table.position.set(0, -0.05, 0.2);
      const child = infant({ size: 1 }); child.position.y = 0.14; child.parts.wrap.material.color.set('#a9c4f7');
      const work = handiwork(clay(INK.iris)); s.add(bed, table, child, work.group);
      const loop = thread({ r: 0.036, closed: true, steps: 220 }); loop.position.y = 0.62; s.add(loop);
      loop.run(Array.from({ length: 40 }, (_, i) => path(i / 40)));
      const EYE = v3(0, 1.93, 0.86 / 0.42 + 0.2);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), clay('#ffffff')); head.position.copy(EYE); s.add(head);
      const cam = new THREE.PerspectiveCamera(64, w / h, 0.05, 40);
      window.shoot = (views, times) => {
        const c = document.getElementById('sheet').getContext('2d');
        const told = [];
        views.forEach((view, row) => times.forEach((t, col) => {
          const on = lingers(t / ROUND);
          work.draw({ n: ${unit}, on, holds: ${holds}, clock: t, comes: 1, dress: ${dress ? `${dress} + t` : 'null'}, path: (a, o) => path(a / (Math.PI * 2), o), flesh: new THREE.Color('#dfe6ff') });
          s.updateMatrixWorld(true);
          const right = work.group.children[1];
          const p = right.position;
          head.visible = view !== 'eye';
          const set = (fov, x, y, z, tx, ty, tz) => { cam.fov = fov; cam.position.set(x, y, z); cam.lookAt(tx, ty, tz); };
          if (view === 'eye') set(64, EYE.x, EYE.y, EYE.z, 0, 0.6, 0.1);
          if (view === 'side') set(38, 6.2, 1.4, 1.2, 0, 0.75, 1.1);
          if (view === 'top') { cam.up.set(0, 0, -1); set(38, 0, 6.4, 1.1, 0, 0, 1.1); cam.up.set(0, 1, 0); }
          if (view === 'grip') set(26, p.x - 1.5, p.y + 1.0, p.z + 1.6, p.x - 0.1, p.y - 0.1, p.z - 0.15);
          if (view === 'thumb') set(26, p.x - 2.2, p.y + 0.15, p.z - 0.5, p.x - 0.1, p.y - 0.1, p.z - 0.15);
          if (view === 'back') set(26, p.x + 2.0, p.y + 1.1, p.z + 0.3, p.x - 0.1, p.y - 0.1, p.z - 0.1);
          if (view === 'left') { const l = work.group.children[0].position; set(24, l.x + 0.5, l.y + 1.5, l.z + 1.9, l.x + 0.15, l.y, l.z - 0.15); }
          if (view === 'under') { const l = work.group.children[0].position; set(24, l.x + 2.2, l.y + 0.1, l.z + 0.6, l.x + 0.1, l.y, l.z - 0.1); }
          cam.updateProjectionMatrix(); r.render(s, cam);
          c.drawImage(r.domElement, col * w, row * h);
          c.fillStyle = '#334'; c.font = '12px sans-serif'; c.fillText(view + ' ' + t.toFixed(2), col * w + 8, row * h + 16);
          if (!row) told.push([t, ...work.group.children.filter((o) => o.elbow).map((o) => o.elbow.toArray().map((v) => +v.toFixed(2)))]);
        }));
        return told;
      };`,
    resolveDir: site,
  },
  bundle: true, write: false, format: 'iife', target: 'es2022', define: { 'import.meta.env.BASE_URL': '"/"' },
});
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: at.length * w, height: views.length * h } });
const wrong = [];
page.on('pageerror', (e) => wrong.push(e.message));
await page.setContent(`<body style="margin:0"><canvas id="sheet" width="${at.length * w}" height="${views.length * h}"></canvas></body>`);
await page.addScriptTag({ content: outputFiles[0].text });
const told = wrong.length ? [] : await page.evaluate(([v, t]) => window.shoot(v, t), [views, at]);
await page.locator('#sheet').screenshot({ path: out });
await browser.close();
told.forEach(([t, l, r]) => console.log(`${t.toFixed(2)} s  elbow l ${l}  r ${r}`));
console.log(out, wrong.length ? `✗ ${wrong.join('\n')}` : 'no errors');
