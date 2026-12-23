# CLAUDE.md — working on neoflix.care

This repo is maintained conversationally ("AI as CMS"): the owner describes a
change, you find the right file and make it. This file is the map and the
rulebook. `CONTENT.md` is the content lookup table; `README.md` covers build
and deploy. A full architecture/performance audit lives in `AUDIT.md`
(2026-08; its Phase 0–2 findings are implemented).

## Commands

```bash
cd website && npm run dev     # dev server (builds docs first)
cd website && npm run studio  # the Studio (the site's editor) on this checkout — STUDIO.md
cd website && npm run test:studio   # Studio unit tests (round trips over real content)
bash build.sh                      # full production build → dist/ + smoke checks
node website/scripts/smoke-check.mjs --out dist   # assertions alone
```

Always run `bash build.sh` before pushing a non-trivial change — it compiles
everything, regenerates route HTML, and runs the smoke assertions.

## Where things live

Most directories carry a `README.md` saying what's in them and which
traps live there — `website/`, `website/pages/`, `website/shared/`,
`website/framer-map/`, `website/scripts/`. Read the one for the directory you're
working in; they're short, and GitHub renders them when browsing too.

- **Everything for one page lives in `pages/<page>/`** — desktop
  surface, phone surface, that page's words and its styles, together.
  `shared/` holds what every page shares (navbar, footer, the backdrop,
  the motion system); `lib/` holds hooks and helpers. See `CONTENT.md`
  for the per-page table. Toolbox content → `docs-content/` markdown (rule 1).
- **Two surfaces** → Home and Neoflix each render a desktop tree or a
  mobile tree (`< 600px`) — separate lazy chunks. `/publications` is one
  responsive tree (`PublicationsIndex.jsx`): a document, not a
  choreographed scroll, so it narrows instead of forking.
- **Motion system** → `RouteSlider` (page slide), `BackdropProvider`
  (persistent video backdrop), `ScrollSnap` + `SectionManager` +
  `ScrollSection` (desktop home), `TransitionContext` (shared direction
  state). It is deliberate and documented in-file; read before changing.
  **What moves by itself can be stopped by the visitor** (`lib/stillness.js`,
  `shared/PauseButton.jsx`; WCAG 2.2.2). A video needs nothing for it;
  anything else that moves or changes on a timer asks `useStill()`.
- **The Studio** → `website/studio/`, served at `/studio/`: the GitBook-style
  editor the owner's client uses (toolbox, homepage both surfaces, /neoflix,
  /publications, SEO). `STUDIO.md` documents it; read rule 13 before
  reshaping any content module. Its Google sign-in is the site's only
  server-side code: `studio/server/gate.js`, a Netlify Function that does
  the GitHub work for editors without a GitHub account and lets through
  only the calls `github.js` makes (`ROUTES`; `gate.test.mjs` checks).
  Admins are `STUDIO_EDITORS` (Netlify); the moderators they invite
  (`server/accounts.js`) can edit but never invite. An admin chooses for
  each whether their work goes live by their own hand; a call that can
  change the live branch belongs in `PUBLISHES` in the gate. Someone can also
  be given certain toolbox pages and nothing else (`core/grants.js`): a new
  call that writes something needs a line in the gate's `mayMoveTheirs`. Nothing may let
  the Studio write the admin list: that line is the defence against a
  stolen admin account (`accounts.test.mjs`). Addresses stay out of the
  public repository. Words become HTML only through `shared/cleanHtml.js`
  (the toolbox compiler and `renderMarkdown` both end in it): the site and
  the Studio share an address, so a new `dangerouslySetInnerHTML` takes
  its text from one of those two and nowhere else.
- **Whose site this is** → `website/site.config.js`: name, address, contact,
  organisation, repository. Never type one of those anywhere else in the
  code; `studio/test/site-identity.test.mjs` fails on it. Admins change its
  words in the Studio (*Site details*); a page of `site.pages.js` with
  `admins: true` is closed to moderators, by the gate as well. Like
  `routeMeta.js` it must stay Node-safe, and it imports nothing.
