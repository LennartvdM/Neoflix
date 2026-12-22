// A change request's title and description, worked out from its files
// (studio/core/changeSummary.js), over the real content files.
//
//   node --test studio/test/change-summary.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { summarize, joinSummary, splitSummary, pageAddress, contentsDiff, SUMMARISED_SITE_FILES } from '../core/changeSummary.js';
import { setField, moveItem } from '../core/jsfields.js';

const ROOT = new URL('../../../', import.meta.url);
const real = (p) => readFileSync(new URL(p, ROOT), 'utf8');
const SITE = 'https://www.neoflix.care';

test('a toolbox page edit names the page, its address, the words and the section', () => {
  const before = '# Obtain consent\n\nIntro words here.\n\n## The form\n\nSign it here.\n\n## Afterwards\n\nKeep a copy.\n';
  const after = '# Obtain consent\n\nIntro words here.\n\n## The form\n\nSign it here, with a witness [present](https://x.org).\n\n## Afterwards\n\nKeep a copy.\n';
  const path = 'docs-content/in-action/record/preparation-and-consent/obtain-consent.md';
  const { title, summary } = summarize([{ path, before, after }], { siteUrl: SITE });
  assert.equal(title, 'Toolbox: edit “Obtain consent”');
  assert.match(summary, /\[Obtain consent\]\(https:\/\/www\.neoflix\.care\/toolbox\/in-action\/record\/preparation-and-consent\/obtain-consent\)/);
  assert.match(summary, /\+4 \/ −0 words; under “The form”; 1 link added/);
  assert.equal(pageAddress('docs-content/welcome/quick-start/README.md'), '/toolbox/welcome/quick-start');
  assert.equal(pageAddress('docs-content/README.md'), '/toolbox');
});

test('new, deleted and moved pages are told apart', () => {
  const page = (t) => `# ${t}\n\nSome words for ${t}.\n`;
  const { title, summary } = summarize([
    { path: 'docs-content/a/new.md', before: null, after: page('Brand new') },
    { path: 'docs-content/a/old.md', before: page('Gone'), after: null },
    { path: 'docs-content/b/moved.md', before: null, after: page('Wanderer') },
    { path: 'docs-content/a/moved.md', before: page('Wanderer'), after: null },
    { path: 'docs-content/c/renamed.md', previousPath: 'docs-content/c/was.md', before: page('Renamed'), after: page('Renamed') },
  ]);
  assert.match(summary, /New page Brand new \(5 words\)/);
  assert.match(summary, /Deleted page “Gone”/);
  assert.match(summary, /Moved Wanderer from \/toolbox\/a\/moved/);
  assert.match(summary, /Moved Renamed from \/toolbox\/c\/was/);
  assert.doesNotMatch(summary, /New page Wanderer|Deleted page “Wanderer”/, 'a move is one line, not an add and a delete');
  assert.equal(title, 'Toolbox: add “Brand new”, delete “Gone”, move 2 pages');
});

