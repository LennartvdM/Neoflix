# website/pages/toolbox/

The reader for `/toolbox`. **The text of those pages isn't here** — it's
markdown in `docs-content/` at the repository root, mirrored automatically
from GitBook. Edit the words in GitBook (or in the Studio once the mirror is
retired — `STUDIO.md`); edit how they look here. The Studio's preview
renders with `DocsNode.jsx` and `docs.css` from this folder, so a change
here shows up there too.

| | |
|---|---|
| `ToolboxPage.jsx` | The page: navigation, article, "on this page" rail; on a phone, the bar at the top and the menu it opens |
| `ToolboxNav.jsx` | The navigation: search over the page tree, and the tab that marks the page you are on. One component for the laptop's glass panel and the phone's sheet |
| `searchIndex.js` | The search itself — built in the browser from the pages already loaded; no server, nothing sent anywhere |
| `DocsTocRail.jsx` | "On this page" (only on pages with two headings or more) |
| `DocsNode.jsx` | Turns the compiled markdown into React |
| `blocks/` | GitBook's own block types: callouts, tabs, expandables, steppers, columns, cards, buttons, page links, file downloads, article references (`Embed.jsx`; `linkTitle.js` names the ones without a caption), the world map embed — and two things GitBook doesn't do: cards with a colour and a mark (`Cards.jsx`; palette in `shared/cardTones.js` and `--tone-*` in `docs.css`), and task lists a reader can tick (`Checklist.jsx`, `checklistKeys.js`) |
| `docsIndex.js` | The navigation tree and the page loader |
| `docs.css` | Everything the reader looks like |
| `legacySlugMap.js`, `legacyGitbookUrls.js` | Redirects from two earlier generations of Toolbox URLs, so old links still work. Not content — don't add rows. |

## The look, in one paragraph

Three things on the site's video backdrop: the navigation is one pane of
dark glass; the page is a sheet of the site's warm paper; and the page you
are on is a **tab** in that same paper, lying across the glass and reaching
over the gap to join the page — it glides to the next row when you move.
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
- **A page has two names.** The tree's (from `SUMMARY.md`) and its own
  heading; in 26 pages they differ, mostly by an older number. Anything
  that points at a page — search, previous/next, page links — uses the
  tree's (`navTitle` in `docsIndex.js`).
- **Card tables come in two spellings** — `<table data-view="cards" …>`
  and `<table data-card-size="large" data-view="cards">`. The compiler
  takes both; a card written entirely in green or red text becomes a
  green ✓ or red ✗ card (`wholeCardColor` in `scripts/lib/compile-docs.mjs`).

The page prints as a handout from the `@media print` block at the end of
`docs.css`. Reader ticks are kept in the reader's own browser
(`neoflix-toolbox-ticks`) and go nowhere else.
