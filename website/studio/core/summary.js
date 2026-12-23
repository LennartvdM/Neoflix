/**
 * summary.js — docs-content/SUMMARY.md as an editable tree.
 *
 * SUMMARY.md is the toolbox's table of contents: one nested list of
 * `* [Title](path.md)` bullets, where nesting is containment. Two words in
 * front of a link say what a list can't: `* Level: [In Action](…)` is a
 * numbered level of the course, `* Phase: [Record](…)` a stretch of a
 * level. Nobody types a number — pages/toolbox/topology.js counts levels,
 * chapters and pages from where they stand, for the site and (through
 * `outline` below) for the Studio's tree.
 *
 * The toolbox sidebar is built from this file, so reordering pages in the
 * Studio is an edit to it only — page files stay where they are, which
 * keeps every URL stable.
 *
 * (GitBook wrote this file as `## Group` headings over flat lists. That
 * still parses — a heading opens a titled group — and is still written
 * back as it was read.)
 *
 * The site's own pages (toolbox/address.js: /about-us) stand in this file
 * too, in a `## Site pages` group at its end. The site leaves them out of the
 * toolbox, and the Studio lists them with the site's pages.
 *
 * Tree shape:
 *   { heading: '# Table of contents', groups: [
 *       { id, title, items: [ { id, title, path, kind?, children: [...] } ] } ] }
 * The list itself is one group with `title: null`; `kind` is 'level' or
 * 'phase'.
 */
import { buildTopology, locate, numberOf } from '../../pages/toolbox/topology.js';
import { isOwnPage } from '../../pages/toolbox/address.js';

let seq = 0;
const nid = (p) => `${p}${(seq++).toString(36)}`;

