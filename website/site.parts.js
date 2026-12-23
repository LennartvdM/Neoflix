/**
 * site.parts.js — which parts of the site that can be switched on or off
 * are on (site.contributions.js lists them), and since when.
 *
 *   on     false: the site is as if the part weren't here
 *   since  the day it was last switched, or ''. The privacy page takes it
 *          for its own date when it is the later one.
 *   at     its address, for a part that is a page and takes nothing in
 *
 * They are switched here, in the code: the Studio doesn't offer them yet.
 * To offer one, give Site details in site.pages.js this file and a `switch`
 * field, as starter/website/site.pages.js does.
 * The build, the server and the Studio read this: plain data, no imports.
 */
export const PARTS = {
  lessons: { on: false, since: '' },
  lessonAnswers: { on: false, since: '' }, // answers under a lesson; only while Lessons is on
  remarks: { on: false, since: '' }, // a line under each toolbox page where a reader can say that something is unclear or wrong
  // Watch together: a hospital opens a review session, others ask to join. It has no tab: link to it from the toolbox or a lesson.
  openSessions: { on: false, since: '' },
  // Prepare a session. Once on, link to it from the toolbox (Tasks of the chair, Quick-start): it has no tab.
  session: { on: false, since: '', at: '/session' },
  // Ask for permission to start. The same: link to it from Resources and Safe.
  proposal: { on: false, since: '', at: '/proposal' },
  // A leaflet for parents. The same: link to it from Safe and the FAQ's.
  parents: { on: false, since: '', at: '/parents' },
};
