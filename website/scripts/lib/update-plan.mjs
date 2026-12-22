/**
 * update-plan.mjs — what an update of the shared code does to each file.
 *
 * A site keeps a record of what it was given (website/shared-code.json):
 * for every shared file the id of the version it got, as git counts them.
 * With that, three versions of a file can be told apart: the one it was
 * given, the one it has, and the one the shared code has now. What the
 * site changed itself is never written over.
 */
import { createHash } from 'node:crypto';

export const RECORD = 'website/shared-code.json';

/** The id git gives this content. */
export const blobId = (content) => {
  const bytes = Buffer.from(content);
  return createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
};

const sorted = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));

export const serializeRecord = ({ from, version, files, starter }) =>
  `${JSON.stringify({ about: 'What this site was given of the shared code. Written by scripts/update.mjs; "from" is where updates come from.', from, version, files: sorted(files), starter: [...starter].sort() }, null, 2)}\n`;

/**
 * given:  path → id, from the record
 * ours:   (path) → id of the file the site has, or null
 * theirs: path → id, every shared file of the new version
 * isOwn:  (path) → is it a site's own file, in the new version?
 *
 * Answers one entry per file that needs something, with `do`:
 *   take    the site never touched it: the new version
 *   remove  the site never touched it, and it is gone from the shared code
 *   merge   both changed it: put the two together, or keep the site's
 *   keep    the site changed or removed it, and there is nothing to put together
 */
export function planUpdate({ given, ours, theirs, isOwn }) {
  const plan = [];
  for (const path of [...new Set([...Object.keys(given), ...Object.keys(theirs)])].sort()) {
    const was = given[path] ?? null;
    const now = theirs[path] ?? null;
    const mine = ours(path);
    if (was === now || mine === now) continue; // nothing new, or the site has it already
    if (now === null) {
      if (isOwn(path)) continue; // it became the site's own: it stays as it is
      plan.push({ path, do: mine === was ? 'remove' : 'keep', why: 'gone from the shared code, but changed here' });
    } else if (mine === was) plan.push({ path, do: 'take', isNew: was === null });
    else if (mine === null) plan.push({ path, do: 'keep', why: 'removed here' });
    else if (was === null) plan.push({ path, do: 'keep', why: 'new in the shared code, but this site has a file of that name' });
    else plan.push({ path, do: 'merge' });
  }
  return plan;
}
