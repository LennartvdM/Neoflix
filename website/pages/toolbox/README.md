# website/pages/toolbox/

The reader for `/toolbox`. **The text of those pages isn't here** — it's
markdown in `docs-content/` at the repository root (GitBook's dialect; GitBook
itself is retired). Edit the words in the Studio; edit how they look here. The Studio's preview
renders with `DocsNode.jsx` and `docs.css` from this folder, so a change
here shows up there too.

| | |
|---|---|
| `ToolboxPage.jsx` | The page: navigation, article, "on this page" rail; on a phone, the bar at the top and the menu it opens |
| `topology.js` | The toolbox as a course: levels, phases, numbered chapters, pages — read from `docs-content/SUMMARY.md`, with every number counted from position. The navigation, the article's heading, search, previous/next and the Studio's page tree all ask it |
| `ToolboxNav.jsx` | The navigation: search over the course, and the tab that marks the page you are on. One component for the laptop's glass panel and the phone's sheet |
| `searchIndex.js` | The search itself — built in the browser from the pages already loaded; no server, nothing sent anywhere |
| `DocsTocRail.jsx` | "On this page" (only on pages with two headings or more) |
| `DocsNode.jsx` | Turns the compiled markdown into React |
| `blocks/` | GitBook's own block types: callouts, tabs, expandables, steppers, columns, cards, buttons, page links, file downloads, article references (`Embed.jsx`; `linkTitle.js` names the ones without a caption), the world map embed — and three things GitBook doesn’t do: a list of the pages under a page that nobody keeps, with the news of each and the newest thing its people sent in (`PageList.jsx`, `{% pages %}`, `news.js`), the day a page was last found right (`checked` in its header; `checked.js`), cards with a colour and a mark (`Cards.jsx`; palette in `shared/cardTones.js` and `--tone-*` in `docs.css`), and task lists a reader can tick (`Checklist.jsx`, `checklistKeys.js`) |
| `ArticleHead.jsx` | The top of an article — the way down to it, its number, title and description. Shared by the page and by its thumbnail, so the one can grow into the other |
| `PagePeek.jsx`, `PeekSheet.jsx`, `PeekFoot.jsx`, `peekAst.js` | The thumbnail: slow the mouse down on a page in the navigation (or Tab to it) and a white card appears beside it, with a window onto the top of that page — set narrower and drawn at three-quarter size, so it can be read — and a line under it about the page; click it and the window grows into the page. `PagePeek` is the hovering, following and growing (it knows nothing about the toolbox — the Studio's page tree uses it too). It follows the pointer but is there to be caught: it gives way a few pixels at most and holds still once the pointer is on it, and rows crossed on the way to it don't take it away. `PeekSheet` draws the top of a page with the article's own components; `PeekFoot` is the line under it (sections, reading time, how far through its checklist); `peekAst` says what a thumbnail leaves out (anchors, the world map, everything below the first screen) and reads a page's outline |
| `useSheetTone.js` | The article's sheet is a gradient over its whole height (`--docs-sheet` in `docs.css`): plain paper at the head, a few steps deeper at the foot, so every place on a page has a tone of its own. This keeps the navigation's tab and the phone's bar in the shade the sheet has where they touch it — anything new that is drawn in "the paper's colour" against the sheet needs `data-sheet-tone` and `--docs-paper-at` too, or it shows as a seam once the page is scrolled |
| `docsIndex.js` | The navigation tree and the page loader. Its exports are live bindings: in the editor's preview tab `showDraft` replaces the toolbox with her working version, and `watchToolbox`/`toolboxVersion` tell the components to redraw |
| `previewChannel.js`, `draftPreview.js` | The editor's preview tab: how the Studio and a `/toolbox` tab find each other and what they say (`previewChannel.js`), and the site's half of it (`draftPreview.js`, loaded only in a tab the Studio opened — never by a visitor) |
| `docs.css` | Everything the reader looks like |
| `WholeToolbox.jsx`, `whole-toolbox.css`, `paperAst.js` | `/toolbox/print`: the whole toolbox as one document, to print, save as a PDF or refer to. Drawn from the same compiled pages, so nobody keeps it; loaded only when opened. `paperAst.js` says what changes on paper (every tab shown, expandables open, no map). No page can be given its address (`PRINT_SLUG` in `address.js`) |
| `movedPages.js` | Where a page used to live → where it lives now. A page's address is its file path, so **moving or renaming a file in `docs-content/` means adding a row here**; the build writes the table out as 301s and refuses a row that leads nowhere |
| `legacySlugMap.js`, `legacyGitbookUrls.js` | The two generations of Toolbox URLs before that (Framer, the iframe), so those links still work too. No new rows — but when a page moves, the row that points at it moves with it, so no link is redirected twice |

## The look, in one paragraph

Three things on the site's video backdrop: the navigation is one pane of
dark glass; the page is a sheet of the site's paper, a pale cool grey that deepens very slightly from head to foot; and the page you
are on is a **tab** in that same paper, lying across the glass and reaching
over the gap to join the page — it glides to the next row when you move.
The glass shows the course as it is built: a block per level with its
number on a tile, one open at a time; a rail hanging from the open one,
with Level 2's phases as stations on it; chapters and pages beside the
rail, numbers in a column of their own.
On a phone the paper fills the screen and the glass is a bar and a
full-screen menu. `docs.css` opens with the scale everything is built on
(type 12·13·14·16·18·21·26·30·40, corners 8·14·22, the colour tokens);
a new rule should use those rather than a new number.

## Traps

- **The whole toolbox loads as one bundle** (`CLAUDE.md` rule 12) —
  splitting it per page makes it visibly reload on every click.
- **Bare-element CSS under `.docs-body` leaks into the embedded world map**
  (rule 10). Every such rule in `docs.css` is written
  `.docs-body :where(p:not(.docs-worldmap-embed *))`; a test fails on one
  that isn't. It is also why lists get their bullets from a class
  (`docs-list`).
- **The tab is placed by measuring**, not by CSS alone: `ToolboxNav.jsx`
  reads the active row's offset inside the tree and follows it while folds
  open and close. The navigation's scroller is one gap wider than the glass
  so the tab can cross to the paper; that is also why it shows no
  scrollbar.
- **Nobody types a number** (`CLAUDE.md` rule 14). A title is words only;
  `topology.js` counts. What is drawn apart from the title asks
  `numberOf` (the heading's teal number, the navigation's column); what
  names a page in a sentence asks `navTitle` in `docsIndex.js` ("5.
  Preparation and Consent", "Level 2 · In Action") — search, previous/next,
  page links. Don't rebuild either from a title.
- **The navigation's number column is sized in characters** (`--num` on
  `.docs-nav-num`, from the longest number in the block), and a row under
  a chapter repeats the chapter's column as empty space so its own number
  starts under the chapter's title. One column per block, not per phase,
  or Record's "5" and Reflect's "10" stop lining up.
- **A block's header must sit directly before its fold** (`.docs-nav-sub`):
  when a fold is shut over the page you are on, the tab rests on the
  element before it.
- **Card tables come in two spellings** — `<table data-view="cards" …>`
  and `<table data-card-size="large" data-view="cards">`. The compiler
  takes both; a card written entirely in green or red text becomes a
  green ✓ or red ✗ card (`wholeCardColor` in `scripts/lib/compile-docs.mjs`).

The page prints as a handout from the `@media print` block at the end of
`docs.css`. Reader ticks are kept in the reader's own browser
(`neoflix-toolbox-ticks`) and go nowhere else.
