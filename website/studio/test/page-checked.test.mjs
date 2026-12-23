// The day someone last found a page still right (pages/toolbox/checked.js):
// what counts as one, when it is due again, who is next, and how a change says it.
//
//   node --test studio/test/page-checked.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkedOn, inWords, isDue, progress } from '../../pages/toolbox/checked.js';
import { parsePage } from '../core/gitbook/parse.js';
import { serializePage } from '../core/gitbook/serialize.js';
import { summarize } from '../core/changeSummary.js';

const page = (header, body = 'We record on the ward.') => `${header ? `---\n${header}---\n\n` : ''}# Ward A\n\n${body}\n`;
const put = (text, header) => {
  const p = parsePage(text);
  return serializePage(p, { doc: p.doc, title: p.title, titleAnchor: p.titleAnchor, frontmatter: { ...p.frontmatter?.data, ...header } });
};

test('only a day that exists is a day', () => {
  assert.equal(checkedOn({ checked: '2026-12-23' }), '2026-12-23');
  for (const checked of [undefined, null, '', true, 2026, {}, 'yesterday', '2026-13-01', '2026-12-41']) assert.equal(checkedOn({ checked }), null);
  assert.equal(checkedOn(undefined), null);
  assert.equal(inWords('2026-12-03'), '3 December 2026');
});

test('it is due again after a year', () => {
  assert.ok(!isDue('2026-12-23', '2027-12-23'));
  assert.ok(isDue('2026-12-23', '2027-12-24'));
  assert.ok(!isDue(null, '2027-12-24'));
});

test('next is the first page after this one that is open, from the top again at the end', () => {
  const pages = ['a', 'b', 'c', 'd'].map((rel) => ({ rel, checked: { b: '2026-12-01', c: '2025-01-01' }[rel] || null }));
  const at = (rel) => progress(pages, rel, '2026-12-23');
  assert.deepEqual([at('a').done, at('a').of], [1, 4]);
  assert.deepEqual(['a', 'c', 'd'].map((r) => at(r).next.rel), ['c', 'd', 'a']);
  assert.equal(progress(pages.map((p) => ({ ...p, checked: '2026-12-02' })), 'a', '2026-12-23').next, null);
  assert.equal(progress([], 'a', '2026-12-23').next, null);
});

test('put on a page and taken off, the page is what it was', () => {
  for (const src of [page('description: On the ward.\n'), page('')]) {
    const out = put(src, { checked: '2026-12-23' });
    assert.equal(checkedOn(parsePage(out).frontmatter.data), '2026-12-23');
    assert.equal(put(out, { checked: null }), src);
  }
});

test('a change request says which pages were only read, and counts no words for it', () => {
  const ward = (n) => page('description: On the ward.\n').replace('Ward A', `Ward ${n}`);
  const checked = (t) => put(t, { checked: '2026-12-23' });
  const said = summarize(['A', 'B', 'C'].map((n) => ({ path: `docs-content/wards/${n}.md`, before: ward(n), after: checked(ward(n)) })));
  assert.match(said.summary, /Checked, and still right: Ward A, Ward B, Ward C/);
  assert.doesNotMatch(said.summary, /Edited|words/);
  assert.match(said.title, /check 3 pages/i);
  const both = summarize([{ path: 'docs-content/wards/A.md', before: ward('A'), after: checked(ward('A')).replace('We record', 'We often record') }]).summary;
  assert.match(both, /Edited .*checked: the rest is still right; \+1 \/ −0 words/);
  assert.match(summarize([{ path: 'docs-content/wards/A.md', before: checked(ward('A')), after: ward('A') }]).summary, /no longer marked as checked/);
});
