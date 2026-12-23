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
 * The gate and the build scripts read it in Node: plain data.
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
 *   admins   true when only the site's admins may change it; the gate
 *            holds moderators to that
 *   part     a part of site.parts.js: the page is only on the site
 *            while that is switched on. Until then the Studio
 *            has it with `off: true`, so its words can be ready first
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
 *            `under: { list, by }` for items that belong to one of another
 *            list on the page, whose id they keep in `by`: they are removed
 *            together with it.
 *
 *            A field: { at, type, label, hint }. `type`: 'text' (one line;
 *            `max` counts characters), 'email', 'long' (several lines),
 *            'markdown',
 *            'day' (a date), 'number' (`min`, `max`), 'strings' (a list of short texts),
 *            'switch' (on or off; `since` is where the day it was switched is
 *            kept),
 *            'choice' (one of another list on the page, `from`; the item's id
 *            is kept, `name` is the key it goes by, `none` stands for no
 *            choice; or, with `options`, one of those: { kept: 'its name' }),
 *            'page' (the address of a page of the toolbox that stands under a
 *            page with *Pages under this one*; `none` stands for no page),
 *            'picture' (its address on the site; `alt` is where the words
 *            for people who can't see it are kept; the page draws it with
 *            lib/utils/assetUrl.js), or
 *            'video' (which paragraph of the text `within` a clip comes
 *            after, kept in `after`). `needed: true` on a text or an address:
 *            it can't be left empty. test/site-pages.test.mjs checks every
 *            description against the files.
 */
