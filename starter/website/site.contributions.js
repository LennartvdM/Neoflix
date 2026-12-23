/**
 * site.contributions.js — what visitors of this site may send in, each kind
 * described once. Everything follows from that: a page with a form, what
 * the server takes, the list in the Studio where you read it and put it on
 * the page (*Sent in*), and what the privacy page says. Nothing appears on
 * the site by itself.
 *
 * Whether a kind is on stands in site.parts.js; an admin switches it in the
 * Studio, under Site details. Off, the site is as if it weren't here.
 *
 *   id      its name in the code, and `part` in site.pages.js
 *   at      its page
 *   one     what one of them is
 *   file    the module that holds the ones on the page,
 *   list    and the array in it, newest first
 *   title   the field that is its title
 *   fields  the questions, in order. { at, type, max, needed, ask, hint }:
 *           `type` is 'text' (one line) or 'long'; `show` is the heading over
 *           the answer on the page, `byline` puts it under the title
 *   agree   what someone confirms before sending, a sentence each
 *   subjects  optional: the array in `file` with what one can be about, each
 *           { id, name, about, working }. The form asks for one, the page can
 *           be read by subject, and each shows who works on it. Empty, the
 *           page has none of this
 *   answers  for a kind that answers another: that kind's id. It has no page
 *           (`at`) of its own: the form opens under the one it answers, and so
 *           does what an editor puts on the page
 *   onPages  optional: it is a remark about the page of the toolbox someone reads.
 *           The form opens under every page there, the editors see it beside
 *           that page in the Studio, and it never goes on the site: no `at`,
 *           `file`, `list` or `agree`
 *
 * To add a kind: describe it here and in site.parts.js; make its page in
 * pages/<kind>/, as pages/stories/ is; then its route in App.jsx, its title
 * in shared/routeMeta.js, its entry and its switch in site.pages.js, its
 * place in site.nav.js and its line in pages/draftWords.js. The build, the
 * server and the Studio read this file: plain data.
 */
import { PARTS } from './site.parts.js';

export const CONTRIBUTIONS = [
  {
    id: 'stories',
    ...PARTS.stories,
    at: '/stories',
    one: 'story',
    file: 'website/pages/stories/content.js',
    list: 'STORIES',
    subjects: 'STORY_SUBJECTS',
    title: 'title',
    fields: [
      { at: 'title', type: 'text', max: 140, needed: true, ask: 'Your story in one sentence', hint: 'This becomes the title.' },
      { at: 'text', type: 'long', max: 3000, needed: true, ask: 'What happened?', hint: 'A few paragraphs are enough.', show: 'What happened' },
      { at: 'advice', type: 'long', max: 1500, ask: 'What would you tell someone else?', show: 'For someone else' },
      { at: 'by', type: 'text', max: 120, ask: 'Your name', hint: 'As it should appear with the story. Leave it empty to share it without a name.', byline: true },
    ],
    agree: ['Nobody in it can be recognised who hasn’t agreed to that.', 'This may be published on this site.'],
  },
  {
    id: 'storyAnswers',
    ...PARTS.storyAnswers,
    on: PARTS.stories.on && PARTS.storyAnswers.on,
    answers: 'stories',
    one: 'answer',
    file: 'website/pages/stories/content.js',
    list: 'STORY_ANSWERS',
    title: 'by',
    fields: [
      { at: 'text', type: 'long', max: 1200, needed: true, ask: 'What would you like to say?', show: 'What they say' },
      { at: 'by', type: 'text', max: 120, needed: true, ask: 'Your name', hint: 'As it should appear with your answer. A first name is enough.', byline: true },
    ],
    agree: ['Nobody in it can be recognised who hasn’t agreed to that.', 'This may be published on this site.'],
  },
  {
    id: 'remarks',
    ...PARTS.remarks,
    onPages: true,
    one: 'remark',
    title: 'text',
    fields: [{ at: 'text', type: 'long', max: 1200, needed: true, ask: 'What is unclear, missing or not right?', hint: 'Say roughly where on the page it is.', show: 'What a reader says' }],
    agree: [],
  },
];
