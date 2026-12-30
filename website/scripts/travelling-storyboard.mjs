/**
 * travelling-storyboard.mjs — the whole story as a storyboard: every place with its two voices, and the beats before and
 * after it (travelling/film/storyboard.js), drawn out of the film itself (film-strip.mjs).
 *
 *   node scripts/travelling-storyboard.mjs <folder> [place …]      (only those are drawn again; `page` draws none, and writes the page)
 *
 * Into <folder>: storyboard-1.jpg to -5.jpg, the same on five sheets to pass on (the owner, 2026-12-30: "I need to be able to share it easily so four or five image files worth of
 * storyboard with the text md"); story.md, all of it in words, for whoever judges it without having seen it (the owner, 2026-12-30: "a textual compendium, that way I can check it with
 * another session"); index.html, and a picture for every beat in frames/<place>-<n>.webp. The eight questions after the fork have
 * the pictures there are of them already (public/travelling/places, scripts/travelling-stills.mjs).
 */
import { execFile } from 'node:child_process';
import { createRequire } from 'node:module';
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { QUESTIONS, STORY, UNITS } from '../travelling/places.js';
import { PHONE } from '../travelling/phone.js';
import { pageUnder, partUnder, titleOf } from '../travelling/site.js';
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
const places = STORY.map((p, i) => ({ ...p, scene: sceneOf(p.id), before: i ? sceneOf(STORY[i - 1].id) : null, board: BOARD[sceneOf(p.id)], beats: beatsOf(BOARD[sceneOf(p.id)]).map((b, n) => ({ ...b, no: `${i + 1}.${n + 1}` })) })); // (a beat has a number, the same everywhere: so one can say which)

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
  const beat = (b, n) => picture(`frames/${p.scene}-${n}.webp`, `${b.no} ${b.says}`, b.when);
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
// ── in words ──
const line = (b) => `- ${b.no} ${b.says}`;
const chapter = (p, i) => {
  const [way, then] = ['way', 'then'].map((when) => p.beats.filter((b) => b.when === when).map(line).join('\n'));
  const at = p.beats.find((b) => b.when === 'at');
  const under = p.forks || p.closes ? null : partUnder({ s: i }) ?? titleOf(pageUnder({ s: i }));
  return [
    `### ${i + 1}. ${p.tag}`,
    way && `**On the way there**\n${way}`,
    `**The picture where the words appear:** ${at.no} ${at.says}`,
    `> DARK: ${p.h}${p.parts ? `\n>\n> (small, listed with it: ${p.parts.map((x) => x.h ?? x).join(' / ')})` : ''}\n>\n> BLUE: ${p.turn}`,
    then && `**What then happens**\n${then}`,
    p.board.stay && `**If you stay:** ${p.board.stay}`,
    p.alone && `**Where the dark line stands by itself (contents page, or over the film beside a text):** ${p.alone}`,
    `**On a phone, one swipe at a time:** ${PHONE[p.id].map((t, n, all) => (n === all.length - 1 && !p.forks ? `*(blue)* ${t}` : t)).join(' → ')}`,
    under && `**Card to read more:** ${under}`,
    p.leads && `**Button:** ${p.leads.label}`,
  ].filter(Boolean).join('\n\n');
};
const answers = QUESTIONS.map((q, i) => `### ${i + 1}. ${q.question}\n\n${q.cells.map((c, u) => `- **${UNITS[u].name}:** ${c ? `“${c.h}” ${c.b}` : 'Their page doesn’t say.'}${c?.aside ? ` (An afterthought there, not from the unit: “${c.aside.ask}” “${c.aside.says}”)` : ''}`).join('\n')}`).join('\n\n');
const inWords = `# Neoflix: the story in words

Everything a visitor sees and reads in the opening story of the new Neoflix site, written out in order. Each beat has a number (7.4), the same as in the pictures of the storyboard. It is meant for someone who has not seen the site and is asked for a cold, critical read.

## What this is

Neoflix is a method from neonatal intensive care: a professional records their own procedure (often with a small camera on the head), looks at it themselves first, then with one colleague, then with the team, and passes on what was learned. It began in Leiden; units in Vienna, Philadelphia and Melbourne each do it their own way.

The site opens with a story told as a 3D cartoon. You scroll, and the film walks on to the next place; there are sixteen. The words stand in the picture. Beside most places a card leads to a page with more text. After the story come eight practical questions, each answered by the four units.

**Who it is for:** doctors and nurses, mostly experienced ones, with some hesitant interest and little time. They are peers, not customers. The story should not assume they already want to share; first they have to notice that the best of what they do stays out of sight.

## Who is in it

Small, faceless figures with large heads, in surgical caps.

- **The doctor** (blue): good at the work, and keeps it all in their head. Not out of selfishness; there was never a good way to share it.
- **The pale one:** can’t see what the doctor does, keeps trying, and is the one who comes up with the camera. At the end they hold it out to the visitor.
- **Two more of the crew,** the colleague who looks in, and later a team, a class, patients and parents.
- Now and then a short, soft-edged glimpse of real footage, once, as evidence that people really do this.

One shape keeps coming back: a looping line, for the movement of the hands. It is what gets drawn, misunderstood, corrected and finally shared.

## The two voices

- **DARK** makes the claims. It has done this before, is calm, and says “you”.
- **BLUE** thinks along, a moment later. It draws its own conclusions, has doubts, and asks only when there is something to ask. It never speaks in the first person.
- The next DARK line goes into what BLUE has just said, so the lines are meant to be read as one conversation, across the places.

## The conversation by itself

${places.map((p, i) => `${i + 1}. DARK: ${p.h}\n   BLUE: ${p.turn}`).join('\n')}

At place 15 BLUE changes with how many questions have been asked: “And the other seven?”, then fewer, “And the last one?”, and after all eight “That leaves getting started.”

## The story, place by place

${places.map(chapter).join('\n\n')}

## Behind the fork: the eight questions

Each question is a place in the film with four answers. The answers are paraphrased from each unit’s own published page, in its own “we”. They are not literal quotes, and the site says so.

${answers}

## What holds for the words

- A calm, businesslike and conversational tone, among colleagues. No sales talk, slogans, riddles or accusations, and no forced jokes. The humour is in the pictures.
- Short sentences. The story has to be understood in passing.
- It is not only about hands or surgery, but about anything one does with a patient.
- Facts about the units come from their own pages or from papers. Suggest other wording, but don’t add facts.
- “Your hands. Your words. Your way with a patient.” and the other small lists stay as they are unless there is a good reason.

## What to look at

1. Read only the conversation by itself. Does each line really go into the one before it? Where does it jump?
2. Is BLUE somebody with thoughts of their own, or only there to hand DARK the next line?
3. Would an experienced, busy doctor or nurse recognise themselves, or feel talked down to?
4. Where do the words say what the picture already shows? Where does the picture need words it doesn’t have?
5. Which place could go without being missed? What is missing?
6. Is the phone version calm enough, and does it say the same?
`;
writeFileSync(resolve(dir, 'story.md'), inWords);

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
h1{font-size:clamp(32px,5vw,52px)}header p{max-width:62ch;margin:14px 0 0;color:var(--soft)}header b,a{color:var(--blue)}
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
button{font:600 16px/1 Inter,sans-serif;color:#fff;background:var(--ink);border:0;border-radius:22px;min-height:44px;padding:0 22px;cursor:pointer}button:focus-visible{outline:3px solid var(--blue);outline-offset:3px}
textarea{display:block;width:100%;margin-top:16px;padding:16px;font:16px/1.5 Inter,sans-serif;color:var(--soft);background:#fff;border:1px solid #c9d2ec;border-radius:12px;resize:vertical}
@media(max-width:620px){.place{grid-template-columns:minmax(0,1fr);gap:16px}.row{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 12px}figcaption{font-size:14px}}
</style></head><body>
<header><h1>The story, beat by beat</h1><p>Sixteen places and ${count} beats, in the order in which you see them. The large picture is where the words stand. The dark voice has done it before; the <b>blue one</b> thinks along, and the next place goes into what it said.</p><p><a href="#in-words">All of it in words, to copy</a></p></header>
${places.map(row).join('\n')}
<section id="questions"><h2>And behind the fork: eight questions</h2><p class="stay">Each has four answers, one per unit. After the last one the story goes on to its closing place, “${safe(STORY.at(-1).tag)}”.</p><div class="row" style="margin-top:24px">${asked.join('')}</div></section>
<section id="in-words"><h2>All of it in words</h2><p class="stay">For whoever judges the story without having seen it: what it is, who is in it, both voices, every beat, the phone’s own words, and the eight questions with their answers.</p><p><button id="copy" type="button">Copy the text</button></p><textarea id="text" readonly rows="16" aria-label="The story in words">${safe(inWords)}</textarea></section>
<script>{const b=document.getElementById('copy'),t=document.getElementById('text');b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(t.value);b.textContent='Copied'}catch{t.focus();t.select();b.textContent='Selected: copy it with your keyboard'}setTimeout(()=>{b.textContent='Copy the text'},2500)})}</script>
</body></html>
`);
// ── on five sheets ──
const SHEETS = [['moment', 'beside', 'offer'], ['rounds', 'film', 'desk'], ['notes', 'peer', 'plan'], ['together', 'packet', 'wider'], ['teach', 'units', 'fork', 'yours']];
if (SHEETS.flat().join() !== STORY.map(({ id }) => id).join()) { console.error('the five sheets do not hold the story in its order'); process.exit(1); }
const sheet = (ids, n) => `<!DOCTYPE html><meta charset="utf-8"><style>
${[['Inter', 'inter'], ['Space Grotesk', 'space-grotesk']].map(([name, file]) => `@font-face{font-family:"${name}";font-weight:100 900;src:url(file://${resolve(site, 'public/fonts', file)}-latin.woff2)}`).join('')}
*{box-sizing:border-box;margin:0}body{width:1400px;padding:34px 36px 30px;background:#fff;color:#1b1464;font:15.5px/1.35 Inter,"Liberation Sans",Arial,sans-serif}
header{display:flex;justify-content:space-between;color:#4c4a7a;margin-bottom:18px}header b{color:#1b1464}
section{display:grid;grid-template-columns:270px 1fr;gap:26px;padding:22px 0;border-top:2px solid #c9d2ec}
h2,.turn{font:500 27px/1.14 "Space Grotesk",Inter,"Liberation Sans",sans-serif;letter-spacing:-.01em}.turn{color:#3b5bdb;margin-top:12px}
.no{color:#0f766e;font-weight:600;margin-bottom:8px}ul{list-style:none;padding:0;margin:12px 0 0;color:#4c4a7a}li{border-top:1px solid #d5dcf0;padding:3px 0}.stay{margin-top:16px;color:#4c4a7a}
.row{display:grid;grid-template-columns:repeat(4,1fr);gap:16px 14px;align-content:start}
figure{position:relative}img{display:block;width:100%;border-radius:9px}.at img{outline:4px solid #3b5bdb;outline-offset:-1px}
figcaption{margin-top:7px}figcaption b{color:#3b5bdb}i{font-style:normal;color:#0f766e;font-weight:600}
</style><header><span><b>Neoflix: the story, beat by beat</b> · dark claims, blue thinks along · blue frame: where the words appear</span><span>Sheet ${n + 1} of ${SHEETS.length}</span></header>${ids.map((id) => {
  const p = places.find((x) => x.id === id);
  return `<section><div><p class="no">${places.indexOf(p) + 1}. ${safe(p.tag)}</p><h2>${safe(p.h)}</h2>${p.parts ? `<ul>${p.parts.map((x) => `<li>${safe(x.h ?? x)}</li>`).join('')}</ul>` : ''}<p class="turn">${safe(p.turn)}</p>${p.board.stay ? `<p class="stay"><b>If you stay:</b> ${safe(p.board.stay)}</p>` : ''}</div><div class="row">${p.beats.map((b, k) => `<figure class="${b.when}"><img src="file://${dir}/frames/${p.scene}-${k}.webp"><figcaption><b>${b.no}</b> ${b.when === 'way' ? '<i>on the way</i> ' : ''}${safe(b.says)}</figcaption></figure>`).join('')}</div></section>`;
}).join('')}`;
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2 });
for (const [n, ids] of SHEETS.entries()) {
  const html = resolve(dir, 'sheet.html');
  writeFileSync(html, sheet(ids, n));
  await tab.goto(`file://${html}`, { waitUntil: 'load' });
  await tab.evaluate(() => document.fonts.ready);
  await tab.screenshot({ path: resolve(dir, `storyboard-${n + 1}.jpg`), type: 'jpeg', quality: 88, fullPage: true });
}
await browser.close();
console.log(`${resolve(dir, 'index.html')}: ${places.length} places, ${count} beats`);
