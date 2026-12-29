# One site, out of the story

The owner, 2026-12-27, word for word:

> Now i want the entire site to seamlessly floe out of this story not as this journey. That's not functional, but the same
> story, which the other session started on but was quite meagre about, substance wise, finally it merges seamlessly into
> the toolbox but we may need a new toolbox a well for an integral site that does everything

This file says how that is read and what is built. It goes before `wider/SHAPE.md` and `wider/TOGETHER.md` where they say
otherwise. Rounds are logged in `travelling/EXPLORATION.md` (from 284) and `wider/LOG.md`.

## How it is read

- **The story is the way in and stays the spine.** Nothing about `/travelling` as a film changes.
- **"Not as this journey":** the rest of the site is not more stations with a camera hopping between them. It is pages:
  they scroll, they have real letters, a link, a table, something to print.
- **"But the same story":** the pages are in the story's order and each belongs to a place of it. The contents *is* the
  story, with under every place what there is to read.
- **"Seamlessly":** a page comes up *under the film*, or beside it where the scene wants height. The film and its sentence
  stay in the window, always: the text has its own scroll and fades where there is more. Scrolling over the film walks on in
  the story, and the text goes along at once, before the scene is there (round 309); by a link the film rides to where the page is at home (round 303).
  Shutting the page, one is where one was.
- **"Meagre, substance wise":** a page is an answer first (short, as it is) and then *material*, not more prose: the four
  units side by side, a table to compare, steps, numbers with their source, a passage as it stands, a moment of the real
  session, what went wrong.
- **"Merges into the toolbox … a new toolbox":** the toolbox is no longer a building next door. What is to *use* (a list
  for the chair, questions, a proposal, the cameras compared, the fourteen steps) stands on the page it belongs to (a sheet to print shows its beginning, and opens there),
  and the story ends on "How do we start?", which is the toolbox's quick-start and leads to all of them. The 74 old pages
  keep their addresses; each new page says which of them it took over.

## What is built (round 284)

| | Where |
|---|---|
| The order: which page is under which place | `travelling/site.js` |
| The page under the film, and the contents | `travelling/Page.jsx`, `travelling/page.css` |
| Opening, shutting, the address (`/travelling?read=<slug>`), Back | `travelling/Travelling.jsx` (search for `reading`), `backs.js` |
| What a page says | `wider/content/places.js`, `more.js`, `sheets.js`, `from-toolbox.js` (the wider site's session) |
| The check | `scripts/travelling-pages.mjs` |

Doors: every slide of the story has "Read more" with the name of its page; an answer has "The whole story"; the wall has
"Contents"; and walking on from the last slide brings up "How do we start?".

A page is built from parts, always in this order: the answer · the four units (for the eight questions) · moments of the
session film · `more` · what to take along, whole · what we don't know · where it is from · the old toolbox's pages on it
· the page before and the next.

`more` is the substance, as plain data in `wider/content/more.js` (every part has `from`: names of sources):

```js
more: [
  { kind: 'table', name, heads: [...], rows: [[...]], note },
  { kind: 'steps', name, steps: [{ title, text }], continues },   // continues: counts on from the steps before
  { kind: 'list', name, lines: [...] },
  { kind: 'number', figure, what, from },
  { kind: 'passage', text, who, from },      // word for word: an open-licence paper, the film's subtitles, the toolbox
  { kind: 'history', name, text },           // what went wrong, and what they did
  { kind: 'dialogue', name, at, lines: [{ who, text }], note },   // what was said in the film, from second `at`
  { kind: 'clip', name, clips: [{ src, alt, what }] },            // real clips out of the toolbox; each needs public/travelling/clips/<name>.webp
  // any part, and any one step: draw: '<folder>/<act>'              a small living drawing beside it
  { kind: 'text', name, text },
]
```

Text may carry links as elsewhere: `[words](/questions/slug)` opens that page, `[words](/sheets/id)` goes to that sheet on
its page.

## What is not there yet

1. ~~Substance on most pages.~~ All 21 pages have theirs, in `wider/content/more.js` (`MORE[slug]`, not in `places.js`: that is in the first chunk of every
   page), written by the wider site's session, checked claim by claim against the papers, and by `scripts/wider-more.mjs`.
2. ~~One address.~~ A page's address is `/questions/<slug>` (`/questions` is the contents), whether one comes by the story's door or by a
   link: `App.jsx` gives both to the story (`PAGE_ROUTE`), `site.js` reads and writes the address (`readAt`, `toPage`, `toStory`).
   `?read=<slug>` is only for where the site's addresses are not there (the preview). `/sheets/<id>` is still the wider site's own
   page, a sheet alone to print; `wider/pages/Plain.jsx` is no longer routed.
3. **Pictures in the page.** The wider site's small living drawings have their place: a part or a step in `more.js` names one
   (`draw: 'changed/gloves1'`), and the page draws it beside a few lines, above a table, or as a strip of panels where every step
   has one ("What changed?": the piles, the gloves in four panels, the command, the time-out). They play in a window and are
   stills on a phone. The story's own places are pictures in the contents (`scripts/travelling-stills.mjs`), and the toolbox's real clips stand on
   "What do you record?" (kind `clip`). Not yet: drawings for the other pages (`wider/film/`).
4. ~~The old toolbox's pages leading on to their new page.~~ They do (`composition/Page.jsx`, `wider/content/from-toolbox.js`), and a card leads back.
   What is still only in the old toolbox, and waits for the owner: `wider/OLD-TOOLBOX.md`.
4b. ~~A new toolbox.~~ On the contents (`/questions`): "Look something up" (`wider/find.js`) and "What there is to use", by the moment one needs it
   (`wider/content/tools.js`); both lead straight to a part of a page. A long page says what is on it ("On this page"), and every page prints as a document.
5. ~~The film rests while it is covered by the page.~~ It does (`onCovers` in `Page.jsx`, `covered` in `film/Film.jsx`; PERFORMANCE-LOG 16).
6. **Places of the story without a page of their own**: the desk, the notes and the colleague all open "Who sees it first?";
   "Your turn to teach" opens "How do we start?".

## Holds, as before

`CLAUDE.md`; `wider/BRIEF.md` on facts, sources, the voice and the reader ("They're peers … no time for tech startup
bravado"); `docs-content/` is never edited; passages are never rewritten; what is ours says so.

## Text and picture together (the owner, 2026-12-28)

"The illustrations shouldn't cannibalise the text but enrich the text … We're going to handhold the user through everything and the tex and illustrations can overlap and dance and riff and interact." "We have no quantity constraints. We're building a gentle and pleasant story. Medical professionals are overwhelmed as it is, they're also practically inclined. Slow and steady." How: `wider/figures/BRIEF.md`; the first is "Who comes, and how often" on `/questions/the-room`.
