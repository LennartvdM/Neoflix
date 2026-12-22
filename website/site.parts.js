/**
 * site.parts.js — which parts of the site that can be switched on or off
 * are on (site.contributions.js lists them), and since when.
 *
 *   on     false: the site is as if the part weren't here
 *   since  the day it was last switched, or ''. The privacy page takes it
 *          for its own date when it is the later one.
 *
 * Lessons is switched here, in the code: the Studio doesn't offer it yet.
 * To offer it, give Site details in site.pages.js this file and a `switch`
 * field, as starter/website/site.pages.js does.
 * The build, the server and the Studio read this: plain data, no imports.
 */
export const PARTS = {
  lessons: { on: false, since: '' },
  lessonAnswers: { on: false, since: '' }, // answers under a lesson; only while Lessons is on
};
