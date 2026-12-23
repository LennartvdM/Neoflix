/**
 * tree.js — page-tree operations, as file edits.
 *
 * The tree IS docs-content/SUMMARY.md (core/summary.js says how it is
 * written, levels and phases included). Moving a page edits only that file
 * (URLs come from file paths, so they never change). Creating, renaming,
 * duplicating and deleting also touch the page files themselves, and
 * giving a page another address moves its file (core/addresses.js). All of
 * it goes through workspace drafts, so it is undoable until saved and
 * lands in the same commit as the rest of the edits.
 */
import { useEffect, useMemo, useState } from 'react';
import { ws, useWs, behind, discard, readBase, readText, readMany, writeText, deleteFile, listFiles, liveDocs, flushEdits, refreshThreads } from './workspace.js';
import { STUDIO, docAbs, docRel, isDocPath } from '../config.js';
import {
  parseSummary, serializeSummary, flatten, keepIds, findById, findByPath, removeNode, moveNode, insertNode,
  renameNode, newPageNode, newGroup, pathForNewPage, setKind, isOwnGroup, toolboxGroups, withOwnGroup,
} from '../../core/summary.js';
import { parsePage } from '../../core/gitbook/parse.js';
import { keptAddresses, MOVED, LEGACY, movedSince, planMove, readLegacy, readMoved, recordMoves, relink } from '../../core/addresses.js';
import { serializePage } from '../../core/gitbook/serialize.js';
import { isOwnPage, neededSlugs } from '../../../pages/toolbox/address.js';
import { ROUTE_META } from '../../../shared/routeMeta.js';

let parsedFor = null;
let parsed = null;

function read(text) {
  if (parsedFor !== text) {
    const tree = parseSummary(text);
    parsed = parsed ? keepIds(parsed, tree) : tree;
    parsedFor = text;
  }
  return parsed;
}

/** The current tree (parsed SUMMARY.md, drafts included). */
export function useSummary() {
  const draft = useWs((s) => s.drafts[STUDIO.summaryPath]);
  const rev = useWs((s) => s.rev);
  const branch = useWs((s) => s.branch);
  const [text, setText] = useState(null);
  useEffect(() => {
    let live = true;
    readText(STUDIO.summaryPath).then((t) => live && setText(t ?? ''));
    return () => {
      live = false;
    };
  }, [draft, rev, branch]);
  return useMemo(() => (text == null ? null : read(text)), [text]);
}

export async function currentTree() {
  return read((await readText(STUDIO.summaryPath)) ?? '');
}

async function writeTree(tree) {
  const text = serializeSummary(tree);
  // Keep node ids stable across our own write (the sidebar's expanded state uses them).
  parsed = tree;
  parsedFor = text;
  await writeText(STUDIO.summaryPath, text);
}

/** Edit a page file's title/front matter without touching its body. */
export async function editPageFile(path, fn) {
  // the open editor may still hold a keystroke; it would land after (and over) this
  await flushEdits();
  const raw = await readText(path);
  if (raw == null) return;
  const page = parsePage(raw);
  const cur = { title: page.title, titleAnchor: page.titleAnchor, frontmatter: { ...(page.frontmatter?.data || {}) }, doc: page.doc };
  const next = fn(cur) || cur;
  const out = serializePage(page, next);
  await writeText(path, out);
}

async function addressTables() {
  const movedText = (await readText(MOVED)) ?? '';
  const legacyText = (await readText(LEGACY)) ?? '';
  return { movedText, legacyText, moved: readMoved(movedText), legacy: readLegacy(legacyText) };
}

/**
 * Paths a new page may not take: the files there are, the addresses the
 * site uses itself (toolbox/address.js), and every address
 * that still leads to its page (one that moved, or one of the older
 * PascalDash names — Netlify matches those without regard to case). A
 * page filed on one of those would be a page and a redirect at once, and
 * the build refuses that.
 */
async function takenPaths() {
  const { moved, legacy } = await addressTables();
  const taken = [...keptAddresses(moved), ...Object.keys(legacy), ...neededSlugs(Object.keys(ROUTE_META), Object.keys(legacy))];
  return [...listFiles().map((f) => docRel(f.path)), ...taken.map((slug) => `${slug}.md`)];
}

/** Where a page made at `where` would be filed, by its title. Asked while she types its name. */
export async function newPagePath(where) {
  const tree = await currentTree();
  const existing = await takenPaths();
  return (title) => pathForNewPage(tree, title, where, existing);
}

/** `where` as insertNode has it, or { own: true } for a page of the site's own. */
export async function addPage({ where, title }) {
  let tree = await currentTree();
  const existing = await takenPaths();
  const rel = pathForNewPage(tree, title, where, existing);
  await writeText(docAbs(rel), `# ${title}\n`, { baseSha: null }); // a new file: an existing one is a conflict
  let place = where;
  if (where.own) {
    const [next, group] = withOwnGroup(tree);
    tree = next;
    place = { group };
  }
  await writeTree(insertNode(tree, newPageNode(title, rel), place));
  return rel;
}

