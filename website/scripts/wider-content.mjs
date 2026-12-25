/**
 * wider-content.mjs — the content of the second layer (wider/content/places.js) as one page to read, with its rough storyboards.
 *   node scripts/wider-content.mjs <out.html>
 */
import { writeFileSync } from 'node:fs';
import { GROUPS, LINE, NAMES, PLACES } from '../wider/content/places.js';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const p = (all) => all.map((x) => `<p>${esc(x)}</p>`).join('');
const nameOf = (n) => NAMES[n] || n;
const known = GROUPS.flatMap((g) => g.places);
for (const slug of Object.keys(PLACES)) if (!known.includes(slug)) throw new Error(`${slug} is in no group`);
const place = (slug) => {
  const x = PLACES[slug];
  return `<section id="${slug}"><div class="t"><h3>${esc(x.title)}</h3>${p(x.text)}
${x.page ? `<p><a class="go" href="${x.page}">Open the finished page</a></p>` : ''}
<dl><dt>Not known</dt><dd>${esc(x.open)}</dd>${x.sheet ? `<dt>To take along</dt><dd>${esc(x.sheet)}</dd>` : ''}<dt>From</dt><dd>${x.from.map((n) => esc(nameOf(n))).join('; ')}</dd>${x.check ? `<dt class="c">To settle</dt><dd>${esc(x.check)}</dd>` : ''}</dl></div>
<ol class="b" aria-label="Rough storyboard">${x.board.map((b) => `<li>${esc(b)}</li>`).join('')}</ol></section>`;
};
writeFileSync(process.argv[2], `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Neoflix wider site</title>
<meta name="claude:search" content="Draft text for the pages behind the Neoflix story: fourteen questions about recording and reviewing care, each answered in a few paragraphs with its sources, what is not known and a rough storyboard. One question links to a finished page.">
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
.go{display:inline-block;background:#1c1c6e;color:#fff;border-radius:22px;padding:9px 18px;text-decoration:none;font-size:15px}
footer{height:70px}
@media(max-width:720px){section,nav{grid-template-columns:1fr}dl{grid-template-columns:1fr;gap:0}dd{margin-bottom:8px}.b li{min-height:0}}
</style></head><body>
<div class="top"><header><h1>${esc(LINE.title)}</h1>${p(LINE.text)}<ol>${LINE.points.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></header></div>
<nav aria-label="All places">${GROUPS.map((g) => `<div><b>${esc(g.name)}</b>${g.places.map((s) => `<a href="#${s}">${esc(PLACES[s].title)}</a>`).join('')}</div>`).join('')}</nav>
<main>${GROUPS.map((g) => `<div class="g"><h2>${esc(g.name)}</h2><p>${esc(g.why)}</p>${g.places.map(place).join('')}</div>`).join('')}</main><footer></footer>
</body></html>`);
console.log(process.argv[2], known.length, 'places');
