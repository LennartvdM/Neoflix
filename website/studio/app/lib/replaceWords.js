/**
 * replaceWords.js — a word changed on every page: reading the pages, writing
 * the chosen places, and putting them back (core/replace.js does the looking).
 *
 * What it writes are unsaved changes like any other, page by page. A page
 * that changed since the list was made is left alone and named.
 */
import { changePage, changeWords, placesIn, placesInWords } from '../../core/replace.js';
import { SITE_FILES, mayEdit } from '../../core/sitePages.js';
import { parsePage } from '../../core/gitbook/parse.js';
import { STUDIO, docRel, isDocPath } from '../config.js';
import { flushEdits, listFiles, readMany, readText, readVersion, writeText } from '../state/workspace.js';
import { setNavTitle } from '../state/tree.js';

/**
 * The files with words to look through: the toolbox, and the site's own words.
 * Papers aren't: a title or a summary there is as it was published. Nor are the
 * site's details, where a word is a name or an address.
 */
const isPaper = (f) => f.names.includes('publicationRecords');
export const HAS_PAPERS = Object.values(SITE_FILES).some(isPaper);
const siteFiles = (role) => Object.keys(SITE_FILES).filter((p) => !isPaper(SITE_FILES[p]) && !SITE_FILES[p].page.admins && mayEdit(SITE_FILES[p].page, role));

/** Every text there is to look in: { path: text }. `lost`: how many couldn't be read. */
export async function readAll(role) {
  await flushEdits();
  const paths = [...listFiles().map((f) => f.path).filter((p) => isDocPath(p) && p !== STUDIO.summaryPath), ...siteFiles(role)];
  const read = await readMany(paths);
  const texts = Object.fromEntries(paths.filter((p) => read[p] != null).map((p) => [p, read[p]]));
  return { texts, lost: paths.length - Object.keys(texts).length };
}

const placesOf = (path, text, query) => (SITE_FILES[path] ? placesInWords(text, SITE_FILES[path].names, query) : placesIn(text, query));

/** [{ path, text, places }], only files where it stands. */
export function look(texts, query) {
  return Object.entries(texts)
    .map(([path, text]) => ({ path, text, places: placesOf(path, text, query) }))
    .filter((f) => f.places.length);
}

/** Write `to`, if the file still says `from`. */
export async function put(path, from, to) {
  const { text, baseSha } = await readVersion(path);
  if (text !== from) return false;
  await writeText(path, to, { baseSha });
  // The page tree carries the title too.
  if (!SITE_FILES[path]) {
    const [was, now] = [from, to].map((t) => parsePage(t).title);
    if (now && was !== now) await setNavTitle(docRel(path), now);
  }
  return true;
}

/** Change the places in `files` that `chosen(path)` (a Set of keys) holds → { done: [{ path, before, after }], skipped: [path] }. */
export async function changeAll(files, query, chosen) {
  await flushEdits();
  const done = [];
  const skipped = [];
  for (const { path, text } of files) {
    const keys = chosen(path);
    if (!keys.size) continue;
    try {
      const after = SITE_FILES[path] ? changeWords(text, SITE_FILES[path].names, query, keys) : changePage(text, query, keys);
      if (after === text) continue;
      if (await put(path, text, after)) done.push({ path, before: text, after });
      else skipped.push(path);
    } catch (e) {
      console.warn('[studio] change a word', path, e);
      skipped.push(path);
    }
  }
  return { done, skipped };
}

/** Put back what changeAll did, but for pages somebody worked on since → [path] of those. */
export async function undoAll(done) {
  await flushEdits();
  const kept = [];
  for (const { path, before, after } of done) {
    if ((await readText(path)) !== after || !(await put(path, after, before))) kept.push(path);
  }
  return kept;
}