/**
 * Pages that come with their text: the first at `where` (as insertNode has it), the others under it.
 * `textOf(i, rel)`: what page i is filed with, now that its file is known. → their files
 */
export async function addPages({ where, titles, textOf }) {
  let tree = await currentTree();
  const existing = await takenPaths();
  const rels = [];
  let place = where;
  for (const title of titles) {
    const rel = pathForNewPage(tree, title, place, existing);
    const node = newPageNode(title, rel);
    tree = insertNode(tree, node, place);
    existing.push(rel);
    rels.push(rel);
    if (place === where) place = { inside: node.id };
  }
  for (const [i, rel] of rels.entries()) await writeText(docAbs(rel), textOf(i, rel), { baseSha: null });
  await writeTree(tree);
  return rels;
}

/** Make a page a level or a phase, or (kind: null) an ordinary page again. Numbers follow by themselves. */
export async function setPageKind(id, kind) {
  const tree = await currentTree();
  await writeTree(setKind(tree, id, kind));
}

/** A new level at the end of the course: a page of its own, and room for chapters under it. */
export async function addLevel(title) {
  let tree = await currentTree();
  let list = tree.groups.find((g) => g.title == null);
  if (!list) {
    list = newGroup(null);
    tree = { ...structuredClone(tree), groups: [list, ...tree.groups] };
  }
  const existing = await takenPaths();
  const rel = pathForNewPage(tree, title, { group: list.id }, existing);
  await writeText(docAbs(rel), `# ${title}\n`, { baseSha: null });
  await writeTree(insertNode(tree, { ...newPageNode(title, rel), kind: 'level' }, { group: list.id }));
  return rel;
}

export async function renameGroup(id, title) {
  const tree = structuredClone(await currentTree());
  const g = tree.groups.find((x) => x.id === id);
  if (g) g.title = title;
  await writeTree(tree);
}

export async function moveGroup(id, delta) {
  const tree = structuredClone(await currentTree());
  const i = tree.groups.findIndex((x) => x.id === id);
  const j = i + delta;
  if (i < 0 || j < 0 || j >= tree.groups.length) return;
  [tree.groups[i], tree.groups[j]] = [tree.groups[j], tree.groups[i]];
  await writeTree(tree);
}

export async function deleteGroup(id) {
  const tree = structuredClone(await currentTree());
  const g = tree.groups.find((x) => x.id === id);
  if (!g) return;
  const pages = [];
  const walk = (items) => items.forEach((n) => (pages.push(n), walk(n.children)));
  walk(g.items);
  for (const p of pages) await deleteFile(docAbs(p.path));
  tree.groups = tree.groups.filter((x) => x.id !== id);
  await writeTree(tree);
}

/** Rename a page everywhere it is named: the sidebar entry and its H1. */
export async function renamePage(rel, title) {
  const tree = await currentTree();
  let t = tree;
  for (const e of flatten(tree)) if (e.node.path === rel) t = renameNode(t, e.node.id, title);
  if (t !== tree) await writeTree(t);
  await editPageFile(docAbs(rel), (cur) => ({ ...cur, title }));
}

/** The page as it was last saved, or null for one that never was. `moved`: it got another address since. */
export async function savedPage(rel) {
  const { moved } = await addressTables();
  const now = movedSince(listFiles().map((f) => docRel(f.path)), moved);
  let from = rel;
  let text = await readBase(docAbs(rel));
  if (text == null) {
    from = Object.values(ws.get().drafts).filter((d) => d.delete && isDocPath(d.path)).map((d) => docRel(d.path)).find((old) => now.get(old) === rel);
    if (!from || (text = await readBase(docAbs(from))) == null) return null;
  }
  // (links on it to pages that moved since follow them)
  return { text: relink(text, from, rel, now), moved: from !== rel };
}

/** Take back what she changed on a page. An address she gave it stays: its old one leads there already. */
export async function discardPage(rel) {
  await flushEdits();
  const saved = await savedPage(rel);
  if (!saved) return;
  const path = docAbs(rel);
  if (saved.text === (await readBase(path))) discard(path);
  else {
    await writeText(path, saved.text);
    ws.set((s) => ({ rev: s.rev + 1 }));
  }
  const { title } = parsePage(saved.text);
  if (title) await setNavTitle(rel, title);
}

/** Where the page that was the file `rel` is now, or null. */
export async function whereNow(rel) {
  const { moved } = await addressTables();
  return movedSince(listFiles().map((f) => docRel(f.path)), moved).get(rel) || null;
}

/** Set the sidebar title only (called while typing in the editor's title). */
export async function setNavTitle(rel, title) {
  const tree = await currentTree();
  let t = tree;
  for (const e of flatten(tree)) if (e.node.path === rel && e.node.title !== title) t = renameNode(t, e.node.id, title);
  if (t !== tree) await writeTree(t);
}

