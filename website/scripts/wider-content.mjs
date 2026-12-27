/**
 * wider-content.mjs — the content of the second layer (wider/content/places.js) as one page to read, with its rough storyboards.
 *   node scripts/wider-content.mjs <out.html>
 */
import { writeFileSync } from 'node:fs';
import { GROUPS, NAMES, PLACES, cut, paragraphs } from '../wider/content/places.js';
import { LINE, NOTES, WHY } from '../wider/content/notes.js';
import { PAPERS } from '../wider/content/papers.js';
import { publicationRecords } from '../pages/publications/records.js';
import { SITE_URL } from '../shared/routeMeta.js';
import { MORE } from '../wider/content/more.js';
import { SHEETS } from '../wider/content/sheets.js';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const p = (all) => all.map((x) => `<p>${cut(x).map((bit) => (bit.to ? `<a href="${/^\/(questions|sheets)\//.test(bit.to) ? `#${bit.to.replace('/questions/', '').replace('/sheets/', 'sheet-')}` : new URL(bit.to, SITE_URL)}">${esc(bit.words)}</a>` : esc(bit))).join('')}</p>`).join('');
const nameOf = (n) => NAMES[n] || n;
/** What stands under an answer (content/more.js), set plainly. */
const line = (text) => p([text]).replace(/^<p>|<\/p>$/g, '');
const countBefore = (all, n) => (all[n].continues && all[n - 1]?.steps ? countBefore(all, n - 1) + all[n - 1].steps.length : 0);
const under = (x, n, all) => `<div class="m">${x.name ? `<h4>${esc(x.name)}</h4>` : ''}${{
  table: () => `<div class="w"><table><thead><tr>${x.heads.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${x.rows.map(([a, ...rest]) => `<tr><th scope="row">${esc(a)}</th>${rest.map((c) => `<td>${line(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
  steps: () => `<ol start="${countBefore(all, n) + 1}">${x.steps.map((s) => `<li><b>${esc(s.title)}.</b>${s.text ? ` ${line(s.text)}` : ''}</li>`).join('')}</ol>`,
  list: () => `<ul>${x.lines.map((l) => `<li>${line(l)}</li>`).join('')}</ul>`,
  number: () => `<p><b class="fig">${esc(x.figure)}</b> ${line(x.what)}</p>`,
  passage: () => `<blockquote><p>${esc(x.text)}</p><footer>${esc(x.who)}</footer></blockquote>`,
  dialogue: () => `<dl class="d">${x.lines.map((l) => `<dt>${esc(l.who)}</dt><dd>${esc(l.text)}</dd>`).join('')}</dl>`,
  clip: () => `<div class="cl">${x.clips.map((c) => `<figure><img alt="${esc(c.alt)}" src="data:image/webp;base64,${readFileSync(resolve(docs, '../website/public/travelling/clips', `${c.src.split('/').pop().replace('.mp4', '')}.webp`)).toString('base64')}"><figcaption>${esc(c.what)}</figcaption></figure>`).join('')}</div>`,
  history: () => p(paragraphs(x.text)), text: () => p(paragraphs(x.text)),
}[x.kind]()}<p class="n">${x.note ? `${line(x.note)} ` : ''}From: ${x.from.map((n) => esc(nameOf(n))).join('; ')}.</p></div>`;
const known = GROUPS.flatMap((g) => g.places);
for (const slug of Object.keys(PLACES)) if (!known.includes(slug)) throw new Error(`${slug} is in no group`);
const place = (slug) => {
  const x = { ...PLACES[slug], ...NOTES[slug] };
  return `<section id="${slug}"><div class="t"><h3>${esc(x.title)}</h3>${p(paragraphs(x.text))}
${x.moments ? `<ul>${x.moments.map((m) => `<li>${Math.floor(m.at / 60)}:${String(m.at % 60).padStart(2, '0')} ${esc(m.text)}</li>`).join('')}</ul>` : ''}
${x.page ? `<p><a class="go" href="drawn.html#what-changed">See it with its drawings</a></p>` : ''}
<dl><dt>Not known</dt><dd>${esc(x.open)}</dd>${x.sheets ? `<dt>To take along</dt><dd>${x.sheets.map((s) => `<a href="#sheet-${s}">${esc(SHEETS[s].title)}</a>`).join(', ')}</dd>` : ''}<dt>From</dt><dd>${x.from.map((n) => esc(nameOf(n))).join('; ')}</dd>${x.check ? `<dt class="c">To settle</dt><dd>${esc(x.check)}</dd>` : ''}</dl></div>
${x.board ? `<ol class="b" aria-label="Rough storyboard">${x.board.map((b) => `<li>${esc(b)}</li>`).join('')}</ol>` : x.plain ? `<p class="nb">No drawing. ${esc(x.plain)}</p>` : ''}${MORE[slug] ? `<div class="under">${MORE[slug].map(under).join('')}</div>` : ''}</section>`;
};
// A sheet nobody leads to, or one after a page that isn't there, is a mistake.
const docs = resolve(dirname(fileURLToPath(import.meta.url)), '../../docs-content');
const led = Object.values(PLACES).flatMap((x) => x.sheets || []);
for (const [id, x] of Object.entries(SHEETS)) {
  if (!led.includes(id)) throw new Error(`nothing leads to the sheet ${id}`);
  for (const f of x.from) if (!existsSync(`${docs}/${f}.md`)) throw new Error(`${id}: no toolbox page ${f}`);
}
const sheet = ([id, x]) => `<article id="sheet-${id}"><h3>${esc(x.title)}</h3><p>${esc(x.use)}</p>
${x.parts.map((part) => `<h4>${esc(part.name)}</h4>${part.lines ? `<ul${x.ticks ? ' class="k"' : ''}>${part.lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>` : `<div class="f">${part.fill.map(([a, b]) => `<p><b>${esc(a)}</b> <span>${esc(b)}</span></p>`).join('')}</div>`}`).join('')}
<p class="n">${esc(x.note)}</p></article>`;
writeFileSync(process.argv[2], `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>All text, with storyboards</title>
<meta name="claude:search" content="Draft text for the pages behind the Neoflix story: twenty-one questions about recording and reviewing care, each answered in a few paragraphs with its sources, what is not known and a rough storyboard. One question links to a finished page.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600&display=swap">
<style>
:root{color-scheme:light}*{box-sizing:border-box;min-width:0}html{scroll-padding-top:20px}
body{margin:0;background:#fff;color:#16163a;font:17px/1.62 Inter,system-ui,sans-serif;overflow-x:clip}
h1,h2,h3{font-family:"Space Grotesk",Inter,system-ui,sans-serif;font-weight:500;color:#1c1c6e;line-height:1.12;margin:0;text-wrap:balance}
h1{font-size:clamp(32px,5vw,50px)}h2{font-size:clamp(28px,4vw,40px)}h3{font-size:clamp(23px,3vw,29px);margin-bottom:14px}
p{margin:0 0 .9em;max-width:64ch}a{color:#3b5bdb;text-underline-offset:3px}:focus-visible{outline:3px solid #3b5bdb;outline-offset:3px}
header,main>div,nav{max-width:1080px;margin:auto;padding-inline:max(16px,3vw)}
.top{background:#e6edf7;padding-block:clamp(28px,5vw,60px)}.top p{margin-top:18px}.top ol{margin:0 0 6px;padding-left:1.3em;max-width:62ch}.top li{padding:3px 0}
nav{padding-block:28px 0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px;font-size:15px}nav b{display:block;color:#1c1c6e;margin-bottom:4px}nav a{display:block;padding:5px 0;color:#454a6c;text-decoration:none}nav a:hover{text-decoration:underline}
.g{padding-top:64px}.g>p{color:#454a6c;margin-top:12px}
section{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,3fr);gap:clamp(20px,4vw,56px);padding:34px 0;border-top:1px solid #d3deed}
dl{margin:20px 0 0;display:grid;grid-template-columns:7.5em 1fr;gap:4px 12px;font-size:14px;line-height:1.5;color:#454a6c;max-width:46rem}dt{color:#1c1c6e;font-weight:500}dd{margin:0}.c{color:#0c6a70}
.b{list-style:none;margin:0;padding:0;display:grid;gap:8px;align-content:start}.b li{border:1.5px dashed #a9b8de;border-radius:10px;padding:12px 14px;font-size:14px;line-height:1.45;color:#454a6c;min-height:76px}
.nb{font-size:14px;line-height:1.5;color:#5c6084}
.go{display:inline-block;background:#1c1c6e;color:#fff;border-radius:22px;padding:9px 18px;text-decoration:none;font-size:15px}
.sh{display:grid;gap:22px;margin-top:26px}article{background:#e6edf7;border-radius:14px;padding:clamp(20px,4vw,44px)}h4{font:600 16px/1.3 Inter,system-ui,sans-serif;color:#1c1c6e;margin:24px 0 8px}
article ul{margin:0;padding-left:1.2em;max-width:66ch}article li{padding:4px 0}article .k{list-style:none;padding:0}.k li{padding:5px 0 5px 28px;position:relative}.k li::before{content:"";position:absolute;left:0;top:11px;width:14px;height:14px;border:1.5px solid #5c6084;border-radius:3px;background:#fff}
.f p{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.6fr);gap:14px;margin:0;padding:10px 0;border-bottom:1.5px dotted #8f9bc0;max-width:none}.f b{font-weight:500}.f span{font-size:15px;color:#454a6c}.n{margin:24px 0 0;color:#454a6c;font-size:15px}
.under{grid-column:1/-1;display:grid;gap:34px;margin-top:10px}.m h4{font-size:19px;margin:0 0 10px}.m ol,.m ul{margin:0;padding-left:1.7em;max-width:66ch}.m li{padding:5px 0}.m .n{margin:10px 0 0;font-size:14px}.w{overflow-x:auto}table{border-collapse:collapse;width:100%;min-width:640px;font-size:15px;line-height:1.5}th,td{text-align:left;vertical-align:top;padding:11px 18px 11px 0;border-bottom:1px solid #d3deed}th{font-weight:500;color:#1c1c6e}tbody th{width:20%}blockquote{margin:0;padding-left:18px;border-left:3px solid #a9b8de}blockquote p{margin:0 0 6px}blockquote footer{height:auto;font-size:14px;color:#454a6c}.fig{font:500 34px/1.1 "Space Grotesk",Inter,sans-serif;color:#1c1c6e;display:block}.cl{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.cl figure{margin:0;font-size:14px;color:#454a6c}.cl img{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:10px;margin-bottom:6px}.m .d{font-size:16px;color:#16163a;margin:0;gap:10px 12px}
body>footer{height:70px}
@media(max-width:720px){section,nav{grid-template-columns:1fr}dl{grid-template-columns:1fr;gap:0}dd{margin-bottom:8px}.f p{grid-template-columns:1fr;gap:0}.b li{min-height:0}}
</style></head><body>
<div class="top"><header><h1>${esc(LINE.title)}</h1>${p(LINE.text)}<ol>${LINE.points.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></header></div>
<nav aria-label="All places">${GROUPS.map((g) => `<div><b>${esc(g.name)}</b>${g.places.map((s) => `<a href="#${s}">${esc(PLACES[s].title)}</a>`).join('')}${g === GROUPS.at(-1) ? `<b style="margin-top:18px">To take along</b>${Object.entries(SHEETS).map(([id, x]) => `<a href="#sheet-${id}">${esc(x.title)}</a>`).join('')}<a href="#papers">The six papers, introduced</a>` : ''}</div>`).join('')}</nav>
<main>${GROUPS.map((g) => `<div class="g"><h2>${esc(g.name)}</h2><p>${esc(WHY[g.name] || '')}</p>${g.places.map(place).join('')}</div>`).join('')}<div class="g"><h2>To take along</h2><p>One page each, for the moment you need it.</p><div class="sh">${Object.entries(SHEETS).map(sheet).join('')}</div></div><div class="g" id="papers"><h2>The six papers, introduced</h2><p>An offer for the papers’ own pages. Not on the site: the researcher decides.</p>${PAPERS.map((x) => `<section><div class="t"><h3>${esc(publicationRecords[x.id].title)}</h3>${p(paragraphs(x.text))}</div><p class="nb">${esc(publicationRecords[x.id].journal)}, ${publicationRecords[x.id].year}</p></section>`).join('')}</div></main><footer></footer>
</body></html>`);
console.log(process.argv[2], known.length, 'places');
