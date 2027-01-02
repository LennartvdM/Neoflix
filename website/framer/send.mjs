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
// Framer takes a file in after all it asks for, so files that ask for each other in a ring can't go in (in-framer.js): said here, before anything goes up.
const asks = (name) => [...code[name].matchAll(/["'](\.\.?\/[^"']+\.tsx)["']/g)].map((m) => relative('/', resolve('/', dirname(name), m[1]))).filter((it) => code[it]);
const seen = new Set();
const visit = (name, way = []) => {
  if (way.includes(name)) throw new Error(`these files ask for each other: ${[...way.slice(way.indexOf(name)), name].join(' → ')}`);
  if (seen.has(name)) return;
  asks(name).forEach((it) => visit(it, [...way, name]));
  seen.add(name);
};
Object.keys(code).forEach((name) => visit(name));
const media = JSON.parse(readFileSync(resolve(out, 'media.json'), 'utf8'));
const there = JSON.parse(readFileSync(resolve(out, '../on-framer.json'), 'utf8'));
const content = JSON.parse(readFileSync(resolve(out, 'content.json'), 'utf8'));
const images = Object.fromEntries(Object.entries(media).filter(([path, { sha }]) => path.endsWith('.webp') && there[path]?.sha !== sha).map(([path, { name }]) => [path, `data:image/webp;base64,${readFileSync(resolve(out, 'media', name)).toString('base64')}`]));
for (const [name, it] of Object.entries({ code, images, content: { ...content, images: Object.fromEntries(content.pages.map(({ still }) => [still, there[still]?.url])) } })) {
  writeFileSync(resolve(out, `send/${name}.json`), JSON.stringify(it));
  console.log(`${name}.json ${Math.round(statSync(resolve(out, `send/${name}.json`)).size / 1024)} kB`);
}
console.log('by themselves:', Object.entries(media).filter(([path, { sha }]) => !/\.(webp|docx)$/.test(path) && there[path]?.sha !== sha).map(([path, { name }]) => `${path} (${name})`).join(', '));

// The programs that take it in, whole, with the addresses of what was uploaded: node framer/send.mjs <address of code.json> <address of content.json> → out/send/programs.json. In Framer:
//   const p = await (await fetch('<its address>')).json(); const AF = Object.getPrototypeOf(async () => {}).constructor; return await new AF('api', 'fetch', p.code)(api, fetch);      (then p.cms, then p.sheet)
const [, , codeAt, contentAt] = process.argv;
if (codeAt) {
  const look = readFileSync(resolve(out, 'code/engine/look.tsx'), 'utf8');
  const given = (name) => new RegExp(`const ${name} = ([\\s\\S]*?);\\n(?:const|export|/\\*\\*)`).exec(look)[1];
  const program = (name) => readFileSync(resolve(out, '..', `${name}-in-framer.js`), 'utf8');
  writeFileSync(resolve(out, 'send/programs.json'), JSON.stringify({
    code: readFileSync(resolve(out, '../in-framer.js'), 'utf8').replace("'__URL__'", JSON.stringify(codeAt)),
    cms: program('cms').replace("fetch('__URL__')", `fetch(${JSON.stringify(contentAt)})`),
    moved: readFileSync(resolve(out, '../moved.html'), 'utf8'), // (no program: the text of the custom code "Old addresses")
    sheet: program('sheet').replace('= __LOOK__', () => `= { LOOK: ${given('LOOK')}, GROUPS: ${given('GROUPS')}, SPECIMENS: ${given('SPECIMENS')} }`),
  }));
}
