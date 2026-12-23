/**
 * describedPage.js — a site page whose fields are written down in
 * website/site.pages.js (`edit`), read for the Studio's general editor
 * (app/site/DescribedEditor.jsx) and for the wording of a change request
 * (changeSummary.js). The format is explained in site.pages.js.
 *
 * Pure: test/described-page.test.mjs.
 */
import { isPictureFolder } from './pictures.js';

/** What a field can be. `day` keeps a date as 2027-01-14. `choice` keeps the id of an item of another list on the page. `picture` keeps an address, and what it shows in `alt`; `video` is a clip that sits after a paragraph of a text beside it; `switch` is on or off, with the day it was switched in `since`. */
/** `page` keeps the address of a page of the toolbox, one that stands on a list of pages. */
export const FIELD_TYPES = ['text', 'email', 'long', 'markdown', 'day', 'number', 'strings', 'switch', 'choice', 'page', 'picture', 'video'];

/**
 * Whose page of the toolbox belongs to what someone sent in: the page whose
 * name, up to a comma, stands in what they filled in about themselves. The
 * longest name wins; null when there is none. `pages`: [{ slug, title }].
 */
export function whosePage(kind, item, pages) {
  const said = kind.fields.filter((f) => f.byline).map((f) => item[f.at] || '').join('\n').toLowerCase();
  const name = (p) => p.title.split(',')[0].trim().toLowerCase();
  const fits = pages.filter((p) => name(p).length > 3 && said.includes(name(p)));
  return fits.sort((a, b) => name(b).length - name(a).length)[0]?.slug || null;
}

/** 'TEAM[id=x].name' → 'TEAM', the exported value a path starts from. */
export const rootOf = (at) => /^[A-Za-z_$][\w$]*/.exec(String(at))?.[0] || '';

/** The file of `page` that holds the value `at` starts from, or undefined. */
export const fileOf = (page, at) => Object.keys(page.files).find((path) => page.files[path].names.includes(rootOf(at)));

/** All the fields of a block, those of its groups included, by their path in an item: `cells[0].h`, with `of` the group's name. */
export const fieldsOf = (block) => [...(block.fields || []), ...(block.groups || []).flatMap((g) => g.fields.map((f) => ({ ...f, at: `${g.at}.${f.at}`, in: f.at, of: g.label })))];

/** diffValue's steps inside an item, as a path: ['cells', 0, 'h'] → 'cells[0].h'. */
const pathIn = (steps) => steps.reduce((all, s) => (typeof s === 'number' ? `${all}[${s}]` : typeof s === 'string' ? `${all}${all && '.'}${s}` : all), '');

/** The value at `path` ('clip.on', 'cells[0]') of an item, or undefined. */
export const valueIn = (item, path) => path.split(/[.[\]]+/).filter(Boolean).reduce((v, k) => v?.[k], item);

/** What is wrong with a text for this field, as a sentence, or null. Only `email` and `needed` fields can be wrong. */
export function fault(field, text) {
  const t = text.trim();
  if (!t) return field.needed ? 'This can’t be empty.' : null;
  if (field.type === 'email' && !/^[^\s@<>"',;:]+@[^\s@<>"',;:]+\.[^\s@<>"',;:.]{2,}$/.test(t)) return 'This isn’t an e-mail address yet.';
  return null;
}

/**
 * What switching a `switch` field writes: { path: value }. `first` is how
 * it stood when she came to it, { on, since }: back to that is as if nobody
 * touched it. A switch without `since` keeps no day.
 */
export const switchTo = (field, on, first, today) => ({
  [field.at]: on,
  ...(field.since && { [field.since]: first && !!first.on === on ? first.since : today }),
});

const isId = (v) => typeof v === 'string' && v !== '';

/** Is this item one that stays at the end of its list? */
export const staysLast = (block, item) => !!block.last?.includes(item?.id);

/** Where a new item goes: at the end, before the ones that stay last. */
export function placeForNew(block, items) {
  let i = items.length;
  while (i > 0 && staysLast(block, items[i - 1])) i--;
  return i;
}

/** A blank item of `block`, with an id no other item has. */
export function newItem(block, items, random = Math.random) {
  const used = new Set(items.map((x) => x?.id));
  let id;
  do id = `${block.one.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Math.floor(random() * 36 ** 4).toString(36).padStart(4, '0')}`;
  while (used.has(id));
  return { id, ...structuredClone(block.add) };
}

/** 'person' → 'a person', 'article' → 'an article'. */
export const aOne = (one) => `${/^[aeiou]/i.test(one) ? 'an' : 'a'} ${one}`;

/** The items of `page`'s other lists that stand under item `id` of `block` (`under` in site.pages.js): [{ block, ids }]. `itemsOf(list)` reads a list. */
export const standingUnder = (page, block, id, itemsOf) =>
  page.edit.blocks
    .filter((b) => b.under?.list === block.list)
    .map((b) => ({ block: b, ids: itemsOf(b.list).filter((x) => x?.[b.under.by] === id).map((x) => x.id) }))
    .filter((u) => u.ids.length);

/** What an item is called in the Studio: its title, else 'New person'. */
export const itemTitle = (block, item) => String(item?.[block.title] || '').trim() || `New ${block.one}`;

/**
 * What a change at `path` (diffValue's steps: strings, and { id } for an
 * item of a list) is a change of: { block, id?, field? }, or null when the
 * page doesn't describe it.
 */
