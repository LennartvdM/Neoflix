# CONTENT.md — "I want to change X" → edit Y

Look up what you can see on the site; this tells you the file it lives in.
Paths are under `website/` unless noted. After editing, `bash build.sh` from
the repository root must pass.

**Most of this can be edited without opening a file** in Neoflix Studio
(`/studio/` on the site, or `cd website && npm run studio`) — the toolbox,
the homepage on both surfaces, /neoflix, /publications and every page's
search/sharing text. See `STUDIO.md`. The tables below are for everything
else, and for working directly in the files.

**Everything for one page lives in that page's folder.** If you only remember
one thing, remember that: the Publications page is `pages/publications/`, the
homepage is `pages/home/`, and so on. Each folder holds the desktop version,
the phone version, that page's words and that page's styles, side by side.

## Homepage — `pages/home/`

| What you see | Where it lives |
|---|---|
| Tagline under the logo ("Improve patient care…") | `TAGLINE` in `pages/home/content.js` (one string, used everywhere) |
| The animated "Record / Reflect / Refine" words | `pages/home/intro/RecordReflectRefine.jsx` (`WORDS`) |
| The two story sections' headlines, captions, carousel copy | `pages/home/story/story.data.js` — keyed `pressure` (the problem) and `reflection` (the answer). **Also update the phone version, next row.** |
| The same sentences on a phone | `MOBILE_PANELS` in `pages/home/HomePhone.jsx` — **keep in step with `story.data.js`** |
| Story section videos | `public/videos/*.mp4`, mapped in `story.data.js`. Replacing a clip? Read CLAUDE.md rule 7 first, and regenerate its still in `public/videos/stills/`. |
| Phone hero lines + label | top of `pages/home/HomePhone.jsx` |
| Phone panel videos/posters | `public/videos/mobile/` |
| The showcase video slide | `pages/home/VimeoSection.jsx` |
| The world map slide | `shared/worldmap/` (shared with the Toolbox) |
| Footer: its sentence, first year, "Created by", supporter and link | `FOOTER` in `pages/home/content.js` (the last year follows the calendar) |
| Footer: links to pages, "Developed by" | `shared/Footer.jsx` |

## /neoflix (and /contact, which is the same page) — `pages/neoflix/`

| What you see | Where it lives |
|---|---|
| All section prose + titles (both desktop and phone) | `pages/neoflix/content.js` |
| Phone-only hero ("Record. Reflect. Refine." + subtitle, intro band) | `PHONE_INTRO` in `pages/neoflix/content.js` |
| Section backdrop videos / accent colours | `pages/neoflix/backdrop.js` (desktop); map at the top of `NeoflixPhone.jsx` (phone) |

## /publications — `pages/publications/`

