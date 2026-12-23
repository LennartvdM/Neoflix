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
import { QUESTIONS, STORY } from '../travelling/places.js';
import { PUT_PAPERS } from './publications/draft';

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
  'website/travelling/places.js': ({ STORY: story, QUESTIONS: questions }) => {
    if (story) assignInto(STORY, story);
    if (questions) assignInto(QUESTIONS, questions);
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
  ...PUT_PAPERS,
};
