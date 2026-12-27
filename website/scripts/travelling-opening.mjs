#!/usr/bin/env node
/**
 * travelling-opening.mjs: bakes the opening of the film as a video one can see through.
 *
 * The owner, 2026-12-26, on their phone: "The only thing that loads slow is the start. What if appearance animation was a baked
 * transparent video, while the real thing loads under it". This makes that video, out of the film itself: the people of the first
 * scene and their shadows, without the room round them (the page and the film draw that). The film knows no chance, so at the same
 * second it looks the same, and it can take over from the video without anybody seeing it (travelling/film/Opening.jsx).
 *
 *   node scripts/travelling-opening.mjs            bakes public/videos/opening/{phone,wide}.webm, a few minutes
 *   node scripts/travelling-opening.mjs --again    only packs the pictures of last time again (another `crf`)
 *   node scripts/travelling-opening.mjs --check    has the scene changed since? Then it has to be baked again
 *
 * Bake it again whenever anything of the first scene changes: who is in it, how they look, what they do.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, unlinkSync, existsSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { build } from 'esbuild';
import { AREA, LASTS, SIZES } from '../travelling/film/opening.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FPS = 30;
const HANDS = 3; // so many pages draw at the same time
const checks = process.argv.includes('--check');
const again = process.argv.includes('--again');
const only = process.argv.find((a) => a in SIZES);

const { outputFiles: [{ text }] } = await build({
  stdin: {
    resolveDir: site,
    loader: 'js',
    contents: `
      import { makeStage } from './travelling/film/stage.js';
      import { FILM } from './travelling/film/scenes/index.js';
      const sheet = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
      window.opens = ({ w, h, tall, area, shown, shadows }) => {
        const c = document.createElement('canvas');
        // (Drawn as large as it is shown, with so many points to a pixel that it is twice the size of the video, and then made smaller.)
        const stage = makeStage(c, FILM, { shadows });
        const by = shown / tall;
        stage.size(w * by, h * by, 2 / by, { x: -area.left * shown, y: -area.top * shown, tall: shown });
        stage.spares({ walls: true });
        stage.go('moment', 0, 0, 'start');
        stage.draw(0);
        const [one, wide, both] = [sheet(w, h), sheet(w, h), sheet(w, h * 2)];
        const [o, k, g] = [one, wide, both].map((x) => x.getContext('2d', { willReadFrequently: true }));
        o.imageSmoothingQuality = 'high';
        /** Above: the colours, run out over the edges, so that no black creeps in there. Under it: how much of it is there. */
        window.at = (t) => {
          stage.draw(t);
          o.clearRect(0, 0, w, h);
          o.drawImage(c, 0, 0, w, h);
          k.globalCompositeOperation = 'copy';
          k.drawImage(one, 0, 0);
          k.globalCompositeOperation = 'destination-over';
          for (const s of [2, 4, 8, 16, 32, 64]) {
            const small = sheet(Math.ceil(w / s), Math.ceil(h / s));
            small.getContext('2d').drawImage(one, 0, 0, small.width, small.height);
            for (let i = 0; i < 3; i += 1) k.drawImage(small, 0, 0, w, h);
          }
          k.fillStyle = '#b9c6e6';
          k.fillRect(0, 0, w, h);
          g.drawImage(wide, 0, 0);
          const d = o.getImageData(0, 0, w, h);
          for (let i = 0; i < d.data.length; i += 4) {
            d.data[i] = d.data[i + 1] = d.data[i + 2] = d.data[i + 3];
            d.data[i + 3] = 255;
          }
          g.putImageData(d, 0, h);
          return both.toDataURL('image/png').split(',')[1];
        };
      };`,
  },
  bundle: true, write: false, format: 'iife', define: { 'import.meta.env.BASE_URL': '"/"', 'import.meta.env': '{}' }, logLevel: 'error',
});

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const out = (name) => resolve(site, `public/videos/opening/${name}.webm`);
const even = (v) => Math.round(v / 2) * 2;
const page = async ({ tall, shown, shadows }) => {
  const p = await browser.newPage();
  p.on('pageerror', (e) => { throw e; });
  await p.goto('data:text/html,<meta charset=utf-8>');
  await p.addScriptTag({ content: text });
  await p.evaluate((of) => window.opens(of), { w: even((AREA.right - AREA.left) * tall), h: even((AREA.foot - AREA.top) * tall), tall, area: AREA, shown, shadows });
  return p;
};
const run = (args, input) => new Promise((yes, no) => {
  const f = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args]);
  const [all, said] = [[], []];
  f.stdout.on('data', (d) => all.push(d));
  f.stderr.on('data', (d) => said.push(d));
  f.on('close', (code) => (code ? no(new Error(Buffer.concat(said).toString())) : yes(Buffer.concat(all))));
  if (input) input(f.stdin);
  else f.stdin.end();
});

async function bake(name, how) {
  const { crf } = how;
  const frames = Array.from({ length: Math.round(LASTS * FPS) }, () => null);
  const kept = resolve(tmpdir(), `travelling-opening-${name}`);
  mkdirSync(kept, { recursive: true });
  const file = (n) => resolve(kept, `${n}.png`);
  if (again) frames.forEach((_, n) => { frames[n] = readFileSync(file(n)); });
  let next = again ? frames.length : 0;
  if (!again) await Promise.all(Array.from({ length: HANDS }, async () => {
    const p = await page(how);
    while (next < frames.length) {
      const n = next++;
      frames[n] = Buffer.from(await p.evaluate((t) => window.at(t), n / FPS), 'base64');
      writeFileSync(file(n), frames[n]);
      if (n % 60 === 0) console.log(`[travelling-opening] ${name} ${(n / FPS).toFixed(0)} s`);
    }
    await p.close();
  }));
  mkdirSync(dirname(out(name)), { recursive: true });
  const log = resolve(tmpdir(), `opening-${name}-${process.pid}`);
  const to = (pass) => run([
    '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(FPS), '-i', '-',
    // (Opaque: the page puts the two halves together itself, Opening.jsx. A browser that does it, with an alpha channel, may do it a px out of place: the owner saw black and white along every edge.)
    '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
    '-c:v', 'libvpx-vp9', '-crf', String(crf), '-b:v', '0', '-row-mt', '1', '-deadline', 'good', '-cpu-used', pass === 1 ? '4' : '1', '-g', '9999',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-pass', String(pass), '-passlogfile', log,
    ...(pass === 1 ? ['-f', 'null', '-'] : [out(name)]),
  ], (into) => {
    frames.forEach((f) => into.write(f));
    into.end();
  });
  await to(1);
  await to(2);
  if (existsSync(`${log}-0.log`)) unlinkSync(`${log}-0.log`);
  console.log(`[travelling-opening] ${name}: ${(readFileSync(out(name)).length / 1024).toFixed(0)} kB`);
}

/** The scene now beside the video, at a few moments: how many of the points of who is there are another colour. */
async function check(name, how) {
  const p = await page(how);
  let worst = 0;
  for (const n of [30, 105, 240, Math.round(LASTS * FPS) - 20]) {
    const now = await p.evaluate((t) => window.at(t), n / FPS);
    const was = await run(['-c:v', 'libvpx-vp9', '-i', out(name), '-vf', `select=eq(n\\,${n}),scale=in_color_matrix=bt709:in_range=tv,format=rgb24`, '-frames:v', '1', '-f', 'image2pipe', '-c:v', 'png', '-']);
    const off = await p.evaluate(async ([a, b]) => {
      const px = async (u) => {
        const im = new Image();
        im.src = `data:image/png;base64,${u}`;
        await im.decode();
        const c = Object.assign(document.createElement('canvas'), { width: im.width, height: im.height });
        const g = c.getContext('2d');
        g.drawImage(im, 0, 0);
        return g.getImageData(0, 0, im.width, im.height).data;
      };
      const [x, y] = [await px(a), await px(b)];
      const half = x.length / 2;
      let [all, other] = [0, 0];
      for (let i = 0; i < half; i += 4) {
        const [m, w] = [x[half + i], y[half + i]];
        if (m < 200 && w < 200) continue;
        all += 1;
        if (Math.abs(m - w) > 60 || [0, 1, 2].some((k) => Math.abs(x[i + k] - y[i + k]) > 45)) other += 1;
      }
      return other / all;
    }, [now, was.toString('base64')]);
    worst = Math.max(worst, off);
  }
  await p.close();
  console.log(`[travelling-opening] ${name}: ${(worst * 100).toFixed(2)}% is other than the film`);
  return worst;
}

const names = Object.entries(SIZES).filter(([name]) => !only || name === only);
if (!checks) for (const [name, how] of names) await bake(name, how);
const off = await Promise.all(names.map(([name, how]) => check(name, how)));
await browser.close();
if (Math.max(...off) > 0.03) {
  console.error('[travelling-opening] the first scene has changed: bake its video again (node scripts/travelling-opening.mjs)');
  process.exit(1);
}