export function parseSummary(src) {
  const lines = String(src || '').replace(/\r/g, '').split('\n');
  const tree = { heading: '# Table of contents', groups: [] };
  let group = null;
  let stack = [];
  for (const line of lines) {
    const h1 = line.match(/^#\s+(.*)$/);
    if (h1) {
      tree.heading = line;
      continue;
    }
    const h2 = line.match(/^##\s+(.*)$/);
    if (h2) {
      group = { id: nid('g'), title: h2[1].trim(), items: [] };
      tree.groups.push(group);
      stack = [{ depth: -1, items: group.items }];
      continue;
    }
    const m = line.match(/^(\s*)[*-]\s+(?:(Level|Phase):\s+)?\[(.*)\]\((.*)\)\s*$/);
    if (!m) continue;
    if (!group) {
      group = { id: nid('g'), title: null, items: [] };
      tree.groups.push(group);
      stack = [{ depth: -1, items: group.items }];
    }
    const depth = Math.floor(m[1].length / 2);
    let path = m[4].trim();
    if (path.startsWith('<') && path.endsWith('>')) path = path.slice(1, -1);
    const node = { id: nid('p'), title: m[3], path, children: [] };
    if (m[2]) node.kind = m[2].toLowerCase();
    while (stack.length > 1 && stack[stack.length - 1].depth >= depth) stack.pop();
    stack[stack.length - 1].items.push(node);
    stack.push({ depth, items: node.children });
  }
  return tree;
}

export function serializeSummary(tree) {
  let out = `${tree.heading || '# Table of contents'}\n`;
  const walk = (items, depth) => {
    for (const it of items) {
      const dest = /[\s()<>]/.test(it.path) ? `<${it.path}>` : it.path;
      const kind = it.kind === 'level' ? 'Level: ' : it.kind === 'phase' ? 'Phase: ' : '';
      out += `${'  '.repeat(depth)}* ${kind}[${it.title}](${dest})\n`;
      walk(it.children || [], depth + 1);
    }
  };
  for (const g of tree.groups) {
    out += '\n';
    if (g.title != null) out += `## ${g.title}\n\n`;
    walk(g.items, 0);
  }
  return out;
}

/** Depth-first list of { node, parent (node|null), group, index, depth }. */
export function flatten(tree) {
  const out = [];
  for (const group of tree.groups) {
    const walk = (items, parent, depth) =>
      items.forEach((node, index) => {
        out.push({ node, parent, group, index, depth });
        walk(node.children || [], node, depth + 1);
      });
    walk(group.items, null, 0);
  }
  return out;
}

/** Give the entries of a tree that was read again the ids they had: a question on her screen may still name one. */
export function keepIds(before, tree) {
  const known = new Map();
  const key = (kind, name) => `${kind} ${name}`;
  const note = (k, id) => known.set(k, [...(known.get(k) || []), id]);
  for (const g of before.groups) note(key('g', g.title), g.id);
  for (const { node } of flatten(before)) note(key('p', node.path ?? node.title), node.id);
  const was = (k, id) => known.get(k)?.shift() ?? id;
  for (const g of tree.groups) g.id = was(key('g', g.title), g.id);
  for (const { node } of flatten(tree)) node.id = was(key('p', node.path ?? node.title), node.id);
  return tree;
}

export function findById(tree, id) {
  return flatten(tree).find((e) => e.node.id === id) || null;
}

export function findByPath(tree, path) {
  return flatten(tree).find((e) => e.node.path === path) || null;
}

const OWN_GROUP = 'Site pages';
/** Is this the group with the site's own pages, not one of the toolbox? */
export const isOwnGroup = (g) => (g.items.length ? g.items.every((n) => isOwnPage(n.path)) : g.title === OWN_GROUP);
export const toolboxGroups = (tree) => tree.groups.filter((g) => !isOwnGroup(g));
/** The tree with a group for the site's own pages, and that group's id. */
export function withOwnGroup(tree) {
  const there = tree.groups.find(isOwnGroup);
  if (there) return [tree, there.id];
  const g = newGroup(OWN_GROUP);
  return [{ ...tree, groups: [...tree.groups, g] }, g.id];
}

function siblingsOf(tree, entry) {
  return entry.parent ? entry.parent.children : entry.group.items;
}

const clone = (t) => structuredClone(t);

/** Remove a page (and its subpages) from the tree. Returns [tree, removedNode]. */
export function removeNode(tree, id) {
  const t = clone(tree);
  const e = findById(t, id);
  if (!e) return [t, null];
  siblingsOf(t, e).splice(e.index, 1);
  return [t, e.node];
}

/**
 * Move a page. `where` is { before: id } | { after: id } | { inside: id }
 * | { group: groupId, index }.
 */
export function moveNode(tree, id, where) {
  const moving = findById(tree, id);
  if (!moving) return tree;
  // A page can't move inside its own subtree.
  const target = where.before || where.after || where.inside;
  if (target) {
    let cur = findById(tree, target);
    const descendants = new Set();
    const collect = (n) => n.children.forEach((c) => (descendants.add(c.id), collect(c)));
    collect(moving.node);
    if (target === id || descendants.has(target) || !cur) return tree;
  }
  let [t, node] = removeNode(tree, id);
  return insertNode(t, node, where);
}

export function insertNode(tree, node, where) {
  const t = clone(tree);
  // Its place is gone (someone removed that page meanwhile): at the end, not nowhere.
  const atTheEnd = () => {
    let g = toolboxGroups(t).at(-1);
    if (!g) t.groups.push((g = newGroup(null)));
    g.items.push(node);
    return t;
  };
  if (where.group) {
    const g = t.groups.find((x) => x.id === where.group);
    if (!g) return atTheEnd();
    g.items.splice(where.index ?? g.items.length, 0, node);
    return t;
  }
  const ref = findById(t, where.before || where.after || where.inside);
  if (!ref) return atTheEnd();
  if (where.inside) {
    ref.node.children.splice(where.index ?? ref.node.children.length, 0, node);
    return t;
  }
  const sibs = siblingsOf(t, ref);
  sibs.splice(ref.index + (where.after ? 1 : 0), 0, node);
  return t;
}

export function renameNode(tree, id, title) {
  const t = clone(tree);
  const e = findById(t, id);
  if (e) e.node.title = title;
  return t;
}

/** Mark a page as a level or a phase, or (kind: null) as an ordinary page again. */
export function setKind(tree, id, kind) {
  const t = clone(tree);
  const e = findById(t, id);
  if (!e) return t;
  if (kind) e.node.kind = kind;
  else delete e.node.kind;
  return t;
}

/**
 * What each page of the tree is in the course, as the site will draw it:
 *   Map(path → { role, number })
 * role: 'level' | 'block' (a top-level page that is not a level, such as
 * the welcome) | 'phase' | 'chapter' (numbered, directly in a level or a
 * phase) | 'page'; number: "Level 2", "5", "5.1" or ''.
 * Also says what a page could become where it stands: `canBeLevel` (it is
 * at the top of the list), `canBePhase` (it is directly inside a
 * top-level page).
 */
export function outline(tree) {
  const toItem = (n) => ({ title: n.title, slug: n.path, kind: n.kind, children: n.children.map(toItem) });
  const topology = buildTopology(toolboxGroups(tree).map((g) => ({ title: g.title, items: g.items.map(toItem) })));
  const out = new Map();
  for (const e of flatten(tree)) {
    const at = locate(topology, e.node.path);
    const inList = e.group.title == null;
    let role = 'page';
    if (at && !at.chain.length) role = at.group ? 'phase' : at.block.kind === 'level' ? 'level' : 'block';
    else if (at && at.chain.length === 1 && at.block.kind === 'level') role = 'chapter';
    out.set(e.node.path, {
      role,
      number: numberOf(topology, e.node.path),
      canBeLevel: inList && e.depth === 0,
      canBePhase: inList && e.depth === 1,
    });
  }
  return out;
}

export function newPageNode(title, path) {
  return { id: nid('p'), title, path, children: [] };
}

export function newGroup(title) {
  return { id: nid('g'), title, items: [] };
}

export function slugify(title) {
  return String(title || 'page')
    .replace(/^\s*\d+(\.\d+)*[.)]\s+/, '') // "5. Consent": a typed number is never part of an address
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 80)
    .replace(/^-+|-+$/g, '') || 'page';
}

