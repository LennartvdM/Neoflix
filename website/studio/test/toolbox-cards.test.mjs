/**
 * What the public toolbox does with cards and checklists — the two things
 * it does that GitBook does not (coloured cards with a mark; task lists a
 * reader can tick). Uses the real site compiler and real pages.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compilePage, wholeCardColor } from '../../scripts/lib/compile-docs.mjs';
import { tasksIn } from '../../pages/toolbox/blocks/checklistKeys.js';
import { CARD_COLORS, CARD_MARKS, CARD_MEANINGS } from '../../shared/cardTones.js';

const DOCS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../docs-content');
const ctx = () => ({ assetMap: new Map(), pageSlugs: new Set(['welcome/who-is-this-for', 'a/b']), usedAssets: new Set() });
const find = (node, type, out = []) => {
  if (node && typeof node === 'object') {
    if (node.type === type) out.push(node);
    (node.children || []).forEach((c) => find(c, type, out));
  }
  return out;
};
const cardsOf = (md, rel = 'a/b.md') => find(compilePage(md, rel, ctx()).ast, 'cards').map((n) => n.cards);

test('a card keeps its colour and its mark; anything outside the palette is dropped', () => {
  const [cards] = cardsOf(
    '<table data-view="cards"><thead><tr><th></th></tr></thead><tbody>' +
      '<tr data-color="green" data-mark="check"><td><strong>Do</strong></td></tr>' +
      '<tr data-color="red" data-mark="cross"><td><strong>Don’t</strong></td></tr>' +
      '<tr data-color="purple"><td>Just a colour</td></tr>' +
      '<tr data-color="hotpink" data-mark="skull"><td>Not ours</td></tr>' +
      '<tr><td>Plain</td></tr>' +
      '</tbody></table>',
  );
  assert.deepEqual(
    cards.map((c) => [c.color ?? null, c.mark ?? null]),
    [['green', 'check'], ['red', 'cross'], ['purple', null], [null, null], [null, null]],
  );
  assert.match(cards[0].body, /Do/);
});

test('every meaning the editor offers pairs a palette colour with a mark', () => {
  for (const m of CARD_MEANINGS) {
    assert.ok(CARD_COLORS.includes(m.color), m.id);
    assert.ok(CARD_MARKS.includes(m.mark), m.id);
  }
});

test('the header says which column is the link and which the cover; the rest is the card', () => {
  const [cards] = cardsOf(
    '<table data-view="cards"><thead><tr><th></th><th></th><th data-hidden data-card-target data-type="content-ref"></th></tr></thead><tbody>' +
      '<tr><td><strong>Title</strong></td><td>Words with <a href="../welcome/who-is-this-for.md">a link of their own</a></td><td><a href="../welcome/who-is-this-for.md">who-is-this-for.md</a></td></tr>' +
      '</tbody></table>',
  );
  assert.equal(cards[0].href, '/toolbox/welcome/who-is-this-for');
  assert.match(cards[0].body, /Title/);
  assert.match(cards[0].body, /href="\/toolbox\/welcome\/who-is-this-for"/, 'a link inside the card is resolved like any other');
  assert.doesNotMatch(cards[0].body, /who-is-this-for\.md/, 'the target column is not shown as text');
});

test('a card whose words sit in the last column is not mistaken for an empty one', () => {
  // The real page: "Cons" lives in the third cell. The old rule ("the last
  // cell is the link") compiled it to a card with nothing in it.
  const rel = 'level-1-fundamentals/4.-learning-from-success-stories/nicu-in-vienna-austria.md';
  const groups = cardsOf(fs.readFileSync(path.join(DOCS, rel), 'utf8'), rel);
  const all = groups.flat();
  const cons = all.find((c) => /Cons/.test(c.body));
  assert.ok(cons, 'the Cons card has its heading');
  assert.match(cons.body, /consent is challenging/);
  assert.ok(!cons.href, 'and it is a panel, not a link to nowhere');
  assert.ok(all.every((c) => c.body.replace(/<[^>]+>/g, '').trim()), 'no card on the page is empty');
});

test('large cards are cards whichever way round GitBook wrote the attributes', () => {
  const row = '<thead><tr><th></th></tr></thead><tbody><tr><td>One</td></tr></tbody></table>';
  const nodes = (md) => find(compilePage(md, 'a/b.md', ctx()).ast, 'cards');
  const [a] = nodes(`<table data-view="cards" data-card-size="large">${row}`);
  const [b] = nodes(`<table data-card-size="large" data-view="cards">${row}`);
  const [c] = nodes(`<table data-view="cards">${row}`);
  assert.equal(a.size, 'large');
  assert.equal(b?.size, 'large', 'size before view: this order fell through as a raw table');
  assert.equal(c.size, undefined);
});

test('a card written entirely in green or red is a Do or a Don’t; a coloured word is not', () => {
  const mark = (c, t) => `<mark style="color:${c};">${t}</mark>`;
  assert.equal(wholeCardColor(mark('green', 'All of it')), 'green');
  assert.equal(wholeCardColor(`<p>${mark('red', 'One')}</p><p>${mark('red', 'Two')}</p>`), 'red');
  assert.equal(wholeCardColor(`${mark('green', 'Part')} and the rest`), null, 'only part of the card is coloured');
  assert.equal(wholeCardColor(`${mark('green', 'Yes')} ${mark('red', 'No')}`), null, 'two colours');
  assert.equal(wholeCardColor(mark('hotpink', 'Not ours')), null);
  assert.equal(wholeCardColor('Plain'), null);

  const [cards] = cardsOf(
    '<table data-card-size="large" data-view="cards"><thead><tr><th></th></tr></thead><tbody>' +
      `<tr><td>${mark('green', 'Do this')}</td></tr><tr><td>${mark('red', 'Not this')}</td></tr>` +
      `<tr><td>${mark('blue', 'A title')} and words</td></tr>` +
      `<tr data-color="orange"><td>${mark('green', 'She chose orange')}</td></tr>` +
      '</tbody></table>',
  );
  assert.deepEqual(
    cards.map((c) => [c.color ?? null, c.mark ?? null]),
    [['green', 'check'], ['red', 'cross'], [null, null], ['orange', null]],
    'a colour she picked herself is never overruled by the colour of the text',
  );
});

test('no card table in the toolbox is left as a raw table', () => {
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith('.md') ? [path.join(dir, e.name)] : []));
  let tables = 0;
  for (const file of walk(DOCS)) {
    const raw = fs.readFileSync(file, 'utf8');
    const written = (raw.match(/<table\b[^>]*data-view="cards"/g) || []).length;
    if (!written) continue;
    const compiled = find(compilePage(raw, path.relative(DOCS, file), ctx()).ast, 'cards').length;
    assert.equal(compiled, written, path.relative(DOCS, file));
    tables += written;
  }
  assert.ok(tables > 10, `expected the toolbox's card tables, found ${tables}`);
});

test('no card anywhere in the toolbox compiles to nothing', () => {
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith('.md') ? [path.join(dir, e.name)] : []));
  let seen = 0;
  for (const file of walk(DOCS)) {
    const raw = fs.readFileSync(file, 'utf8');
    if (!raw.includes('data-view="cards"')) continue;
    const rel = path.relative(DOCS, file).split(path.sep).join('/');
    for (const card of cardsOf(raw, rel).flat()) {
      seen += 1;
      assert.ok(card.src || card.body.replace(/<[^>]+>/g, '').trim(), `${rel}: a card with no words and no picture`);
    }
  }
  assert.ok(seen > 20, `only ${seen} cards found — is docs-content where this test expects it?`);
});

// ---------------------------------------------------------------------------

const task = (text, checked = false, extra = []) => ({ type: 'listItem', checked, children: [{ type: 'paragraph', children: [{ type: 'text', value: text }] }, ...extra] });
const list = (...items) => ({ type: 'list', children: items });
const keys = (ast) => [...tasksIn(ast).values()].map((t) => t.key);

test('a task is remembered by its words: reordering the page moves no ticks', () => {
  const a = task('Obtain consent');
  const b = task('Cut the video');
  const c = task('Invite the providers');
  const before = keys({ type: 'root', children: [list(a, b, c)] });
  const after = keys({ type: 'root', children: [list(task('A new first step'), c, a, b)] });
  assert.equal(new Set(before).size, 3);
  assert.deepEqual(after.slice(1), [before[2], before[0], before[1]]);
});

test('two tasks with the same words are still two boxes', () => {
  const k = keys({ type: 'root', children: [list(task('Check the camera'), task('Check the camera'), task('Check the camera'))] });
  assert.equal(new Set(k).size, 3);
});

test('a nested checklist does not change what its parent is called', () => {
  const alone = keys({ type: 'root', children: [list(task('Video editing'))] })[0];
  const withKids = keys({ type: 'root', children: [list(task('Video editing', false, [list(task('Cut it'), task('Pick a theme'))]))] });
  assert.equal(withKids[0], alone);
  assert.equal(withKids.length, 3);
});

test('what the page ticks by default is where a reader starts; plain bullets are not tasks', () => {
  const ast = { type: 'root', children: [list(task('Done already', true), task('Still to do')), list({ type: 'listItem', checked: null, children: [] })] };
  assert.deepEqual([...tasksIn(ast).values()].map((t) => t.initial), [true, false]);
});
