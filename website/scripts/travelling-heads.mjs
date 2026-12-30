/**
 * travelling-heads.mjs — is anything in anybody's head? (The owner, 2026-12-26: "The bigger heads intersect a lot, mostly
 * with stuff they're holding or interacting with walking past"; "You only have to analyse head intersection".)
 *
 *   node scripts/travelling-heads.mjs                      everything: the story there and back, the fork, the questions with all four units and the switches between them, `yours`
 *   node scripts/travelling-heads.mjs --phone              the same in a phone's frame
 *   node scripts/travelling-heads.mjs notes kept:2 …       only what has to do with these
 *   node scripts/travelling-heads.mjs --plan offer@0,rounds@20,onfilm@60 [--for 40]     exactly this (as film-strip.mjs writes it; `!` comes back to it)
 *        [--all] also what is accepted, and the grazes    [--top 40]    [--json file]    [--pages 3]
 *
 *   node scripts/travelling-heads.mjs --pairs …            something else: who stand close and turned to each other, as if they kiss (heads.js, `pairs`). A list to look at, not a verdict
 *
 * It draws nothing and looks at the real shapes. A head is a ball: ten times a second (five once a place has been on for 16 s), of every head in the picture, in its own measure, it asks
 * whether a triangle of anything else comes inside, and how deep (1: to its middle). What hangs from that head, or sits round the very same
 * point (caps in a crowd), belongs to it. Where the thing goes in there is a seam, and that is what one sees: of points on it a ray
 * goes to the eye. So a line says how deep, how long, how large on the screen, and how much of it is to be seen.
 *
 *   score    how large the seam is that shows (px) × how deep × the root of how long. The list is in that order.
 *   ✗ from `BAD` on, unless it is in `ACCEPTED`, with why. Then it fails (exit 1).
 *
 * The film knows no chance: the address behind a line is the same picture every time, and it is what film-strip.mjs takes.
 * It begins with a proof on shapes of which the answer is known (`proves`). Not looked at: what one sees through (under .5), light, gloves (skinned).
 */
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeFileSync } from 'node:fs';

const { chromium } = createRequire(import.meta.url)('playwright');
const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name, other) => { const i = args.indexOf(`--${name}`); return i < 0 ? other : args.splice(i, 2)[1]; };
const flag = (name) => { const i = args.indexOf(`--${name}`); return i >= 0 && !!args.splice(i, 1); };
const [phone, all, times, two] = [flag('phone'), flag('all'), flag('times'), flag('pairs')];
const [top, json, pages, own, lasts] = [Number(opt('top', 40)), opt('json', null), Number(opt('pages', 3)), opt('plan', null), Number(opt('for', 40))];

