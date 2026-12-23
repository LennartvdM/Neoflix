/**
 * site.start.js — the first steps for whoever starts filling this site,
 * shown on the Studio's overview until they are done. Nobody ticks them
 * off: the Studio looks at the site.
 *
 *   title   what to do
 *   hint    a sentence of help, shown at the step she is at
 *   to      where in the Studio: what follows the # in its address
 *   button  what the button there says
 *   words   [{ file, at, is }]: done when none of these still say what they
 *           said on the first day. `at` is the value's path in the file;
 *           without it, `is` is looked for anywhere in the text.
 *   given   true: can be filled in already when the site is made, which
 *           doesn't count as putting something live
 *   live    true: done when what is written in the steps above is on the
 *           live site
 *
 * An empty list, and the overview shows none.
 */
const HOME = 'website/pages/home/content.js';
const SITE = 'website/site.config.js';

export const FIRST_STEPS = [
  {
    title: 'Give your site its name',
    hint: 'And the address people can write to. Both are used all over the site, so you fill them in once.',
    to: '/site/site',
    button: 'Open Site details',
    given: true,
    words: [
      { file: SITE, at: 'SITE_NAME', is: 'New site' },
      { file: SITE, at: 'CONTACT_EMAIL', is: 'hello@example.org' },
    ],
  },
  {
    title: 'Say what your site is for',
    hint: 'The headline of the homepage, and two or three sentences under it. The page beside it follows as you type.',
    to: '/site/home',
    button: 'Open the homepage',
    words: [
      { file: HOME, at: 'TAGLINE', is: 'Everything your team needs, in one place' },
      { file: HOME, at: 'HOME.lede', is: 'Say here who this site is for and what they will find. Two or three sentences are plenty.' },
    ],
  },
  {
    title: 'Fill in the points below it',
    hint: 'Who it is for, what is in it, who to turn to. Change them, remove them or add your own.',
    to: '/site/home',
    button: 'Open the homepage',
    words: [
      { file: HOME, at: 'POINTS[id=who].text', is: 'The people you had in mind when you started this site.' },
      { file: HOME, at: 'POINTS[id=contact].text', is: 'Who to turn to, and what they can help with.' },
    ],
  },
  {
    title: 'Write the first page of the toolbox',
    hint: 'Replace the text that is there. A rough version is fine; you can change it as often as you like.',
    to: '/docs/README.md',
    button: 'Open the page',
    words: [{ file: 'docs-content/README.md', is: 'This is the first page of the toolbox.' }],
  },
  {
    title: 'Say how Google should describe it',
    hint: 'One or two sentences under the site’s name in search results, and on a shared link.',
    to: '/site/seo',
    button: 'Open Search & sharing',
    words: [{ file: 'website/shared/routeMeta.js', at: "ROUTE_META['/'].description", is: 'One or two sentences about this site, as they appear under its name in Google.' }],
  },
  {
    title: 'Put it live',
    hint: 'What you write waits in a change request. Open it, look it over and merge it; a minute or two later visitors see it.',
    to: '/changes',
    button: 'See change requests',
    live: true,
  },
];
