# The rules of the shared code

For whoever changes the code of this site, a person or an AI assistant. It
comes with the shared code and is replaced by updates, so what is particular
to this site goes in `CLAUDE.md`, not here. Comments in the code point to these
rules by number, as "CLAUDE.md rule 8"; that is why some numbers are skipped.

## First

- **Words need no code.** Everything the Studio edits is changed at
  `/studio/` by whoever has a sign-in. Offer that before editing by hand.
- **What is the site's own and what is shared** is one list:
  `scripts/lib/site-files.mjs`. The site's own files (`OWN`) are free to change;
  updates never touch them. Everything else is shared: you may change it, but
  every later update then has to be put together with your change, and where
  both touched the same lines yours stays and the update's is left out. So
  solve it in an own file when you can, and keep a change to shared code small.
  A file you add yourself, a new page for instance, is yours without being on
  that list: an update only brings files it knows, and never replaces one
  that was here already.
- **Check before you publish:** `bash build.sh` (builds into `dist/` and checks
  it) and `cd website && npm run test:studio`. Both have to pass. Look at what
  you changed at 390, 768 and 1440 pixels wide.
- Merging to the main branch publishes the site. Work on a branch and leave
  that step to the owner, unless they said otherwise.

## Where things are

| | |
|---|---|
| `docs-content/` | The toolbox: a markdown file per page, ordered by `SUMMARY.md` |
| `website/site.config.js` | Name, address, contact, organisation, repository. Never type one of those anywhere else. While the address and the repository hold the starter's stand-ins, the build takes them from Netlify (`scripts/fill-in.mjs`) |
| `website/site.pages.js` | The pages the Studio edits, each described once |
| `website/site.nav.js` | The bar at the top and the dock on phones |
| `website/site.contributions.js` | What visitors can send in, each kind described once |
| `website/site.parts.js` | Which of those is on, and whether there is a page with papers. An admin switches it in the Studio, under *Site details* |
| `website/App.jsx` | Which address shows which page |
| `website/pages/<page>/` | A page: its component, its words (`content.js`), its styles |
| `website/shared/routeMeta.js` | Title and description of every page outside the toolbox |
| `website/studio/` | The Studio. `STUDIO.md` describes it |
| `build.sh`, `netlify.toml` | The build and the hosting |

Most folders have a `README.md` with what is in them and which traps are there.

## Adding a page outside the toolbox

1. `website/pages/<page>/`: the component, and its words in `content.js` as
   plain exported data. A component that draws words the Studio edits calls
   `useContentVersion()` and reads them when it renders, never into a constant
   at the top of the file. `pages/home/` is the example.
   Markdown in them goes through `renderMarkdown`, never straight into
   `dangerouslySetInnerHTML`: the site and the Studio share an address.
2. `website/App.jsx`: the lazy import and the route.
3. `website/shared/routeMeta.js`: its title and description. That alone makes
   the build write its HTML and its line in the sitemap.
4. `website/site.pages.js`: its files, the names in them that may be edited, and
   its fields. The Studio draws the editor from that, and the server lets
   editors change those values and nothing else.
5. `website/pages/draftWords.js`: where each value goes, for the preview.
6. `website/site.nav.js`, if it belongs in the navigation: the bar and the
   phone's dock.

A sentence of the shared code goes through `say()` (`shared/say.js`), with its
translation in `shared/languages/`. Your own pages say what they say.

## Rules

1. **The toolbox is edited in `docs-content/`**, through the Studio or by
   hand. It is the only copy. The files use GitBook's markdown (`{% hint %}`,
   card tables): that is the format the compiler and the Studio read.
2. **`website/generated/`, `website/public/docs-assets/` and `dist/` are build
   output.** Never edit them or commit files into them.
4. **A sentence has one home.** The headline is `TAGLINE` in
   `pages/home/content.js`; import it, don't retype it.
7. **Pictures and videos.** Measure before you compress again: compressing twice
   costs quality and may not save anything. New videos get a poster and
   `preload="metadata"`. Visitors who ask for less motion or less data get a
   still (`lib/utils/reducedMedia.js`). Fonts come from the site itself, not from
   Google, and a Vimeo address keeps `dnt=1`.
8. **No cookies, and nothing that tells one visitor from another.** That is why
   the site needs no cookie banner, and the privacy page promises it. The
   visitor count (`lib/visits.js`, `studio/server/visits.js`) keeps totals per
   day. Never add a field that could single someone out, and no analytics
   script. The owner may decide otherwise for their own site; then the privacy
   page and a question for consent have to change along with it, first.
9. **Every address is a real file.** `netlify.toml` has no catch-all redirect,
   on purpose: an address that doesn't exist answers 404.
10. **The toolbox's styles stay inside the toolbox.** A rule in `docs.css` that
    names a bare element is written `.docs-body :where(h2:not(.docs-worldmap-embed *))`.
    `studio/test/toolbox-css.test.mjs` checks it.
11. **What lies over a page lives in the page's slide** (the wrapper with
    `data-route-slide`), not on `document.body`, and is placed relative to its
    host. Otherwise it stays behind when the page slides away.
12. **The toolbox loads as one bundle**, once. Its exports (`navSections`,
    `pageMeta` and so on) change under the Studio's preview: read them when you
    render. `scripts/lib/assemble-toolbox.mjs` and `compile-docs.mjs` run in the
    browser too, so they use nothing of Node's.
13. **The Studio changes words by their name in the file.** Rename or reshape
    an exported value and its entry in `site.pages.js` and in `draftWords.js`
    change with it. Words are plain data: text, numbers, lists, no function
    calls. `site.config.js`, `site.pages.js`, `routeMeta.js` and `pageMeta.js` are
    read by the build in Node as well: no `import.meta.env`.
14. **An address is for ever.** A toolbox page's address is its file's path, and
    people have printed and shared it. A file that moves or goes gets a row in
    `pages/toolbox/movedPages.js`, straight to where it is now; rows are never
    removed, unless a page lives at that address again. The Studio does this by itself. Only the first page,
   `docs-content/README.md`, has no address to change: it is `/toolbox`, the
   toolbox's own front door, and stays there. A file in `docs-content/pages/` is
    not the toolbox's: it stands at the top of the site (`pages/about-us.md` is
    `/about-us`). Never write out such an address; `pages/toolbox/address.js` does. **Nobody types a number** in a
    title or a file name: the site counts levels, chapters and pages from
    `SUMMARY.md`, where `* Level: […]` and `* Phase: […]` mark those.

## Keep closed

The site's own server code is small and decides who may change it. Don't
loosen any of this without the owner knowing exactly what it means:

- The admins are `STUDIO_EDITORS`, a setting at the host. Nothing in the Studio
  may write it. That line is what stops somebody with a stolen admin account
  from locking the owner out.
- `studio/server/gate.js` lets through only the calls the Studio makes, and
  `studio/core/onlyWords.js` only words. A new thing to edit goes in
  `site.pages.js`, not in an exception there.
- No passwords, keys or private addresses in the repository, and none in
  anything the server answers.
