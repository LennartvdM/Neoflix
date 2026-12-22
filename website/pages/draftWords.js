/**
 * draftWords.js — where each value the Studio edits goes on this site's
 * pages, for the preview (draftContent.js). One entry per file in
 * website/site.pages.js; they run in this order, so a file others depend
 * on comes first. A page's words are usually one line:
 *
 *   'website/pages/about/content.js': ({ ABOUT: v }) => v && assignInto(ABOUT, v),
 */
import { assignInto } from '../lib/draftMerge';
import { FOOTER, setTagline } from './home/content';
import { WORDS } from './home/intro/RecordReflectRefine';
import { STORIES } from './home/story/story.data';
import { MOBILE_PANELS } from './home/HomePhone';
import { PHONE_INTRO, sections as neoflixSections } from './neoflix/content';
import { LESSONS, LESSONS_PAGE, LESSON_ANSWERS, LESSON_SUBJECTS } from './lessons/content';
import { OPEN_SESSIONS, WATCH_PAGE } from './watch-together/content';
import * as session from './session/content';
import * as proposal from './proposal/content';
import * as parents from './parents/content';
import { PUBLICATIONS_INTRO, PUBLICATIONS_PAPERS, PUBLICATIONS_PARTS, sections as publicationSections, sectionOf, orderSections } from './publications/content';
import { publicationRecords, publicationSlugs, publicationOrder } from './publications/records';

export const PUT = {
  'website/pages/home/content.js': ({ TAGLINE, FOOTER: v }) => {
    if (typeof TAGLINE === 'string') setTagline(TAGLINE);
    if (v) assignInto(FOOTER, v);
  },
  'website/pages/home/intro/RecordReflectRefine.jsx': ({ WORDS: v }) => v && assignInto(WORDS, v),
  'website/pages/home/story/story.data.js': ({ STORIES: v }) => v && assignInto(STORIES, v),
  'website/pages/home/HomePhone.jsx': ({ MOBILE_PANELS: v }) => v && assignInto(MOBILE_PANELS, v),
  'website/pages/neoflix/content.js': ({ PHONE_INTRO: intro, sections: v }) => {
    if (intro) assignInto(PHONE_INTRO, intro);
    if (v) assignInto(neoflixSections, v);
  },
  'website/pages/lessons/content.js': ({ LESSONS_PAGE: words, LESSONS: v, LESSON_ANSWERS: answers, LESSON_SUBJECTS: subjects }) => {
    if (words) assignInto(LESSONS_PAGE, words);
    if (v) assignInto(LESSONS, v);
    if (answers) assignInto(LESSON_ANSWERS, answers);
    if (subjects) assignInto(LESSON_SUBJECTS, subjects);
  },
  'website/pages/watch-together/content.js': ({ WATCH_PAGE: words, OPEN_SESSIONS: v }) => {
    if (words) assignInto(WATCH_PAGE, words);
    if (v) assignInto(OPEN_SESSIONS, v);
  },
  'website/pages/session/content.js': (values) => {
    for (const [name, v] of Object.entries(values)) if (v && session[name]) assignInto(session[name], v);
  },
  'website/pages/parents/content.js': (values) => {
    for (const [name, v] of Object.entries(values)) if (v && parents[name]) assignInto(parents[name], v);
  },
  'website/pages/proposal/content.js': (values) => {
    for (const [name, v] of Object.entries(values)) if (v && proposal[name]) assignInto(proposal[name], v);
  },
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
    // (publications/content.js); make each one again from its draft.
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
