// @step Taking in a newer version of the film's code
// Run inside the project (the connector's exec). URL: where code.json was uploaded. A file goes in after all it asks for: written before that, Framer
// compiles the import as `!missing/…` and says nothing about it. So whatever hangs on a changed file is written again as well.
const URL_ = '__URL__';
const code = await (await fetch(URL_)).json();
const join = (from, to) => { const p = from.split('/').slice(0, -1); for (const s of to.split('/')) { if (s === '..') p.pop(); else if (s !== '.') p.push(s); } return p.join('/'); };
const asks = (n) => [...code[n].matchAll(/["'](\.\.?\/[^"']+\.tsx)["']/g)].map((m) => join(n, m[1])).filter((t) => code[t]);
// (A file's node has its last name only; ours stand at the top or in engine/.)
const all = [...new Set(api.tree.getNodesOfTypes('CodeFileNode').flatMap((n) => [n.name, `engine/${n.name}`]))];
const now = {};
for (const n of all) { try { now[n] = (await api.files.read(n)).source; } catch { /* (not a file by that name) */ } }
// Where the pictures and videos are, the project knows: that file stays, unless something new is asked for.
const asked = [...code['NeoflixMedia.tsx'].matchAll(/^ "([^"]+)": /gm)].map((m) => m[1]);
const lacks = asked.filter((path) => !now['NeoflixMedia.tsx']?.includes(`"${path}"`));
if (lacks.length) throw new Error(`upload these first, and add them to NeoflixMedia.tsx: ${lacks.join(', ')}`);
code['NeoflixMedia.tsx'] = now['NeoflixMedia.tsx'];
const order = [];
const visit = (n) => { if (order.includes(n)) return; asks(n).forEach(visit); order.push(n); };
Object.keys(code).sort().forEach(visit);
const same = (n) => now[n] !== undefined && now[n].replace(/\n\/\/ \d+\s*$/, '').trim() === code[n].trim();
const did = { made: [], changed: [], same: 0, gone: [], wrong: [] };
const fresh = new Set();
for (const n of order) {
  if (same(n) && !asks(n).some((t) => fresh.has(t))) { did.same += 1; continue; }
  fresh.add(n);
  const r = now[n] === undefined ? await api.files.create(n, code[n]) : await api.files.write(n, `${code[n].trimEnd()}\n${same(n) ? `// ${Date.now()}\n` : ''}`);
  (now[n] === undefined ? did.made : did.changed).push(n);
  if (r.diagnostics.length) did.wrong.push([n, r.diagnostics.slice(0, 3)]);
}
// What is ours and nobody asks for any more.
for (const n of Object.keys(now)) if (!code[n] && now[n].startsWith('// Made by website/framer/build.mjs')) { try { await api.files.delete(n); did.gone.push(n); } catch (e) { did.wrong.push([n, String(e.message).slice(0, 120)]); } }
return did;
