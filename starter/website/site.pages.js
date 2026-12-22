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
 * the editor from that. (Then one line in pages/draftWords.js, for the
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
 *   editor   the name of an editor written for it (studio/app/site/editors.js);
 *            without one the Studio draws the editor from `edit`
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
    sub: 'The first page visitors see',
    desc: 'The words and the picture on the homepage',
    keys: 'homepage landing headline front start',
    files: {
      'website/pages/home/content.js': { label: 'Homepage', names: ['TAGLINE', 'HOME', 'POINTS'] },
    },
    pictures: 'website/public/home/',
    edit: {
      blocks: [
        {
          label: 'Opening',
          fields: [
            { at: 'TAGLINE', type: 'text', max: 80, label: 'Headline', hint: 'What this site is for, in one sentence.' },
            { at: 'HOME.lede', type: 'long', label: 'Under the headline' },
            { at: 'HOME.photo', alt: 'HOME.photoAlt', type: 'picture', label: 'Picture' },
            { at: 'HOME.button', type: 'text', max: 40, label: 'Button to the toolbox' },
          ],
        },
        {
          list: 'POINTS',
          one: 'point',
          label: 'Points',
          title: 'title',
          add: { title: '', text: '' },
          fields: [
            { at: 'title', type: 'text', max: 60, label: 'Title' },
            { at: 'text', type: 'markdown', rows: 5, label: 'Text' },
          ],
        },
      ],
    },
  },
  {
    id: 'seo',
    name: 'Search & sharing',
    nav: 'Search & sharing',
    icon: 'share',
    live: null,
    sub: 'How pages look in Google and when shared',
    desc: 'How pages appear in Google and when shared',
    editor: 'seo',
    keys: 'seo google meta social share preview title description',
    files: {
      'website/shared/routeMeta.js': { label: 'Titles and descriptions', names: ['ROUTE_META', 'OG_IMAGE_ALT'], preview: false },
    },
  },
];
