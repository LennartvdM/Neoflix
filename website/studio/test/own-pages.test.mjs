// The site's own pages (pages/toolbox/address.js): files in docs-content/pages/
// that stand at the top of the site, made in the Studio.
//
//   node --test studio/test/own-pages.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { awayTo, isOwnPage, neededSlugs, pathOf, slugAt } from '../../pages/toolbox/address.js';
import { ROUTE_META } from '../../shared/routeMeta.js';
import { assembleToolbox } from '../../scripts/lib/assemble-toolbox.mjs';
import { parseSummary, serializeSummary, outline, isOwnGroup, toolboxGroups, withOwnGroup, insertNode, newPageNode, pathForNewPage, flatten } from '../core/summary.js';
import { keptAddresses, planMove, readLegacy, readMoved, recordMoves, settle } from '../core/addresses.js';
import { summarize } from '../core/changeSummary.js';

const real = (p) => readFileSync(new URL(`../../../${p}`, import.meta.url), 'utf8');
const SUMMARY = '# Table of contents\n\n* [Welcome](README.md)\n* Level: [Basics](basics/README.md)\n  * [Start](basics/start.md)\n\n## Site pages\n\n* [About us](pages/about-us.md)\n  * [Our ward](pages/about-us/our-ward.md)\n';
const page = (title, front = '') => `${front && `---\n${front}\n---\n\n`}# ${title}\n\nWords.\n`;

test('a page and its address, both ways', () => {
  for (const [slug, path] of [['', '/toolbox'], ['basics/start', '/toolbox/basics/start'], ['pages/about-us', '/about-us'], ['pages/about-us/our-ward', '/about-us/our-ward']]) {
    assert.equal(pathOf(slug), path);
    assert.equal(slugAt(path), slug);
  }
  assert.equal(slugAt('/'), null);
  assert.equal(slugAt('/about-us/?x=1#here'), 'pages/about-us');
  assert.equal(slugAt('/100%'), 'pages/100%', 'a stray % is no reason to fall over');
  assert.equal(isOwnPage('pagesandmore/x'), false);
});

test('an address the site needs itself can’t be given away', () => {
  const needed = neededSlugs(Object.keys(ROUTE_META), ['Welcome']);
  for (const p of ['toolbox', 'studio', 'api', 'toolbox-welcome', ...Object.keys(ROUTE_META).filter((r) => r !== '/').map((r) => r.slice(1))]) assert.ok(needed.includes(`pages/${p}`), p);
  // A folder of public/ is served at its name, before any page.
  const at = new URL('../../public/', import.meta.url);
  if (existsSync(at)) for (const d of readdirSync(at, { withFileTypes: true })) if (d.isDirectory()) assert.ok(needed.includes(`pages/${d.name}`), `public/${d.name}: add it to NEEDED in address.js`);
  const taken = needed.map((s) => `${s}.md`);
  assert.equal(pathForNewPage({ groups: [] }, 'About us', { own: true }, taken), 'pages/about-us.md');
  assert.equal(pathForNewPage({ groups: [] }, 'Studio', { own: true }, taken), 'pages/studio-2.md');
});