export async function setPageIcon(rel, icon) {
  await editPageFile(docAbs(rel), (cur) => ({ ...cur, frontmatter: { ...cur.frontmatter, icon: icon || undefined } }));
}

/** What giving the page `id` another address comes to, by its last word: (word) → planMove's answer. */
export async function planAddress(id) {
  const { node, parent } = findById(await currentTree(), id);
  const { moved, legacy } = await addressTables();
  const files = listFiles().map((f) => docRel(f.path));
  const needed = neededSlugs(Object.keys(ROUTE_META), Object.keys(legacy));
  return (word) => planMove({ node, parent, word, files, moved, legacy, needed });
}

/**
 * Give a page, and the pages filed under it, another address: the files
 * move, links between pages follow, and the addresses visitors know lead
 * to the new ones. → Map(old path → new), empty when nothing changed.
 */
export async function changeAddress(id, word) {
  await flushEdits();
  const tree = structuredClone(await currentTree());
  const { files } = (await planAddress(id))(word);
  if (!files.size) return files;
  // Her text goes to the new file; what a colleague added to the old one since wouldn't be in it.
  for (const rel of files.keys())
    if (await behind(docAbs(rel))) throw new Error(`Someone else changed “${findByPath(tree, rel)?.node.title || rel}” while you were writing in it. Save first, and then give it its new address.`);
  const live = await liveDocs();
  const { movedText, legacyText } = await addressTables();
  const pages = listFiles().map((f) => docRel(f.path)).filter((rel) => rel.endsWith('.md') && docAbs(rel) !== STUDIO.summaryPath);
  const texts = await readMany(pages.map(docAbs));
  // Nothing is written until everything is read: half a move is worse than none.
  const missing = pages.find((rel) => texts[docAbs(rel)] == null);
  if (missing) throw new Error(`“${missing}” couldn’t be read, so nothing was moved. Try again.`);
  const next = recordMoves({ movedText, legacyText, files, isLive: (rel) => !live || live.has(docAbs(rel)) });

  for (const rel of pages) {
    const to = files.get(rel) || rel;
    const text = relink(texts[docAbs(rel)], rel, to, files);
    if (to !== rel || text !== texts[docAbs(rel)]) await writeText(docAbs(to), text);
  }
  for (const rel of files.keys()) await deleteFile(docAbs(rel));
  if (next.movedText !== movedText) await writeText(MOVED, next.movedText);
  if (next.legacyText !== legacyText) await writeText(LEGACY, next.legacyText);
  for (const e of flatten(tree)) e.node.path = files.get(e.node.path) || e.node.path;
  await writeTree(tree);
  refreshThreads();
  return files;
}

export async function movePage(id, where) {
  const tree = await currentTree();
  const next = moveNode(tree, id, where);
  if (next !== tree) await writeTree(next);
}

export async function duplicatePage(id, title) {
  const tree = await currentTree();
  const e = findById(tree, id);
  if (!e) return null;
  const raw = await readText(docAbs(e.node.path));
  const existing = await takenPaths();
  const rel = pathForNewPage(tree, title, { after: id }, existing);
  await writeText(docAbs(rel), raw ?? `# ${title}\n`, { baseSha: null });
  await editPageFile(docAbs(rel), (cur) => ({ ...cur, title }));
  await writeTree(insertNode(tree, newPageNode(title, rel), { after: id }));
  return rel;
}

/** Remove a page and its sub-pages from the tree and delete their files. */
export async function deletePage(id) {
  const tree = await currentTree();
  const [next, node] = removeNode(tree, id);
  if (!node) return [];
  const gone = [];
  const walk = (n) => (gone.push(n.path), n.children.forEach(walk));
  walk(node);
  // A file can appear twice in SUMMARY (rare); only delete it if no entry remains.
  const still = new Set(flatten(next).map((x) => x.node.path));
  for (const rel of gone) if (!still.has(rel)) await deleteFile(docAbs(rel));
  next.groups = next.groups.filter((g) => g.items.length || !isOwnGroup(g)); // the last of the site's own pages takes its group along
  await writeTree(next);
  return gone;
}

/** Pages on disk that the table of contents doesn't list (unreachable on the site). */
export function orphanPages(tree, files = listFiles()) {
  const listed = new Set(flatten(tree).map((e) => e.node.path));
  return files
    .map((f) => f.path)
    .filter((p) => p.endsWith('.md') && p !== STUDIO.summaryPath && !p.includes('/.gitbook/'))
    .map(docRel)
    .filter((rel) => !listed.has(rel));
}

export async function addExistingToTree(rel, title) {
  const tree = await currentTree();
  const [next, group] = isOwnPage(rel) ? withOwnGroup(tree) : [tree, toolboxGroups(tree).at(-1).id];
  await writeTree(insertNode(next, newPageNode(title, rel), { group }));
}

export { flatten, findById, findByPath };
