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
 *   heavy    true when the page is a lot to run (3D): its thumbnail in the
 *            Studio stays a picture
 *   below    true when the addresses under `live` belong to it too
 *   sub      one line under its title
 *   desc     one line in the palette
 *   keys     words it is found by
 *   admins   true when only the site's admins may change it; the gate
 *            holds moderators to that
 *   part     a part of site.parts.js: the page is only there while that is
 *            switched on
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
 *            `fixed: true`: the items keep their order (a film follows it).
 *            `groups`: fields that belong together inside an item, under a
 *            name: [{ label, at, none, fields }]. `at` is where they are kept
 *            in the item ('cells[0]'), `none` what is said when nothing is
 *            there. `spot: true`: the page listens to `#<id>` in its address
 *            and shows that item, so the preview turns to the one she works
 *            on; a group with a `spot` of its own is at `#<id>/<spot>`.
 *            `under: { list, by }` for items that belong to one of another
 *            list on the page, whose id they keep in `by`: they are removed
 *            together with it.
 *
 *            A field: { at, type, label, hint }. `type`: 'text' (one line;
 *            `max` counts characters), 'email', 'long' (several lines),
 *            'markdown',
 *            'day' (a date), 'number' (`min`, `max`), 'strings' (a list of short texts),
 *            'switch' (on or off; `since` is where the day it was switched is
 *            kept, not needed in a list; `still: { in, name }` shows what it
 *            switches: a folder, and the key with the name of the .webp),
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
 *            it can't be left empty. `maybe: true` in a list: only for
 *            the items that have it. test/site-pages.test.mjs checks every
 *            description against the files.
 */
import { PARTS } from './site.parts.js';

/** An answer of one of the four units, in the travelling story. */
const ANSWER = [
  { at: 'h', type: 'text', max: 32, needed: true, label: 'Short answer' },
  { at: 'b', type: 'long', maybe: true, max: 150, label: 'Explanation' },
  { at: 'parts[0]', type: 'text', maybe: true, max: 100, needed: true, label: 'First part' },
  { at: 'parts[1]', type: 'text', maybe: true, max: 100, needed: true, label: 'Second part' },
  { at: 'parts[2]', type: 'text', maybe: true, max: 100, needed: true, label: 'Third part' },
  { at: 'all', type: 'long', maybe: true, max: 80, label: 'For every part' },
];

