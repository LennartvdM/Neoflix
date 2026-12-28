/**
 * travelling-clips.mjs — does anybody walk through anybody? The owner,
 * 2026-12-23: "make sure the first person corridor walk avoids the npcs,
 * doesn't clip through them". A strip of pictures misses it: it lasts a
 * quarter of a second.
 *
 *   node website/scripts/travelling-clips.mjs <scene[:unit]>[@seconds[!]] … [--from 0] [--for …] [--deep 0.12]
 *
 * `teach@3~` rides there, as by a link: every so many rides somebody comes by behind the scene (stage.js, `HURRY`).
 * Begin with the place before the one it is about: the first one comes from nowhere, so its first four seconds are left out
 * (all of the 2026-12-25 round's "collisions" were there), unless it is the story's own beginning or `--from` says otherwise.
 * Without `@seconds` a scene comes 14 seconds after the one before it, and it goes on for 40 after the last.
 * It plays the film at 12 pictures a second without drawing any, and takes of
 * everybody who is in the picture the ground they stand on: a person is round,
 * a bed with who pushes it a row of rounds. Two that share more than `--deep`
 * of the floor are listed, with when and how far. Fails (exit 1) if there are any.
 * The recording goes through nobody either, as far as it hangs lower than the middle of their head.
 * And a board (named 'board', `userData.wide`) is a wall: nobody goes through it, nor
 * the recording over their head (the owner, 2026-12-23: "He clips through the jira
 * board on his way to the meeting").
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
const EACH = 14; // seconds at a place
const asked = opt('from', null);
const [lasts, deep] = [Number(opt('for', 0)), Number(opt('deep', 0.12))];
if (!args.length) {
  console.error('[travelling-clips] which scenes? e.g. onfilm desk notes peer');
  process.exit(1);
}
let next = 0; // when the one after this begins, if it does not say
const plan = args.map((s) => {
  const [what, sec = String(next)] = s.replace(/[!~]$/, '').split('@');
  next = Number(sec) + EACH;
  const [name, unit = '0'] = what.split(':');
  return { name, unit: Number(unit), at: Number(sec), end: s.endsWith('!') ? 'end' : s.endsWith('~') ? 'skip' : 'start' };
});
const from = asked === null ? (plan[0].name === 'moment' || plan[0].at > 0 ? 0 : 4) : Number(asked);
const names = [...new Set(plan.map((p) => p.name))];
const { outputFiles } = await build({
  stdin: {
    contents: `import { makeStage } from './travelling/film/stage.js';
      import { LINE } from './travelling/film/outline.js'; LINE.wide = 0; // (it is about who is there, not about their line)
      import * as THREE from 'three';
      import { BOX, SCREEN_DEEP } from './travelling/film/hero.js';
      import { HEAD } from './travelling/film/kit.js';
      ${names.map((n, i) => `import s${i} from './travelling/film/scenes/${n}.js';`).join('\n')}
      const stage = makeStage(document.createElement('canvas'), { ${names.map((n, i) => `${JSON.stringify(n)}: s${i}`).join(', ')} }, { shadows: 64 });
      stage.size(640, 400, 1);
      window.meet = (plan, from, lasts, deep) => {
        const FPS = 12; const hits = {}; const ids = new Map(); const count = {}; let most = 0; let on = false; let t = 0;
        const [v, inv, box, all] = [new THREE.Vector3(), new THREE.Matrix4(), new THREE.Box3(), new THREE.Box3()];
        const stands = (o) => { // rounds, in its own measure
          if (o.name === 'person') return [[0, 0, 0.34]];
          if (o.userData.stands) return o.userData.stands;
          const row = (wide, z, r) => (o.userData.stands = Array.from({ length: 25 }, (_, i) => [((i / 24) * 2 - 1) * (wide / 2 - r), z, r]));
          if (o.name === 'board') return row(o.userData.wide, 0, 0.1);
          if (o.name === 'recording') return row(BOX.w, (BOX.d / 2) * (1 - SCREEN_DEEP), 0.1);
          inv.copy(o.matrixWorld).invert(); all.makeEmpty();
          o.traverse((m) => {
            if (!m.isMesh || !m.geometry.attributes.position || m.material.transparent) return;
            m.geometry.computeBoundingBox(); box.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld).applyMatrix4(inv);
            if (box.max.y - box.min.y > 0.25) all.union(box); // (no loose hands)
          });
          const [w, l] = [(all.max.x - all.min.x) / 2, (all.max.z - all.min.z) / 2]; const [x, z] = [(all.max.x + all.min.x) / 2, (all.max.z + all.min.z) / 2];
          const [r, half] = [Math.min(w, l), Math.max(w, l) - Math.min(w, l)]; const n = Math.max(1, Math.ceil((2 * half) / (r * 0.7)) + 1);
          return (o.userData.stands = Array.from({ length: n }, (_, i) => { const k = n > 1 ? (i / (n - 1)) * 2 - 1 : 0; return w > l ? [x + k * half, z, r] : [x, z + k * half, r]; }));
        };
        const { renderer } = stage;
        renderer.setRenderTarget = () => {};
        renderer.render = (scene, camera) => {
          if (!on || !camera?.isPerspectiveCamera || !scene.children.some((o) => o.isMesh && o.material?.isShadowMaterial)) return;
          scene.updateMatrixWorld(); if (!camera.parent) camera.updateMatrixWorld();
          const people = [];
          const walk = (o) => {
            if (!o.visible || (o.name === 'recording' && !o.getObjectByName('box').visible)) return; // (where there is no screen yet)
            if (o.name === 'person' || o.name.startsWith('passer') || o.name === 'board' || o.name === 'recording') {
              const e = o.matrixWorld.elements; const size = Math.hypot(e[0], e[1], e[2]);
              const thing = o.name === 'board' || o.name === 'recording';
              v.set(0, thing ? 0 : 0.6, 0).applyMatrix4(o.matrixWorld).project(camera);
              if (size < 0.4 || Math.abs(v.x) > (thing ? 1.8 : 1.05) || Math.abs(v.y) > 1.2 || v.z > 1) return;
              if (!ids.has(o)) { count[o.name] = (count[o.name] || 0) + 1; ids.set(o, o.name + ' ' + count[o.name]); }
              people.push({ is: o.name, id: ids.get(o), y: e[13], low: e[13] - (BOX.h / 2) * Math.hypot(e[4], e[5], e[6]), top: e[13] + HEAD.y * Math.hypot(e[4], e[5], e[6]), rounds: stands(o).map(([x, z, r]) => { v.set(x, 0, z).applyMatrix4(o.matrixWorld); return [v.x, v.z, r * size]; }) });
              return;
            }
            o.children.forEach(walk);
          };
          scene.children.forEach(walk);
          most = Math.max(most, people.filter((p) => p.is !== 'board' && p.is !== 'recording').length);
          people.forEach((a, i) => people.slice(i + 1).forEach((b) => {
            const wall = a.is === 'board' || b.is === 'board';
            const [film, who] = a.is === 'recording' ? [a, b] : [b, a];
            if (!wall && film.is === 'recording') { if (who.is !== 'person' || film.low > who.top) return; } // (who carries it is under it)
            else if (!wall && Math.abs(a.y - b.y) > 0.6) return;
            let share = 0;
            for (const p of a.rounds) for (const q of b.rounds) share = Math.max(share, p[2] + q[2] - Math.hypot(p[0] - q[0], p[1] - q[1]));
            if (share > deep) (hits[a.id + ' + ' + b.id] ??= []).push([t, share, a.rounds[0].map((n) => Math.round(n * 100) / 100)]);
          }));
        };
        let next = 0;
        for (let i = 0; i < (from + lasts) * FPS; i += 1) {
          t = i / FPS; on = t >= from;
          while (next < plan.length && plan[next].at <= t) { stage.go(plan[next].name, plan[next].unit, t, plan[next].end); next += 1; }
          stage.draw(t);
        }
        return { hits, most };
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
const { hits, most } = await page.evaluate(([p, f, l, d]) => window.meet(p, f, l, d), [plan, from, lasts || plan[plan.length - 1].at + 40 - from, deep]);
await browser.close();
const lines = Object.entries(hits).map(([who, at]) => {
  const times = [];
  for (const [t, share, where] of at) {
    const last = times.at(-1);
    if (last && t - last.to < 0.3) Object.assign(last, { to: t, share: Math.max(last.share, share) });
    else times.push({ from: t, to: t, share, where });
  }
  return `✗ ${who}: ${times.slice(0, 5).map((s) => `${s.from.toFixed(1)}–${s.to.toFixed(1)} s, ${s.share.toFixed(2)} at ${s.where.slice(0, 2)}`).join('; ')}`;
});
console.log([...lines, `[travelling-clips] ${plan.map((p) => p.name).join(' → ')}: up to ${most} people at once, ${lines.length ? `${lines.length} pairs go through each other` : 'nobody through anybody'}`].join('\n'));
process.exit(lines.length ? 1 : 0);
