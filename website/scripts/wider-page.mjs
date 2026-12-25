/**
 * wider-page.mjs — a sketch of the wider site as one HTML file, with its drawings in it.
 *   node scripts/wider-page.mjs <in.html> <dir with pictures> <out.html>
 * `{{name}}` in the page becomes <dir>/name.webp. Each picture is in the file once.
 */
import { readFileSync, writeFileSync } from 'node:fs';
const [from, dir, out] = process.argv.slice(2);
const used = new Set();
const html = readFileSync(from, 'utf8').replace(/src="\{\{([\w-]+)\}\}"/g, (_, n) => (used.add(n), `data-src="${n}"`));
const media = Object.fromEntries([...used].map((n) => [n, `data:image/webp;base64,${readFileSync(`${dir}/${n}.webp`).toString('base64')}`]));
writeFileSync(out, html.replace('</body>', () => `<script>{const m=${JSON.stringify(media)};document.querySelectorAll('[data-src]').forEach(i=>i.src=m[i.dataset.src])}</script></body>`));
console.log(out, Object.keys(media).length, 'pictures');