- **What the shared code says to visitors** → `say('…')` (`shared/say.js`), so a
  site can be in Dutch (`SITE_LANG`). A new or changed sentence needs its line
  in `shared/languages/nl.js`; `languages.test.mjs` names what is missing. Pages that only Neoflix has don't.
- **What visitors can send in** → `website/site.contributions.js`: each kind
  described once, off until `site.parts.js` says it is on (on other sites an
  admin switches it in the Studio; here that isn't offered yet). The form and the server share one check
  (`shared/contributions.js`, Node-safe). What is sent waits in Netlify Blobs
  (`studio/server/contributions.js`) until an editor puts it on its page, which is
  an ordinary edit: **nothing may publish it by itself**, and nothing about
  the sender is kept but what they typed. The waiting copy goes once it is
  live; only the address of who asked to hear about it stays, for at most a
  year. `/privacy` promises that. An editor writes to them: the site sends no mail.
- **Who holds what** → the Studio's page `#/holders` (admins only):
  `studio/server/holders.js` says what the server can check,
  `website/holders.config.js` what a person wrote down, and
  `studio/core/holders.js` words both. Never show a statement as a check,
  and never let a secret, an id or an address into the server's answer
  (`holders.test.mjs`). `MOVING-OUT.md` and `scripts/moving-out.mjs` have
  the same steps in the same order; a test compares them.
- **The Studio as a product** → `PLATFORM.md`: the work of making the
  Studio serve other sites, and of letting a site move into its owner's
  hands. Neoflix is the reference site and gets every improvement.
  Something in the Studio that an editor would notice gets a line at the top
  of `studio/news.json`: that is how the admins of other sites hear of it.
- **A new site** → `starter/` holds the first version of a site's own
  files, and `website/scripts/new-site.mjs` puts the shared code around
  them. Which files are a site's own and which are shared is one list,
  `scripts/lib/site-files.mjs`. **Shared code never imports something
  only Neoflix has** (a page, a deck, a paper) and has no Neoflix words
  in it; what differs per site goes in a file on that list, with a
  version in `starter/`. CI builds a site from it on every pull request.
  Those sites get these rules too, in short and under the same numbers:
  `website/RULES.md`. **A hard rule about shared code that changes here changes
  there** (a test compares the numbers, not the wording).
- **SEO surface** → `shared/routeMeta.js` (the words) and
  `shared/pageMeta.js` (how a page's meta follows from them), consumed by BOTH
  `hooks/useDocumentMeta.js` (runtime) and `scripts/build-route-html.mjs`
  (build). Both must stay **Node-safe**: no `import.meta.env`, no Vite-only
  imports. Same constraint for `pages/publications/records.js`,
  `paper.js`, `citations.js` and `pdfPages.js` (the build writes each paper's page and
  Scholar tags from them) and `shared/cardTones.js` (the toolbox compiler
  reads it).

## Hard rules

1. **`docs-content/` is the toolbox, and it is edited here.** Through
   the Studio (the editor's way) or by hand; it is canonical. Until
   2026-12-05 it was a mirror: a GitHub Action in
   `LennartvdM/NFLX-nieuwe-structuur` overwrote it from GitBook on every
   GitBook edit. That workflow is **disabled** (not deleted; `CONTENT.md`,
   *GitBook is retired*). **Never
   re-enable it**: it replaces the whole folder (`rsync --delete`) with
   GitBook's copy from January 2025 — no levels or phases, typed
   numbers, the old numbered file paths, no coloured cards — and the
   build then refuses to deploy, because every redirect in
   `movedPages.js` would point at a page that is gone. GitBook's space
   and that repository are an archive of the pre-Studio text, nothing
   more. The files still use GitBook's markdown dialect (`{% hint %}`,
   card tables, `.gitbook/assets/`): that is the format the compiler and
   the Studio read and write, not a sign that GitBook is involved.
2. **`generated/` and `public/docs-assets/` are build output.** Never
   hand-edit; never commit files into them. Hand-placed images belong in
   `public/previews/` or another tracked directory.
3. **Copy changes on the homepage must hit BOTH surfaces.** Desktop
   headlines: `pages/home/story/story.data.js`.
   Phone panels (same sentences, different shape):
   `pages/home/HomePhone.jsx` (`MOBILE_PANELS`). The files
   carry warning comments. `/neoflix` shares section data between
   surfaces; what only phones open with is `PHONE_INTRO` in the same file.
   `/publications` has one tree, so its words exist once.
4. **The tagline has one home**: `TAGLINE` in `pages/home/content.js`.
   Never retype the sentence elsewhere.
5. **Naming history trap**: the `/neoflix` page's prose (now
   `pages/neoflix/content.js`) was called `publications.js` until
   2026-08, and old references may linger in conversation history. The real
   `/publications` prose is `pages/publications/content.js`;
   bibliographic facts are `pages/publications/records.js`.
6. **`HOME_CELLS` in `shared/backdrop/BackdropProvider.jsx` mirrors the
   `sections` array in `pages/home/HomeDesktop.jsx` by position.** Changing
   one requires changing the other. The two story sections are named
   `pressure` (the problem: urgency, coordination, tunnel vision) and
   `reflection` (the answer: skills, cohesion, shared understanding).
   That one name is used end to end — the `sections` entry, the `story`
   prop, `STORIES` in `story.data.js`, the decks in
   `shared/backdrop/decks.js` and the `medical-<story>` backdrop keys. **Name
   things for what they are, never for their position or version**: these
   were `'two'`/`'three'`, `MedicalSectionV2`/`V3`, `variant="v2"` and
   `medical-v2` — four names for one thing, none of which said what it
   was.
7. **Media quality is deliberate — measure before you re-encode.**
   A blanket compression pass over these clips was tried and reverted:
   CRF≈30 posterized the gradients (see AUDIT.md). Two clips
   (`blurskills.mp4`, `mobile/neoflix_intro_blur_montage.mp4`) are
   already artefact-free and near-optimally encoded — re-encoding them
   at ANY setting measurably *loses* quality and, for the montage,
   produces a bigger file. Leave them alone.

   The other five backdrop loops went through a deliberate pass that
   exploits the fact that they are heavily blurred by design: an extra
   gaussian blur is imperceptible on already-blurred footage, but it
   is a low-pass filter, so it erases compression artefacts (which are
   high-frequency) and leaves the encoder almost nothing to waste bits
   on. Blur in 10-bit and dither down, so the smoothing doesn't cause
   banding:

   ```bash
   ffmpeg -i in.mp4 -an \
     -vf "format=yuv420p10le,gblur=sigma=2.5,format=yuv420p" \
     -c:v libx264 -preset veryslow -crf 18 \
     -x264-params "aq-mode=3:psy-rd=0.3" \
     -pix_fmt yuv420p -movflags +faststart out.mp4
   ```

   That gained +10.5 to +12.8 dB of artefact-freeness at 33–86% of the
   original size. Before applying it to any clip, measure whether the
   clip needs it — a whole-clip self-vs-blur PSNR under ~60 dB means
   real artefacts, over ~70 dB means it is already clean and you would
   only add generation loss:

   ```bash
   ffmpeg -i clip.mp4 -filter_complex \
     "split[a][b];[a]gblur=sigma=1[ab];[b][ab]psnr" -f null -
   ```

   Never apply this to the sharp foreground clips (`urgency`, `focus`,
   `coordination`, `skills`, `team`, `perspectives`) — blurring real
   detail is visible immediately. Keep the backdrops at 720x426 and the
   foreground clips at their native resolutions.

   Constrained visitors get stills instead of video via
   `utils/reducedMedia.js` (prefers-reduced-motion / Save-Data / low
   device memory). If a clip changes, regenerate its still so the two
   match: `ffmpeg -ss 1.5 -i clip.mp4 -frames:v 1 -c:v libwebp
   -quality 88 stills/<name>.webp`. New media keeps posters and
   `preload="metadata"`. Don't reintroduce a Google Fonts link (fonts
   are self-hosted) and don't remove `dnt=1` from the Vimeo URL.

