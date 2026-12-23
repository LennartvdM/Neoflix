/**
 * topology.js — the shape of the toolbox.
 *
 * The toolbox is a course: a welcome, then LEVELS; a level may run in
 * PHASES (Level 2: Record, Reflect, Refine); levels hold numbered
 * CHAPTERS, and a chapter holds pages.
 *
 * The table of contents (docs-content/SUMMARY.md) says exactly that, as
 * one tree — nesting is containment, and two words mark what a list
 * cannot show by itself:
 *
 *   * [Welcome](README.md)
 *     * [Who is this for?](welcome/who-is-this-for.md)
 *   * Level: [In Action](in-action/README.md)
 *     * Phase: [Record](in-action/record/README.md)
 *       * [Preparation and Consent](…/README.md)
 *         * [Obtain Consent](…/obtain-consent.md)
 *
 * Nobody types a number. Levels are counted in the order they stand;
 * chapters are counted through all the levels (so Level 2 opens with
 * chapter 5); a chapter's pages are 5.1, 5.2, … Move a chapter and every
 * number after it follows. This file does the counting, for the site's
 * navigation and for the Studio's page tree alike, so the two can never
 * disagree.
 *
 * (It was not always so. GitBook's table of contents knew only groups and
 * pages, so a level was a group plus a first page repeating its name, a
 * phase was a page titled in capitals placed before "its" chapters, and
 * every number was typed into a title — and into the page's heading,
 * where 26 of them went stale. A table of contents still written that
 * way — `## Group` headings — is shown as plain sections with their
 * pages: nothing is guessed from names.)
 *
 * Plain JS, no React, Node-safe: the build and the Studio read it too.
 * Tested by studio/test/toolbox-topology.test.mjs.
 */
import { say } from '../../shared/say.js';

/**
 * sections: the table of contents as the compiler gives it —
 *   [{ title: string | null, items: [{ title, slug, kind?, children }] }]
 * where an untitled section holds the tree above and `kind` is 'level' or
 * 'phase'.
 *
 * Returns blocks:
 *   { key, kind: 'level' | 'section', title, number, slug, chapters,
 *     groups: [{ key, title, slug, pages: [page] }] }
 *   page = { slug, title, num, name, children: [page] }
 *
 * A block's `slug` is its own page (null for a `## Group`), `number` its
 * level number, `chapters` its first and last chapter ({ from, to }, or
 * null). Its pages come in groups: one per phase (`title`, `slug`), and
 * one without a title for pages that stand outside any phase. A page's
 * `num` is '' where nothing is numbered; `name` is the title with its
 * number, as one would say it: "5. Preparation and Consent", "5.1 Obtain
 * Consent".
 */
export function buildTopology(sections) {
  let level = 0;
  let chapter = 0;

  const page = (item, num) => ({
    slug: item.slug,
    title: item.title,
    num,
    name: num ? `${num}${num.includes('.') ? '' : '.'} ${item.title}` : item.title,
    children: (item.children || []).map((c, i) => page(c, num ? `${num}.${i + 1}` : '')),
  });

  // `own`: the block is a page of the tree (it has a page of its own, and
  // may be a level); otherwise it is a `## Group` with pages under it.
  const blockOf = (node, key, own) => {
    const isLevel = own && node.kind === 'level';
    const number = isLevel ? ++level : null;
    const first = chapter + 1;
    const next = () => (isLevel ? String(++chapter) : '');
    const groups = [];
    let loose = null;
    for (const child of (own ? node.children : node.items) || []) {
      if (own && child.kind === 'phase') {
        loose = null;
        groups.push({ key: `${key}/${child.slug}`, title: child.title, slug: child.slug, pages: (child.children || []).map((c) => page(c, next())) });
      } else {
        if (!loose) {
          loose = { key: `${key}/~${groups.length}`, title: '', slug: null, pages: [] };
          groups.push(loose);
        }
        loose.pages.push(page(child, next()));
      }
    }
    return {
      key,
      kind: isLevel ? 'level' : 'section',
      title: node.title,
      number,
      slug: own ? node.slug : null,
      chapters: isLevel && chapter >= first ? { from: first, to: chapter } : null,
      groups,
    };
  };

  const blocks = [];
  for (const section of sections || []) {
    if (section.title == null) for (const node of section.items || []) blocks.push(blockOf(node, `block:${node.slug}`, true));
    else blocks.push(blockOf(section, `group:${section.title}`, false));
  }
  return blocks;
}

/** What a block is called in a sentence: "Level 2 · In Action", "Welcome". */
export const blockLabel = (block) => (block.kind === 'level' ? `${say('Level {n}', { n: block.number })} · ${block.title}` : block.title);

/**
 * Where a page sits: { block, group, chain } — its block, its phase (or
 * the untitled group it stands in), and the pages from its chapter down
 * to itself. A block's or a phase's own page has an empty chain. Null if
 * the page is not in the tree.
 */
export function locate(topology, slug) {
  const walk = (pages, chain) => {
    for (const p of pages) {
      const here = [...chain, p];
      if (p.slug === slug) return here;
      const hit = walk(p.children, here);
      if (hit) return hit;
    }
    return null;
  };
  for (const block of topology) {
    if (block.slug != null && block.slug === slug) return { block, group: null, chain: [] };
    for (const group of block.groups) {
      if (group.slug != null && group.slug === slug) return { block, group, chain: [] };
      const chain = walk(group.pages, []);
      if (chain) return { block, group, chain };
    }
  }
  return null;
}

/**
 * The way down to a page, without the page: [{ title, slug }] — its level,
 * its phase, the chapter it is in. `slug` is null where there is no page
 * to go to.
 */
export function trailOf(topology, slug) {
  const at = locate(topology, slug);
  if (!at) return [];
  const out = [];
  if (at.group || at.chain.length) out.push({ title: blockLabel(at.block), slug: at.block.slug });
  if (at.group && at.group.title && at.chain.length) out.push({ title: at.group.title, slug: at.group.slug });
  for (const p of at.chain.slice(0, -1)) out.push({ title: p.name, slug: p.slug });
  return out;
}

/** Every key that has to be open for a page to show: its block, and the folds above it (and its own, if it folds). */
export function openFor(topology, slug) {
  const at = locate(topology, slug);
  if (!at) return [];
  return [at.block.key, ...at.chain.filter((p) => p.children.length).map((p) => p.slug)];
}

/**
 * What the toolbox calls a page, number and all: "Level 2 · In Action" for
 * a level's own page, "Record" for a phase's, "5. Preparation and Consent"
 * for a chapter. Null if the page is not in the tree.
 */
export function nameOf(topology, slug) {
  const at = locate(topology, slug);
  if (!at) return null;
  if (at.chain.length) return at.chain[at.chain.length - 1].name;
  return at.group ? at.group.title : blockLabel(at.block);
}

/**
 * What stands in front of a page's title, for anything that draws the two
 * apart (the article's heading, the Studio's tree): "Level 2" for a
 * level's page, "5" for a chapter, "5.1" for a page; '' where there is no
 * number.
 */
export function numberOf(topology, slug) {
  const at = locate(topology, slug);
  if (!at) return '';
  if (at.chain.length) return at.chain[at.chain.length - 1].num;
  return !at.group && at.block.kind === 'level' ? say('Level {n}', { n: at.block.number }) : '';
}
