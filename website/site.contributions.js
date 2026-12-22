/**
 * site.contributions.js — what visitors of this site may send in, each kind
 * described once. A visitor fills in the form on the kind's own page; the
 * site's editors read it in the Studio (*Sent in*) and put it on that page,
 * or turn it down. Nothing appears by itself.
 *
 * Everything follows from this list: the page and its form
 * (pages/contributions/), what the server takes (studio/server/contributions.js),
 * the Studio's waiting list, and what the privacy page says about it. The
 * build, the server and the Studio read it: plain data.
 *
 *   id      what it is called in the code, and in site.pages.js
 *   ...PARTS.<id>   whether it is on, and since when (site.parts.js). Off, the
 *           site is as if it weren't here: no page, no form, and the server
 *           takes nothing.
 *   at      its page's address; its title is in shared/routeMeta.js
 *   one     what one of them is ('lesson')
 *   file    the module that holds the ones on the page,
 *   list    and the array in it, newest first
 *   title   the field that is its title
 *   fields  the questions, in order. { at, type, max, needed, ask, hint }:
 *           `type` is 'text' (one line) or 'long'; `needed: true` can't be
 *           left empty. `show` is the heading over the answer on the page;
 *           a field with `byline: true` stands under the title instead.
 *   agree   what someone confirms before sending, a sentence each
 *   subjects  optional: the array in `file` with what one can be about, each
 *           { id, name, about, working }. The form asks for one, the page can
 *           be read by subject, and each shows who works on it. Empty, the
 *           page has none of this
 *   answers  for a kind that answers another: that kind's id. It has no page
 *           (`at`) of its own: the form opens under the one it answers, and so
 *           does what an editor puts on the page
 *
 * To switch one on: site.parts.js. Its page, its words and its entries in
 * site.pages.js, site.nav.js and routeMeta.js are already in place.
 */
import { PARTS } from './site.parts.js';

export const CONTRIBUTIONS = [
  {
    id: 'lessons',
    ...PARTS.lessons,
    at: '/lessons',
    one: 'lesson',
    file: 'website/pages/lessons/content.js',
    list: 'LESSONS',
    subjects: 'LESSON_SUBJECTS',
    title: 'title',
    fields: [
      { at: 'title', type: 'text', max: 140, needed: true, ask: 'What did you learn, in one sentence?', hint: 'This becomes the title.' },
      { at: 'tried', type: 'long', max: 1500, needed: true, ask: 'What did you try?', hint: 'The situation, and what your team did.', show: 'What we tried' },
      { at: 'changed', type: 'long', max: 1500, needed: true, ask: 'What changed?', hint: 'What you noticed afterwards. That it didn’t work is worth sharing too.', show: 'What changed' },
      { at: 'advice', type: 'long', max: 1500, ask: 'What would you tell a team that starts tomorrow?', show: 'For a team that starts tomorrow' },
      { at: 'centre', type: 'text', max: 120, needed: true, ask: 'Your hospital and department', byline: true },
      { at: 'by', type: 'text', max: 120, ask: 'Your name and role', hint: 'As it should appear with the lesson. Leave it empty to share it without a name.', byline: true },
    ],
    agree: [
      'Nothing in it can point to a patient, or to a colleague who hasn’t agreed to be named.',
      'I may share this on behalf of my department, and it may be published on this site.',
    ],
  },
  {
    id: 'lessonAnswers',
    ...PARTS.lessonAnswers,
    on: PARTS.lessons.on && PARTS.lessonAnswers.on,
    answers: 'lessons',
    one: 'answer',
    file: 'website/pages/lessons/content.js',
    list: 'LESSON_ANSWERS',
    title: 'centre',
    fields: [
      { at: 'text', type: 'long', max: 1200, needed: true, ask: 'What happened when you tried it?', hint: 'What went the same, and what went differently with you.', show: 'What happened' },
      { at: 'centre', type: 'text', max: 120, needed: true, ask: 'Your hospital and department', byline: true },
      { at: 'by', type: 'text', max: 120, ask: 'Your name and role', hint: 'As it should appear with the answer. Leave it empty to share it without a name.', byline: true },
    ],
    agree: [
      'Nothing in it can point to a patient, or to a colleague who hasn’t agreed to be named.',
      'I may share this on behalf of my department, and it may be published on this site.',
    ],
  },
];
