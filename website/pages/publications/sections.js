/**
 * sections.js — the papers with everything a page draws of them: the
 * site's own words (content.js), the record (records.js) and the PDF. The
 * same on every site.
 */
import bundleManifest from '../../generated/publications-bundle.json';
import { PUBLICATIONS_PARTS, baseSections } from './content';
import { publicationRecords, publicationOrder } from './records';
import { paperPath } from './paper';

// The "all the papers at once" archive, built from public/papers/
// by scripts/build-publications-zip.mjs. Null when there is nothing to
// bundle, which is what hides the download from the page.
export const bundle = bundleManifest?.count > 0 ? bundleManifest : null;

// Each PDF's size and page count, read from the file by the same script —
// so replacing a PDF can't leave a stale "9 pages" under it.
const fileFacts = new Map((bundleManifest?.entries || []).map((entry) => [entry.name, entry]));

/** { src, pages, size, bytes } for a paper's PDF, or null if it has none. */
export function pdfFor(id) {
  const src = publicationRecords[id]?.pdf;
  if (!src) return null;
  const facts = fileFacts.get(src.split('/').pop());
  return { src, pages: facts?.pages ?? null, size: facts?.size ?? null, bytes: facts?.bytes ?? null };
}

export const publicationPdfs = Object.fromEntries(
  publicationOrder.map((id) => [id, pdfFor(id)]).filter(([, pdf]) => pdf)
);

const PARTS = ['heading', 'preface', 'papers'];
/** PUBLICATIONS_PARTS as the page uses it: known parts once each, none missing. */
export function partsInOrder(parts = PUBLICATIONS_PARTS) {
  const seen = (Array.isArray(parts) ? parts : []).filter((p, i, all) => PARTS.includes(p) && all.indexOf(p) === i);
  return [...seen, ...PARTS.filter((p) => !seen.includes(p))];
}

/** The first paragraph of a summary that is prose (not a heading or list). */
export function openingParagraph(markdown) {
  return (
    String(markdown || '')
      .split(/\n\s*\n/)
      .map((block) => block.trim())
      .find((block) => block && !/^(#{1,6}\s|[-*+]\s|\d+\.\s|>|---)/.test(block)) || ''
  );
}

// Each paper's section carries its record, its place in the series, its
// own address and its PDF; the preface carries none of these. Papers are
// in publicationOrder, whatever their order above (orderSections).
export function sectionOf(section) {
  const record = publicationRecords[section.id];
  if (!record) return section;
  return {
    ...section,
    number: publicationOrder.indexOf(section.id) + 1,
    paper: record,
    path: paperPath(section.id),
    pdf: pdfFor(section.id),
    teaser: openingParagraph(section.content),
  };
}
export const sections = baseSections.map(sectionOf);
orderSections(sections);

/** Put the papers in publicationOrder and number them from it, in place. */
export function orderSections(list) {
  const rank = (s) => (s.paper ? publicationOrder.indexOf(s.id) : -1);
  const sorted = [...list].sort((a, b) => rank(a) - rank(b));
  sorted.forEach((s, i) => {
    list[i] = s.paper && s.number !== rank(s) + 1 ? { ...s, number: rank(s) + 1 } : s;
  });
  return list;
}
