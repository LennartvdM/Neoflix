/**
 * site.pages.js — the site's own pages that the Studio edits, each
 * described once. The toolbox isn't here: its pages are the files under
 * docs-content/.
 *
 * Everything in the Studio that has to know a page reads it from this
 * list: the sidebar, the command palette, the page's own screen, its
 * thumbnail, the preview, the names of files in a change request, Site
 * health, and which files the sign-in gate lets an editor write. To add a
 * page, add it here and describe its fields in `edit`: the Studio draws
 * the editor from that. (Then one line in pages/draftContent.js, for the
 * preview.) A page that needs more than fields gets an editor of its own
 * in studio/app/site/editors.js.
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
 *   pictures a folder of the page's own in website/public/, ending in '/',
 *            where the Studio puts the pictures of its `picture` fields
 *   edit     { intro, blocks }: what can be edited, top to bottom, and a
 *            sentence above it. Two kinds of block:
 *
 *     { label, fields }  values that exist once, as one card. A field's
 *            `at` is its path from the exported value: 'ABOUT.heading'.
 *     { list, one, label, title, fields }  a list, a card per item. `list`
 *            is the exported array, whose items each have an `id`; `one`
 *            what an item is ('person'); `title` the key it goes by. A
 *            field's `at` is a key of the item. The items can be dragged.
 *            Optional: `add`, a blank item, which also lets items be added
 *            and removed; `last`, ids that stay at the end; `showId`;
 *            `badges`, { id: { icon, text } }.
 *
 *            A field: { at, type, label, hint }. `type`: 'text' (one line;
 *            `max` counts characters), 'long' (several lines), 'markdown',
 *            'number' (`min`, `max`), 'strings' (a list of short texts),
 *            'picture' (its address on the site; `alt` is where the words
 *            for people who can't see it are kept; the page draws it with
 *            lib/utils/assetUrl.js), or
 *            'video' (which paragraph of the text `within` a clip comes
 *            after, kept in `after`). test/site-pages.test.mjs checks every
 *            description against the files.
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
    edit: {
      intro:
        'The Neoflix page tells the story behind the homepage, one section per sentence. Laptops and phones show the same text, so each change here appears on both. Links in bold usually lead into the toolbox.',
      blocks: [
        {
          list: 'sections',
          one: 'section',
          label: 'Sections',
          title: 'title',
          // The homepage's sentences link to the ids. /contact scrolls to
          // the end of the page, so Contact stays there.
          showId: true,
          last: ['contact'],
          badges: { contact: { icon: 'mail', text: 'also at /contact' } },
          fields: [
            { at: 'title', type: 'text', label: 'Section title' },
            { at: 'video', type: 'video', label: 'Section video', after: 'videoAfterParagraph', within: 'content', hint: 'Where the video sits in the text on laptops.' },
            { at: 'content', type: 'markdown', label: 'Text' },
          ],
        },
      ],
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
export const pageOfFile = (path) => SITE_FILES[path]?.page || SITE_PAGES.find((p) => [p.uploads, p.pictures].some((folder) => folder && path.startsWith(folder)));
