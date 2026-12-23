// The travelling story (website/travelling) and what the Studio may do to it.
//
//   node --test studio/test/travelling.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile, execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { QUESTIONS, SOURCES, STORY, TOOLBOX_TREE, UNITS } from '../../travelling/places.js';
import { arrange } from '../../travelling/captions.js';
import { cellOf, sceneOf, spotAt } from '../../travelling/world.js';
import { papersWithPages, paperPath } from '../../pages/publications/paper.js';
import { SITE_PAGES } from '../../site.pages.js';
import { fieldsOf, valueIn } from '../core/describedPage.js';
import { summarize } from '../core/changeSummary.js';
import { getField, setField } from '../core/jsfields.js';
import { onlyWords } from '../core/onlyWords.js';

const ROOT = new URL('../../../', import.meta.url);
const FILE = 'website/travelling/places.js';
const read = (p) => readFileSync(new URL(p, ROOT), 'utf8');
const page = SITE_PAGES.find((p) => p.id === 'travelling');
const [story, questions] = page.edit.blocks;

test('every scene with real footage has a switch, and every switch has footage', () => {
  const folder = 'website/travelling/film/scenes/';
  const used = readdirSync(new URL(folder, ROOT)).flatMap((f) => [...read(folder + f).matchAll(/broll\('(\w+)'[^\n]*/g)].map(([line, name]) => ({ name, id: /clipOn\('(\w+)'\)/.exec(line)?.[1] })));
  const listed = STORY.filter((b) => b.clip).map((b) => ({ name: b.clip.name, id: b.id }));
  const sorted = (l) => l.map((x) => `${x.id}: ${x.name}`).sort();
  assert.deepEqual(sorted(used), sorted(listed), 'give the scene `clip: { name, on: true }` in places.js, and broll() `on: () => clipOn(id)`');
  for (const { name } of listed) for (const ext of ['mp4', 'webp']) assert.ok(existsSync(new URL(`website/public/videos/broll/${name}.${ext}`, ROOT)), `${name}.${ext}`);
});

test('every word that is drawn can be changed, and changing it changes only words', () => {
  const src = read(FILE);
  const drawn = [];
  STORY.forEach((b) => ['tag', 'h', 'turn', 'on'].concat((b.parts || []).map((_, i) => `parts[${i}]`)).forEach((k) => valueIn(b, k) !== undefined && drawn.push([story, `STORY[id=${b.id}]`, k])));
  QUESTIONS.forEach((q) => {
    ['question', 'short', 'edge'].forEach((k) => drawn.push([questions, `QUESTIONS[id=${q.id}]`, k]));
    q.cells.forEach((c, u) => c && ['h', 'b', 'all', ...(c.parts || []).map((_, i) => `parts[${i}]`)].forEach((k) => c[k] !== undefined || k.startsWith('parts') ? drawn.push([questions, `QUESTIONS[id=${q.id}]`, `cells[${u}].${k}`]) : null));
  });
  assert.ok(drawn.length > 150);
  for (const [block, base, at] of drawn) {
    const field = fieldsOf(block).find((f) => f.at === at);
    assert.ok(field, `${base}.${at} has no field in site.pages.js`);
    assert.equal(typeof getField(src, `${base}.${at}`), 'string', `${base}.${at}`);
  }
  for (const at of ['STORY[id=offer].clip.on', 'QUESTIONS[id=kept-for].cells[2].parts[1]']) {
    const next = setField(src, at, at.endsWith('on') ? !getField(src, at) : 'Other words.');
    assert.ok(onlyWords(FILE, src, next), at);
  }
});

test('a change request says what was switched and which hospital’s words changed', () => {
  const before = setField(read(FILE), 'STORY[id=offer].clip.on', true);
  const was = (at) => getField(before, at).trim();
  let after = setField(before, 'STORY[id=offer].clip.on', false);
  after = setField(after, 'QUESTIONS[id=kept-for].cells[0].h', 'Other words.');
  after = setField(after, 'QUESTIONS[id=kept-for].cells[2].parts[1]', 'Words in its second part.');
  const { summary } = summarize([{ path: FILE, before, after }]);
  const has = (line) => assert.ok(summary.includes(line), `${line}\n\nnot in\n${summary}`);
  has(`“${was('STORY[id=offer].tag')}”, real footage in this scene: switched off`);
  has(`“${was('QUESTIONS[id=kept-for].question')}”, Leiden, the short answer: `);
  has(`“${was('QUESTIONS[id=kept-for].question')}”, Philadelphia, the second part: `);
});

test('an answer in parts is one text where that is needed, and has as many places as parts', () => {
  const inParts = QUESTIONS.flatMap((q, i) => q.cells.map((c, u) => [c, cellOf(i, u)])).filter(([c]) => c?.parts);
  assert.ok(inParts.length);
  for (const [c, told] of inParts) assert.equal(told.b, [...c.parts, c.all].filter(Boolean).join(' '));
  STORY.forEach((b, s) => {
    const { on } = arrange(sceneOf(s));
    if (on) assert.equal(on.length, b.parts.length, b.id);
  });
  QUESTIONS.forEach((q, i) => q.cells.forEach((c, u) => {
    const { on } = arrange(sceneOf(null, i), u);
    if (on && c?.parts) assert.equal(on.length, c.parts.length, `${q.id}, ${UNITS[u].name}`);
  }));
});

test('the preview finds every scene and every answer', () => {
  STORY.forEach((b, s) => assert.deepEqual(spotAt(`#${b.id}`), { s }));
  QUESTIONS.forEach((q, i) => questions.groups.forEach((g, u) => assert.deepEqual(spotAt(`#${q.id}/${g.spot}`), { q: i, u })));
  assert.deepEqual(spotAt('#kept-for'), { q: 4, u: 0 });
  assert.equal(spotAt('#nothing'), null);
  questions.groups.forEach((g, u) => assert.equal(g.label, UNITS[u].name));
});

test('every source and way on has a page', () => {
  const papers = new Set(papersWithPages().map(paperPath));
  const isThere = (to) => papers.has(to) || ['', '/README'].some((end) => existsSync(new URL(`docs-content${to.replace('/toolbox', '')}${end}.md`, ROOT)));
  for (const q of QUESTIONS) for (const name of [...q.under.map(([n]) => n), ...q.cells.flatMap((c) => c?.from || [])]) assert.ok(name === 'own' || SOURCES[name]?.to || SOURCES[name]?.doi, name);
  for (const { to } of [...Object.values(SOURCES), ...TOOLBOX_TREE, ...STORY.map((b) => b.leads || {}), ...UNITS.map((u) => ({ to: u.page }))]) if (to) assert.ok(isThere(to), to);
});

// The map behind the story (seen where there is no 3D) is laid out by rules. This holds the layout to them,
// not the words: a long name there is ugly, and no reason to stop the site from being updated.
test('nothing on the map overlaps', () => {
  const run = "const { QUESTIONS } = await import('./travelling/places.js'); for (const q of QUESTIONS) q.short = 'm'.repeat(16); await import('./scripts/travelling-check.mjs');";
  assert.match(execFileSync(process.execPath, ['--input-type=module', '-e', run], { cwd: new URL('website/', ROOT), encoding: 'utf8' }), /nothing overlaps/);
});

test('one gesture is one step, and everyone who walks by gets round', async () => {
  const run = (name) => new Promise((done, fail) => execFile(process.execPath, [`scripts/${name}.mjs`], { cwd: new URL('website/', ROOT) }, (err, out, said) => (err ? fail(new Error(`${name}\n${out}${said}`)) : done(out))));
  await Promise.all(['travelling-gestures', 'travelling-corridors'].map(run));
});
