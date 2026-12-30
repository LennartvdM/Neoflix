/**
 * push.mjs — puts what build.mjs made into a Framer project, by Framer's Server API. The same command every time: what is there already stays.
 *
 *   FRAMER_PROJECT=<address of the project> FRAMER_API_KEY=<key> node framer/push.mjs [media] [code] [pages]
 *   node framer/push.mjs --dry        the whole way with nobody at the other end: what it would do
 *
 * It never publishes and never deploys: that is the owner's yes, in Framer or in so many words.
 * The key is made in the project's Site Settings and stays out of git and out of chat (README.md). In a Claude cloud session the proxy puts it in:
 * then FRAMER_API_KEY is any word at all.
 *
 *   media   each file once (by its sha256): out/media → Framer's servers. What is where is remembered in media.json, beside this file, in git.
 *   code    the code files, those first that others ask for; what is ours in the project and no longer in out/code goes.
 *   pages   two collections, Pages and Parts (content.mjs). By slug: an item that is there is changed, not made again.
 *
 * `framer-api` is not a dependency of the site: `npm i --no-save framer-api@5.2.1` in website/ first.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, extname, posix, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, 'out');
const dry = process.argv.includes('--dry');
const asked = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const wants = (what) => !asked.length || asked.includes(what);
const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
const TYPE = { '.webp': 'image/webp', '.webm': 'video/webm', '.mp4': 'video/mp4', '.woff2': 'font/woff2' };

/** Nobody at the other end: says yes to everything, and keeps count. */
const nobody = () => {
  let n = 0;
  const collection = (name) => { const fields = []; return { id: `c${(n += 1)}`, name, getFields: async () => fields, addFields: async (more) => { fields.push(...more.map((f) => ({ ...f, id: `f${(n += 1)}` }))); return fields; }, getItems: async () => [], addItems: async (items) => { items.forEach(({ slug, fieldData }) => { if (!slug || Object.keys(fieldData).some((k) => k === 'undefined')) throw new Error(`an item without a slug or with a field nobody knows: ${slug}`); }); }, removeItems: async () => {} }; };
  return { uploadImage: async ({ name }) => ({ url: `https://example.invalid/images/${name}` }), uploadFile: async ({ name }) => ({ url: `https://example.invalid/assets/${name}` }), getCodeFiles: async () => [], createCodeFile: async () => ({}), getCollections: async () => [], createCollection: async (name) => collection(name), disconnect: async () => {} };
};
const connects = async () => {
  if (dry) return nobody();
  const { FRAMER_PROJECT, FRAMER_API_KEY } = process.env;
  if (!FRAMER_PROJECT || !FRAMER_API_KEY) throw new Error('FRAMER_PROJECT and FRAMER_API_KEY are needed (or --dry)');
  const { connect } = await import('framer-api');
  return connect(FRAMER_PROJECT, FRAMER_API_KEY);
};
const framer = await connects();
try {
  // MEDIA
  const kept = resolve(here, 'media.json');
  const where = !dry && existsSync(kept) ? read(kept) : {};
  const media = read(resolve(out, 'media.json'));
  if (wants('media')) {
    let sent = 0;
    for (const [path, { name, sha }] of Object.entries(media)) {
      if (where[path]?.sha === sha) continue;
      const type = TYPE[extname(name)];
      if (!type) throw new Error(`what kind of file is ${name}?`);
      const file = { bytes: new Uint8Array(readFileSync(resolve(out, 'media', name))), mimeType: type };
      const { url } = type.startsWith('image/') ? await framer.uploadImage({ image: file, name }) : await framer.uploadFile({ file, name });
      where[path] = { sha, url };
      sent += 1;
      if (!dry) writeFileSync(kept, `${JSON.stringify(where, null, 1)}\n`); // (at once: it may stop halfway)
    }
    console.log(`media: ${sent} sent, ${Object.keys(media).length - sent} there already`);
  }

  // CODE
  if (wants('code')) {
    const files = {};
    const walk = (dir) => readdirSync(dir, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(resolve(dir, e.name)) : (files[relative(resolve(out, 'code'), resolve(dir, e.name))] = readFileSync(resolve(dir, e.name), 'utf8'))));
    walk(resolve(out, 'code'));
    const missing = Object.keys(media).filter((path) => !where[path]);
    if (missing.length) throw new Error(`not on Framer's servers yet: ${missing.join(', ')}`);
    for (const [path, { name }] of Object.entries(media)) files['NeoflixMedia.tsx'] = files['NeoflixMedia.tsx'].replace(`__MEDIA__/${name}`, where[path].url);
    // Those first that others ask for.
    const asks = (name) => [...files[name].matchAll(/["'](\.\.?\/[^"']+\.tsx)["']/g)].map(([, to]) => posix.join(posix.dirname(name), to)).filter((to) => files[to]);
    const order = [];
    const visit = (name, way = []) => { if (order.includes(name) || way.includes(name)) return; asks(name).forEach((to) => visit(to, [...way, name])); order.push(name); };
    Object.keys(files).sort().forEach((name) => visit(name));
    const there = new Map((await framer.getCodeFiles()).map((file) => [(file.path || file.name).replace(/^\//, ''), file]));
    const did = { made: 0, changed: 0, same: 0, gone: 0 };
    for (const name of order) {
      const file = there.get(name);
      if (!file) { await framer.createCodeFile(name, files[name]); did.made += 1; } else if (file.content !== files[name]) { await file.setFileContent(files[name]); did.changed += 1; } else did.same += 1;
    }
    // (Only what is ours, by the line at the top of it.)
    for (const [name, file] of there) if (!files[name] && file.content.startsWith('// Made by website/framer/build.mjs')) { await file.remove(); did.gone += 1; }
    console.log('code:', did);
  }

  // PAGES
  if (wants('pages')) {
    const { pages, parts } = read(resolve(out, 'content.json'));
    const all = await framer.getCollections();
    const collection = async (name, fields) => {
      const it = all.find((c) => c.name === name) || (await framer.createCollection(name));
      const has = await it.getFields();
      const missing = fields.filter((f) => !has.some((h) => h.name === f.name));
      if (missing.length) await it.addFields(missing);
      const id = Object.fromEntries((await it.getFields()).map((f) => [f.name, f.id]));
      return { it, id };
    };
    const fill = async ({ it, id }, items) => {
      const was = new Map((await it.getItems()).map((item) => [item.slug, item.id]));
      const data = items.map(({ slug, values }) => ({ ...(was.has(slug) ? { id: was.get(slug) } : {}), slug, fieldData: Object.fromEntries(Object.entries(values).map(([name, value]) => { if (!id[name]) throw new Error(`no field ${name}`); return [id[name], value]; })) }));
      for (let n = 0; n < data.length; n += 25) await it.addItems(data.slice(n, n + 25));
      const gone = [...was].filter(([slug]) => !items.some((item) => item.slug === slug)).map(([, one]) => one);
      if (gone.length) await it.removeItems(gone);
      return new Map((await it.getItems()).map((item) => [item.slug, item.id]));
    };
    const text = (value) => ({ type: 'string', value });
    const rich = (value) => ({ type: 'formattedText', value, contentType: 'html' });
    const number = (value) => ({ type: 'number', value });
    const Pages = await collection('Pages', [['Title', 'string'], ['Order', 'number'], ['Tag', 'string'], ['Summary', 'string'], ['Answer', 'formattedText'], ['Not known', 'formattedText'], ['Sources', 'formattedText'], ['Place', 'string'], ['Picture', 'image'], ['Film address', 'string'], ['Previous', 'string'], ['Previous title', 'string'], ['Next', 'string'], ['Next title', 'string'], ['Chapter', 'string'], ['Has units', 'boolean'], ['Leiden', 'formattedText'], ['Vienna', 'formattedText'], ['Philadelphia', 'formattedText'], ['Melbourne', 'formattedText']].map(([name, type]) => ({ name, type })));
    const ids = await fill(Pages, pages.map((p) => ({ slug: p.slug, values: { Title: text(p.title), Order: number(p.order), Tag: text(p.tag), Summary: text(p.summary), Answer: rich(p.answer), 'Not known': rich(p.unknown), Sources: rich(p.sources), Place: text(p.place), Picture: { type: 'image', value: where[p.still]?.url ?? null }, Previous: text(p.previous), Next: text(p.next), 'Previous title': text(p.previousTitle), 'Next title': text(p.nextTitle), 'Film address': text(p.film), Chapter: text(p.chapter), 'Has units': { type: 'boolean', value: !!p.units }, ...Object.fromEntries((p.units || []).map((unit) => [unit.name, rich(unit.body)])) } })));
    const Parts = await collection('Parts', [...[['Name', 'string'], ['Order', 'number'], ['Page slug', 'string'], ['Kind', 'string'], ['Text', 'formattedText'], ['From', 'formattedText'], ['Figure', 'number'], ['Says all', 'boolean']].map(([name, type]) => ({ name, type })), { name: 'Page', type: 'collectionReference', collectionId: Pages.it.id }]);
    await fill(Parts, parts.map((p) => ({ slug: p.slug, values: { Name: text(p.name), Order: number(p.order), 'Page slug': text(p.page), Kind: text(p.kind), Text: rich(p.body), From: rich(p.from), Figure: number(p.figure), 'Says all': { type: 'boolean', value: p.says }, ...(ids.has(p.page) ? { Page: { type: 'collectionReference', value: ids.get(p.page) } } : {}) } })));
    console.log(`pages: ${pages.length}, parts: ${parts.length}`);
  }
} finally {
  await framer.disconnect();
}
console.log(dry ? 'dry: nobody was at the other end' : 'done. Nothing is published.');
