/**
 * sortTabs.js — what a drag in a site page's list of sections means.
 * Pure (no React, no DOM), so studio/test/sort-tabs.test.mjs can check it.
 *
 * Some things in a list can't go everywhere. On /publications the papers
 * are one run — numbered 1, 2, 3 from their order — while the page
 * heading and the preface sit before, between or after that run, never
 * inside it. On /neoflix the Contact section stays last (/contact scrolls
 * to the end of the page). So a drop is first made legal (`placeDrop`),
 * then turned into the edits that make it so.
 */

/** `list` with the item at `from` moved to `to`. */
export function moved(list, from, to) {
  const out = [...list];
  const [item] = out.splice(from, 1);
  out.splice(to, 0, item);
  return out;
}

/**
 * Where an item dragged from `from` and dropped at `to` may land, given
 * each item's group (`groupOf(i)`; null for one that stands alone) and
 * whether it can move at all (`pinned(i)`). An item in a group stays in
 * its group's run; a loose item dropped inside a run goes to the nearer
 * end of it; nothing passes a pinned item. Null: it can't move.
 */
export function placeDrop({ count, from, to, groupOf = () => null, pinned = () => false }) {
  if (from < 0 || from >= count || pinned(from)) return null;
  to = Math.max(0, Math.min(count - 1, to));
  // The others, in order; `slot` is a position between them (0..rest.length).
  const rest = [];
  for (let i = 0; i < count; i++) if (i !== from) rest.push(i);
  let slot = to;
  // Pinned items hold their place: the dragged one stays on its own side of each.
  for (let k = 0; k < rest.length; k++) {
    if (!pinned(rest[k])) continue;
    if (rest[k] > from) slot = Math.min(slot, k);
    else slot = Math.max(slot, k + 1);
  }
  const group = groupOf(from);
  if (group != null) {
    const ks = rest.map((i, k) => (groupOf(i) === group ? k : -1)).filter((k) => k >= 0);
    if (ks.length) slot = Math.max(ks[0], Math.min(ks.at(-1) + 1, slot));
  } else {
    // Inside a run of one group: go to whichever end is nearer.
    const before = rest[slot - 1];
    const after = rest[slot];
    const g = before != null && after != null && groupOf(before) != null && groupOf(before) === groupOf(after) ? groupOf(before) : null;
    if (g != null) {
      const ks = rest.map((i, k) => (groupOf(i) === g ? k : -1)).filter((k) => k >= 0);
      const start = ks[0];
      const end = ks.at(-1) + 1;
      slot = slot - start <= end - slot ? start : end;
    }
  }
  return slot;
}

// =============================================================================
// /publications
// =============================================================================

const PARTS = ['heading', 'preface', 'papers'];

/**
 * The parts in their stored order, every one of them once. The site has
 * the same function in pages/publications/sections.js, which the Studio
 * can't load in Node (it imports build output); draft-content.test.mjs
 * checks the two agree.
 */
export function partsInOrder(parts) {
  const seen = (Array.isArray(parts) ? parts : []).filter((p, i, all) => PARTS.includes(p) && all.indexOf(p) === i);
  return [...seen, ...PARTS.filter((p) => !seen.includes(p))];
}

/**
 * The tabs of the publications editor, top to bottom: the page heading,
 * the preface and the papers, in the order the page shows them. The
 * papers are headed by a tab of their own ('papers': the heading and
 * note above the list), which stays at the top of their run.
 * `sections` are content.js's baseSections; `isPaper(id)` says which have
 * a record. Each tab: { key, kind: 'heading'|'preface'|'papers'|'paper', id?, n? }.
 */
export function publicationsTabs({ parts, order, sections, isPaper }) {
  const list = (Array.isArray(sections) ? sections : []).filter((s) => s && typeof s.id === 'string');
  const preface = list.find((s) => !isPaper(s.id));
  const ids = list.filter((s) => isPaper(s.id)).map((s) => s.id);
  const ranked = [...(order || []).filter((id) => ids.includes(id)), ...ids.filter((id) => !(order || []).includes(id))];
  const papers = ranked.map((id) => ({ key: id, kind: 'paper', id, n: (order || []).indexOf(id) + 1 || null }));
  return partsInOrder(parts).flatMap((part) => {
    if (part === 'heading') return [{ key: 'intro', kind: 'heading' }];
    if (part === 'preface') return preface ? [{ key: preface.id, kind: 'preface', id: preface.id }] : [];
    return [{ key: 'papers', kind: 'papers' }, ...papers];
  });
}

const inPapers = (t) => t.kind === 'paper' || t.kind === 'papers';

/**
 * The legal place for a publications tab dragged from `from` to `to`, and
 * what to write for it: { to, parts?, order? } — `parts` the new
 * PUBLICATIONS_PARTS (content.js), `order` the new publicationOrder
 * (records.js); each only when it changes. Null when nothing moves.
 */
export function planPublicationsMove(tabs, from, to, { parts, order } = {}) {
  // The papers' own heading leads their run and doesn't move by itself
  // (dragging the run as a whole would take the list with it).
  if (tabs[from]?.kind === 'papers') return null;
  let slot = placeDrop({ count: tabs.length, from, to, groupOf: (i) => (inPapers(tabs[i]) ? 'papers' : null) });
  if (slot == null) return null;
  if (tabs[from].kind === 'paper') {
    // A paper stays below that heading.
    const head = tabs.filter((_, i) => i !== from).findIndex((t) => t.kind === 'papers');
    if (head >= 0 && slot <= head) slot = head + 1;
  }
  if (slot === from) return null;
  const next = moved(tabs, from, slot);
  const out = { to: slot };
  const nextParts = [];
  for (const t of next) {
    const part = inPapers(t) ? 'papers' : t.kind;
    if (!nextParts.includes(part)) nextParts.push(part);
  }
  const fullParts = partsInOrder(nextParts);
  if (fullParts.join() !== partsInOrder(parts).join()) out.parts = fullParts;
  const shown = next.filter((t) => t.kind === 'paper').map((t) => t.id);
  const was = Array.isArray(order) ? order : [];
  // Papers the list doesn't show (no section) keep their place at the end.
  const nextOrder = [...shown.filter((id) => was.includes(id)), ...was.filter((id) => !shown.includes(id))];
  if (nextOrder.join() !== was.join()) out.order = nextOrder;
  return out.parts || out.order ? out : null;
}

/** The single from → to move that turns `before` into `after`, or null. */
export function singleMove(before, after) {
  if (before.length !== after.length) return null;
  for (let from = 0; from < before.length; from++) {
    for (let to = 0; to < before.length; to++) {
      if (from !== to && moved(before, from, to).join('\u0000') === after.join('\u0000')) return { from, to };
    }
  }
  return null;
}
