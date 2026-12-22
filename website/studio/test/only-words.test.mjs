// What counts as only words (core/onlyWords.js): every value the Studio can
// write in the site's own content modules does, and nothing else.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { onlyWords, namesIn, withWordsOf } from '../core/onlyWords.js';
import { SITE_FILES } from '../core/sitePages.js';
import { ADDRESS_FILES } from '../core/addresses.js';
import { getField, setField } from '../core/jsfields.js';

const root = new URL('../../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');

test('every text and number in every content module can be changed', () => {
  let tried = 0;
  for (const [path, { names }] of Object.entries(SITE_FILES)) {
    const src = read(path);
    const go = (value, at) => {
      if (typeof value === 'string' && !value.includes('${')) {
        const next = setField(src, at, `${value} “x” \`\${process.env.HOME}\` ' " \\ \n </script>`);
        assert.ok(onlyWords(path, src, next), `${path} ${at}`);
        tried++;
      } else if (typeof value === 'number') {
        assert.ok(onlyWords(path, src, setField(src, at, value + 1)), `${path} ${at}`);
        tried++;
      } else if (Array.isArray(value)) value.forEach((v, i) => go(v, `${at}[${i}]`));
      else if (value && typeof value === 'object' && !value.$call && !value.$ref && !value.$source) for (const [k, v] of Object.entries(value)) go(v, `${at}[${JSON.stringify(k)}]`);
    };
    for (const name of names) go(getField(src, name), name);
  }
  assert.ok(tried > 10, `${tried} values`);
});

test('lists can be put in another order, and lose or gain an item', () => {
  for (const [path, { names }] of Object.entries(SITE_FILES)) {
    const src = read(path);
    for (const name of names) {
      const v = getField(src, name);
      if (!Array.isArray(v) || v.length < 2) continue;
      assert.ok(onlyWords(path, src, setField(src, name, [...v].reverse())), `${path} ${name} reversed`);
      assert.ok(onlyWords(path, src, setField(src, name, v.slice(1))), `${path} ${name} shorter`);
      assert.ok(onlyWords(path, src, setField(src, name, [...v, v[0]])), `${path} ${name} longer`);
    }
  }
});

test('code is not words, wherever it is put', () => {
  const [path] = Object.keys(SITE_FILES);
  const [name] = SITE_FILES[path].names;
  const file = (value, rest = '') => `import { url } from './url.js';\nconst A = 'a';\nexport const ${name} = ${value};\n${rest}`;
  const was = file("[{ text: 'x', at: url('/a.mp4'), n: -1 }, () => 1]");
  const yes = ["[{ text: `y ${A}`, at: url('/b' + '.mp4'), n: 2 }]", '[() => 1, { text: null }]', "{ 'a b': [true] }"];
  const no = ['[() => 2]', '[fetch("/")]', '[B]', '[url]()', 'url.constructor("x")', '[...A]', "{ ['a']: 1 }", '{ get text() { return 1 } }', '{ text() {} }', '{ __proto__: { a: 1 } }', '`${globalThis.x}`', 'url`x`', 'new url()', '(A, 1)', 'A ? 1 : 2', 'A = 1', '-A', '[,1]', "'a' - 1", 'import("./x.js")', '<a />', 'url(() => 3)'];
  for (const v of yes) assert.ok(onlyWords(path, was, file(v)), v);
  for (const v of no) assert.ok(!onlyWords(path, was, file(v)), v);
  assert.ok(!onlyWords(path, was, file("['x']", 'A;\n')), 'after it');
  assert.ok(!onlyWords(path, was, `${was}// a remark\n`), 'not even a remark outside the values');
  assert.ok(!onlyWords(path, was, file("['x'], more = 1")));
  assert.ok(!onlyWords(path, was, file("['x'")), 'broken');
  assert.ok(!onlyWords(path, was, null));
  assert.ok(!onlyWords(path, null, was));
  assert.ok(!onlyWords('build.sh', 'a', 'a'));
  assert.equal(namesIn('constructor'), null);
});

test('the tables of old addresses', () => {
  for (const path of ADDRESS_FILES) {
    const src = read(path);
    assert.ok(namesIn(path));
    if (!/= \{/.test(src)) continue;
    assert.ok(onlyWords(path, src, src.replace(/= \{/, "= {\n  'an/old-one': 'a/new-one',")));
    assert.ok(!onlyWords(path, src, src.replace(/= \{/, '= {\n  x: process.env,')));
  }
});

test('restoring an old version brings its words back, not its code', () => {
  const path = 'website/pages/home/content.js';
  const then = "import a from './old.js';\nexport let TAGLINE = 'Old words';\na();\n";
  const now = "// Rebuilt.\nexport let TAGLINE = 'New words';\n";
  assert.equal(withWordsOf(path, now, then), "// Rebuilt.\nexport let TAGLINE = 'Old words';\n");
  assert.equal(withWordsOf(path, now, "export let TAGLINE = a('Old words');\n"), null, 'they no longer fit');
  assert.equal(withWordsOf(path, now, "export let OTHER = '';\n"), null);
  assert.equal(withWordsOf(path, now, 'not code ('), null);
  for (const [p] of Object.entries(SITE_FILES)) assert.equal(withWordsOf(p, read(p), read(p)), read(p));
});
