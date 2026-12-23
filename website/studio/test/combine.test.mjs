// A change request and live that changed the same file (core/combine.js, core/combining.js).
//
//   node --test studio/test/combine.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clashesIn, combineText, finish, plan } from '../core/combine.js';
import { changesFor, combineFile, combining } from '../core/combining.js';
import { MOVED } from '../core/addresses.js';

const all = (pieces, pick) => finish(pieces, clashesIn(pieces).map(() => pick));

test('what one side changed is taken; what both changed is asked', () => {
  const base = 'one\ntwo\nthree\nfour\nfive\n';
  const p = combineText(base, 'one\nTWO\nthree\nfour mine\nfive\n', 'ONE\ntwo\nthree\nfour live\nfive\nsix\n');
  assert.equal(clashesIn(p).length, 1);
  assert.equal(all(p, 'mine'), 'ONE\nTWO\nthree\nfour mine\nfive\nsix\n');
  assert.equal(all(p, 'live'), 'ONE\nTWO\nthree\nfour live\nfive\nsix\n');
  assert.equal(clashesIn(combineText(base, 'x\n', 'x\n')).length, 0, 'the same change twice is one change');
});

test('both changes, when they are different words of one line or two additions', () => {
  const [c] = clashesIn(combineText('We film every birth in the unit.\n', 'We record every birth in the unit.\n', 'We film every birth in the ward.\n'));
  assert.equal(c.both, 'We record every birth in the ward.\n');
  assert.equal(clashesIn(combineText('We film.\n', 'We record.\n', 'We tape.\n'))[0].both, undefined);
  assert.equal(clashesIn(combineText('a\nb\n', 'a\nmine\nb\n', 'a\nlive\nb\n'))[0].both, 'live\nmine\n');
});

test('whichever is chosen everywhere, nothing of one side alone is lost (random texts)', () => {
  let seed = 7;
  const rnd = (n) => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
  const edit = (lines, tag) => lines.flatMap((l, i) => [[l], [l], [l], [l], [], [`${tag}${i}`], [l, `${tag}+${i}`]][rnd(7)]);
  for (let k = 0; k < 400; k++) {
    const base = Array.from({ length: rnd(12) }, (_, i) => `line ${i % 5}`);
    const [m, l] = [edit(base, 'm'), edit(base, 'l')];
    const [b, mine, live] = [base, m, l].map((x) => x.map((y) => `${y}\n`).join(''));
    assert.equal(all(combineText(b, mine, b), 'live'), mine);
    assert.equal(all(combineText(b, b, live), 'mine'), live);
    assert.equal(all(combineText(b, mine, mine), 'mine'), mine);
    const p = combineText(b, mine, live);
    const words = p.map((x) => (typeof x === 'string' ? x : x.mine + x.live)).join('');
    for (const x of [...m.filter((y) => y[0] === 'm'), ...l.filter((y) => y[0] === 'l' && y[1] !== 'i')]) assert.ok(words.includes(`${x}\n`), x);
  }
});

test('files: what to take and what to look at', () => {
  const m = (o) => new Map(Object.entries(o));
  assert.deepEqual(plan(m({ a: 1, b: 1, c: 1, d: 1, e: 1 }), m({ a: 2, b: 1, c: 2, e: 2, f: 1 }), m({ a: 1, b: 2, c: 3, d: 1, e: 2 })), {
    take: [{ path: 'a', sha: 2 }, { path: 'd', delete: true }, { path: 'f', sha: 1 }],
    look: ['c'],
  });
});

test('a content module stays one: live’s code, her words', () => {
  const path = 'website/pages/home/content.js';
  const src = (words, code = '') => `// words\nexport let TAGLINE = '${words}';\n${code}export function setTagline(v) {\n  TAGLINE = v;\n}\n`;
  const f = combineFile({ path, base: src('One.'), mine: src('Mine.'), live: src('Live.', '// newer code\n') });
  assert.equal(changesFor({ take: [], files: [f] }, { [path]: ['mine'] })[0].content, src('Mine.', '// newer code\n'));
  assert.equal(changesFor({ take: [], files: [f] }, { [path]: ['live'] })[0].content, src('Live.', '// newer code\n'));
  // code in the change request that isn't live's never comes along
  const old = combineFile({ path, base: src('One.'), mine: src('Mine.', '// tampered\n'), live: src('Live.') });
  assert.equal(changesFor({ take: [], files: [old] }, { [path]: ['mine'] })[0].content, src('Mine.'));
});

test('a page moved on one side and written in on the other stays one page', async () => {
  const docs = (o) => new Map(Object.entries(o));
  const table = (rows) => `export const MOVED_PAGES = {${rows}};\n\nexport default MOVED_PAGES;\n`;
  const run = async (sides) => {
    const trees = Object.fromEntries(Object.entries(sides).map(([k, v]) => [k, docs(v)]));
    const made = await combining(trees, async (side, path) => sides[side][path] ?? null);
    const out = { ...sides.live };
    for (const c of changesFor(made, {})) c.delete ? delete out[c.path] : (out[c.path] = c.content ?? c.sha);
    return { out, files: made.files };
  };
  const old = { 'docs-content/a.md': '# A\n\none\n\ntwo\n', [MOVED]: table('') };
  const wrote = { ...old, 'docs-content/a.md': '# A\n\none\n\ntwo, live\n' };
  const moved = { 'docs-content/x/a.md': '# A\n\none, moved\n\ntwo\n', [MOVED]: table("\n  'a': 'x/a',\n") };
  const want = { 'docs-content/x/a.md': '# A\n\none, moved\n\ntwo, live\n', [MOVED]: moved[MOVED] };
  assert.deepEqual((await run({ base: old, mine: moved, live: wrote })).out, want);
  assert.deepEqual((await run({ base: old, mine: wrote, live: moved })).out, want);
});

test('two new pages in the same place: no question', () => {
  const path = 'docs-content/SUMMARY.md';
  const f = combineFile({ path, base: '* [A](a.md)\n', mine: '* [A](a.md)\n* [B](b.md)\n', live: '* [A](a.md)\n* [C](c.md)\n' });
  assert.equal(f.text, '* [A](a.md)\n* [C](c.md)\n* [B](b.md)\n');
});

test('words that became editable since she began don’t cost her hers', () => {
  const path = 'website/pages/home/content.js';
  const old = (t) => `export let TAGLINE = '${t}';\n`;
  const now = (t) => `export let TAGLINE = '${t}';\nexport const FOOTER = { line: 'New.' };\n`;
  assert.equal(combineFile({ path, base: old('One.'), mine: old('Hers.'), live: now('One.') }).text, now('Hers.'));
  assert.ok(combineFile({ path, base: old('One.'), mine: old('Hers.'), live: now('Theirs.') }).pieces, 'both changed it: she is asked');
  // What has no place in the file as it is now is asked about, never dropped.
  const f = combineFile({ path, base: `// a\n${old('One.')}`, mine: `// b\n${old('One.')}`, live: now('One.') });
  assert.ok(f.whole);
});
