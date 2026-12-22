/**
 * describedPage.js — a site page whose fields are written down in
 * website/site.pages.js (`edit`), read for the Studio's general editor
 * (app/site/DescribedEditor.jsx) and for the wording of a change request
 * (changeSummary.js). The format is explained in site.pages.js.
 *
 * Pure, and free of imports: test/described-page.test.mjs.
 */

/** What a field can be. `video` is a clip that sits after a paragraph of a text beside it. */
export const FIELD_TYPES = ['text', 'long', 'markdown', 'number', 'strings', 'video'];

/** 'TEAM[id=x].name' → 'TEAM', the exported value a path starts from. */
export const rootOf = (at) => /^[A-Za-z_$][\w$]*/.exec(String(at))?.[0] || '';

/** The file of `page` that holds the value `at` starts from, or undefined. */
export const fileOf = (page, at) => Object.keys(page.files).find((path) => page.files[path].names.includes(rootOf(at)));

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

/** What an item is called in the Studio: its title, else 'New person'. */
export const itemTitle = (block, item) => String(item?.[block.title] || '').trim() || `New ${block.one}`;

/**
 * What a change at `path` (diffValue's steps: strings, and { id } for an
 * item of a list) is a change of: { block, id?, field? }, or null when the
 * page doesn't describe it.
 */
export function describedAt(page, path) {
  const [root, second, third] = path;
  for (const block of page.edit?.blocks || []) {
    if (block.list) {
      if (block.list !== root) continue;
      const id = second && typeof second === 'object' ? second.id : undefined;
      return { block, id, field: block.fields.find((f) => third !== undefined && (f.at === third || f.after === third)) };
    }
    const at = path.filter((s) => typeof s === 'string').join('.');
    const field = block.fields.find((f) => at === f.at || at.startsWith(`${f.at}.`));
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
  const checkField = (f, holds) => {
    if (!FIELD_TYPES.includes(f.type)) say(`“${f.at}” has the type ${f.type}, which isn't one of ${FIELD_TYPES.join(', ')}`);
    if (f.type !== 'video' && !f.label) say(`“${f.at}” has no label`);
    if (f.type === 'video' && !(f.after && f.within)) say(`the video “${f.at}” needs \`after\` and \`within\``);
    holds?.(f);
  };
  if (!page.edit?.blocks?.length) say('nothing to edit is described');
  const lists = new Set();
  for (const block of page.edit?.blocks || []) {
    if (!block.fields?.length) say('a block has no fields');
    if (block.list) {
      if (lists.has(block.list)) say(`${block.list} is described twice`);
      lists.add(block.list);
      for (const k of ['label', 'one', 'title']) if (!block[k]) say(`the list ${block.list} has no \`${k}\``);
      if (block.list !== rootOf(block.list)) say(`the list ${block.list} has to be an exported value by itself`);
      if (!fileOf(page, block.list)) say(`no file of the page names ${block.list}`);
      const items = valueAt(block.list);
      if (!Array.isArray(items)) {
        say(`${block.list} isn't a list`);
        continue;
      }
      const ids = items.map((x) => x?.id);
      if (!ids.every(isId) || new Set(ids).size !== ids.length) say(`every item of ${block.list} needs an \`id\` of its own`);
      if (block.add && 'id' in block.add) say(`\`add\` of ${block.list} can't have an id: each new item gets its own`);
      for (const f of block.fields || []) checkField(f, () => {
        if (items.length && !items.some((x) => x && f.at in x) && !(block.add && f.at in block.add)) say(`no item of ${block.list} has “${f.at}”`);
      });
    } else {
      if (!block.label) say('a block of single fields has no `label`');
      for (const f of block.fields || []) checkField(f, () => {
        if (!fileOf(page, f.at)) say(`no file of the page names ${rootOf(f.at)}`);
        else if (valueAt(f.at) === undefined) say(`there is no “${f.at}”`);
      });
    }
  }
  return out;
}
