/** headings.test.mjs — a heading gets other words, and the links to it go along (core/headings.js). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { headingsOf, relinkHeadings, renamedHeadings } from '../core/headings.js';
import { summarize } from '../core/changeSummary.js';

const page = (...heads) => `# A page\n\n${heads.map((h) => `## ${h}\n\nWords.\n`).join('\n')}`;
const became = (a, b) => Object.fromEntries([...renamedHeadings(page(...a), page(...b), 'a.md')].map(([id, to]) => [id, to.id]));

test('which heading became which', () => {
  assert.deepEqual(became(['One', 'Two', 'Three'], ['One', 'Second', 'Three']), { two: 'second' });
  assert.deepEqual(became(['One', 'Two'], ['Two', 'One']), {}, 'only moved');
  assert.deepEqual(became(['One', 'Two'], ['One']), {}, 'simply gone');
  assert.deepEqual(became(['One', 'Two'], ['One', 'Two', 'New']), {}, 'only added');
  assert.deepEqual(became(['One', 'Ask for consent'], ['One', 'Something else', 'Ask parents for consent']), { 'ask-for-consent': 'ask-parents-for-consent' }, 'renamed beside a new one: by its words');
  assert.deepEqual(became(['One', 'Old', 'Older'], ['One', 'Unlike']), {}, 'no telling which');
});

test('links to a renamed heading go along, in every form, and nothing else changes', () => {
  const renames = new Map([['a/README.md', new Map([['old', { id: 'new' }]])]]);
  const go = (text, rel) => relinkHeadings(text, rel, renames).text;
  assert.equal(go('[x](a/README.md#old) [y](a#old) [z](/toolbox/a#old) [w](https://b.c/a#old) [v](a/README.md) [u](a/README.md#other) [t](b.md#old)', 'c.md'), '[x](a/README.md#new) [y](a#new) [z](/toolbox/a#new) [w](https://b.c/a#old) [v](a/README.md) [u](a/README.md#other) [t](b.md#old)');
  assert.equal(go('{% content-ref url="README.md#old" %}[README.md#old](README.md#old){% endcontent-ref %}', 'a/z.md'), '{% content-ref url="README.md#new" %}[README.md#new](README.md#new){% endcontent-ref %}');
  assert.equal(go('[here](#old)', 'a/README.md'), '[here](#new)');
  assert.equal(go('[here](#old)', 'c.md'), '[here](#old)', 'a heading of its own page, not of that one');
  assert.equal(go('## New <a href="#old" id="old"></a>', 'a/README.md'), '## New <a href="#old" id="old"></a>', 'GitBook’s mark in a heading is no link');
});

test('a change request says that links went along, not that those pages were edited', () => {
  const { summary } = summarize([
    { path: 'docs-content/a.md', before: page('Old words'), after: page('Other text') },
    { path: 'docs-content/b.md', before: '# Bee\n\n[x](a.md#old-words)\n', after: '# Bee\n\n[x](a.md#other-text)\n' },
  ]);
  assert.match(summary, /Links follow in “Bee”/);
  assert.doesNotMatch(summary, /Edited “?\[?Bee/);
});

test('any heading of the real toolbox can be renamed', () => {
  const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../../docs-content');
  for (const rel of readdirSync(root, { recursive: true }).filter((f) => /\.md$/.test(f) && f !== 'SUMMARY.md')) {
    const raw = readFileSync(path.join(root, rel), 'utf8');
    assert.equal(renamedHeadings(raw, raw, rel).size, 0, rel);
    for (const h of headingsOf(raw, rel)) {
      const line = raw.split('\n').find((l) => /^#{2,6} /.test(l) && l.includes(h.text) && h.text);
      if (!line || raw.split(line).length !== 2) continue;
      const next = raw.replace(line, `${/^#+/.exec(line)[0]} Quite another thing`);
      assert.equal(renamedHeadings(raw, next, rel).get(h.id)?.id, 'quite-another-thing', `${rel}: ${h.text}`);
    }
  }
});
