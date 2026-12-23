/** The whole toolbox as one document (/toolbox/print): every page once, everything on paper. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { citeToolbox, paperAst, partsOf } from '../../pages/toolbox/paperAst.js';
import { PRINT_SLUG, neededSlugs, pathOf } from '../../pages/toolbox/address.js';
import { buildTopology } from '../../pages/toolbox/topology.js';
import { say } from '../../shared/say.js';
import { resolveRouteMeta } from '../../shared/pageMeta.js';

const page = (title, slug, children = [], kind) => ({ title, slug, children, kind });

test('every page of the toolbox is in it once, in order, with the number it has in the navigation', () => {
  const topology = buildTopology([
    {
      title: null,
      items: [
        page('Welcome', '', [page('Who', 'welcome/who')]),
        page('Basics', 'basics', [page('Start', 'basics/start', [page('Team', 'basics/start/team')])], 'level'),
        page('Doing', 'doing', [page('Record', 'doing/record', [page('Consent', 'doing/record/consent')], 'phase'), page('Loose', 'doing/loose')], 'level'),
      ],
    },
  ]);
  const parts = partsOf(topology);
  const [one, two] = [1, 2].map((n) => say('Level {n}', { n }));
  assert.deepEqual(parts.map((p) => p.name), ['Welcome', `${one}: Basics`, `${two}: Doing`]);
  assert.deepEqual(
    parts.flatMap((p) => p.pages.map((x) => [x.slug, x.number, x.depth])),
    [['', '', 0], ['welcome/who', '', 1], ['basics', one, 0], ['basics/start', '1', 1], ['basics/start/team', '1.1', 2], ['doing', two, 0], ['doing/record', '', 1], ['doing/record/consent', '2', 1], ['doing/loose', '3', 1]],
  );
});

test('nothing on paper is folded away, and the page itself is left as it was', () => {
  const text = (value) => ({ type: 'text', value });
  const ast = {
    type: 'root',
    children: [
      { type: 'heading', depth: 2, id: 'a', children: [text('A')] },
      { type: 'worldmap' },
      { type: 'pageList', of: 'x' },
      { type: 'details', summary: 'More', children: [text('hidden')] },
      { type: 'tabs', children: [{ type: 'tab', title: 'One', children: [text('1')] }, { type: 'tab', title: 'Two', children: [{ type: 'worldmap' }, text('2')] }] },
    ],
  };
  const before = JSON.stringify(ast);
  const out = paperAst(ast);
  assert.equal(JSON.stringify(ast), before);
  assert.deepEqual(out.children.map((c) => c.type), ['heading', 'details', 'root']);
  assert.equal(out.children[0].id, undefined);
  assert.equal(out.children[1].open, true);
  assert.deepEqual(out.children[2].children.map((c) => c.value ?? c.children[0].value), ['One', '1', 'Two', '2']);
});

test('no page of the toolbox can take its address, and search engines are sent to the toolbox', () => {
  assert.ok(neededSlugs().includes(PRINT_SLUG));
  const meta = resolveRouteMeta(pathOf(PRINT_SLUG), { docsPages: {} });
  assert.match(meta.canonical, /\/toolbox$/);
});

test('the reference gives the day it was read', () => {
  const now = new Date(2026, 11, 3);
  assert.equal(citeToolbox({ name: 'T', by: 'Dept', url: 'https://x.example/toolbox', now }), 'T [Internet]. Dept; [cited 2026 Dec 3]. Available from: https://x.example/toolbox');
  assert.equal(citeToolbox({ name: 'T', by: '', url: 'https://x.example/toolbox', now }), 'T [Internet]. [cited 2026 Dec 3]. Available from: https://x.example/toolbox');
});
