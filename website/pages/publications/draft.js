/**
 * draft.js — where what the Studio edits of the papers goes, for its
 * preview (pages/draftWords.js). The same on every site.
 */
import { assignInto } from '../../lib/draftMerge';
import { PUBLICATIONS_INTRO, PUBLICATIONS_PAPERS, PUBLICATIONS_PARTS } from './content';
import { publicationRecords, publicationSlugs, publicationOrder } from './records';
import { sections as publicationSections, sectionOf, orderSections } from './sections';

export const PUT_PAPERS = {
  'website/pages/publications/records.js': ({ publicationRecords: v, publicationSlugs: slugs, publicationOrder: order }) => {
    if (v) assignInto(publicationRecords, v);
    if (slugs) assignInto(publicationSlugs, slugs);
    // The papers' order is their numbering; the sections follow it.
    if (Array.isArray(order) && order.every((id) => typeof id === 'string')) assignInto(publicationOrder, order);
    orderSections(publicationSections);
  },
  'website/pages/publications/content.js': ({ PUBLICATIONS_INTRO: intro, PUBLICATIONS_PAPERS: papersHead, PUBLICATIONS_PARTS: parts, baseSections }) => {
    if (intro) assignInto(PUBLICATIONS_INTRO, intro);
    if (papersHead) assignInto(PUBLICATIONS_PAPERS, papersHead);
    if (Array.isArray(parts) && parts.every((p) => typeof p === 'string')) assignInto(PUBLICATIONS_PARTS, parts);
    // The page's sections are made from these when the module loads
    // (sections.js); make each one again from its draft.
    if (!Array.isArray(baseSections)) return;
    for (const base of baseSections) {
      const i = publicationSections.findIndex((s) => s.id === base?.id);
      if (i < 0) {
        // A paper she has just added.
        if (publicationRecords[base?.id]) publicationSections.push(sectionOf(base));
        continue;
      }
      const s = publicationSections[i];
      const title = typeof base.title === 'string' ? base.title : s.title;
      const content = typeof base.content === 'string' && !base.content.includes('${') ? base.content : s.content;
      if (title === s.title && content === s.content && s.paper === publicationRecords[s.id]) continue;
      publicationSections[i] = sectionOf({ id: s.id, title, content });
    }
    for (let i = publicationSections.length - 1; i >= 0; i--) if (!baseSections.some((b) => b?.id === publicationSections[i].id)) publicationSections.splice(i, 1);
    orderSections(publicationSections);
  },
};
