/**
 * draftContent.js — the editor's working words, put in place of the
 * published ones. Only ever loaded inside the Studio's preview
 * (toolbox/draftPreview.js imports it when the Studio sends words); no
 * visitor's page loads it.
 *
 * The Studio sends, for each file in website/site.pages.js,
 * the values it edits as studio/core/jsfields.js reads them: plain data,
 * with markers where the source is code rather than data —
 * { $call: 'assetUrl', args: ['/v.mp4'] }, { $ref: 'NAME' },
 * { $source: '…' }. An assetUrl call is resolved here, as the site would;
 * any other marker keeps the value the page already has. So does a
 * template string with ${…} in it: the site's code fills those in.
 *
 * The exported objects keep their identity (other modules hold them), but
 * whatever changed inside them is replaced by a new object, never edited
 * in place, so a memoised component handed the old one sees the change.
 * Then bumpContent() tells the pages to draw again (lib/contentVersion.js).
 */
import { assetUrl } from '../lib/utils/assetUrl';
import { bumpContent } from '../lib/contentVersion';
import { setTagline } from './home/content';
import { WORDS } from './home/intro/RecordReflectRefine';
import { STORIES } from './home/story/story.data';
import { MOBILE_PANELS } from './home/HomePhone';
import { sections as neoflixSections } from './neoflix/content';
import { PUBLICATIONS_INTRO, PUBLICATIONS_PAPERS, PUBLICATIONS_PARTS, sections as publicationSections, openingParagraph, orderSections } from './publications/content';
import { publicationRecords, publicationOrder } from './publications/records';

const KEEP = Symbol('keep');
const isObject = (v) => v != null && typeof v === 'object' && !Array.isArray(v);
const isMarker = (v) => isObject(v) && ('$call' in v || '$ref' in v || '$source' in v);

/** A value as the site would have it, or KEEP when only the site's code knows. */
function resolve(v) {
  if (!isMarker(v)) return v;
  if (v.$call === 'assetUrl' && typeof v.args?.[0] === 'string') return assetUrl(v.args[0]);
  return KEEP;
}

/** `next` in the shape of `live`: unchanged parts keep their identity, changed ones are new. */
export function merged(live, nextRaw) {
  const next = resolve(nextRaw);
  if (next === KEEP) return live;
  if (Array.isArray(next)) {
    const base = Array.isArray(live) ? live : [];
    const out = next.map((v, i) => merged(base[i], v));
    return Array.isArray(live) && out.length === base.length && out.every((v, i) => v === base[i]) ? live : out;
  }
  if (isObject(next)) {
    const base = isObject(live) ? live : {};
    const out = {};
    let same = isObject(live) && Object.keys(base).length === Object.keys(next).length;
    for (const [k, v] of Object.entries(next)) {
      out[k] = merged(base[k], v);
      if (out[k] !== base[k]) same = false;
    }
    return same ? live : out;
  }
  if (typeof next === 'string' && next.includes('${') && typeof live === 'string') return live;
  return next;
}

/** Put `next` into the exported container `target`, keeping the container itself. */
export function assignInto(target, next) {
  const value = merged(target, next);
  if (value === target) return false;
  if (Array.isArray(target)) {
    target.length = 0;
    target.push(...value);
  } else {
    for (const k of Object.keys(target)) if (!(k in value)) delete target[k];
    Object.assign(target, value);
  }
  return true;
}

const PUT = {
  'website/pages/home/content.js': ({ TAGLINE }) => typeof TAGLINE === 'string' && setTagline(TAGLINE),
  'website/pages/home/intro/RecordReflectRefine.jsx': ({ WORDS: v }) => v && assignInto(WORDS, v),
  'website/pages/home/story/story.data.js': ({ STORIES: v }) => v && assignInto(STORIES, v),
  'website/pages/home/HomePhone.jsx': ({ MOBILE_PANELS: v }) => v && assignInto(MOBILE_PANELS, v),
  'website/pages/neoflix/content.js': ({ sections: v }) => v && assignInto(neoflixSections, v),
  'website/pages/publications/records.js': ({ publicationRecords: v, publicationOrder: order }) => {
    if (v) assignInto(publicationRecords, v);
    // The papers' order is their numbering; the sections follow it.
    if (Array.isArray(order) && order.every((id) => typeof id === 'string')) assignInto(publicationOrder, order);
    orderSections(publicationSections);
  },
  'website/pages/publications/content.js': ({ PUBLICATIONS_INTRO: intro, PUBLICATIONS_PAPERS: papersHead, PUBLICATIONS_PARTS: parts, baseSections }) => {
    if (intro) assignInto(PUBLICATIONS_INTRO, intro);
    if (papersHead) assignInto(PUBLICATIONS_PAPERS, papersHead);
    if (Array.isArray(parts) && parts.every((p) => typeof p === 'string')) assignInto(PUBLICATIONS_PARTS, parts);
    // The page's sections are made from these when the module loads
    // (publications/content.js); make each one again from its draft.
    for (const base of Array.isArray(baseSections) ? baseSections : []) {
      const i = publicationSections.findIndex((s) => s.id === base?.id);
      if (i < 0) continue;
      const s = publicationSections[i];
      const title = typeof base.title === 'string' ? base.title : s.title;
      const content = typeof base.content === 'string' && !base.content.includes('${') ? base.content : s.content;
      if (title === s.title && content === s.content && s.paper === publicationRecords[s.id]) continue;
      publicationSections[i] = { ...s, title, content, ...(s.paper ? { paper: publicationRecords[s.id], teaser: openingParagraph(content) } : {}) };
    }
  },
};

// Records before the sections that point at them.
const ORDER = Object.keys(PUT).sort((a, b) => (a.endsWith('records.js') ? -1 : b.endsWith('records.js') ? 1 : 0));

/** files: { 'website/…/file.js': { NAME: value } } → the words on the pages, then a redraw. */
export function showDraftContent(files) {
  if (!files || typeof files !== 'object') return;
  for (const file of ORDER) {
    if (!files[file]) continue;
    try {
      PUT[file](files[file]);
    } catch {
      /* a value mid-edit that doesn't fit: the page keeps what it had */
    }
  }
  bumpContent();
}
