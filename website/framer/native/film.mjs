#!/usr/bin/env node
/**
 * film.mjs: one slide of the film as a plain video, for the Framer project that is made with Framer's own tools (README.md here).
 * There the film can't be drawn live, so this draws it beforehand: the third slide ("So, a gopro to your forehead"), from the slide
 * before it coming to rest until everyone stands round and looks. With the room and the light behind it, so it needs no transparency.
 *
 *   node framer/native/film.mjs <folder>            slide.mp4 and slide.webp (its first picture), in a few minutes
 *   node framer/native/film.mjs <folder> --lawyer [second]   lawyer.png: the lawyer by himself, without his paper, on nothing
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
const { chromium } = createRequire(import.meta.url)('playwright');
const site = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const to = resolve(process.argv[2]);
const lawyer = process.argv.includes('--lawyer');
const [W, H, DENSE] = [1440, 896, 4 / 3]; // the stage as it is in a window of 1440 x 900, and 1920 px wide
const [FPS, FROM, UNTIL, HANDS] = [30, 6.4, 23, 3];

const { outputFiles: [{ text }] } = await build({
  stdin: { resolveDir: site, loader: 'js', contents: `
    import { makeStage } from './travelling/film/stage.js';
    import beside from './travelling/film/scenes/beside.js';
    import offer from './travelling/film/scenes/offer.js';
    import { arrange } from './travelling/captions.js';
    import { shapeStage } from './travelling/world.js';
    HTMLMediaElement.prototype.play = () => Promise.resolve();
    const [W, H, k] = [${W}, ${H}, ${DENSE}];
    shapeStage(W, H);
    const canvas = document.createElement('canvas');
    const stage = makeStage(canvas, { beside, offer }, { shadows: 2048 });
    const { x, y, tall } = arrange('offer').film;
    stage.size(W, H, k, { x, y, tall });
    stage.go('beside', 0, 0, 'end');
    let now = 0; let went = false;
    /** The seconds in between are played, not drawn. */
    const renders = stage.renderer.render.bind(stage.renderer);
    const goes = (t) => {
      stage.renderer.render = () => {};
      while (now < t - 1e-6) { now = Math.min(now + 1 / 30, t); if (!went && now >= 6) { stage.go('offer', 0, 6, 'start'); went = true; } if (now >= t - 1e-6) stage.renderer.render = renders; stage.draw(now); }
      stage.renderer.render = renders;
    };
    const winds = async () => {
      const clips = []; stage.world().traverse((o) => o.userData.clip?.video && clips.push(o.userData.clip));
      let any = false;
      for (const c of clips) {
        for (let i = 0; (c.video.readyState < 2 || !c.texture()) && i < 200; i += 1) await new Promise((r) => setTimeout(r, 30));
        if (!(c.second > -0.3 && c.second < c.video.duration + 1)) continue;
        const second = Math.min(Math.max(c.second, 0), c.video.duration - 0.02);
        if (Math.abs(c.video.currentTime - second) > 0.005) await new Promise((r) => { c.video.addEventListener('seeked', r, { once: true }); c.video.currentTime = second; setTimeout(r, 1500); });
        if (c.texture()) { c.texture().needsUpdate = true; any = true; }
      }
      return any;
    };
    const sheet = Object.assign(document.createElement('canvas'), { width: Math.round(W * k), height: Math.round(H * k) });
    window.at = async (t, ground) => {
      goes(t);
      if (await winds()) stage.draw(t);
      const g = sheet.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, sheet.width, sheet.height);
      if (ground) {
        const [w, h] = [sheet.width, sheet.height];
        g.setTransform(1.2 * w, 0, 0, 0.9 * h, 0.7 * w, 0.08 * h);
        const f = g.createRadialGradient(0, 0, 0, 0, 0, 1); f.addColorStop(0, ground[0]); f.addColorStop(0.58, ground[1]); f.addColorStop(1, ground[2]);
        g.fillStyle = f; g.fillRect(-2, -2, 4, 4); g.setTransform(1, 0, 0, 1, 0, 0);
      }
      g.drawImage(canvas, 0, 0, sheet.width, sheet.height);
      return sheet.toDataURL('image/png').split(',')[1];
    };
    /** Him alone: he is called, reads for a while, and then nothing else is drawn. */
    window.him = async (reads) => {
      goes(22); stage.picks('offer', 0); goes(22 + reads);
      const his = new Set(); stage.world().traverse((o) => { if (o.name === 'him') o.traverse((one) => one.geometry?.type !== 'PlaneGeometry' && his.add(one)); });
      stage.world().traverse((o) => { if ((o.isMesh || o.isSprite || o.isLine || o.isPoints) && !his.has(o)) Object.defineProperty(o, 'visible', { get: () => false, set() {} }); });
      return window.at(now + 1 / 30);
    };`,
  },
  bundle: true, write: false, format: 'iife', define: { 'import.meta.env.BASE_URL': '"/"', 'import.meta.env': '{}' }, logLevel: 'error',
  // (Only here he has a name, to be found by.)
  plugins: [{ name: 'him', setup: (b) => b.onLoad({ filter: /film\/lawyer\.js$/ }, ({ path }) => ({ loader: 'js', contents: readFileSync(path, 'utf8').replace('group.visible = false;', "group.visible = false; group.name = 'him';") })) }],
});
const css = readFileSync(resolve(site, 'travelling/look.css'), 'utf8');
const ground = ['ground-light', 'ground', 'ground-deep'].map((n) => css.match(new RegExp(`--look-${n}, (#[0-9a-f]+)`))[1]);
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const opens = async () => {
  const p = await browser.newPage();
  p.on('pageerror', (e) => { throw e; });
  await p.route('http://film.test/**', (r) => {
    const file = resolve(site, 'public', new URL(r.request().url()).pathname.slice(1));
    if (!existsSync(file) || file === resolve(site, 'public')) return r.fulfill({ contentType: 'text/html', body: '' });
    const part = r.request().headers().range?.match(/bytes=(\d+)-(\d*)/);
    if (!part) return r.fulfill({ path: file });
    const all = readFileSync(file); const [a, b] = [Number(part[1]), Number(part[2] || all.length - 1)];
    return r.fulfill({ status: 206, headers: { 'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'content-range': `bytes ${a}-${b}/${all.length}` }, body: all.subarray(a, b + 1) });
  });
  await p.goto('http://film.test/');
  await p.addScriptTag({ content: text });
  return p;
};
if (lawyer) {
  mkdirSync(to, { recursive: true });
  const p = await opens();
  writeFileSync(resolve(to, 'lawyer.png'), Buffer.from(await p.evaluate((s) => window.him(s), Number(process.argv[4] || 9.2)), 'base64'));
  await browser.close();
  process.exit(0);
}
mkdirSync(resolve(to, 'frames'), { recursive: true });
const frames = Math.round((UNTIL - FROM) * FPS);
const only = process.argv.includes('--first') ? [0, 120, 300, frames - 1] : Array.from({ length: frames }, (_, n) => n);
// Each page has a stretch of its own: the scene keeps count of its own time, so it has to be played in order.
const size = Math.ceil(only.length / HANDS);
await Promise.all(Array.from({ length: HANDS }, async (_, i) => {
  const mine = only.slice(i * size, (i + 1) * size);
  if (!mine.length) return;
  const p = await opens();
  for (const n of mine) {
    writeFileSync(resolve(to, `frames/${String(n).padStart(4, '0')}.png`), Buffer.from(await p.evaluate(([t, g]) => window.at(t, g), [FROM + n / FPS, ground]), 'base64'));
    if (n % 60 === 0) console.log(`second ${(n / FPS).toFixed(0)}`);
  }
}));
await browser.close();
if (only.length === frames) {
  const made = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', resolve(to, 'frames/%04d.png'), '-vf', 'crop=iw-mod(iw\\,2):ih-mod(ih\\,2),scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-x264-params', 'aq-mode=3', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', '-an', resolve(to, 'slide.mp4')], { stdio: 'inherit' });
  if (made.status) process.exit(1);
  spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', resolve(to, 'frames/0000.png'), '-c:v', 'libwebp', '-quality', '88', resolve(to, 'slide.webp')], { stdio: 'inherit' });
  console.log(`slide.mp4 ${(readFileSync(resolve(to, 'slide.mp4')).length / 1024).toFixed(0)} kB`);
}