/** The folder the pages under `node` are filed in: a README's own, or one named after a leaf. */
export function folderInside(node) {
  const p = node.path;
  // The front page's file (README.md) doesn't say its name, so its
  // pages go in a folder named after its title: welcome/.
  return /^README\.md$/i.test(p) ? slugify(node.title) : /\/README\.md$/i.test(p) ? p.replace(/\/README\.md$/i, '') : p.replace(/\.md$/i, '');
}

/**
 * Where a new page's file goes — which is also its address on the site,
 * so it follows the course: under a page that fronts a folder (a
 * README, as every level, phase and chapter with pages is) it lands in
 * that folder; under a leaf page it lands in a folder named after the
 * leaf (the leaf's own URL doesn't change); at the top of a group it
 * lands next to the group's first page. `where: { own: true }` is a new page
 * of the site's own (toolbox/address.js). `existing` is every path that
 * is taken: the files there are, and the addresses that redirect
 * (state/tree.js adds those). Moving a page in the tree later does not
 * move its file: an address, once public, stays put
 * (pages/toolbox/movedPages.js is where a deliberate move is recorded).
 */
export function pathForNewPage(tree, title, where, existing) {
  const slug = slugify(title);
  let dir = '';
  const ref = where.inside ? findById(tree, where.inside) : where.before || where.after ? findById(tree, where.before || where.after) : null;
  if (where.own) {
    dir = 'pages';
  } else if (where.inside && ref) {
    dir = folderInside(ref.node);
  } else if (ref) {
    const p = ref.node.path;
    const parentDir = p.includes('/') ? p.slice(0, p.lastIndexOf('/')) : '';
    // a sibling of a folder README lives beside that folder
    dir = /(^|\/)README\.md$/i.test(p) ? (parentDir.includes('/') ? parentDir.slice(0, parentDir.lastIndexOf('/')) : '') : parentDir;
  } else if (where.group) {
    const g = tree.groups.find((x) => x.id === where.group);
    const first = g?.items[0]?.path || '';
    dir = first.includes('/') ? first.split('/')[0] : '';
  }
  const base = dir ? `${dir}/` : '';
  let candidate = `${base}${slug}.md`;
  let n = 2;
  // Without regard to case: "Summary" would land on SUMMARY.md on a Mac.
  const taken = new Set((existing || []).map((p) => p.toLowerCase()));
  while (taken.has(candidate.toLowerCase())) candidate = `${base}${slug}-${n++}.md`;
  return candidate;
}
