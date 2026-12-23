/**
 * exampleTexts.js — the texts a new site started with, put in the site's
 * language (core/exampleWords.js does the looking). What it writes are
 * unsaved changes like any other; undoAll of replaceWords.js puts them back.
 */
import { examplesIn, putPage, putWords } from '../../core/exampleWords.js';
import { SITE_FILES } from '../../core/sitePages.js';
import { STUDIO } from '../config.js';
import { flushEdits, readMany } from '../state/workspace.js';
import { put } from './replaceWords.js';

const FIRST_PAGE = `${STUDIO.docsRoot}/README.md`;

/** What would change for `lang`: { count, files: [{ path, before, after }] }. */
export async function examplesLeft(lang) {
  const map = examplesIn(lang);
  const read = await readMany([FIRST_PAGE, ...Object.keys(SITE_FILES)]);
  const files = [];
  let count = 0;
  for (const [path, before] of Object.entries(read)) {
    if (before == null) continue;
    try {
      const now = SITE_FILES[path] ? putWords(before, SITE_FILES[path].names, map) : putPage(before, map);
      if (!now.count) continue;
      count += now.count;
      files.push({ path, before, after: now.text });
    } catch {
      // a file that can't be read as it stands keeps its texts
    }
  }
  return { count, files };
}

/** Put them in that language → what was done, for undoAll. */
export async function translateExamples(lang) {
  await flushEdits();
  const done = [];
  for (const f of (await examplesLeft(lang)).files) if (await put(f.path, f.before, f.after)) done.push(f);
  return done;
}