/** From this score on it is one somebody sees who isn't looking for it. */
const BAD = 9;
/** Two who brush past each other for less than a third of a second ("Grazes are fine", the owner, 2026-12-23): only from here on. */
const [BRIEF, BAD_BRIEF] = [0.35, 30];
/** Looked at, and as it should be: [what, why]. (Pictures: 2026-12-26.) */
const ACCEPTED = [
  [/plan board .* head × plan board/, 'faces on the calendar, let into it: a row per person'],
  [/wider:0 wider #0 #2 person #1 head × wider #0 #2 #0/, 'whoever is ill lies with their head in the pillow'],
  // Left over: small, short, and seen only by who looks for it. (CLIPPING-LOG.md)
  [/recorded:2 filmed: recorded #0 person #17 head × recorded #0 tray/, 'seen from straight above, the edge of the tray against a mask'],
  [/recorded:0 filmed: recorded #0 person #16 head × recorded #0 person #18/, 'two at work beside each other, 13 px'],
  [/recorded:. fork #9 person #0 head × recording/, 'the recording comes past him, at the edge of the window, as the wall is left'],
  [/wider:0 wider #0 #2 person #2 head × wider #0 #2 #4/, 'the hop onto the stool, past the papers'],
  [/firstlook:. firstlook #0 #1 head/, 'the group far off: they pass, and sit down'],
  [/changed:0 changed #0 #1 person #3 head × changed #0 #2 person #5 hand/, 'the one group comes past the other'],
];

const STORY = ['moment', 'beside', 'offer', 'rounds', 'onfilm', 'desk', 'notes', 'peer', 'plan', 'together', 'packet', 'wider', 'teach', 'units', 'fork'];
const ASK = ['recorded', 'firstlook', 'room', 'staff', 'family', 'kept', 'shown', 'changed'];
/** One after another, `each` seconds: [[name, unit, at, how]]. */
const chain = (list, each) => list.map((s, i) => { const [name, unit = 0] = s.replace('!', '').split(':'); return { name, unit: Number(unit), at: i * each, end: s.endsWith('!') ? 'end' : 'start' }; });
const jobs = [];
const add = (list, each, first = 4) => { const plan = chain(list, each); jobs.push({ plan, from: first, to: plan.at(-1).at + each }); };
if (own) {
  const plan = own.split(',').map((s) => { const [what, at = '0'] = s.replace('!', '').split('@'); const [name, unit = 0] = what.split(':'); return { name, unit: Number(unit), at: Number(at), end: s.endsWith('!') ? 'end' : 'start' }; });
  jobs.push({ plan, from: plan[0].name === 'moment' && !plan[0].at ? 0 : plan[0].at + 4, /* (the first one comes from nowhere) */ to: plan.at(-1).at + lasts });
} else {
  add(STORY.slice(0, 5), 45, 0);
  add(STORY.slice(4, 9), 45);
  add(STORY.slice(8, 12), 45);
  add([...STORY.slice(11), 'yours'], 45);
  add(['yours', ...[...STORY].reverse().map((n) => `${n}!`)].slice(0, 9), 13);
  add([...STORY].reverse().slice(6).map((n) => `${n}!`), 13);
  for (let u = 0; u < 4; u += 1) {
    add(['fork', ...ASK.slice(0, 4).map((n) => `${n}:${u}`)], 44);
    add([...ASK.slice(3).map((n) => `${n}:${u}`), 'fork!'], 44);
    add([`changed:${u}`, ...[...ASK].reverse().slice(1).map((n) => `${n}:${u}!`)], 9);
  }
  ASK.forEach((n) => add([0, 1, 2, 3, 0, 2, 1, 3, 1, 0, 3, 2, 0].map((u) => `${n}:${u}`), 7));
}
const said = args.filter((a) => !a.startsWith('--'));
const wanted = said.length ? jobs.filter(({ plan }) => plan.some((p) => said.some((s) => s === p.name || s === `${p.name}:${p.unit}`))) : jobs;
if (!wanted.length) { console.error('[travelling-heads] nothing by that name'); process.exit(1); }

const { outputFiles } = await build({
  stdin: {
    contents: `import { makeStage } from './travelling/film/stage.js';
      import { LINE } from './travelling/film/outline.js'; LINE.wide = 0; // (it is about who is there, not about their line)
      import * as THREE from 'three';
      import { HEAD, person, slab, clay, ball, PALM } from './travelling/film/kit.js';
      import { STAGE, shapeStage } from './travelling/world.js';
      import { arrange } from './travelling/captions.js';
      import { FILM } from './travelling/film/scenes/index.js';
      import { heads } from './scripts/lib/heads.js';
      const titled = (name, make) => Object.assign((o) => { const s = make(o); s.group.userData.scene = name; return s; }, make);
      const FILMED = Object.fromEntries(Object.entries(FILM).map(([n, s]) => [n, titled(n, s)]));
      const FPS = 10;
      const { look, pairs } = heads({ THREE, HEAD });
      window.proves = () => {
        const camera = new THREE.PerspectiveCamera(26, 1.6, 0.1, 80); camera.position.set(0, 1.2, 12); camera.lookAt(0, 1, 0);
        const tries = {
          'a clipboard halfway in a head': [(s) => { const p = person(); p.look(0, 0.3); const b = slab(1.1, 0.7, 0.03, clay()); b.position.set(0, HEAD.y, HEAD.r * 0.5); b.rotation.y = 0.5; p.add(b); s.add(p); }, (r) => r.length === 1 && r[0].deep > 0.4 && r[0].px > 20],
          'a clipboard right before a face': [(s) => { const p = person(); const b = slab(0.5, 0.7, 0.03, clay()); b.position.set(0, HEAD.y, HEAD.r + 0.09); p.add(b); s.add(p); }, (r) => r.length === 0],
          'two heads in each other': [(s) => { const [p, q] = [person(), person()]; q.position.x = HEAD.r * 1.4; s.add(p, q); }, (r) => r.some((x) => /head.*head/.test(x.id) && x.deep > 0.5)],
          'two heads beside each other': [(s) => { const [p, q] = [person(), person()]; q.position.x = HEAD.r * 2.25; s.add(p, q); }, (r) => r.length === 0],
          'a hand in a head': [(s) => { const p = person(); p.parts.left.position.set(0, HEAD.y, HEAD.r - PALM * 0.4); s.add(p); }, (r) => r.length === 1 && r[0].deep > 0.2],
          'a mask, a cap, hair': [(s) => { const [p, q] = [person().mask(), person({ hair: '#5f6f9f', bun: true })]; q.position.x = 2; s.add(p, q); }, (r) => r.length === 0],
          'a board in a head, behind somebody else': [(s) => { const [p, q] = [person(), person({ size: 1.6 })]; const b = slab(0.3, 0.3, 0.03, clay()); b.position.set(0, HEAD.y, HEAD.r * 0.8); p.add(b); q.position.set(0, -0.55, 1.5); s.add(p, q); }, (r) => r.length === 1 && r[0].shows === 0],
          'a wide one, behind somebody else': [(s) => { const [p, q] = [person(), person({ size: 1.6 })]; const b = slab(0.95, 0.3, 0.03, clay()); b.position.set(0, HEAD.y, HEAD.r * 0.5); p.add(b); q.position.set(0, -0.55, 1.5); s.add(p, q); }, (r) => r.length === 1 && r[0].shows === 0],
        };
        const said = {};
        return Object.entries(tries).filter(([n, [makes, ok]]) => { const s = new THREE.Scene(); makes(s); s.updateMatrixWorld(true); camera.updateMatrixWorld(); const r = look(s, camera, 1440, 900, { full: true }); said[n] = r; return !ok(r); }).map(([n]) => n + " " + JSON.stringify(said[n]));
      };
      window.run = ({ plan, from, to, phone, two }) => {
        const k = phone ? shapeStage(384, 700) : shapeStage(1408, 876);
        const stage = makeStage(document.createElement('canvas'), FILMED, { shadows: 64 });
        const { renderer } = stage; const found = new Map(); let [t, on, at] = [0, false, 0]; let done = new Set(); let [most, n, spent, drew] = [0, 0, 0, 0];
        renderer.setRenderTarget = () => {}; renderer.clear = () => {}; renderer.compile = () => {};
        renderer.render = (scene, camera) => {
          if (!on || !camera?.isPerspectiveCamera || done.has(scene)) return;
          const ours = camera.far === 80 && scene.children.some((o) => o.isMesh && o.material?.isShadowMaterial);
          if (ours ? renderer.covered : !camera.view?.enabled) return; // (what others film is the same work)
          done.add(scene); scene.updateMatrixWorld(); if (!camera.parent) camera.updateMatrixWorld();
          // (A recording on a screen: that shows only a part of what was filmed, and small.)
          const on_ = !ours && renderer.into?.scissorTest ? renderer.into : null;
          const clip = on_ ? [on_.scissor.x / on_.width, on_.scissor.y / on_.height, (on_.scissor.x + on_.scissor.z) / on_.width, (on_.scissor.y + on_.scissor.w) / on_.height].map((x) => x * 2 - 1) : undefined;
          const small = ours || renderer.covered ? 1 : on_ ? Math.min(1, (0.35 * on_.height) / on_.scissor.w) : 0.35;
          const t0 = performance.now();
          const hits = (two ? pairs : look)(scene, camera, STAGE.w * k * small, STAGE.h * k * small, { full: true, clip, count: (c) => { most = Math.max(most, c); } }); spent += performance.now() - t0;
          for (const r of hits) {
            const id = (ours ? '' : 'filmed: ') + r.id; if (!found.has(id)) found.set(id, []);
            found.get(id).push([t, r.deep, r.px, r.shows, r.at]);
          }
        };
        stage.size(STAGE.w, STAGE.h, 1, arrange(plan[0].name, plan[0].unit).film);
        let next = 0;
        for (n = 0; n < to * FPS; n += t - at > 16 && (n + 1) / FPS < (plan[next]?.at ?? 1e9) ? 2 : 1) {
          t = n / FPS; on = t >= from; done.clear();
          while (next < plan.length && plan[next].at <= t) { const p = plan[next]; stage.look(arrange(p.name, p.unit).film); stage.go(p.name, p.unit, t, p.end); at = t; next += 1; }
          const t0 = performance.now(); stage.draw(t); drew += performance.now() - t0;
        }
        stage.dispose?.();
        return { found: [...found], most, spent, drew };
      };`,
    resolveDir: site,
  },
  bundle: true, write: false, format: 'iife', target: 'es2022', define: { 'import.meta.env.BASE_URL': '"/"' },
});
const began = Date.now();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errors = [];
const rows = [];
const opens = async () => { const page = await browser.newPage(); page.on('pageerror', (e) => errors.push(e.message)); await page.setContent('<body></body>'); await page.addScriptTag({ content: outputFiles[0].text }); return page; };
{
  const page = await opens(); const wrong = await page.evaluate(() => window.proves()); await page.close();
  if (wrong.length) { console.log(`[travelling-heads] ✗ it cannot tell: ${wrong.join('; ')}`); await browser.close(); process.exit(2); }
}
const todo = [...wanted].sort((a, b) => b.to - a.to);
let most = 0;
await Promise.all(Array.from({ length: Math.min(todo.length, pages) }, async () => {
  while (todo.length) {
    const job = todo.shift(); const page = await opens(); const t0 = Date.now();
    const r = await page.evaluate((o) => window.run(o), { ...job, phone, two }); await page.close(); most = Math.max(most, r.most); if (times) console.log(`${job.plan.map((p) => `${p.name}:${p.unit}`).join(' ').slice(0, 60).padEnd(60)} ${job.to} s of film: ${((Date.now() - t0) / 1000).toFixed(1)} s, looking ${(r.spent / 1000).toFixed(1)}, playing ${((r.drew - r.spent) / 1000).toFixed(1)}`);
    for (const [id, at] of r.found) {
      let last = null;
      const ends = (e) => { // one time that it happens
        const long = e.to - e.from + 0.1; const seen = e.list.filter((x) => x[3] !== null);
        const [px, shows] = [Math.max(0, ...seen.map((x) => x[2] * Math.sqrt(x[3]))), Math.max(0, ...seen.map((x) => x[3]))];
        const worst = (seen.length ? seen : e.list).reduce((a, b) => (b[1] * (b[2] * b[3] + 0.01) > a[1] * (a[2] * a[3] + 0.01) ? b : a));
        const deep = worst[1]; const step = job.plan.filter((p) => p.at <= worst[0]); const now = step.at(-1); const was = step.at(-2);
        const say = (p) => `${p.name}${p.unit ? `:${p.unit}` : ''}@${p.at}${p.end === 'end' ? '!' : ''}`;
        rows.push({ id, scene: `${now.name}:${now.unit}${now.end === 'end' ? '!' : ''}`, score: px * deep * Math.sqrt(Math.min(long, 9)), deep, most: Math.max(...e.list.map((x) => x[1])), px, shows, long, sec: worst[0] - now.at, at: worst[0], where: worst[4], strip: `${was ? `${say(was)} ` : ''}${say(now)} --at ${worst[0].toFixed(1)}`, came: was?.name });
      };
      for (const x of at) { if (last && x[0] - last.to < 0.45) { last.to = x[0]; last.list.push(x); } else { if (last) ends(last); last = { from: x[0], to: x[0], list: [x] }; } }
      if (last) ends(last);
    }
  }
}));
await browser.close();
rows.sort((a, b) => b.score - a.score);
/** The same two things in the same scene are one line: the worst time, and how often. */
const lines = new Map();
for (const r of rows) { const key = `${r.scene.replace('!', '')} ${r.id}`; if (!lines.has(key)) lines.set(key, { ...r, times: 0, sum: 0 }); const l = lines.get(key); l.times += r.score >= (r.long < BRIEF ? BAD_BRIEF : BAD) ? 1 : 0; l.sum += r.long; }
const list = [...lines.values()];
if (json) writeFileSync(json, JSON.stringify(list, null, 1));
let [bad, judged, shown] = [0, 0, 0];
for (const r of list) {
  const why = !two && ACCEPTED.find(([re]) => re.test(`${r.scene.replace('!', '')} ${r.id}`)); const wrong = r.score >= (r.long < BRIEF ? BAD_BRIEF : BAD);
  if (wrong) why ? (judged += 1) : (bad += 1);
  if ((!all && (why || !wrong)) || shown >= top) continue;
  shown += 1;
  console.log(`${why ? '·' : wrong ? '✗' : ' '} ${r.score.toFixed(0).padStart(4)}  ${r.scene.padEnd(13)} ${r.id}\n        deep ${r.deep.toFixed(2)}, ${r.long.toFixed(1)} s${r.times > 1 ? ` (${r.times}×, ${r.sum.toFixed(0)} s in all)` : ''}, ${r.px.toFixed(0)} px, ${Math.round(r.shows * 100)}% shows; ${r.sec.toFixed(1)} s in: ${r.strip}${why ? `  (${why[1]})` : ''}`);
}
[...new Set(errors)].slice(0, 5).forEach((e) => console.log('ERR', e));
console.log(`[travelling-heads] ${phone ? 'phone, ' : ''}${Math.round(wanted.reduce((a, j) => a + j.to, 0) / 60)} minutes of film in ${Math.round((Date.now() - began) / 1000)} s, up to ${most} heads at once: ${bad ? `${bad} things in a head` : 'nothing in anybody\'s head'}${judged ? `, ${judged} accepted` : ''} (${list.length - bad - judged} grazes)`);
process.exit(bad || errors.length ? 1 : 0);
