/**
 * readFirst.js — asking someone without the Studio to read a change before
 * it is on the site: which pages it is about, and the message with a link to
 * each in the preview. A doctor who has to agree to a text needs that page,
 * not a homepage and a hint.
 */
import { say } from '../../shared/say.js';
import { compilePage } from '../../scripts/lib/compile-docs.mjs';
import { changedIn } from '../../pages/toolbox/changedWords.js';
import { docDiff, pageAddress } from './changeSummary.js';
import { SITE_FILES } from './sitePages.js';
import { goodbye } from './writeBack.js';

const DOCS = 'docs-content/';
const MOST = 8; // a mail program takes an address of some two thousand characters
const HEADINGS = 4;
const PASSAGES = 24; // more than this, and most of the page is new

const titleOf = (text, path) => /^#\s+(.+?)\s*$/m.exec(text || '')?.[1].replace(/[*_`]/g, '') || path.split('/').pop().replace(/\.md$/, '');

const treeOf = (text, path) => compilePage(text, path.slice(DOCS.length), { assetMap: new Map(), pageSlugs: new Set(), usedAssets: new Set(), assetUrl: (name) => name }).ast;

/** What the reader sees of it: `marks`, the end of the page's address (changedWords.js), or ''; `less`, whether something went without anything in its place. */
function marksFor(f) {
  if (f.before == null) return { marks: '', less: false };
  const [before, after] = [treeOf(f.before, f.path), treeOf(f.after, f.path)];
  const numbers = changedIn(before, after);
  return { marks: numbers.length && numbers.length <= PASSAGES ? `?changed=${numbers.join('.')}` : '', less: changedIn(after, before).length > numbers.length };
}

/** Is there a page to read for this file? `f` as compare() gives it. */
export const isReadable = (f) => f.status !== 'removed' && ((f.path.startsWith(DOCS) && f.path.endsWith('.md') && f.path !== `${DOCS}SUMMARY.md`) || !!SITE_FILES[f.path]?.page.live);

/** The pages to read: files with { path, before, after } → [{ title, at, isNew, under, marks, less }], one for each address. */
export function pagesToRead(files) {
  const out = new Map();
  for (const f of files) {
    if (f.after == null || !isReadable(f)) continue;
    const site = SITE_FILES[f.path];
    if (site) {
      if (!out.has(site.page.live)) out.set(site.page.live, { title: site.page.name, at: site.page.live, isNew: false, under: [], marks: '', less: false });
      continue;
    }
    const stays = new Set([...f.after.matchAll(/^#{2,4}\s+(.+?)\s*$/gm)].map((m) => m[1].replace(/<[^>]+>/g, '').replace(/[*_`]/g, '').trim()));
    const under = f.before == null ? [] : docDiff(f.before, f.after).sections.filter((h) => stays.has(h));
    out.set(pageAddress(f.path), { title: titleOf(f.after, f.path), at: pageAddress(f.path), isNew: f.before == null, under: under.length > HEADINGS ? [] : under, ...marksFor(f) });
  }
  return [...out.values()];
}

/** The message: { subject, body }, in the site's language. `preview`: where the copy of the site with the change in it stands. */
export function readFirst(pages, { preview, site, from }) {
  const root = preview.replace(/\/+$/, '');
  const block = (p) => [
    p.isNew ? say('“{title}”, a new page', p) : `“${p.title}”`,
    p.under.length > 0 && say('Changed under: {headings}', { headings: p.under.map((h) => `“${h}”`).join(', ') }),
    [p.marks && say('What changed is marked in yellow.'), p.less && say('Something was taken out.')].filter(Boolean).join(' '),
    root + p.at + p.marks,
  ].filter(Boolean).join('\n');
  const subject = say('Would you read this before it goes on {site}?', { site });
  const more = pages.length - MOST;
  return {
    subject,
    body: [
      say('Hello,'),
      `${subject} ${say('Visitors don’t see it yet: the link opens a copy of the site with the change in it.')}`,
      ...(pages.length ? pages.slice(0, MOST).map(block) : [root]),
      more > 0 && say('And {n} more pages.', { n: more }),
      say('Is it right like this? If not, tell me what should be different.'),
      goodbye(from),
    ].filter(Boolean).join('\n\n'),
  };
}
