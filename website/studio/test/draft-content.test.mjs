/**
 * draft-content.test.mjs — the editor's words, put in place of the
 * published ones inside the Studio's preview (pages/draftContent.js).
 *
 *   cd website && node --test studio/test/draft-content.test.mjs
 *
 * The Studio reads each file in site.pages.js with jsfields and sends
 * the values; the site merges them into its live modules. Run over the
 * real content files: what she hasn't changed must change nothing (not
 * even an object's identity, or every memoised component redraws), and
 * what she has changed must land where the page reads it.
 *
 * The site's modules are JSX and import the browser, so they are bundled
 * for Node with esbuild with React, components, hooks and CSS stubbed.
 */
import { newRecord, putRecord, putSection } from '../core/newPaper.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { getField, setField, moveItem } from '../core/jsfields.js';
import { SITE_FILES } from '../core/sitePages.js';

const PREVIEW_CONTENT = Object.fromEntries(Object.entries(SITE_FILES).filter(([, f]) => f.preview !== false).map(([path, f]) => [path, f.names]));
import { partsInOrder as studioPartsInOrder } from '../app/site/sortTabs.js';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url)); // the repository
const WEBSITE = `${ROOT}website/`;
const STUB = /\.css$|^react(-dom)?(\/|$)|^lucide-react$|PunchOutBand|\/hooks\/|decorativeVideoProps|reducedMedia|generated\//;

const bundled = await build({
  stdin: {
    resolveDir: WEBSITE,
    contents: `
      export { showDraftContent, merged } from './pages/draftContent.js';
      export * as home from './pages/home/content.js';
      export { WORDS } from './pages/home/intro/RecordReflectRefine.jsx';
      export { STORIES } from './pages/home/story/story.data.js';
      export { MOBILE_PANELS } from './pages/home/HomePhone.jsx';
      export { PHONE_INTRO, sections as neoflixSections } from './pages/neoflix/content.js';
      export { PUBLICATIONS_INTRO, PUBLICATIONS_PAPERS, PUBLICATIONS_PARTS } from './pages/publications/content.js';
      export { partsInOrder, sections as publicationSections } from './pages/publications/sections.js';
      export { publicationRecords, publicationSlugs, publicationOrder } from './pages/publications/records.js';
    `,
    loader: 'js',
  },
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
  logLevel: 'silent',
  jsx: 'automatic',
  loader: { '.js': 'jsx' },
  define: { 'import.meta.env': '{"BASE_URL":"/"}' },
  plugins: [
    {
      name: 'stub-browser-modules',
      setup(b) {
        b.onResolve({ filter: /.*/ }, (a) => {
          if (!a.importer || a.importer.includes('node_modules') || !STUB.test(a.path)) return undefined;
          // build output (the papers' download bundle) may not exist yet: an empty manifest
          return { path: a.path, namespace: a.path.endsWith('.json') ? 'empty' : 'stub' };
        });
        b.onLoad({ filter: /.*/, namespace: 'empty' }, () => ({ contents: 'module.exports = {};', loader: 'js' }));
        b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({
          contents: 'const f = function () {}; module.exports = new Proxy(f, { get: (t, k) => (k === "__esModule" ? false : f) });',
          loader: 'js',
        }));
      },
    },
  ],
});
const load = () => import(`data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].text).toString('base64')}#${Math.random()}`);

/** What the Studio sends: each file's named values, read with jsfields. */
function filesFrom(sources) {
  const out = {};
  for (const [file, names] of Object.entries(PREVIEW_CONTENT)) {
    out[file] = {};
    for (const name of names) out[file][name] = getField(sources[file], name);
  }
  return out;
}
const SOURCES = Object.fromEntries(Object.keys(PREVIEW_CONTENT).map((f) => [f, readFileSync(ROOT + f, 'utf8')]));

test('draft content: the published words, sent back, change nothing', async () => {
  const m = await load();
  const before = {
    tagline: m.home.TAGLINE,
    words: [...m.WORDS],
    stories: { ...m.STORIES },
    panels: [...m.MOBILE_PANELS],
    neoflix: [...m.neoflixSections],
    intro: { ...m.PUBLICATIONS_INTRO },
    pubs: [...m.publicationSections],
    records: { ...m.publicationRecords },
  };
  m.showDraftContent(filesFrom(SOURCES));
  assert.equal(m.home.TAGLINE, before.tagline);
  assert.deepEqual([...m.WORDS], before.words);
  for (const k of Object.keys(before.stories)) assert.equal(m.STORIES[k], before.stories[k], `STORIES.${k} kept`);
  m.MOBILE_PANELS.forEach((p, i) => assert.equal(p, before.panels[i], `MOBILE_PANELS[${i}] kept`));
  m.neoflixSections.forEach((s, i) => assert.equal(s, before.neoflix[i], `neoflix sections[${i}] kept`));
  m.publicationSections.forEach((s, i) => assert.equal(s, before.pubs[i], `publication sections[${i}] kept`));
  for (const k of Object.keys(before.records)) assert.equal(m.publicationRecords[k], before.records[k], `record ${k} kept`);
  assert.deepEqual({ ...m.PUBLICATIONS_INTRO }, before.intro);
});

