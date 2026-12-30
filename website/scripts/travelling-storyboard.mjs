/**
 * travelling-storyboard.mjs — the whole story as a storyboard: every place with its two voices, and the beats before and
 * after it (travelling/film/storyboard.js), drawn out of the film itself (film-strip.mjs).
 *
 *   node scripts/travelling-storyboard.mjs <folder> [place …]      (only those are drawn again; `page` draws none, and writes the page)
 *
 * Into <folder>: index.html, and a picture for every beat in frames/<place>-<n>.webp. The eight questions after the fork have
 * the pictures there are of them already (public/travelling/places, scripts/travelling-stills.mjs).
 */
import { execFile } from 'node:child_process';
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { QUESTIONS, STORY } from '../travelling/places.js';
import { BOARD } from '../travelling/film/storyboard.js';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [folder, ...only] = process.argv.slice(2);
if (!folder) { console.error('where to? node scripts/travelling-storyboard.mjs <folder> [place …]'); process.exit(1); }
const dir = resolve(folder);
mkdirSync(resolve(dir, 'frames'), { recursive: true });
const run = promisify(execFile);
const START = 16; // by then the place before it has done its piece
const SCENE = { film: 'onfilm' };
const sceneOf = (id) => SCENE[id] ?? id;
const lost = STORY.filter(({ id }) => !BOARD[sceneOf(id)]).map(({ id }) => id);
if (lost.length) { console.error(`not in film/storyboard.js: ${lost.join(', ')}`); process.exit(1); }

const beatsOf = ({ way = [], at, then = [] }) => [...way.map(([s, says]) => ({ s, says, when: 'way' })), { s: at[0], says: at[1], when: 'at' }, ...then.map(([s, says]) => ({ s, says, when: 'then' }))];
const places = STORY.map((p, i) => ({ ...p, scene: sceneOf(p.id), before: i ? sceneOf(STORY[i - 1].id) : null, board: BOARD[sceneOf(p.id)], beats: beatsOf(BOARD[sceneOf(p.id)]) }));

/** All beats of a place in one go, one under the other, and then cut. */
async function draw({ scene, before, beats }) {
  const sheet = resolve(dir, `frames/${scene}.png`);
  const at = beats.map(({ s }) => (before ? START + s : s)).join(',');
  const { stdout } = await run('node', [resolve(site, 'scripts/film-strip.mjs'), sheet, ...(before ? [before, `${scene}@${START}`] : [scene]), '--at', at, '--cols', '1', '--size', '900x580', '--plain'], { cwd: site, maxBuffer: 1e8 });
  if (!/no errors/.test(stdout)) throw new Error(`${scene}: ${stdout.slice(-300)}`);
  for (let n = 0; n < beats.length; n += 1) {
    await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', sheet, '-vf', `crop=iw:ih/${beats.length}:0:${n}*ih/${beats.length}`, '-c:v', 'libwebp', '-quality', '84', resolve(dir, `frames/${scene}-${n}.webp`)]);
  }
  console.log(`${scene}: ${beats.length} beats`);
}
const todo = places.filter(({ id, scene }) => !only.length || only.includes(id) || only.includes(scene));
await Promise.all([0, 1, 2].map(async () => { for (let p = todo.shift(); p; p = todo.shift()) await draw(p); }));