test('they stand apart from the toolbox: not in its navigation, no number', () => {
  const files = new Map([
    ['SUMMARY.md', SUMMARY],
    ['README.md', page('Welcome')],
    ['basics/README.md', page('Basics')],
    ['basics/start.md', page('Start', 'menu: true')],
    ['pages/about-us.md', page('About us', 'menu: true')],
    ['pages/about-us/our-ward.md', page('Our ward')],
  ]);
  const { manifest } = assembleToolbox({ files });
  assert.doesNotMatch(JSON.stringify(manifest.sections), /pages\//);
  assert.equal(manifest.own[0].slug, 'pages/about-us');
  assert.equal(manifest.own[0].children[0].slug, 'pages/about-us/our-ward');
  assert.equal(manifest.pages['pages/about-us'].menu, true);
  assert.equal(manifest.pages['basics/start'].menu, undefined, 'the bar is not for toolbox pages');
  assert.ok(!('own' in assembleToolbox({ files: new Map([...files].filter(([f]) => !f.startsWith('pages/')).map(([f, t]) => [f, f === 'SUMMARY.md' ? t.split('\n## Site')[0] : t])) }).manifest));

  const tree = parseSummary(SUMMARY);
  const about = flatten(tree).find((e) => e.node.path === 'pages/about-us.md').node;
  const info = outline(tree).get(about.id);
  assert.ok(!info?.number && !info?.canBeLevel && !info?.canBePhase);
});

test('the first one brings its group into the list, at the end', () => {
  const tree = parseSummary(SUMMARY.split('\n## Site')[0]);
  assert.equal(tree.groups.filter(isOwnGroup).length, 0);
  const [next, group] = withOwnGroup(tree);
  const text = serializeSummary(insertNode(next, newPageNode('About us', 'pages/about-us.md'), { group }));
  assert.match(text, /\n## Site pages\n\n\* \[About us\]\(pages\/about-us\.md\)\n$/);
  const again = parseSummary(text);
  assert.equal(withOwnGroup(again)[0], again, 'and there is only ever one');
  assert.equal(toolboxGroups(again).length, tree.groups.length);
});

test('an address that changes, or a page that goes, leaves a way', () => {
  const tree = parseSummary(SUMMARY);
  const { node, parent } = flatten(tree).find((e) => e.node.path === 'pages/about-us.md');
  const files = ['README.md', 'pages/about-us.md', 'pages/about-us/our-ward.md'];
  const needed = neededSlugs(Object.keys(ROUTE_META));
  const plan = (word) => planMove({ node, parent, word, files, moved: {}, legacy: {}, needed });
  const move = plan('Our team');
  assert.deepEqual([...move.files], [['pages/about-us.md', 'pages/our-team.md'], ['pages/about-us/our-ward.md', 'pages/our-team/our-ward.md']]);
  assert.equal([...plan('Studio').files.values()][0], 'pages/studio-2.md');
  const texts = { movedText: real('website/pages/toolbox/movedPages.js'), legacyText: real('website/pages/toolbox/legacySlugMap.js') };
  const rows = readMoved(recordMoves({ ...texts, files: move.files, isLive: () => true }).movedText);
  assert.equal(rows['pages/about-us'], 'pages/our-team');
  assert.equal(awayTo('pages/about-us', 'pages/our-team'), '/our-team');
  assert.equal(awayTo('pages/about-us', ''), '/', 'one that is gone leads to the homepage');
  assert.equal(awayTo('basics/start', ''), '/toolbox');
});

test('a page that was deleted and is made again has its address back', () => {
  const texts = { movedText: real('website/pages/toolbox/movedPages.js'), legacyText: real('website/pages/toolbox/legacySlugMap.js') };
  const before = readMoved(texts.movedText);
  assert.deepEqual(keptAddresses(before), Object.keys(before).filter((k) => before[k] !== '' && !k.startsWith(`${before[k]}/`)));
  const pages = [...new Set([...Object.values(before), ...Object.values(readLegacy(texts.legacyText))])].filter(Boolean).map((s) => `${s}.md`);
  const left = settle({ ...texts, pages: [...pages, 'pages/team.md'], gone: ['pages/about-us.md', 'pages/team/our-ward.md'] });
  const rows = readMoved(left.movedText);
  assert.equal(rows['pages/about-us'], '');
  assert.equal(rows['pages/team/our-ward'], 'pages/team');
  const moved = { ...rows, 'pages/people': 'pages/team' };
  const kept = keptAddresses(moved);
  assert.ok(!kept.includes('pages/about-us') && !kept.includes('pages/team/our-ward'), 'free again');
  assert.ok(kept.includes('pages/people'), 'a page that moved keeps its old address');
  const node = newPageNode('Team', 'pages/team.md');
  const to = (word) => planMove({ node, parent: null, word, files: ['pages/team.md'], moved: { ...moved, 'pages/older': 'pages/elsewhere' }, legacy: {} }).slug;
  assert.equal(to('About us'), 'pages/about-us');
  assert.equal(to('Older'), 'pages/older-2');
  const again = settle({ ...left, pages: [...pages, 'pages/team.md', 'pages/about-us.md'] });
  assert.ok(!('pages/about-us' in readMoved(again.movedText)), 'and the save drops the redirect, which the build would refuse');
});

test('a change request tells them apart from the toolbox', () => {
  const { title, summary } = summarize(
    [
      { path: 'docs-content/pages/about-us.md', before: page('About us'), after: page('About us', 'menu: true') },
      { path: 'docs-content/basics/start.md', before: page('Start'), after: `${page('Start')}\nMore.\n` },
    ],
    { siteUrl: 'https://site.example' },
  );
  assert.match(title, /^Pages: edit “About us”; Toolbox: edit “Start”$/);
  assert.match(summary, /\[About us\]\(https:\/\/site\.example\/about-us\).*shown in the bar at the top/);
});
