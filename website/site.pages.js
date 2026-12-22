/**
 * site.pages.js — the site's own pages that the Studio edits, each
 * described once. The toolbox isn't here: its pages are the files under
 * docs-content/.
 *
 * Everything in the Studio that has to know a page reads it from this
 * list: the sidebar, the command palette, the page's own screen, its
 * thumbnail, the preview, the names of files in a change request, Site
 * health, and which files the sign-in gate lets an editor write. To add a
 * page, add it here and give it an editor in studio/app/site/editors.js.
 *
 * The gate and the build scripts read it in Node: plain data, no imports.
 *
 *   id       in the Studio's address, #/site/<id>; also names its
 *            thumbnail, studio/app/assets/site-peeks/<id>.jpg
 *   name     what the Studio calls it
 *   nav      the same, in the sidebar and the palette
 *   icon     a name from studio/app/site/pageIcons.js
 *   live     its address on the site; null when it has none of its own
 *   also     other addresses that show this page
 *   below    true when the addresses under `live` belong to it too
 *   sub      one line under its title
 *   desc     one line in the palette
 *   keys     words it is found by
 *   files    { path: { label, names, preview } }: the files its words are
 *            in, what each is called, and the exported values the Studio
 *            edits in it (CLAUDE.md rule 13). `preview: false` when those
 *            values aren't seen on the page itself.
 *   uploads  a folder whose files belong to the page
 */
export const SITE_PAGES = [
  {
    id: 'home',
    name: 'Homepage',
    nav: 'Home',
    icon: 'home',
    live: '/',
    sub: 'Headlines for laptop, tablet and phone',
    desc: 'Homepage headlines, on laptop, tablet and phone',
    keys: 'homepage landing headline tagline hero front tablet ipad',
    files: {
      'website/pages/home/story/story.data.js': { label: 'Laptop headlines', names: ['STORIES'] },
      'website/pages/home/HomePhone.jsx': { label: 'Phone panels', names: ['MOBILE_PANELS'] },
      'website/pages/home/content.js': { label: 'Tagline', names: ['TAGLINE'] },
      'website/pages/home/intro/RecordReflectRefine.jsx': { label: 'Record, Reflect, Refine', names: ['WORDS'] },
    },
  },
  {
    id: 'neoflix',
    name: 'Neoflix page',
    nav: 'Neoflix',
    icon: 'film',
    live: '/neoflix',
    also: ['/contact'],
    sub: 'The story behind each homepage sentence',
    desc: 'The page about the Neoflix project',
    keys: 'about project video',
    files: {
      'website/pages/neoflix/content.js': { label: 'Sections', names: ['sections'] },
    },
  },
  {
    id: 'publications',
    name: 'Publications',
    nav: 'Publications',
    icon: 'book',
    live: '/publications',
    below: true,
    sub: 'The papers, their text and their citations',
    desc: 'Papers and articles',
    keys: 'papers research articles studies references',
    files: {
      'website/pages/publications/content.js': { label: 'Text', names: ['PUBLICATIONS_INTRO', 'PUBLICATIONS_PAPERS', 'PUBLICATIONS_PARTS', 'baseSections'] },
      'website/pages/publications/records.js': { label: 'Citations', names: ['publicationRecords', 'publicationOrder'] },
    },
    uploads: 'website/public/papers/',
  },
  {
    id: 'seo',
    name: 'Search & sharing',
    nav: 'Search & sharing',
    icon: 'share',
    live: null,
    sub: 'How pages look in Google and when shared',
    desc: 'How pages appear in Google and when shared',
    keys: 'seo google meta social share preview title description',
    files: {
      'website/shared/routeMeta.js': { label: 'Titles and descriptions', names: ['ROUTE_META', 'OG_IMAGE_ALT'], preview: false },
    },
  },
];

/** Every file of every page: { path: { page, label, names, preview } }. */
export const SITE_FILES = Object.fromEntries(SITE_PAGES.flatMap((page) => Object.entries(page.files).map(([path, f]) => [path, { page, ...f }])));

/** The page an address on the site belongs to, or undefined. */
export const pageAt = (address) =>
  SITE_PAGES.find((p) => p.live && (p.live === address || p.also?.includes(address) || (p.below && address.startsWith(`${p.live}/`))));

/** The page a file belongs to, its uploads included, or undefined. */
export const pageOfFile = (path) => SITE_FILES[path]?.page || SITE_PAGES.find((p) => p.uploads && path.startsWith(p.uploads));