const safe = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const picture = (src, says, cls = '') => `<figure${cls && ` class="${cls}"`}><img src="${src}" alt="${safe(says)}" width="900" height="580" loading="lazy"><figcaption>${safe(says)}</figcaption></figure>`;
const row = (p, i) => {
  const beat = (b, n) => picture(`frames/${p.scene}-${n}.webp`, b.says, b.when);
  const all = p.beats.map(beat);
  const k = p.beats.findIndex((b) => b.when === 'at');
  const strip = (name, some) => (some.length ? `<div class="strip"><h3>${name}</h3><div class="row">${some.join('')}</div></div>` : '');
  return `<section id="${p.id}">
${strip('On the way', all.slice(0, k))}
<div class="place">${all[k]}<div class="words"><p class="no">${i + 1}. ${safe(p.tag)}</p><h2>${safe(p.h)}</h2>${p.parts ? `<ul>${p.parts.map((x) => `<li>${safe(x.h ?? x)}</li>`).join('')}</ul>` : ''}<p class="turn">${safe(p.turn)}</p></div></div>
${strip('Then', all.slice(k + 1))}
${p.board.stay ? `<p class="stay"><b>If you stay:</b> ${safe(p.board.stay)}</p>` : ''}
</section>`;
};
const asked = QUESTIONS.map((q) => {
  copyFileSync(resolve(site, `public/travelling/places/${q.slug}.webp`), resolve(dir, `frames/q-${q.slug}.webp`));
  return picture(`frames/q-${q.slug}.webp`, q.question);
});
const count = places.reduce((n, p) => n + p.beats.length, 0);
writeFileSync(resolve(dir, 'index.html'), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Neoflix storyboard</title>
<meta name="claude:search" content="Storyboard of the Neoflix story: sixteen places in order, each with the two voices that speak there, the beats on the way to it and the beats that follow. Read it from top to bottom, like a comic. Pictures in soft blues and greens with small faceless figures.">
<meta name="viewport" content="width=device-width">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Space+Grotesk:wght@500&display=swap">
<style>
:root{color-scheme:light;--ink:#1b1464;--blue:#3b5bdb;--soft:#4c4a7a;--bg:#fff;--field:#e3e9f8}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 Inter,system-ui,sans-serif;overflow-x:clip}
header,section{padding:clamp(28px,4vw,56px) max(16px,calc((100vw - 1240px)/2),4vw)}
h1,h2,.turn{font-family:"Space Grotesk",Inter,sans-serif;font-weight:500;line-height:1.1;letter-spacing:-.015em;margin:0;text-wrap:balance}
h1{font-size:clamp(32px,5vw,52px)}header p{max-width:62ch;margin:14px 0 0;color:var(--soft)}header b{color:var(--blue)}
section:nth-of-type(odd){background:var(--field)}
h2{font-size:clamp(25px,3.1vw,40px)}.turn{font-size:clamp(25px,3.1vw,40px);color:var(--blue);margin-top:.45em}
h3{font:600 15px/1.3 Inter,sans-serif;margin:0 0 10px;color:var(--soft)}
.no{margin:0 0 12px;color:#0f766e;font-weight:600;font-size:15px}
figure{margin:0}img{display:block;width:100%;height:auto;border-radius:12px;background:#dbe2f2}
figcaption{margin-top:8px;font-size:14.5px;line-height:1.4;color:var(--soft);text-wrap:pretty}
.place{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:clamp(18px,3vw,40px);align-items:center}
.strip+.place,.place+.strip{margin-top:28px}
.row{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:20px 18px}
ul{list-style:none;margin:18px 0 0;padding:0;color:var(--soft)}li{padding:5px 0;border-top:1px solid #c9d2ec}
.stay{margin:24px 0 0;color:var(--soft);font-size:15px;max-width:75ch}.stay b{color:var(--ink)}
@media(max-width:620px){.place{grid-template-columns:minmax(0,1fr);gap:16px}.row{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 12px}figcaption{font-size:14px}}
</style></head><body>
<header><h1>The story, beat by beat</h1><p>Sixteen places and ${count} beats, in the order in which you see them. The large picture is where the words stand. The dark voice has done it before; the <b>blue one</b> thinks along, and the next place goes into what it said.</p></header>
${places.map(row).join('\n')}
<section id="questions"><h2>And behind the fork: eight questions</h2><p class="stay">Each has four answers, one per unit. After the last one the story goes on to its closing place, “${safe(STORY.at(-1).tag)}”.</p><div class="row" style="margin-top:24px">${asked.join('')}</div></section>
</body></html>
`);
console.log(`${resolve(dir, 'index.html')}: ${places.length} places, ${count} beats`);