8. **No cookies, and nothing that tells one visitor from another.** The
   site's privacy posture is "no banner needed" and it must stay so. The
   one count it keeps is the Studio's *Visitors* page: `lib/visits.js`
   beacons a page view (path, the referring host on arrival, which of the
   three layouts was drawn), a paper download or a link out to
   `/api/visit`, and `studio/server/visits.js` adds it to that day's
   totals in Netlify Blobs. No cookie, no browser storage, no identifier,
   no IP address or user agent is kept, so no two views can be joined —
   that is what makes it consent-free. Keep it that way: don't add a
   field that could single someone out (a full referrer URL, a screen
   size, a timestamp finer than the day, a hash of anything), don't
   store per-visit records, and no third-party analytics script. It is
   silent off the live host, in frames, in the Studio's preview tab, in
   automated browsers, and under Do Not Track / Global Privacy Control.
9. **Netlify config**: there is intentionally NO `/* → /index.html`
   rewrite. Every route is a physical file; unknown paths must 404 via
   `404.html`. New routes need an entry in `routeMeta.js` (that alone makes
   the build emit the HTML and sitemap entry).
10. **Docs typography must not reach into the world map.** The map under
    `framer-map/` is compiled Framer code that injects its own `<style>`
    at runtime, and its rules (`h2.framer-text`) tie on specificity with
    a rule like `.docs-body h2`. Whichever the browser injected last
    wins, so the map's appearance depended on how the visitor arrived —
    deep-link the toolbox and Framer won, arrive via the home slide (which
    mounts the same map) and the docs headings hijacked the map's labels.
    Two things keep it shut. `docs.css` writes **every** rule that names a
    bare element as `.docs-body :where(h2:not(.docs-worldmap-embed *))` —
    `:not(…)` keeps it out of the map, `:where(…)` keeps it at one class's
    weight so component classes override the prose without `!important`.
    **A new bare-element rule must have that shape**;
    `studio/test/toolbox-css.test.mjs` reads the stylesheet and fails on
    one that doesn't. And `index.css` restates the map component's own
    declarations, scoped to `.worldmap-mount`, one notch more specific
    than either sheet — leave that block in place.
    Never edit the `framer-map/` chunks — patch from `index.css`.