test('draft content: an edit lands where the page reads it, and only there', async () => {
  const m = await load();
  const edit = (file, path, value) => {
    SOURCES_EDITED[file] = setField(SOURCES_EDITED[file], path, value);
  };
  const SOURCES_EDITED = { ...SOURCES };
  edit('website/pages/home/content.js', 'TAGLINE', 'A new tagline.');
  edit('website/pages/home/content.js', 'FOOTER.supporter', 'Another fund');
  edit('website/pages/neoflix/content.js', 'PHONE_INTRO.button', 'Read on');
  edit('website/pages/home/story/story.data.js', 'STORIES.pressure.header.line1', 'A new first line');
  const neoflixId = getField(SOURCES['website/pages/neoflix/content.js'], 'sections[0].id');
  edit('website/pages/neoflix/content.js', `sections[id=${neoflixId}].title`, 'A new section title');
  edit('website/pages/publications/content.js', 'PUBLICATIONS_INTRO.heading', 'Papers');
  edit('website/pages/publications/content.js', 'PUBLICATIONS_PAPERS.heading', 'Six studies');

  const story = m.STORIES.reflection;
  const firstPanel = m.MOBILE_PANELS[0];
  const otherNeoflix = m.neoflixSections[1];
  m.showDraftContent(filesFrom(SOURCES_EDITED));

  assert.equal(m.home.TAGLINE, 'A new tagline.');
  assert.equal(m.home.FOOTER.supporter, 'Another fund');
  assert.equal(m.PHONE_INTRO.button, 'Read on', 'the introduction on phones too');
  assert.equal(m.STORIES.pressure.header.line1, 'A new first line');
  assert.equal(m.STORIES.reflection, story, 'the other story keeps its identity');
  assert.equal(m.MOBILE_PANELS[0], firstPanel, 'the phone panels are untouched');
  assert.equal(m.neoflixSections.find((s) => s.id === neoflixId).title, 'A new section title');
  assert.equal(m.neoflixSections[1], otherNeoflix, 'other sections keep their identity');
  assert.equal(m.PUBLICATIONS_INTRO.heading, 'Papers');
  assert.equal(m.PUBLICATIONS_PAPERS.heading, 'Six studies', 'the heading above the papers too');
});

test('draft content: something new arrives whole, its empty lists and objects too', async () => {
  const { merged } = await load();
  const live = [{ id: 'a', tags: [] }];
  const out = merged(live, [{ id: 'a', tags: [] }, { id: 'b', tags: [], extra: {} }]);
  assert.equal(out[0], live[0]);
  assert.deepEqual(out[1], { id: 'b', tags: [], extra: {} });
  assert.deepEqual(merged(undefined, []), []);
});

test('draft content: papers dragged into a new order are numbered by it, and the parts follow theirs', async () => {
  const m = await load();
  const RECORDS = 'website/pages/publications/records.js';
  const CONTENT = 'website/pages/publications/content.js';
  const edited = {
    ...SOURCES,
    [RECORDS]: moveItem(SOURCES[RECORDS], 'publicationOrder', 0, 2),
    [CONTENT]: moveItem(SOURCES[CONTENT], 'PUBLICATIONS_PARTS', 0, 1),
  };
  const order = [...m.publicationOrder];
  const published = m.partsInOrder();
  m.showDraftContent(filesFrom(edited));

  const want = [order[1], order[2], order[0], ...order.slice(3)];
  assert.deepEqual([...m.publicationOrder], want);
  const papers = m.publicationSections.filter((s) => s.paper);
  assert.deepEqual(
    papers.map((s) => [s.id, s.number]),
    want.map((id, i) => [id, i + 1]),
    'the sections are in the new order and numbered from it'
  );
  assert.deepEqual(m.partsInOrder(), [published[1], published[0], published[2]]);
  for (const parts of [[], ['papers'], ['preface', 'heading'], ['papers', 'x', 'papers'], null]) {
    assert.deepEqual(m.partsInOrder(parts), studioPartsInOrder(parts), 'the Studio orders the parts as the page does');
  }

  m.showDraftContent(filesFrom(SOURCES));
  assert.deepEqual([...m.publicationOrder], order, 'and back again');
  assert.deepEqual(m.partsInOrder(), published);
});

test('draft content: a paper just added is on the page, last and numbered, and gone when it is taken off', async () => {
  const m = await load();
  const RECORDS = 'website/pages/publications/records.js';
  const CONTENT = 'website/pages/publications/content.js';
  const before = [...m.publicationSections];
  const record = newRecord('10.1/x', { title: 'How parents see it', authors: ['Ada Example'], journal: 'Other', published: '2026-11-02' }, {});
  const content = setField(putSection(SOURCES[CONTENT], 'parents', 'Parents'), 'baseSections[id=parents].content', 'They want to see it.\n\nMore.');
  m.showDraftContent(filesFrom({ ...SOURCES, [RECORDS]: putRecord(SOURCES[RECORDS], 'parents', 'parents-view', record), [CONTENT]: content }));
  const last = m.publicationSections.at(-1);
  assert.deepEqual([last.id, last.number, last.path, last.teaser, last.pdf], ['parents', before.length, '/publications/parents-view', 'They want to see it.', null]);
  assert.equal(last.paper.title, 'How parents see it');
  m.showDraftContent(filesFrom(SOURCES));
  assert.deepEqual([...m.publicationSections], before);
  assert.ok(!('parents' in m.publicationSlugs));
});