test('the table of contents: reordered, renamed, added', () => {
  const src = real('docs-content/SUMMARY.md');
  const lines = src.split('\n');
  const i = lines.findIndex((l) => l.includes('[Who is this for?]'));
  const swapped = [...lines];
  [swapped[i], swapped[i + 1]] = [swapped[i + 1], swapped[i]];
  const out = contentsDiff(src, swapped.join('\n').replace('[FAQ\'s]', '[Questions]'));
  assert.ok(out.some((l) => /reordered the pages under “Welcome”/.test(l)), out.join(' | '));
  assert.ok(out.some((l) => /renamed “FAQ's” to “Questions”/.test(l)), out.join(' | '));
});

test('a new page is not called a reordering, a real one beside it is', () => {
  const src = '* [A](a.md)\n* [B](b.md)\n';
  const page = { path: 'docs-content/c.md', before: null, after: '# C\n' };
  const contents = (after) => ({ path: 'docs-content/SUMMARY.md', before: src, after });
  assert.equal(summarize([page, contents(`${src}* [C](c.md)\n`)]).title, 'Toolbox: add “C”');
  assert.match(summarize([page, contents('* [B](b.md)\n* [A](a.md)\n* [C](c.md)\n')]).title, /add “C”, reorder contents/);
});

test('site words are named for what they are, with short texts before → after', () => {
  const content = real('website/pages/publications/content.js');
  const records = real('website/pages/publications/records.js');
  const neoflix = real('website/pages/neoflix/content.js');
  const files = [
    { path: 'website/pages/publications/content.js', before: content, after: setField(moveItem(content, 'PUBLICATIONS_PARTS', 0, 2), 'PUBLICATIONS_INTRO.heading', 'Papers') },
    { path: 'website/pages/publications/records.js', before: records, after: moveItem(records, 'publicationOrder', 5, 0) },
    { path: 'website/pages/neoflix/content.js', before: neoflix, after: moveItem(neoflix, 'sections', 0, 1) },
  ];
  const { title, summary } = summarize(files, { siteUrl: SITE });
  assert.match(summary, /\*\*Publications\*\* — https:\/\/www\.neoflix\.care\/publications/);
  assert.match(summary, /The order of the page: .+ \(was .+\)/);
  assert.match(summary, /Page heading, the heading: “Publications” → “Papers”/);
  assert.match(summary, /The order \(and numbering\) of the papers: 1\. /);
  assert.doesNotMatch(summary, /\d\. (narrative|providers|internationalcollab)\b/, 'papers by their title, not their id');
  assert.match(summary, /\*\*Neoflix\*\*[\s\S]*The order of the sections: Like a dance, Medical procedures are time-sensitive/);
  assert.ok(title.startsWith('Neoflix: reorder the sections; Publications: '), title);
});

test('a long text is counted, not quoted; uploads are added or replaced', () => {
  const neoflix = real('website/pages/neoflix/content.js');
  const after = setField(neoflix, 'sections[id=cost].content', 'A much shorter text now, entirely rewritten for the page.');
  const { summary } = summarize([
    { path: 'website/pages/neoflix/content.js', before: neoflix, after },
    { path: 'website/public/papers/narrative.pdf', before: 'binary', after: 'binary', binary: true },
    { path: 'docs-content/.gitbook/assets/photo.webp', before: null, after: 'binary', binary: true },
  ]);
  assert.match(summary, /“But this comes at a cost”, the text: rewritten \(\+\d+ \/ −\d+ words\)/);
  assert.match(summary, /Replaced the PDF narrative\.pdf/);
  assert.match(summary, /\*\*Files\*\*\n- Added photo\.webp/);
});

test('nothing changed reads as nothing; a change outside the known words is still listed', () => {
  assert.deepEqual(summarize([]), { title: 'Studio edits', summary: '', groups: [] });
  const c = real('website/pages/publications/content.js');
  const { summary } = summarize([{ path: 'website/pages/publications/content.js', before: c, after: `${c}\n// a comment\n` }]);
  assert.match(summary, /Edited pages\/publications\/content\.js \(outside the words the Studio edits\)/);
});

test('her description and the summary share the body and come apart again', () => {
  const body = joinSummary('Fixed the typo Ruben spotted.', '**Toolbox**\n- Edited X', 'Toolbox: edit “X”');
  assert.deepEqual(splitSummary(body), { description: 'Fixed the typo Ruben spotted.', summary: '**Toolbox**\n- Edited X', title: 'Toolbox: edit “X”' });
  assert.deepEqual(splitSummary(joinSummary('', 'S', '')), { description: '', summary: 'S', title: '' });
  assert.deepEqual(splitSummary('Just words'), { description: 'Just words', summary: '', title: '' });
  const tricky = joinSummary('x', 's', 'a --> b <!-- c');
  assert.equal(splitSummary(tricky).title, 'a --> b <!-- c', 'a title that looks like a comment end stays inside the marker');
});

test('a page move names the move, not the redirect table it wrote', () => {
  const md = '# Obtain consent\n\nWords.\n';
  const table = real('website/pages/toolbox/movedPages.js');
  const after = table.replace('export const MOVED_PAGES = {\n', "export const MOVED_PAGES = {\n  'in-action/old-place':\n    'in-action/new-place',\n");
  const { title, summary } = summarize(
    [
      { path: 'docs-content/in-action/old-place.md', before: md, after: null },
      { path: 'docs-content/in-action/new-place.md', before: null, after: md },
      { path: 'website/pages/toolbox/movedPages.js', before: table, after },
    ],
    { siteUrl: SITE }
  );
  assert.equal(title, 'Toolbox: move “Obtain consent”');
  assert.match(summary, /Old addresses keep working \(1 redirect added\)/);
  assert.doesNotMatch(summary, /movedPages/);
});

test('every site file the Studio edits has words in the summary', () => {
  // The paths the Studio's editors write, as they name them in studio/app.
  const seen = new Set();
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.jsx?$/.test(e.name)) for (const m of readFileSync(p, 'utf8').matchAll(/['"`](website\/(?:pages|shared)\/[\w/.-]+\.jsx?)['"`]/g)) seen.add(m[1]);
    }
  };
  walk(fileURLToPath(new URL('../app/', import.meta.url)));
  assert.ok(seen.size >= 6, 'found the Studio’s site files');
  const known = new Set([...SUMMARISED_SITE_FILES, 'website/pages/toolbox/movedPages.js', 'website/pages/toolbox/legacySlugMap.js']);
  const missing = [...seen].filter((p) => !known.has(p));
  assert.deepEqual(missing, [], 'add these to SITE_FILES in core/changeSummary.js');
});

test('a page added to site.pages.js is described without words of its own', async () => {
  const { SITE_FILES } = await import('../core/sitePages.js');
  const path = 'website/pages/about/content.js';
  SITE_FILES[path] = { page: { id: 'about', name: 'About', live: '/about' }, label: 'Sections', names: ['ABOUT'] };
  try {
    const { title, summary } = summarize([{ path, before: "export const ABOUT = { heading: 'Us' };\n", after: "export const ABOUT = { heading: 'Who we are' };\n" }], { siteUrl: SITE });
    assert.equal(title, 'About: edit “Sections”');
    assert.match(summary, /\*\*About\*\* — .*\/about/);
    assert.match(summary, /Sections, the heading: .*Who we are/);
  } finally {
    delete SITE_FILES[path];
  }
});

test('a page’s search text is named after the page, not its address', () => {
  const path = 'website/shared/routeMeta.js';
  const meta = (d) => `export const ROUTE_META = { '/': { title: 'A', description: '${d}' } };\n`;
  const { title, summary } = summarize([{ path, before: meta('Old.'), after: meta('New.') }]);
  assert.equal(title, 'Search & sharing: edit Homepage');
  assert.match(summary, /- Homepage, the description: “Old\.” → “New\.”/);
});

test('a chapter that moves is one move: not links edited, nor contents taken out and put in', () => {
  const contents = (dir) => `# Table of contents\n\n* [Welcome](README.md)\n* [Consent](${dir}/README.md)\n  * [Forms](${dir}/forms.md)\n`;
  const table = (rows) => `export const MOVED_PAGES = {${rows}};\n`;
  const { title, summary } = summarize([
    { path: 'docs-content/README.md', before: '# Welcome\n\n## Start <a href="#start" id="start"></a>\n\n[forms](consent/forms.md)\n', after: '# Welcome\n\n## Start <a href="#start" id="start"></a>\n\n[forms](asking/forms.md)\n' },
    { path: 'docs-content/consent/README.md', before: '# Consent\n', after: null },
    { path: 'docs-content/consent/forms.md', before: '# Forms\n', after: null },
    { path: 'docs-content/asking/README.md', before: null, after: '# Asking first\n' },
    { path: 'docs-content/asking/forms.md', before: null, after: '# Forms\n' },
    { path: 'docs-content/SUMMARY.md', before: contents('consent'), after: contents('asking').replace('[Consent]', '[Asking first]') },
    { path: 'website/pages/toolbox/movedPages.js', before: table(''), after: table("\n  'consent': 'asking',\n  'consent/forms': 'asking/forms',\n") },
  ]);
  assert.equal(title, 'Toolbox: move 2 pages');
  assert.match(summary, /Moved Asking first from \/toolbox\/consent\n/);
  assert.match(summary, /Links follow in “Welcome”/);
  assert.match(summary, /Contents: renamed “Consent” to “Asking first”/);
  assert.doesNotMatch(summary, /added “|removed “|Edited|<a /);
});

test('the footer and the introduction on phones are named for what they are', () => {
  const home = 'website/pages/home/content.js';
  const footer = summarize([{ path: home, before: real(home), after: setField(setField(real(home), 'FOOTER.supporter', 'Another fund'), 'FOOTER.since', 2023) }]);
  assert.equal(footer.title, 'Homepage: edit the footer');
  assert.match(footer.summary, /The footer, the supporter: .*Another fund/);
  assert.match(footer.summary, /The footer, the first year: .*2023/);
  const neo = 'website/pages/neoflix/content.js';
  const intro = summarize([{ path: neo, before: real(neo), after: setField(real(neo), 'PHONE_INTRO.button', 'Read on') }]);
  assert.match(intro.title + intro.summary, /Read on/);
  assert.doesNotMatch(intro.title + intro.summary, /PHONE_INTRO/);
});