11. **Page-level overlays live inside the route slide, not on `document.body`.**
    `RouteSlider`'s animated wrapper carries `data-route-slide` for this.
    The toolbox's phone menu (`.docs-sheet`) is rendered as a sibling of
    the page's scroller for that reason: it rides the page transition and
    is clipped with the page. An earlier toolbox portal'd its active-row
    tab onto `<body>`, where it ignored the transition and hung over the
    incoming page. Position anything layered over a page from offsets
    **relative to its host**, never viewport coordinates — inside a
    transformed ancestor the two stack and the overlay lands at double
    the slide offset. (The toolbox's tab, `.docs-nav-tab`, is placed from
    its row's offset within the tree: `ToolboxNav.jsx`. The thumbnail of
    a page that appears on hover, `PagePeek.jsx`, draws in a layer that
    is a sibling of the page's scroller and subtracts that layer's own
    rectangle from everything it measures.)

12. **The toolbox loads as ONE bundle.** `docsIndex.js` lazily imports a
    single `docs-pages.json` when a visitor enters `/toolbox`; after that
    `getPage` is synchronous. Splitting it per page puts a network round
    trip in front of every click and the whole toolbox visibly reloads;
    eager-importing it puts all 74 pages in the main chunk for every
    visitor on every route. `ToolboxPage` must also never unmount while that
    bundle loads — the nav, titles and neighbours come from the eager
    manifest, so only the article body waits. The bundle can also land
    between the first render and its effect — the page checks for that
    and redraws; without it the body stayed empty until the next click.

    The toolbox a visitor reads never changes under them, with one
    exception: **the editor's previews** — a browser tab, and a frame
    beside her editor (`SIDE_WINDOW`; it hides the toolbox's nav and shows
    stills). The Studio opens the site under a known window name
    (`previewChannel.js`); `main.jsx` sees the name and only then imports
    `draftPreview.js`, which is handed her
    working toolbox over a same-origin `BroadcastChannel` and passes it
    to `showDraft` in `docsIndex.js`. That is why `navSections`,
    `pageMeta`, `orderedSlugs` and `topology` are `let` exports (live
    bindings) and why anything that draws from them subscribes with
    `useSyncExternalStore(watchToolbox, toolboxVersion)`: **read them
    when you render, never copy them into a module-level constant**, and
    keep `draftPreview.js` behind its dynamic import. The toolbox itself
    is assembled by one pure function, `scripts/lib/assemble-toolbox.mjs`,
    for the build and for that tab alike — like `compile-docs.mjs` it
    must stay free of Node built-ins.

    The previews show the site's own words as she has them, too:
    `pages/draftContent.js` (loaded only there) merges the Studio's values
    into the content modules and bumps `lib/contentVersion.js`. So a
    component that draws `TAGLINE`, `FOOTER`, `WORDS`, `STORIES`, `MOBILE_PANELS`,
    the neoflix `PHONE_INTRO` and `sections` or the publications content **calls
    `useContentVersion()`** (a hook that memoises from them lists the
    version as a dependency), and reads them when it renders — the same
    rule as above. `TAGLINE` is an `export let` for this; keep it one.