import { PARTS } from './site.parts.js';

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
    id: 'stories',
    part: 'stories',
    name: 'Stories',
    nav: 'Stories',
    icon: 'people',
    live: '/stories',
    sub: 'What visitors sent in and you put on the page',
    desc: 'The stories on the site, and the words around them',
    keys: 'contributions experiences sent in form share community',
    files: {
      'website/pages/stories/content.js': { label: 'Stories', names: ['STORIES_PAGE', 'STORIES', 'STORY_ANSWERS', 'STORY_SUBJECTS'] },
    },
    edit: {
      blocks: [
        {
          label: 'The page',
          fields: [
            { at: 'STORIES_PAGE.heading', type: 'text', max: 60, needed: true, label: 'Title' },
            { at: 'STORIES_PAGE.lede', type: 'long', label: 'Under the title' },
            { at: 'STORIES_PAGE.button', type: 'text', max: 40, needed: true, label: 'Button to the form' },
            { at: 'STORIES_PAGE.empty', type: 'text', max: 120, label: 'While there are no stories' },
          ],
        },
        {
          label: 'The form',
          fields: [
            { at: 'STORIES_PAGE.formHeading', type: 'text', max: 60, needed: true, label: 'Title' },
            { at: 'STORIES_PAGE.formLede', type: 'long', label: 'Under the title' },
            { at: 'STORIES_PAGE.thanks', type: 'long', label: 'After someone sent a story' },
          ],
        },
        {
          label: 'Answers to a story',
          fields: [
            { at: 'STORIES_PAGE.answerButton', type: 'text', max: 40, needed: true, label: 'Button under each story' },
            { at: 'STORIES_PAGE.answerLede', type: 'long', label: 'Above the form for an answer' },
            { at: 'STORIES_PAGE.answerThanks', type: 'long', label: 'After someone sent an answer' },
          ],
        },
        {
          label: 'Subjects',
          fields: [
            { at: 'STORIES_PAGE.subjectAsk', type: 'text', max: 80, needed: true, label: 'Question in the form' },
            { at: 'STORIES_PAGE.allSubjects', type: 'text', max: 40, needed: true, label: 'Button for every story' },
            { at: 'STORIES_PAGE.subjectEmpty', type: 'text', max: 120, label: 'While a subject has no stories' },
            { at: 'STORIES_PAGE.working', type: 'text', max: 60, needed: true, label: 'Above who works on it' },
            { at: 'STORIES_PAGE.workingAsk', type: 'text', max: 60, label: 'Link to write to you about joining' },
          ],
        },
        {
          list: 'STORY_SUBJECTS',
          one: 'subject',
          label: 'Subjects',
          title: 'name',
          add: { name: '', about: '', working: [] },
          fields: [
            { at: 'name', type: 'text', max: 60, needed: true, label: 'Name' },
            { at: 'about', type: 'long', label: 'What it is about' },
            { at: 'working', type: 'strings', label: 'Who works on it now', add: 'Add someone', hint: 'A name per line, once they have said that it can be on the site.' },
          ],
        },
        {
          list: 'STORIES',
          one: 'story',
          label: 'Stories',
          title: 'title',
          add: { title: '', about: '', text: '', advice: '', by: '', page: '' },
          fields: [
            { at: 'title', type: 'text', max: 140, needed: true, label: 'The story in one sentence' },
            { at: 'about', type: 'choice', from: 'STORY_SUBJECTS', name: 'name', none: 'No subject', label: 'Subject' },
            { at: 'text', type: 'long', label: 'What happened' },
            { at: 'advice', type: 'long', label: 'For someone else' },
            { at: 'by', type: 'text', max: 120, label: 'Name', hint: 'Empty when they would rather not be named.' },
            { at: 'page', type: 'page', none: 'None', label: 'Their page in the toolbox', hint: 'This story is then named beside their page, where the page above lists it.' },
          ],
        },
        {
          list: 'STORY_ANSWERS',
          under: { list: 'STORIES', by: 'to' },
          one: 'answer',
          label: 'Answers',
          title: 'by',
          fields: [
            { at: 'text', type: 'long', label: 'What they say' },
            { at: 'by', type: 'text', max: 120, needed: true, label: 'Name' },
          ],
        },
      ],
    },
  },
  {
    id: 'publications',
    part: 'publications',
    name: 'Publications',
    nav: 'Publications',
    icon: 'book',
    live: '/publications',
    below: true,
    sub: 'The papers, their text and their citations',
    desc: 'Papers and articles',
    editor: 'publications',
    keys: 'papers research articles studies references',
    files: {
      'website/pages/publications/content.js': { label: 'Text', names: ['PUBLICATIONS_INTRO', 'PUBLICATIONS_PAPERS', 'PUBLICATIONS_PARTS', 'baseSections'] },
      'website/pages/publications/records.js': { label: 'Citations', names: ['publicationRecords', 'publicationSlugs', 'publicationOrder'] },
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
    editor: 'seo',
    keys: 'seo google meta social share preview title description',
    files: {
      'website/shared/routeMeta.js': { label: 'Titles and descriptions', names: ['ROUTE_META', 'OG_IMAGE_ALT'], preview: false },
    },
  },
  {
    id: 'site',
    name: 'Site details',
    nav: 'Site details',
    icon: 'site',
    live: null,
    admins: true,
    sub: 'What the site is called, and how people reach you',
    desc: 'The site’s name, contact address and organisation',
    keys: 'language dutch nederlands taal parts remarks stories publications papers switch name title brand contact email address organisation organization about owner',
    files: {
      'website/site.config.js': { label: 'Name and contact', names: ['SITE_NAME', 'SITE_LANG', 'CONTACT_EMAIL', 'PARENT_ORGANIZATION', 'ABOUT'], preview: false },
      'website/site.parts.js': { label: 'Parts of the site', names: ['PARTS'], preview: false },
    },
    edit: {
      intro:
        'These are used all over the site, so you change them once, here. You see them in the change request’s own preview, and everywhere once it is live. The Studio takes its own name from the site’s.',
      blocks: [
        {
          label: 'Name and contact',
          fields: [
            { at: 'SITE_NAME', type: 'text', max: 30, needed: true, label: 'Name of the site', hint: 'In titles, in search results and on shared links.' },
            {
              at: 'SITE_LANG',
              type: 'choice',
              options: { en: 'English', nl: 'Nederlands (Dutch)' },
              label: 'Language of the site',
              hint: 'Of what the site says by itself: buttons, forms, dates and the privacy page. Your own words, the titles under Search & sharing included, you write in that language yourself. The Studio stays in English.',
            },
            { at: 'CONTACT_EMAIL', type: 'email', needed: true, label: 'Contact address', hint: 'On the homepage, in the footer and on the privacy page. Visitors’ mail goes there, so check that it arrives.' },
            { at: 'PARENT_ORGANIZATION', type: 'text', label: 'Organisation behind it', hint: 'On the privacy page, and for search engines. It can stay empty.' },
          ],
        },
        {
          label: 'Parts of the site',
          fields: [
            {
              at: 'PARTS.publications.on',
              since: 'PARTS.publications.since',
              type: 'switch',
              label: 'Publications',
              hint: 'A page with your papers, and one for each paper: its abstract, your summary, its PDF and how to cite it. You add a paper by its DOI. Add the first one before you switch this on.',
            },
            {
              at: 'PARTS.remarks.on',
              since: 'PARTS.remarks.since',
              type: 'switch',
              label: 'Remarks from readers',
              hint: 'Under every page of the toolbox, a line where a reader can tell you that something is unclear, missing or not right. You read it under Sent in, and beside the page itself. It never goes on the site.',
            },
            {
              at: 'PARTS.stories.on',
              since: 'PARTS.stories.since',
              type: 'switch',
              label: 'Stories from visitors',
              hint: 'A page where visitors read each other’s stories and send in their own. You read each one first, under Sent in, and decide what goes on the page. Switched off, the page disappears and the stories on it are kept.',
            },
            {
              at: 'PARTS.storyAnswers.on',
              since: 'PARTS.storyAnswers.since',
              type: 'switch',
              label: 'Answers to those stories',
              hint: 'Visitors can answer a story, and their answer appears under it once you put it there. This does something only while the stories are on.',
            },
          ],
        },
        {
          label: 'For AI assistants',
          fields: [{ at: 'ABOUT', type: 'long', label: 'What the site is', hint: 'A few plain sentences of fact. Assistants that read the site find them at /llms.txt; visitors don’t see them.' }],
        },
      ],
    },
  },
  // A page whose part is off isn't on the site, so it has no address there.
].map((page) => (page.part && !PARTS[page.part].on ? { ...page, live: null, off: true } : page));
