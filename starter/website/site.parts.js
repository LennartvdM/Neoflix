/**
 * site.parts.js — which parts of the site that can be switched on or off
 * are on (site.contributions.js lists them), and since when.
 *
 *   on     false: the site is as if the part weren't here
 *   since  the day it was last switched, or ''. The privacy page takes it
 *          for its own date when it is the later one.
 *
 *   at     its address, for a part that is a page and takes nothing in
 *
 * The site's admins switch them in the Studio, under Site details (the
 * `switch` fields in site.pages.js).
 * The build, the server and the Studio read this: plain data, no imports.
 */
export const PARTS = {
  stories: { on: false, since: '' },
  publications: { on: false, since: '', at: '/publications' },
  remarks: { on: false, since: '' }, // a line under each page of the toolbox where a reader can say that something isn't right
  storyAnswers: { on: false, since: '' }, // answers under a story; only while the stories are on
};
