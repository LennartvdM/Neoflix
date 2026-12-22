/**
 * site.contributions.js — what visitors of this site may send in: a story,
 * a lesson, an event. Each kind is described once, and everything follows
 * from that: a page with a form, what the server takes, the list in the
 * Studio where you read it and put it on the page (*Sent in*), and what the
 * privacy page says. Nothing appears on the site by itself. This site takes
 * nothing yet.
 *
 * To add a kind: describe it here; make its page in pages/<kind>/, a
 * content.js with its words and the empty list, and a component that draws
 * ContributionsPage (pages/contributions/); then its route in App.jsx, its
 * title in shared/routeMeta.js, its entry in site.pages.js (with `part`, its
 * id) and in site.nav.js, its line in pages/draftWords.js, and the date in
 * pages/privacy/ours.js. The build, the server and the Studio read this
 * file: plain data, no imports.
 *
 *   {
 *     id: 'stories',      its name in the code, and `part` in site.pages.js
 *     on: true,           false: the site is as if it weren't here
 *     at: '/stories',     its page
 *     one: 'story',       what one of them is
 *     file: 'website/pages/stories/content.js',
 *     list: 'STORIES',    the array in that file, newest first
 *     title: 'title',     the field that is its title
 *     fields: [           the questions, in order; `type` is 'text' or 'long'
 *       { at: 'title', type: 'text', max: 120, needed: true, ask: 'In one sentence' },
 *       { at: 'text', type: 'long', max: 2000, needed: true, ask: 'What happened?', show: 'What happened' },
 *       { at: 'by', type: 'text', max: 120, ask: 'Your name', byline: true },
 *     ],                  `show` is the heading over the answer on the page;
 *                         `byline` puts it under the title
 *     agree: ['This may be published on this site.'],
 *   }
 */
export const CONTRIBUTIONS = [];
