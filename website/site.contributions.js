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
 *           `type` is 'text' (one line), 'long' or 'day' (a date to come); `needed: true` can't be
 *           left empty. `show` is the heading over the answer on the page;
 *           a field with `byline: true` stands under the title instead,
 *           and one with `byline: 'when'` on a line of its own above that.
 *   agree   what someone confirms before sending, a sentence each
 *   subjects  optional: the array in `file` with what one can be about, each
 *           { id, name, about, working }. The form asks for one, the page can
 *           be read by subject, and each shows who works on it. Empty, the
 *           page has none of this
 *   until   optional: the field of type 'day' after which it is over. It leaves
 *           the page by itself, and the nearest day stands first
 *   reach   optional: the sender's address is needed, and why, in a sentence
 *           under the question
 *   passedOn  for a kind that answers another, instead of `list`: it never goes
 *           on the page. An editor passes it on to whoever sent what it answers
 *   answers  for a kind that answers another: that kind's id. It has no page
 *           (`at`) of its own: the form opens under the one it answers, and so
 *           does what an editor puts on the page
 *   onPages  optional: it is a remark about the page of the toolbox someone reads.
 *           The form opens under every page there, the editors see it beside
 *           that page in the Studio, and it never goes on the site: no `at`,
 *           `file`, `list` or `agree`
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
  {
    id: 'openSessions',
    ...PARTS.openSessions,
    at: '/watch-together',
    one: 'session',
    file: 'website/pages/watch-together/content.js',
    list: 'OPEN_SESSIONS',
    title: 'title',
    until: 'day',
    reach: 'We need it to pass on who wants to join. It never appears on the site.',
    fields: [
      { at: 'title', type: 'text', max: 140, needed: true, ask: 'What will you look at, in one sentence?', hint: 'This becomes the title. Name the care, not the case.' },
      { at: 'day', type: 'day', needed: true, ask: 'On which day?', byline: 'when' },
      { at: 'time', type: 'text', max: 60, needed: true, ask: 'From when to when?', hint: 'With the country’s time, for those far away.', byline: 'when' },
      { at: 'place', type: 'text', max: 120, needed: true, ask: 'Where, or online?', hint: 'Leave out the link to a call. You send that to who may join.', byline: 'when' },
      { at: 'aim', type: 'long', max: 1200, needed: true, ask: 'What do you hope to find out?', show: 'What we hope to find out' },
      { at: 'guests', type: 'long', max: 600, ask: 'Who would you like to have there, and how many?', hint: 'And in which language you talk.', show: 'Who we would like to have there' },
      { at: 'centre', type: 'text', max: 120, needed: true, ask: 'Your hospital and department', byline: true },
      { at: 'by', type: 'text', max: 120, ask: 'Your name and role', hint: 'As it should appear with the session. Leave it empty to leave it out.', byline: true },
    ],
    agree: [
      'The parents gave permission for colleagues from other hospitals to watch.',
      'Nothing in this text can point to a patient, or to a colleague who hasn’t agreed to be named.',
      'My department knows that others can ask to join, and this may be published on this site.',
    ],
  },
  {
    id: 'joins',
    ...PARTS.openSessions,
    answers: 'openSessions',
    passedOn: true,
    one: 'request',
    file: 'website/pages/watch-together/content.js',
    title: 'by',
    reach: 'The hospital answers you there. It never appears on the site.',
    fields: [
      { at: 'by', type: 'text', max: 120, needed: true, ask: 'Your name and role', byline: true },
      { at: 'centre', type: 'text', max: 120, needed: true, ask: 'Your hospital and department', byline: true },
      { at: 'text', type: 'long', max: 800, needed: true, ask: 'Why would you like to join?', show: 'Why they would like to join' },
    ],
    agree: [
      'What I see and hear stays in the session. I don’t record or save any of it.',
      'My name, hospital, e-mail address and what I wrote may be passed on to the hospital that opened the session.',
    ],
  },
  {
    id: 'remarks',
    ...PARTS.remarks,
    onPages: true,
    one: 'remark',
    title: 'text',
    fields: [{ at: 'text', type: 'long', max: 1200, needed: true, ask: 'What is unclear, missing or not right?', hint: 'Say roughly where on the page it is. Leave out anything that could point to a patient.', show: 'What a reader says' }],
    agree: [],
  },
];
