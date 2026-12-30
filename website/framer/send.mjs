/**
 * send.mjs — for the way in without a key, through Framer's connector for Claude: what build.mjs made, as files to upload (create_upload_url), and
 * the program that takes them in (in-framer.js, run with the connector's exec).
 *   node framer/send.mjs      → framer/out/send/code.json, images.json, content.json
 */
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const out = resolve(dirname(fileURLToPath(import.meta.url)), 'out');
mkdirSync(resolve(out, 'send'), { recursive: true });
const code = {};
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(resolve(dir, e.name)) : (code[relative(resolve(out, 'code'), resolve(dir, e.name))] = readFileSync(resolve(dir, e.name), 'utf8'))));
walk(resolve(out, 'code'));
const media = JSON.parse(readFileSync(resolve(out, 'media.json'), 'utf8'));
const there = JSON.parse(readFileSync(resolve(out, '../on-framer.json'), 'utf8'));
const images = Object.fromEntries(Object.entries(media).filter(([path, { sha }]) => path.endsWith('.webp') && there[path]?.sha !== sha).map(([path, { name }]) => [path, `data:image/webp;base64,${readFileSync(resolve(out, 'media', name)).toString('base64')}`]));
for (const [name, it] of Object.entries({ code, images, content: JSON.parse(readFileSync(resolve(out, 'content.json'), 'utf8')) })) {
  writeFileSync(resolve(out, `send/${name}.json`), JSON.stringify(it));
  console.log(`${name}.json ${Math.round(statSync(resolve(out, `send/${name}.json`)).size / 1024)} kB`);
}
console.log('by themselves:', Object.entries(media).filter(([path, { sha }]) => !/\.(webp|docx)$/.test(path) && there[path]?.sha !== sha).map(([path, { name }]) => `${path} (${name})`).join(', '));