export function describedAt(page, path) {
  const [root, second, third, ...rest] = path;
  for (const block of page.edit?.blocks || []) {
    if (block.list) {
      if (block.list !== root) continue;
      const id = second && typeof second === 'object' ? second.id : undefined;
      const at = pathIn(path.slice(2));
      const deep = rest.length > 0 && fieldsOf(block).find((f) => at === f.at || at.startsWith(`${f.at}.`) || at.startsWith(`${f.at}[`));
      return { block, id, field: deep || fieldsOf(block).find((f) => third !== undefined && [f.at, f.after, f.alt].includes(third)) };
    }
    const at = path.filter((s) => typeof s === 'string').join('.');
    const field = block.fields.find((f) => at === f.at || at === f.alt || at === f.since || at.startsWith(`${f.at}.`));
    if (field) return { block, field };
  }
  return null;
}

/**
 * What is wrong with a page's description, as sentences; [] when it can be
 * drawn. `valueAt(path)` reads a value from the page's files.
 */
export function problemsWith(page, valueAt) {
  const out = [];
  const say = (s) => out.push(`${page.id}: ${s}`);
  const checkField = (f, block, holds) => {
    if (!FIELD_TYPES.includes(f.type)) say(`“${f.at}” has the type ${f.type}, which isn't one of ${FIELD_TYPES.join(', ')}`);
    if (f.type !== 'video' && !f.label) say(`“${f.at}” has no label`);
    if (f.type === 'video' && !(f.after && f.within)) say(`the video “${f.at}” needs \`after\` and \`within\``);
    if (f.type === 'switch' && !f.since && !block.list) say(`the switch “${f.at}” needs \`since\`, where the day it was switched is kept`);
    if (f.type === 'choice' && !f.options && !(f.name && page.edit.blocks.some((b) => b.list === f.from) && fileOf(page, f.from) === fileOf(page, block.list || f.at))) say(`the choice “${f.at}” needs \`from\`, a list on the page in the same file, and \`name\`; or \`options\``);
    if (f.type === 'picture') {
      if (!isPictureFolder(page.pictures)) say(`“${f.at}” is a picture, so the page needs \`pictures\`: a folder of its own in website/public/`);
      if (!f.alt && f.alt !== false) say(`the picture “${f.at}” needs \`alt\`, where its description is kept (or false, for one that is only decoration)`);
    }
    holds?.(f);
  };
  if (!page.edit?.blocks?.length) say('nothing to edit is described');
  const lists = new Set();
  for (const block of page.edit?.blocks || []) {
    if (!fieldsOf(block).length) say('a block has no fields');
    if (block.list) {
      if (lists.has(block.list)) say(`${block.list} is described twice`);
      lists.add(block.list);
      for (const k of ['label', 'one', 'title']) if (!block[k]) say(`the list ${block.list} has no \`${k}\``);
      if (block.list !== rootOf(block.list)) say(`the list ${block.list} has to be an exported value by itself`);
      if (!fileOf(page, block.list)) say(`no file of the page names ${block.list}`);
      if (block.under && !(block.under.by && page.edit.blocks.some((b) => b.list === block.under.list) && fileOf(page, block.under.list) === fileOf(page, block.list))) say(`${block.list} is \`under\` a list that isn't on the page and in the same file`);
      const items = valueAt(block.list);
      if (!Array.isArray(items)) {
        say(`${block.list} isn't a list`);
        continue;
      }
      const ids = items.map((x) => x?.id);
      if (!ids.every(isId) || new Set(ids).size !== ids.length) say(`every item of ${block.list} needs an \`id\` of its own`);
      if (block.add && 'id' in block.add) say(`\`add\` of ${block.list} can't have an id: each new item gets its own`);
      if (block.fixed && block.add) say(`the order of ${block.list} is \`fixed\`, so nothing can be added to it`);
      for (const f of fieldsOf(block)) checkField(f, block, () => {
        // (One that is `maybe` has to be in one of the groups.)
        const ways = f.in && f.maybe ? block.groups.map((g) => `${g.at}.${f.in}`) : null;
        for (const key of [f.at, f.alt].filter(Boolean)) if (items.length && !items.some((x) => (ways || [key]).some((k) => valueIn(x, k) !== undefined)) && !(block.add && key in block.add)) say(`no item of ${block.list} has “${key}”`);
      });
    } else {
      if (!block.label) say('a block of single fields has no `label`');
      for (const f of block.fields || []) checkField(f, block, () => {
        for (const at of [f.at, f.alt, f.since].filter(Boolean)) {
          if (!fileOf(page, at)) say(`no file of the page names ${rootOf(at)}`);
          else if (valueAt(at) === undefined) say(`there is no “${at}”`);
        }
      });
    }
  }
  return out;
}

/**
 * The page's exported values with every picture's address passed through
 * `swap` (the preview shows a picture that isn't on the site yet).
 * `values`: { NAME: value }; returned anew where something changed.
 */
export function mapPictures(page, values, swap) {
  const out = { ...values };
  const put = (holder, keys) => {
    const [key, ...rest] = keys;
    const v = holder?.[key];
    if (rest.length) {
      if (!v || typeof v !== 'object') return holder;
      const next = put(v, rest);
      return next === v ? holder : { ...holder, [key]: next };
    }
    const next = typeof v === 'string' && v ? swap(v) : v;
    return next === v ? holder : { ...holder, [key]: next };
  };
  for (const block of page.edit?.blocks || []) {
    for (const f of (block.fields || []).filter((x) => x.type === 'picture')) {
      if (!block.list) {
        const [root, ...rest] = f.at.split('.');
        if (out[root] !== undefined) out[root] = rest.length ? put(out[root], rest) : put({ v: out[root] }, ['v']).v;
      } else if (Array.isArray(out[block.list])) out[block.list] = out[block.list].map((item) => (item && typeof item === 'object' ? put(item, [f.at]) : item));
    }
  }
  return out;
}
