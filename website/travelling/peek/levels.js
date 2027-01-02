/**
 * levels.js — how much a peek shows, decided once (README.md, the table). Node-safe, plain data and three small functions.
 *
 * The owner, 2026-12-30: "rather than a single coherent preview the preview thumbnail's complexity depends on the context in which its shown and also the target that it is showing." So a place allows so much, a target has so much to
 * show, and the lower of the two is what one sees. Nothing is said about any one link; a section that comes in later gets its peek by what it is.
 */
import { MORE } from '../../wider/content/more.js';
import { LINKS, NAMES, PLACES } from '../../wider/content/places.js';
import { SHEETS } from '../../wider/content/sheets.js';
import { figureAt } from '../../wider/figures/where.js';
import { SOURCES } from '../places.js';
import { homeOf } from '../site.js';
import { threadOf } from '../threads.js';

/**
 * Where it stands: the first of these a link is in. `allows`: how much at the most (1 a tag, 2 a glimpse, 3 a page). `goes`: where the peek comes, `by` which edge or list (peek/Peek.jsx, `spot`). `hangs`: not level with it but from there down, where there are words over it. `rest`: ms the pointer has to stay on it first:
 * longest in a text, where it only comes by. What isn't named here is a link in a text.
 */
export const CONTEXTS = [
  { name: 'film', of: '.trv-reel.column .trv-reel__sign', allows: 2, goes: 'edge', by: '.trv-pg__band', rest: 160 },
  { name: 'film', of: '.trv-reel.foot .trv-reel__sign', allows: 2, goes: 'edge', by: '.trv-reel', rest: 160 },
  { name: 'film', of: '.trv-reel__at.under .trv-reel__sign', allows: 2, goes: 'after', hangs: true, rest: 160 },
  { name: 'film', of: '.trv-reel__sign', allows: 2, goes: 'after', rest: 160 },
  { name: 'chapters', of: '.trv-reel__chapters', allows: 2, goes: 'beside', by: '.trv-reel__chapters', rest: 140 },
  { name: 'parts', of: '.trv-pg__parts', allows: 2, goes: 'beside', by: '.trv-pg__parts', rest: 120 },
  { name: 'column', of: '.trv-col', allows: 2, goes: 'edge', by: '.trv-pg__band', rest: 140 },
  { name: 'found', of: '.trv-pg__found', allows: 2, goes: 'beside', by: '.trv-pg__found', rest: 140 },
  { name: 'tools', of: '.trv-pg__tools', allows: 2, goes: 'beside', by: '.trv-pg__tools > div > div', rest: 140 },
  { name: 'story', of: '.trv-pg__story', allows: 3, goes: 'beside', by: 'ul', rest: 140 },
  { name: 'ahead', of: '.trv-pg__on', allows: 3, goes: 'over', rest: 140 },
  { name: 'before', of: '.trv-pg__before', allows: 1, goes: 'after', rest: 140 },
  { name: 'sources', of: '.trv-pg__aside', allows: 1, goes: 'after', rest: 200 },
  { name: 'rows', of: '.trv-pg__here, .trv-pg__crosses, .trv-pg__strand', allows: 2, goes: 'over', rest: 140 },
  { name: 'text', of: '*', allows: 1, goes: 'over', rest: 260 },
];
/** What it points at: how much it has to show. */
export const HAS = { source: 1, thread: 2, section: 2, units: 2, sheet: 2, page: 3 };

export const contextOf = (el) => CONTEXTS.find(({ of }) => el.closest(of));
export const levelOf = (context, target) => (target ? Math.min(context.allows, HAS[target.is]) : 0);

const bySource = new Map(Object.keys({ ...LINKS, ...NAMES, ...SOURCES }).map((name) => [LINKS[name] || SOURCES[name]?.to, name]).filter(([to]) => to));
const sectionAt = (page, n) => (MORE[page]?.[n] ? { is: 'section', page, part: MORE[page][n] } : null);

/**
 * What an address points at: { is, … } or null for what there is nothing to show of. The addresses are those of the texts (`/questions/<page>#<name of the section>`, `/sheets/<id>`), `/threads/<id>`, `#<id>` on the page itself (`here`), or
 * that of a source.
 */
export function targetOf(address, here) {
  if (!address) return null;
  const [, id] = address.match(/^#(.+)$/) || [];
  if (id) {
    if (id === 'the-four-units') return { is: 'units', page: here, q: homeOf(here).q };
    if (id.startsWith('part-')) return sectionAt(here, Number(id.slice(5)));
    return SHEETS[id.replace(/^sheet-/, '')] ? { is: 'sheet', id: id.replace(/^sheet-/, '') } : null;
  }
  const [, kind, name, part] = address.match(/^\/(questions|sheets|threads)\/([\w-]+)(?:#(.+))?$/) || [];
  if (kind === 'sheets') return SHEETS[name] ? { is: 'sheet', id: name } : null;
  if (kind === 'threads') return threadOf(name) ? { is: 'thread', thread: threadOf(name) } : null;
  if (kind === 'questions' && PLACES[name]) return (part && sectionAt(name, (MORE[name] || []).findIndex((x) => x.name === part))) || { is: 'page', page: name };
  const source = bySource.get(address);
  return source ? { is: 'source', name: source, to: address, title: NAMES[source] || SOURCES[source]?.title } : null;
}

const KINDS = ['table', 'steps', 'list', 'number', 'passage', 'dialogue', 'clip'];
/** What a section looks like when it is small: its drawing, if it has one, else by its kind; and for any other its first words. */
export function looksLike(page, part) {
  const figure = figureAt(page, part);
  if (figure && (figure.how === 'instead' || figure.how === 'beside')) return figure.how === 'instead' && !part.tells ? 'figure' : 'drawing';
  if (part.draw || part.steps?.some((step) => step.draw)) return 'act';
  return KINDS.includes(part.kind) ? part.kind : 'words';
}

const nameOf = (part) => part.name || part.label || null;
/** What is on a page: all of its sections that have a name, and its sheets, as targets with that name. */
export const onPage = (page) => [
  ...(homeOf(page).q != null ? [{ is: 'units', page, q: homeOf(page).q, name: 'How the four units do it' }] : []),
  ...(MORE[page] || []).filter(nameOf).map((part) => ({ is: 'section', page, part, name: nameOf(part) })),
  ...(PLACES[page].sheets || []).map((id) => ({ is: 'sheet', id, name: SHEETS[id].title })),
];
const NAMED = 5;
/** The few of them that show best what sort of page it is: things that look different from each other first, in the order of the page. */
export function chosen(page, most = 3) {
  const all = onPage(page);
  const look = (x) => (x.is === 'section' ? looksLike(x.page, x.part) : x.is);
  const WORTH = ['drawing', 'sheet', 'figure', 'act', 'clip', 'number', 'steps', 'table', 'list', 'dialogue', 'units', 'passage', 'words'];
  // (A page of text only: grey stamps say nothing, the names of its parts do.)
  if (all.length && all.every((x) => look(x) === 'words')) return { shown: all.slice(0, NAMED), more: Math.max(0, all.length - NAMED), named: true };
  const picked = [];
  WORTH.forEach((kind) => { const one = all.find((x) => look(x) === kind); if (one && picked.length < most) picked.push(one); });
  all.forEach((x) => { if (picked.length < most && !picked.includes(x)) picked.push(x); });
  return { shown: all.filter((x) => picked.includes(x)), more: all.length - picked.length };
}