| What you see | Where it lives |
|---|---|
| The heading and the sentence under it (`PUBLICATIONS_INTRO`); the heading and sentence above the list of papers (`PUBLICATIONS_PAPERS`); the preface; each paper's plain-words summary (the index shows its first paragraph, the paper's page all of it) | `pages/publications/content.js` |
| The order of the page: heading, preface and the run of papers (`PUBLICATIONS_PARTS`); the order of the papers, which is their numbering everywhere (`publicationOrder`) — both are dragged in the Studio's list | `pages/publications/content.js`, `pages/publications/records.js` |
| The layout of `/publications`: contents, masthead, the preface, each paper's entry and its tiles (which facts show where: `PaperEntry`, and `about` in it) | `pages/publications/PublicationsIndex.jsx`, `publications-index.css` |
| A paper's cover (on its own page) | `pages/publications/PaperCover.jsx` — drawn from the record: number, year, short name, journal |
| Every fact about a paper: type, title, authors, journal, volume/issue/pages, dates, DOI, licence, keywords, abstract (feeds the index, the paper pages, citations and search-engine data) | `pages/publications/records.js` |
| Where a fact links to — an author (ORCID, else PubMed), the journal, the publisher, a keyword, the paper's PubMed and PubMed Central records | also `records.js`: `orcids`, each record's `journalUrl` / `pmid` / `pmcid`; `PUBLISHERS` in `paper.js`; the table in `pages/publications/README.md` says which goes where |
| What is worked out from those facts: addresses, dates, names, licences | `pages/publications/paper.js`; words, record and PDF put together per paper: `sections.js` |
| Citation formats, Google Scholar tags (generated — don't type citations) | `pages/publications/citations.js` |
| A paper's own page (`/publications/<paper>`) | `pages/publications/PaperPage.jsx`, `paper-page.css` |
| The PDFs themselves | `public/papers/` (swap a file under the same name; page count and size follow) |
| The publisher's page — the band across the top of each paper's entry on the index and of a paper's own page (screenshots, WebP) | `public/previews/`, named by `preview` in `records.js` |

## /travelling, the animated story — `travelling/`

| What you see | Where it lives |
|---|---|
| The sentences of the story, scene by scene | `STORY` in `travelling/places.js` (Studio: *The story*) |
| The questions, and what each unit answers | `QUESTIONS` in the same file |
| Real footage in a scene, on or off | `clip: { name, on }` on that scene in `STORY`; the film itself is `public/videos/broll/<name>.mp4` with its still beside it |
| What colleagues say in the session film | `film` in the same file. Word for word, so not in the Studio |
| The scenes themselves | `travelling/film/scenes/`; read `travelling/README.md` first |

## /lessons — `pages/lessons/` (switched off)

| What | Where |
|---|---|
| Whether the page exists | `site.parts.js` (`on: true`, and the day in `since`; the privacy page's date follows) |
| The form's questions and what a sender confirms | `site.contributions.js` |
| The words around the lessons, the lessons, and the answers to them | `pages/lessons/content.js` |
| The subjects, and who works on each (`/lessons?about=<id>`) | `LESSON_SUBJECTS` in the same file. A lesson keeps the id in `about`, so never change an id |
| Whose page of the toolbox a lesson belongs to (its newest is named beside it, `{% pages %}`) | `page` of the lesson, the page's address |
| Layout of the page and the form (shared by every such page) | `pages/contributions/` |

## Remarks from readers, under each toolbox page (switched off)

| What | Where |
|---|---|
| Whether the line is there | `site.parts.js` (`remarks`) |
| The question in the form | `site.contributions.js` (`remarks`) |
| The line itself | `pages/toolbox/RemarkLine.jsx` |

## /watch-together — `pages/watch-together/` (switched off)

| What | Where |
|---|---|
| Whether the page exists | `site.parts.js` (`openSessions`). Once on, link to it from the toolbox: it has no tab |
| The questions, for opening a session and for asking to join, and what a sender confirms | `site.contributions.js` (`openSessions`, `joins`) |
| The words around the sessions, and the sessions | `pages/watch-together/content.js`. A session leaves the page by itself after its `day`. Never a link to a recording or a call |
| Layout of the page and the form | `pages/contributions/` |

## /session — `pages/session/` (switched off)

| What | Where |
|---|---|
| Whether the page exists | `site.parts.js` (`session`). Once on, link to it from the toolbox: it has no tab |
| Everything it asks, the rules, the programme, the feedback form, each with its Dutch beside it (`text`, `textNl`: change both) | `pages/session/content.js`. The toolbox explains the same steps: keep the two the same |
| What follows from what is filled in (times, invitation, the next session, the saved file) | `pages/session/plan.js` |
| The form; the printed sheets | `SessionPage.jsx`; `SessionPaper.jsx` |

## /proposal — `pages/proposal/` (switched off)

| What | Where |
|---|---|
| Whether the page exists | `site.parts.js` (`proposal`). Once on, link to it from the toolbox: it has no tab |
| The questions, what four places arranged, the text on every proposal | `pages/proposal/content.js`. What a place arranged stands on its own page in the toolbox too: keep the two the same. No sentence about what the law says |
| The hours it takes, the saved file | `pages/proposal/plan.js` |
| The form; the printed pages | `ProposalPage.jsx`; `ProposalPaper.jsx` |
| How a worksheet works (saving, opening, printing) and looks, for `/session` too | `pages/worksheet/` |

## /parents — `pages/parents/` (switched off)

| What | Where |
|---|---|
| Whether the page exists | `site.parts.js` (`parents`). Once on, link to it from the toolbox: it has no tab |
| The sentences a hospital chooses from, and the rest of the leaflet, each with its Dutch beside it (`text`, `textNl`: change both) | `pages/parents/content.js` |
| When the leaflet is still a draft | `pages/parents/plan.js` |
| The form; the leaflet | `ParentsPage.jsx`; `LeafletPaper.jsx` |

## /toolbox (the guide) — `pages/toolbox/`

The **text** of every Toolbox page is markdown in `docs-content/` at the
repository root, one file per page — edit it in the Studio, or here. (It
was mirrored from GitBook until December 2026; that is switched off, and
this folder is now the only copy that counts — CLAUDE.md rule 1.) Only
images and files actually linked from a page are published.

**The toolbox's structure** — which pages are levels, which are phases,
what order the chapters come in — is `docs-content/SUMMARY.md`: one nested
list, with `Level:` or `Phase:` in front of the pages that are one. Numbers
are counted from it, never typed (CLAUDE.md rule 14): to renumber, move
the line. A page's title is the link text there *and* the `# Heading` of
its file — change both (the Studio does).

**A page's address** is its file path: `docs-content/in-action/record/creating-footage/lighting.md`
is `/toolbox/in-action/record/creating-footage/lighting`. To change an
address, use the Studio (**⋯** → *Change address…*), which does all of it.
By hand: move the file, correct the links to it, *and* add the old → new pair
to `pages/toolbox/movedPages.js`, so the old link redirects (CLAUDE.md rule 14).
Deleting a page needs a row too, to the page above it.

**A page of its own outside the toolbox**, such as *About us* at `/about-us`,
is a file in `docs-content/pages/` and a line under `## Site pages` at the end
of `SUMMARY.md`. Make it in the Studio (the **+** at *Site pages*). `menu: true`
at the top of the file puts it in the bar. `pages/own/` draws it.

`pages/toolbox/` is the *reader* — the sidebar, the page layout, and the
blocks that render GitBook's callouts, tabs, cards and file links. Change
things here to alter how Toolbox pages look, not what they say.

## /privacy — `pages/privacy/`

| What you see | Where it lives |
|---|---|
| What is particular to this site: who is behind it, the Vimeo film, the date | `pages/privacy/ours.js` |
| Everything else, which describes what the code does: change it, and the date, in the same commit as anything it describes | `pages/privacy/PrivacyPage.jsx` (every site shares it), `privacy.css` |
| The links to it | the footer's bottom bar (`shared/Footer.jsx`) and the contact section (`pages/neoflix/content.js`) |

## Browser tab titles, search snippets, link previews

| What | Where |
|---|---|
| Title + description per page (Google, LinkedIn cards) | `shared/routeMeta.js` |
| The share image | `public/og-preview.png` (commit a new 1200×630 PNG under the same name) |
| Favicon / app icons | `public/favicon.svg` + PNGs in `public/` |

## Things shared by every page — `shared/`

| What you see | Where it lives |
|---|---|
| The links in the top bar and in the phone's dock, and their order | `site.nav.js` |
| The top navigation bar | `shared/Navbar.jsx` |
| The footer | `shared/Footer.jsx` (its words: `FOOTER` in `pages/home/content.js`) |
| The bar along the bottom on phones | `shared/MobileDock.jsx` |
| The video playing behind everything | `shared/backdrop/` |
| The way pages slide when you navigate | `shared/motion/` |

## Adding a page

Add the route in `App.jsx`, an entry in `shared/routeMeta.js` (this also
puts it in the sitemap and gives it its own HTML file), a folder for it under
`pages/`, and a link in `site.nav.js` or `shared/Footer.jsx` if it should be
reachable from the chrome.

## GitBook is retired

The toolbox used to be written in GitBook and copied into `docs-content/`
by a GitHub Action in `LennartvdM/NFLX-nieuwe-structuur`, which replaced
the whole folder every time someone edited in GitBook. Since
**5 December 2026** the Studio is the only place the toolbox is edited and
`docs-content/` is the only copy that counts.

What was done:

- The mirror workflow in `NFLX-nieuwe-structuur` is **disabled** (Actions →
  *Mirror to frmrduplicate/docs-content* shows “This workflow was disabled
  manually”). Its file and its token are still there.
- The Studio no longer knows about it: its warnings are gone.
- CLAUDE.md rule 1 now reads “`docs-content/` is the toolbox, and it is
  edited here”.

Nothing was deleted, so nothing is lost: the GitBook space and that
repository still hold the toolbox as it stood at GitBook's last edit
(January 2025). They are an archive.

**It is a one-way door all the same.** The toolbox here has since gained
things GitBook cannot hold — levels and phases, counted numbers, clean
addresses with redirects, coloured cards — and the workflow copies with
`rsync --delete`. Switching it back on and editing one word in GitBook
would replace all of `docs-content/` with the January 2025 version. The
build would then refuse to deploy (every redirect would point at a page
that is gone), so the live site would stay as it was, but `main` would
need the mirror's commit reverted. To take something from GitBook, copy
the words across by hand.

To make reopening it harder than one click, the owner can also (none of
this is needed for the site to work):

1. In GitBook, disconnect the space's **Git Sync** (space → *Configure* →
   *Git Sync*), so GitBook stops writing to `NFLX-nieuwe-structuur`; or
   make the space read-only, or archive it.
2. In `NFLX-nieuwe-structuur` → *Settings* → *Secrets and variables* →
   *Actions*, delete the secret the workflow pushes with, and revoke that
   token under GitHub → *Settings* → *Developer settings*. Without it the
   workflow cannot write here even if re-enabled.
3. Archive `NFLX-nieuwe-structuur` (*Settings* → *Archive this
   repository*): read-only, workflows cannot run.

The pages still use GitBook's markdown dialect (`{% hint %}`, card tables,
`.gitbook/assets/`). That is simply the file format; nothing in the build
talks to GitBook.