export const SITE_PAGES = [
  {
    id: 'home',
    name: 'Homepage',
    nav: 'Home',
    icon: 'home',
    live: '/',
    sub: 'Headlines for laptop, tablet and phone',
    desc: 'Homepage headlines, on laptop, tablet and phone',
    editor: 'home',
    keys: 'homepage landing headline tagline hero front tablet ipad footer copyright credits',
    files: {
      'website/pages/home/story/story.data.js': { label: 'Laptop headlines', names: ['STORIES'] },
      'website/pages/home/HomePhone.jsx': { label: 'Phone panels', names: ['MOBILE_PANELS'] },
      'website/pages/home/content.js': { label: 'Tagline and footer', names: ['TAGLINE', 'FOOTER'] },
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
    editor: 'neoflix',
    keys: 'about project video',
    files: {
      'website/pages/neoflix/content.js': { label: 'Text', names: ['PHONE_INTRO', 'sections'] },
    },
    edit: {
      intro:
        'The Neoflix page tells the story behind the homepage, one section per sentence. Laptops and phones show the same text, so each change to a section appears on both. Only phones open with an introduction of their own. Links in bold usually lead into the toolbox.',
      blocks: [
        {
          label: 'Introduction, on phones',
          fields: [
            { at: 'PHONE_INTRO.heading', type: 'text', max: 40, needed: true, label: 'Heading' },
            { at: 'PHONE_INTRO.lede', type: 'long', label: 'Under the heading' },
            { at: 'PHONE_INTRO.button', type: 'text', max: 24, needed: true, label: 'Button to the first section' },
            { at: 'PHONE_INTRO.idea', type: 'long', label: 'Between the introduction and the first section' },
          ],
        },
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
    id: 'travelling',
    name: 'The story',
    nav: 'The story',
    icon: 'walk',
    live: '/travelling',
    heavy: true,
    sub: 'The animated story, and what the four units answered',
    desc: 'The words in the animated story, and the real footage in it',
    keys: 'travelling animation 3d film scenes slides video footage switch off units questions leiden vienna philadelphia melbourne',
    files: {
      'website/travelling/places.js': { label: 'The story', names: ['STORY', 'QUESTIONS'] },
    },
    edit: {
      intro:
        'Every sentence here stands in one scene of the animation, and the preview turns to the scene you are working on. You can change all the words. The order of the scenes is part of the animation, and so is how many parts a sentence has. Keep it short: people read it while something moves. What colleagues say in the session film is word for word, so it isn’t here.',
      blocks: [
        {
          list: 'STORY',
          one: 'scene',
          label: 'The story',
          title: 'tag',
          fixed: true,
          spot: true,
          fields: [
            { at: 'tag', type: 'text', max: 24, needed: true, label: 'Name of the scene', hint: 'In small letters above the sentence.' },
            { at: 'h', type: 'text', max: 50, needed: true, label: 'Sentence' },
            { at: 'turn', type: 'text', max: 50, needed: true, label: 'Second sentence' },
            { at: 'parts[0]', type: 'text', maybe: true, max: 26, needed: true, label: 'First part' },
            { at: 'parts[1]', type: 'text', maybe: true, max: 26, needed: true, label: 'Second part' },
            { at: 'parts[2]', type: 'text', maybe: true, max: 26, needed: true, label: 'Third part' },
            { at: 'on', type: 'text', maybe: true, max: 24, needed: true, label: 'Button to the next scene' },
            { at: 'leads.label', type: 'text', maybe: true, max: 32, needed: true, label: 'Button to the toolbox' },
            { at: 'clip.on', type: 'switch', maybe: true, label: 'Real footage in this scene', hint: 'Off, the animation tells it alone.', still: { in: 'website/public/videos/broll/', name: 'clip.name' } },
          ],
        },
        {
          list: 'QUESTIONS',
          one: 'question',
          label: 'The questions',
          title: 'question',
          fixed: true,
          spot: true,
          fields: [
            { at: 'question', type: 'text', max: 40, needed: true, label: 'Question' },
            { at: 'short', type: 'text', max: 18, needed: true, label: 'In a few words', hint: 'On the buttons that lead to it.' },
            { at: 'edge', type: 'text', max: 60, needed: true, label: 'Open question', hint: 'Under “Nobody has said”.' },
          ],
          groups: ['Leiden', 'Vienna', 'Philadelphia', 'Melbourne'].map((label, i) => ({ label, at: `cells[${i}]`, spot: label.toLowerCase(), none: 'Their page doesn’t say. The scene shows “Not said.”', fields: ANSWER })),
        },
      ],
    },
  },
  {
    id: 'lessons',
    part: 'lessons',
    name: 'Lessons',
    nav: 'Lessons',
    icon: 'people',
    live: '/lessons',
    sub: 'What visitors sent in and you put on the page',
    desc: 'The lessons on the site, and the words around them',
    keys: 'contributions stories experiences sent in form share community',
    files: {
      'website/pages/lessons/content.js': { label: 'Lessons', names: ['LESSONS_PAGE', 'LESSONS', 'LESSON_ANSWERS', 'LESSON_SUBJECTS'] },
    },
    edit: {
      blocks: [
        {
          label: 'The page',
          fields: [
            { at: 'LESSONS_PAGE.heading', type: 'text', max: 60, needed: true, label: 'Title' },
            { at: 'LESSONS_PAGE.lede', type: 'long', label: 'Under the title' },
            { at: 'LESSONS_PAGE.button', type: 'text', max: 40, needed: true, label: 'Button to the form' },
            { at: 'LESSONS_PAGE.empty', type: 'text', max: 120, label: 'While there are no lessons' },
          ],
        },
        {
          label: 'The form',
          fields: [
            { at: 'LESSONS_PAGE.formHeading', type: 'text', max: 60, needed: true, label: 'Title' },
            { at: 'LESSONS_PAGE.formLede', type: 'long', label: 'Under the title' },
            { at: 'LESSONS_PAGE.thanks', type: 'long', label: 'After someone sent a lesson' },
          ],
        },
        {
          label: 'Answers to a lesson',
          fields: [
            { at: 'LESSONS_PAGE.answerButton', type: 'text', max: 40, needed: true, label: 'Button under each lesson' },
            { at: 'LESSONS_PAGE.answerLede', type: 'long', label: 'Above the form for an answer' },
            { at: 'LESSONS_PAGE.answerThanks', type: 'long', label: 'After someone sent an answer' },
          ],
        },
        {
          label: 'Subjects',
          fields: [
            { at: 'LESSONS_PAGE.subjectAsk', type: 'text', max: 80, needed: true, label: 'Question in the form' },
            { at: 'LESSONS_PAGE.allSubjects', type: 'text', max: 40, needed: true, label: 'Button for every lesson' },
            { at: 'LESSONS_PAGE.subjectEmpty', type: 'text', max: 120, label: 'While a subject has no lessons' },
            { at: 'LESSONS_PAGE.working', type: 'text', max: 60, needed: true, label: 'Above who works on it' },
            { at: 'LESSONS_PAGE.workingAsk', type: 'text', max: 60, label: 'Link to write to you about joining' },
          ],
        },
        {
          list: 'LESSON_SUBJECTS',
          one: 'subject',
          label: 'Subjects',
          title: 'name',
          add: { name: '', about: '', working: [] },
          fields: [
            { at: 'name', type: 'text', max: 60, needed: true, label: 'Name' },
            { at: 'about', type: 'long', label: 'What it is about' },
            { at: 'working', type: 'strings', label: 'Who works on it now', add: 'Add a hospital', hint: 'A name per line, once they have said that it can be on the site.' },
          ],
        },
        {
          list: 'LESSONS',
          one: 'lesson',
          label: 'Lessons',
          title: 'title',
          add: { title: '', about: '', tried: '', changed: '', advice: '', centre: '', by: '', page: '' },
          fields: [
            { at: 'title', type: 'text', max: 140, needed: true, label: 'What they learned, in one sentence' },
            { at: 'about', type: 'choice', from: 'LESSON_SUBJECTS', name: 'name', none: 'No subject', label: 'Subject' },
            { at: 'tried', type: 'long', label: 'What they tried' },
            { at: 'changed', type: 'long', label: 'What changed' },
            { at: 'advice', type: 'long', label: 'For a team that starts tomorrow' },
            { at: 'centre', type: 'text', max: 120, label: 'Hospital and department' },
            { at: 'by', type: 'text', max: 120, label: 'Name and role', hint: 'Empty when they would rather not be named.' },
            { at: 'page', type: 'page', none: 'None', label: 'Their page in the toolbox', hint: 'This lesson is then named beside their page, where the page above lists it.' },
          ],
        },
        {
          list: 'LESSON_ANSWERS',
          under: { list: 'LESSONS', by: 'to' },
          one: 'answer',
          label: 'Answers',
          title: 'centre',
          fields: [
            { at: 'text', type: 'long', label: 'What happened when they tried it' },
            { at: 'centre', type: 'text', max: 120, needed: true, label: 'Hospital and department' },
            { at: 'by', type: 'text', max: 120, label: 'Name and role', hint: 'Empty when they would rather not be named.' },
          ],
        },
      ],
    },
  },
  {
    id: 'watch-together',
    part: 'openSessions',
    name: 'Watch together',
    nav: 'Watch together',
    icon: 'people',
    live: '/watch-together',
    sub: 'The review sessions other hospitals can join',
    desc: 'The open sessions, and the words around them',
    keys: 'join guest visit review session open hospital community sent in',
    files: {
      'website/pages/watch-together/content.js': { label: 'Watch together', names: ['WATCH_PAGE', 'OPEN_SESSIONS'] },
    },
    edit: {
      intro: 'A session leaves the page by itself after its day. Never put a link to a recording or to a call here: the hospital sends that itself.',
      blocks: [
        {
          label: 'The page',
          fields: [
            { at: 'WATCH_PAGE.heading', type: 'text', max: 60, needed: true, label: 'Title' },
            { at: 'WATCH_PAGE.lede', type: 'long', label: 'Under the title' },
            { at: 'WATCH_PAGE.button', type: 'text', max: 40, needed: true, label: 'Button to the form' },
            { at: 'WATCH_PAGE.empty', type: 'text', max: 120, label: 'While no session is open' },
          ],
        },
        {
          label: 'The form',
          fields: [
            { at: 'WATCH_PAGE.formHeading', type: 'text', max: 60, needed: true, label: 'Title' },
            { at: 'WATCH_PAGE.formLede', type: 'long', label: 'Under the title' },
            { at: 'WATCH_PAGE.thanks', type: 'long', label: 'After someone sent a session' },
          ],
        },
        {
          label: 'Asking to join',
          fields: [
            { at: 'WATCH_PAGE.answerButton', type: 'text', max: 40, needed: true, label: 'Button under each session' },
            { at: 'WATCH_PAGE.answerLede', type: 'long', label: 'Above the form' },
            { at: 'WATCH_PAGE.answerThanks', type: 'long', label: 'After someone asked' },
          ],
        },
        {
          list: 'OPEN_SESSIONS',
          one: 'session',
          label: 'Sessions',
          title: 'title',
          add: { title: '', day: '', time: '', place: '', aim: '', guests: '', centre: '', by: '' },
          fields: [
            { at: 'title', type: 'text', max: 140, needed: true, label: 'What they will look at' },
            { at: 'day', type: 'day', needed: true, label: 'Day', hint: 'After this day it is no longer on the page.' },
            { at: 'time', type: 'text', max: 60, label: 'From when to when' },
            { at: 'place', type: 'text', max: 120, label: 'Where, or online' },
            { at: 'aim', type: 'long', label: 'What they hope to find out' },
            { at: 'guests', type: 'long', label: 'Who they would like to have there' },
            { at: 'centre', type: 'text', max: 120, label: 'Hospital and department' },
            { at: 'by', type: 'text', max: 120, label: 'Name and role', hint: 'Empty when they would rather not be named.' },
          ],
        },
      ],
    },
  },
  {
    id: 'session',
    part: 'session',
    name: 'Prepare a session',
    nav: 'Prepare a session',
    icon: 'people',
    live: '/session',
    sub: 'The worksheet for the chair of a session, on the screen and on paper',
    desc: 'The questions, rules and forms for a session',
    keys: 'chair worksheet print form consent feedback programme dutch nederlands',
    files: {
      'website/pages/session/content.js': {
        label: 'Prepare a session',
        names: ['SESSION_PAGE', 'SESSION_STEPS', 'SESSION_CONSENT', 'SESSION_QUESTIONS', 'SESSION_RULES', 'SESSION_PROGRAMME', 'SESSION_KINDS', 'SESSION_FEEDBACK', 'SESSION_LABELS'],
      },
    },
    edit: {
      intro: 'What the chair of a session fills in and prints. The toolbox explains the same steps, so change both when one changes. Each text has its Dutch below it: change that too.',
      blocks: [
        {
          label: 'The page',
          fields: [
            { at: 'SESSION_PAGE.heading', type: 'text', max: 60, needed: true, label: 'Title' },
            { at: 'SESSION_PAGE.headingNl', type: 'text', max: 60, needed: true, label: 'Title (Dutch)' },
            { at: 'SESSION_PAGE.lede', type: 'long', label: 'Under the title' },
            { at: 'SESSION_PAGE.ledeNl', type: 'long', label: 'Under the title (Dutch)' },
            { at: 'SESSION_PAGE.private', type: 'long', label: 'What happens with what they fill in' },
            { at: 'SESSION_PAGE.privateNl', type: 'long', label: 'What happens with what they fill in (Dutch)' },
            { at: 'SESSION_PAGE.invitation', type: 'long', label: 'Invitation to send round', hint: '{date}, {time}, {what} and {place} are filled in for them.' },
            { at: 'SESSION_PAGE.invitationNl', type: 'long', label: 'Invitation to send round (Dutch)' },
          ],
        },
        {
          list: 'SESSION_STEPS',
          one: 'part',
          label: 'Parts of the page',
          title: 'title',
          fields: [
            { at: 'title', type: 'text', max: 60, needed: true, label: 'Title' },
            { at: 'titleNl', type: 'text', max: 60, needed: true, label: 'Title (Dutch)' },
            { at: 'text', type: 'long', label: 'Under the title' },
            { at: 'textNl', type: 'long', label: 'Under the title (Dutch)' },
          ],
        },
        {
          list: 'SESSION_CONSENT',
          one: 'consent',
          label: 'What has to be ticked before the recording is shown',
          title: 'text',
          add: { text: '', textNl: '' },
          fields: [
            { at: 'text', type: 'text', needed: true, label: 'Text' },
            { at: 'textNl', type: 'text', needed: true, label: 'Text (Dutch)' },
          ],
        },
        {
          list: 'SESSION_QUESTIONS',
          one: 'question',
          label: 'Questions for the people in the recording',
          title: 'text',
          add: { text: '', textNl: '' },
          fields: [
            { at: 'text', type: 'text', needed: true, label: 'Text' },
            { at: 'textNl', type: 'text', needed: true, label: 'Text (Dutch)' },
          ],
        },
        {
          list: 'SESSION_RULES',
          one: 'rule',
          label: 'Feedback rules',
          title: 'text',
          add: { text: '', textNl: '' },
          fields: [
            { at: 'text', type: 'text', needed: true, label: 'Text' },
            { at: 'textNl', type: 'text', needed: true, label: 'Text (Dutch)' },
          ],
        },
        {
          list: 'SESSION_PROGRAMME',
          one: 'part',
          label: 'Programme',
          title: 'title',
          fields: [
            { at: 'title', type: 'text', max: 60, needed: true, label: 'Title' },
            { at: 'titleNl', type: 'text', max: 60, needed: true, label: 'Title (Dutch)' },
            { at: 'minutes', type: 'number', min: 1, max: 120, label: 'Minutes' },
            { at: 'text', type: 'long', label: 'What the chair does' },
            { at: 'textNl', type: 'long', label: 'What the chair does (Dutch)' },
          ],
        },
        {
          list: 'SESSION_KINDS',
          one: 'kind',
          label: 'Kinds of points that come up',
          title: 'title',
          fields: [
            { at: 'title', type: 'text', max: 40, needed: true, label: 'Name' },
            { at: 'titleNl', type: 'text', max: 40, needed: true, label: 'Name (Dutch)' },
            { at: 'text', type: 'long', label: 'What happens with it' },
            { at: 'textNl', type: 'long', label: 'What happens with it (Dutch)' },
          ],
        },
        {
          list: 'SESSION_FEEDBACK',
          one: 'question',
          label: 'Feedback form',
          title: 'text',
          fields: [
            { at: 'text', type: 'text', needed: true, label: 'Question' },
            { at: 'textNl', type: 'text', needed: true, label: 'Question (Dutch)' },
          ],
        },
        {
          list: 'SESSION_LABELS',
          one: 'text',
          label: 'Labels, buttons and small texts',
          title: 'text',
          fields: [
            { at: 'text', type: 'text', needed: true, label: 'Text' },
            { at: 'textNl', type: 'text', needed: true, label: 'Text (Dutch)' },
          ],
        },
      ],
    },
  },
  {
    id: 'proposal',
    part: 'proposal',
    name: 'Ask for permission',
    nav: 'Ask for permission',
    icon: 'people',
    live: '/proposal',
    sub: 'What a hospital asks before a unit may start, on the screen and on paper',
    desc: 'The questions, the examples and the printed proposal',
    keys: 'proposal permission privacy officer management legal consent storage worksheet',
    files: {
      'website/pages/proposal/content.js': {
        label: 'Ask for permission',
        names: ['PROPOSAL_PAGE', 'PROPOSAL_TEXT', 'PROPOSAL_PLAN', 'PROPOSAL_PRIVACY', 'PROPOSAL_PLACES', 'PROPOSAL_PEOPLE'],
      },
    },
    edit: {
      intro: 'What a unit fills in and prints to get permission. What four places arranged is taken from their pages in the toolbox, so change both when one changes.',
      blocks: [
        {
          label: 'The page',
          fields: [
            { at: 'PROPOSAL_PAGE.heading', type: 'text', max: 60, needed: true, label: 'Title' },
            { at: 'PROPOSAL_PAGE.lede', type: 'long', label: 'Under the title' },
            { at: 'PROPOSAL_PAGE.private', type: 'long', label: 'What happens with what they fill in' },
          ],
        },
        {
          label: 'Printed on every proposal',
          fields: [
            { at: 'PROPOSAL_TEXT.about', type: 'long', label: 'What it is' },
            { at: 'PROPOSAL_TEXT.evidence', type: 'long', label: 'What is known about it' },
            { at: 'PROPOSAL_TEXT.source', type: 'text', label: 'Where that comes from' },
          ],
        },
        {
          list: 'PROPOSAL_PLAN',
          one: 'question',
          label: 'Questions about the plan',
          title: 'ask',
          fields: [
            { at: 'ask', type: 'text', needed: true, label: 'Question' },
            { at: 'hint', type: 'long', label: 'Help with it' },
          ],
        },
        {
          list: 'PROPOSAL_PRIVACY',
          one: 'question',
          label: 'What the privacy officer will ask',
          title: 'short',
          fields: [
            { at: 'ask', type: 'text', needed: true, label: 'Question' },
            { at: 'hint', type: 'long', label: 'Help with it' },
            { at: 'short', type: 'text', max: 60, needed: true, label: 'Its name in the printed table' },
            { at: 'leiden', type: 'long', label: 'In Leiden' },
            { at: 'philadelphia', type: 'long', label: 'In Philadelphia' },
            { at: 'vienna', type: 'long', label: 'In Vienna' },
            { at: 'melbourne', type: 'long', label: 'In Melbourne' },
          ],
        },
        {
          list: 'PROPOSAL_PEOPLE',
          one: 'person',
          label: 'Who has to agree',
          title: 'who',
          add: { who: '', ask: '' },
          fields: [
            { at: 'who', type: 'text', needed: true, label: 'Who' },
            { at: 'ask', type: 'long', label: 'What to ask them' },
          ],
        },
      ],
    },
  },
  {
    id: 'parents',
    part: 'parents',
    name: 'Leaflet for parents',
    nav: 'Leaflet for parents',
    icon: 'people',
    live: '/parents',
    sub: 'The sentences a hospital chooses from for its leaflet, in English and Dutch',
    desc: 'The sentences, the questions and the printed leaflet',
    keys: 'parents leaflet folder ouders family consent print dutch nederlands',
    files: {
      'website/pages/parents/content.js': {
        label: 'Leaflet for parents',
        names: ['PARENTS_PAGE', 'LEAFLET_TEXT', 'LEAFLET_QUESTIONS', 'LEAFLET_SENTENCES', 'PARENTS_LABELS'],
      },
    },
    edit: {
      intro: 'A hospital chooses from these sentences and prints them as a leaflet. Keep them short and plain: parents read it in a hard week. Each text has its Dutch below it: change that too.',
      blocks: [
        {
          label: 'The page',
          fields: [
            { at: 'PARENTS_PAGE.heading', type: 'text', max: 60, needed: true, label: 'Title' },
            { at: 'PARENTS_PAGE.headingNl', type: 'text', max: 60, needed: true, label: 'Title (Dutch)' },
            { at: 'PARENTS_PAGE.lede', type: 'long', label: 'Under the title' },
            { at: 'PARENTS_PAGE.ledeNl', type: 'long', label: 'Under the title (Dutch)' },
            { at: 'PARENTS_PAGE.private', type: 'long', label: 'What happens with what they choose' },
            { at: 'PARENTS_PAGE.privateNl', type: 'long', label: 'What happens with what they choose (Dutch)' },
          ],
        },
        {
          label: 'Always in the leaflet',
          fields: [
            { at: 'LEAFLET_TEXT.heading', type: 'text', max: 80, needed: true, label: 'Title' },
            { at: 'LEAFLET_TEXT.headingNl', type: 'text', max: 80, needed: true, label: 'Title (Dutch)' },
            { at: 'LEAFLET_TEXT.intro', type: 'long', label: 'Under the title' },
            { at: 'LEAFLET_TEXT.introNl', type: 'long', label: 'Under the title (Dutch)' },
            { at: 'LEAFLET_TEXT.questions', type: 'long', label: 'Above who parents can go to' },
            { at: 'LEAFLET_TEXT.questionsNl', type: 'long', label: 'Above who parents can go to (Dutch)' },
          ],
        },
        {
          list: 'LEAFLET_QUESTIONS',
          one: 'question',
          label: 'Questions',
          title: 'ask',
          fields: [
            { at: 'ask', type: 'text', needed: true, label: 'Question to the hospital' },
            { at: 'askNl', type: 'text', needed: true, label: 'Question to the hospital (Dutch)' },
            { at: 'head', type: 'text', needed: true, label: 'Heading in the leaflet' },
            { at: 'headNl', type: 'text', needed: true, label: 'Heading in the leaflet (Dutch)' },
          ],
        },
        {
          list: 'LEAFLET_SENTENCES',
          one: 'sentence',
          label: 'Sentences to choose from',
          title: 'text',
          fields: [
            { at: 'text', type: 'long', needed: true, label: 'Sentence' },
            { at: 'textNl', type: 'long', needed: true, label: 'Sentence (Dutch)' },
          ],
        },
        {
          list: 'PARENTS_LABELS',
          one: 'text',
          label: 'Labels and small texts',
          title: 'text',
          fields: [
            { at: 'text', type: 'text', needed: true, label: 'Text' },
            { at: 'textNl', type: 'text', needed: true, label: 'Text (Dutch)' },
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
    keys: 'name title brand contact email address organisation organization about owner',
    files: {
      'website/site.config.js': { label: 'Name and contact', names: ['SITE_NAME', 'CONTACT_EMAIL', 'PARENT_ORGANIZATION', 'ABOUT'], preview: false },
    },
    edit: {
      intro:
        'These are used all over the site, so you change them once, here. You see them in the change request’s own preview, and everywhere once it is live. The Studio takes its own name from the site’s.',
      blocks: [
        {
          label: 'Name and contact',
          fields: [
            { at: 'SITE_NAME', type: 'text', max: 30, needed: true, label: 'Name of the site', hint: 'In titles, in search results and on shared links. Titles that spell the name out are under Search & sharing.' },
            { at: 'CONTACT_EMAIL', type: 'email', needed: true, label: 'Contact address', hint: 'In the footer, on the contact and privacy pages. Visitors’ mail goes there, so check that it arrives.' },
            { at: 'PARENT_ORGANIZATION', type: 'text', label: 'Organisation behind it', hint: 'For search engines. It can stay empty.' },
          ],
        },
        {
          label: 'For AI assistants',
          fields: [{ at: 'ABOUT', type: 'long', label: 'What the site is', hint: 'A few plain sentences of fact. Assistants that read the site find them at /llms.txt; visitors don’t see them.' }],
        },
      ],
    },
  },
].filter((page) => !page.part || PARTS[page.part].on);