13. **The Studio edits content modules by path — keep their shapes.**
    `studio/app/site/*` addresses values by name: `TAGLINE`, `FOOTER`, `WORDS`
    (RecordReflectRefine), `STORIES.<story>.{header,headlines,mainVideos}`,
    `MOBILE_PANELS[id=…|target=…]`, neoflix `PHONE_INTRO` / `sections[id=…]`, publications
    `PUBLICATIONS_INTRO.{heading,lede}` / `PUBLICATIONS_PAPERS.{heading,note}` / `PUBLICATIONS_PARTS` /
    `baseSections[id=…]` / `publicationRecords.<id>.<field>` /
    `publicationSlugs` / `publicationOrder` (the Studio adds a paper to these four as one: `studio/core/newPaper.js`; the last two orders are dragged there),
    `STORY[id=…]` / `QUESTIONS[id=…].cells[n]` (`travelling/places.js`; a scene's real footage is switched by its `clip.on`),
    `ROUTE_META`, `OG_IMAGE_ALT`. Homepage pairs are matched by identity:
    a laptop headline's `sectionTarget` ⟷ the phone panel's `target`, a
    story's header ⟷ panel `moment`/`next`. Renaming or restructuring any
    of these means updating `studio/app/site/` (and `homeModel.js`) in the
    same change — and the page's entry in `website/site.pages.js`, the one
    list of editable pages, their files and the values edited in them
    (sidebar, palette, preview, gate and Site health all read it; `edit`
    describes a page's fields, and the Studio draws the editor from it, as
    for /neoflix: give a new page that, not an editor) — and
    `PUT` in `pages/draftWords.js`, which puts them into the Studio's
    preview — and `SAY` in `studio/core/changeSummary.js`, which words
    each change in a change request (without an entry it is worded from
    the page's `edit`, or plainly) — then `npm run test:studio`. Edits go through
    `studio/core/jsfields.js`, which rewrites only the edited value's
    characters — never regenerate these files from an AST.
    The gate lets an editor change nothing else in them
    (`studio/core/onlyWords.js`): a value the Studio should edit has to be
    in the page's `names` in `site.pages.js`, and be plain data.

14. **The toolbox's structure is written down once, and nobody types a
    number.** `docs-content/SUMMARY.md` is one nested list: nesting is
    containment, `* Level: [In Action](…)` marks a level and
    `* Phase: [Record](…)` a phase of one. `pages/toolbox/topology.js`
    counts from where things stand — levels 1, 2, 3; chapters straight
    through the levels (Level 2 opens with chapter 5); pages 5.1, 5.2 —
    for the site's navigation, the article's heading, search,
    previous/next, and the Studio's page tree alike. So: **never put a
    number in a title, a heading or a link's text** ("Preparation and
    Consent", not "5. Preparation and Consent"; the Studio's Site health
    flags one), and never infer structure from a name — if the tree
    should say something new, give it a word, as `Level:` and `Phase:`
    are. A page's title in the tree and its `# Heading` are the same
    words (the Studio renames both together; a test compares them).
    This replaced GitBook's workarounds — a group plus a first page
    repeating its name, pages titled in capitals as dividers, numbers
    typed into titles — which had left 26 headings with stale numbers.
    **A page's address is its file path**
    (`in-action/record/preparation-and-consent/obtain-consent.md` →
    `/toolbox/in-action/record/preparation-and-consent/obtain-consent`),
    so the same goes for file and folder names: no numbers, and a page
    that fronts a folder is that folder's `README.md`. The Studio files a
    new page under the page it is made in. Addresses are public — on
    printed QR codes among other places — so **a file never moves
    without a row in `pages/toolbox/movedPages.js`** (old slug → new
    slug). The build turns that table into 301s, `resolveSlug` follows
    it inside the app, and the build fails on a redirect that points at
    nothing or sits on a live page. Rows are never removed (but for
    an address where a page lives again: the Studio lets a page that is made
    anew after it was deleted have its old one, `keptAddresses`), and every
    row points straight at today's address (retarget the older rows,
    and `legacySlugMap.js`, when a page moves again; a deleted page's rows
    lead to the page above it). The Studio does all of this
    (`studio/core/addresses.js`); by hand, do the same. Reordering in the
    tree renumbers a page but does not move its file: don't chase the
    tree with renames, move a file only when its address is wrong.
    **Files in `docs-content/pages/` are not the toolbox's**: they are the
    site's own pages, made in the Studio, at the top of the site
    (`pages/about-us.md` → `/about-us`), drawn by `pages/own/` and listed in
    `SUMMARY.md` under `## Site pages`. `menu: true` in one puts it in the
    bar (`useMenu`). Which address a page has is worked out in
    `pages/toolbox/address.js` alone: never write `/toolbox/${slug}`.
    A page of code or a folder of `public/` with a new first word goes in
    `ROUTE_META` or in `NEEDED` there, so nobody gives it to a page.
    The first such move (2026-12) retired GitBook's numbered paths
    (`level-2-in-action/5.-preparation-and-consent/5.1-obtain-consent`);
    all 66 are in the table.

## Verifying changes

- `bash build.sh` must pass (includes smoke checks). It compiles; it opens
  nothing. After a change to a component, `cd website && npm run check:pages`
  opens every page in a browser. CI does too.
- Touched `website/studio/`, a content module, or `docs-content/` parsing?
  `cd website && npm run test:studio` too.
- For visual changes, screenshot with Playwright against a static server on
  `dist/` at 1440×900 and 390×844 — mobile and desktop are different trees;
  check the one you touched (or both when the change is shared) — **and on a
  tablet**, portrait and landscape: `devices['iPad Mini']` (768×1024) and
  `devices['iPad Pro 11 landscape']`. Use the device presets, not a resized
  window: a touch screen 600–1400px wide gets its own mode
  (`lib/hooks/useTabletLayout.js`; the homepage's opening sizes itself by
  it), and below 900px the side columns stack (`/neoflix`'s contents,
  `/publications`' rail), so a portrait tablet is the narrowest the desktop
  tree is ever drawn.
- CI (`.github/workflows/build.yml`) runs the same build on every PR.
