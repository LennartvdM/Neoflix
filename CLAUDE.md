# CLAUDE.md — working on neoflix.care

This repo is maintained conversationally ("AI as CMS"): the owner describes a
change, you find the right file and make it. This file is the map and the
rulebook. `CONTENT.md` is the content lookup table; `INVENTORY.md` counts all the
material (films, papers, toolbox, site prose, structure) as of 2026-11; `README.md` covers build
and deploy. A full architecture/performance audit lives in `AUDIT.md`
(2026-08; its Phase 0–2 findings are implemented).

## Commands

```bash
cd website && npm run dev     # dev server (builds docs first)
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
  for the per-page table. Toolbox content → `docs-content/` markdown (but see the mirror rule).
- **The composition** → `website/composition/` (read its README). **The
  homepage and every record's address are one atlas of pages in two
  directions** (2026-11, the owner's direction): down is the story (the
  tour's stops, `composition/tour.js`), right is depth (what a page rests
  on: a film's papers and practice, a step's chapters, a chapter's
  pages), left is back out (`composition/atlas.js`). One gesture is one
  page, and pages slide in whole (pagination, "to break up the prezi
  feel"). The sidebar (`composition/Sidebar.jsx`) is the reader's anchor:
  the story as an outline that branches as you go deeper and folds as you
  come back, without ever being the whole index. What a page shows is the
  ontology (`composition/ontology.js`): what the reader needs, biggest;
  at most three things they could want, small, each with its reason;
  a few neighbours percolating out of the subject's edges (small, quiet,
  a click away); nothing else. The graph is visible: each want is tied to the page's
  subject by a drawn edge, a followed link opens with the edge you came in
  on, and "Map" shows the whole library as one graph on demand
  (`composition/LibraryMap.jsx`). A film is either feathered (the
  moment: it dissolves into a dark card or the page, the words on it) or
  demarcated (the record: a hard frame you can open), and overlap means
  something: over = part of it, under = what it rests on (the evidence,
  tucked beneath), separate = elsewhere; see the README.
  The look is adopted from the owner's Talent naar de Top
  deck (Vragenlijst-Executive-Search) for now: Space Grotesk + Inter,
  indigo inks, white cards, the frosted sidebar. It renders outside the navbar and
  `RouteSlider` (`App.jsx`, `SPACE_ROUTES`). `website/space/` (the
  zoomable plane before it) and the old homepage (`pages/home/`) are kept
  in the tree, unrouted; their rules below apply only if they return.
  This is a playground: early rules in this file that protect the old
  pages are not reasons to hold it back.
- **The ontology** (draft, 2026-11) → `website/system/content/ontology.js`,
  explained in `website/composition/ONTOLOGY.md`: what the material is
  made of below films/papers/toolbox pages (claims, findings, concepts
  with explainer-animation slots, practices, roles, units), with typed
  links; system-check fails on a broken one. No warm colours anywhere
  (the owner: warm is a deviation from sterility), except in footage: the real clips, and since 2026-12-28 as an
  experiment what is on a recording (`website/travelling/film/FOOTAGE.md`).
- **The papers as readings** → `website/system/content/readings/` (read
  its README). The four open-licence papers are there **verbatim** (her
  PhD work: never edit the passages; our notes are a separate layer),
  the two publisher-licence papers as notes in our own words. Check with
  `python3 website/scripts/verify-reading.py website/system/content/readings/*.json`.
- **The library** → `website/system/` (read its README). Every toolbox
  page, paper and film is a record, assembled from modules by rules in
  `system/modules/plans.js`; films, papers and guidance are linked once,
  in `system/content/films.js`; paths in `system/content/paths.js`. The
  space draws its records; `/pack` is still its own page. `scripts/system-check.mjs` (in `build.sh`) fails
  the build when a link, path, address or layout breaks. Over
  `/neoflix` the library is present as a layer that grows with the
  reader's "ripeness" (`system/ripeness.js`, `system/ui/LibraryLayer.jsx`)
  — mounted in `App.jsx` outside the page slide, like the navbar.
- **A package for a Claude chat session** → `chat-package/`
  (`bash chat-package/build.sh <out>` after `bash build.sh`): the material
  as JSON computed by the site's own modules, images as data URIs, a
  single-file starter artifact, screenshots, the code minus large media,
  and `START-HERE.md` / `DIRECTION.md` (the owner's own words). Rebuild
  it when the design or the material moves on.
- **The travelling interface** → `website/travelling/` (read its README),
  at `/travelling`. Four units' answers to the same questions as a
  network: each question a hub with its answers clustered round it,
  hubs along the story's spine, threads per unit, cross-links where two
  questions rest on the same source. There is no intro: the visit opens
  on a station, and the story (why, said to the one who is good at the
  work) is the first fourteen stations of the path, on a track that leads to
  **the fork** (a wall of nine little rooms: the eight questions in any order, and a way to
  begin; `film/scenes/fork.js`); from a question on to the ones not asked yet, and back to it; the control panel and the route arrive there, with
  what they control. Moving is a camera hop (out, over, in; one gesture,
  one station), staying goes deeper. From the fork a closing station hands it over and goes on to the
  page "How do we start?" under the film (`/questions/how-to-begin`), and from there page by page to the contents. **The slide is a film, and the words stand in it** (the owner,
  2026-12-22; there are no cards: `travelling/captions.js` says per place
  where picture and words are): one abstract 3D cartoon (`travelling/film/`, three.js, read
  its `DIRECTION.md`) that goes on through every step, in one spot, with
  the map out of sight behind it. You travel through one long
  building (`film/building.js`): a corridor that opens at every place,
  another unit is another floor, and it is as long as the journey needs
  ("magical distances", the owner);
  stepping back ("All four") shows that building in cross-section, all 32
  answers (`CrossSection.jsx`); the drawn map is there only without a film. A step takes as long as
  the film's journey, and the words come with the arrival ("in-flight
  entertainment", the owner); the ones you leave go out of sight with
  their room. Open-ended rounds are logged in `travelling/EXPLORATION.md`.
  Only a browser without WebGL still gets the map with its cards and pile.
  The map is laid out by rules;
  `scripts/travelling-check.mjs` (in `build.sh`) fails the build when
  things on it overlap or fall outside the window. Ported from the owner's prototype (2026-11); the newest
  interface logic, and where the new site continues from. Its answers
  are paraphrased by Claude in each unit's own voice ("we"), not the researcher's wording, and it says so.
- **One site, out of the story** → `website/ONE-SITE.md` (the owner, 2026-12-27: "the entire site … flow out of this
  story, not as this journey … the same story … finally it merges seamlessly into the toolbox but we may need a new toolbox
  as well"). Every place of the story has a page under it at `/questions/<slug>` (`travelling/Page.jsx`, the order in
  `travelling/site.js`): beside the text there is one column, on every page: the film at its top, always in the window, and under it where else on the site it is
  about what one is reading (`travelling/Column.jsx`, `threads.js`, `THREADS.md`; the owner, 2026-12-28: "dynamic context sensitive interfaces"). It goes along with the text; a hospital or a subject can be followed from page to page.
  The column is never louder than the text (the owner, 2026-12-29): washed at rest, half its colour with the pointer over it, all of it for what one points at (`--lit`, `column.css`); the film keeps its colours, its warm footage doesn't.
  What is on film is then painted in the site's own colours, not washed (`colours` in `film/footage.js`, `wider/figures/filmed.js`), and has its real ones when pointed at. A phone has the film above the text. The text scrolls by itself; a new section is caught where it begins; what that goes ahead by is a loan the rest of the same turn of the hand pays back, so somebody calm ends on it and somebody in a hurry is never held up (`travelling/sections.js`); an illustration one points at takes a step forward, by one rule for all (`travelling/forward.js`); the wheel over the film walks on in the story and the text goes along at once. What is on the page is one line in the bar. What is to use
  stands on the page (a sheet to print shows its beginning and opens there). What a page says is `wider/content/places.js`; its substance (tables, steps, numbers with their source,
  passages, real clips, small living drawings) is `wider/content/more.js`, one name per part. **The new toolbox is the
  contents** (`/questions`): every chapter once, in the order record, reflect, refine, with its answer in a sentence (`wider/content/in-short.js`; a new page needs its line), and doodles in the margin (`wider/figures/doodles.jsx`: no frames, nothing to click, never over the text); every page leads back there by the words over its name, a field to look something up (`wider/find.js`), the story in pictures
  (`scripts/travelling-stills.mjs`), and what there is to use by the moment one needs it (`wider/content/tools.js`); both lead
  straight to a part of a page. A long page lists its parts ("On this page"), every page prints as a document, and the old
  toolbox's pages lead on to their new page (`wider/OLD-TOOLBOX.md` says where each went and what still waits for the owner).
  On a page the film's short unit answers open the unit's text; they are headlines only in the film.
  **How a section is laid out is decided once** (`travelling/layout.css`, `travelling/SECTIONS.md`; the owner, 2026-12-28, with a CMS in mind): by the room its own frame has, never by the window;
  `scripts/travelling-layout.mjs` tries every page in nine widths with short and long texts.
  `scripts/travelling-pages.mjs` opens every page in two windows and on paper, looks something up and follows it (it needs
  `dist/` served; it is not in `build.sh`).
- **The second layer** → `website/wider/` (read `SHAPE.md`, then `LOG.md`): behind a
  question of the story, a page like a comic, with the same characters in small acts.
  The first is `/questions/what-changed`.
- **The pages the sources lead to** → `website/wider/content/sources.js` (read `wider/SOURCE-PAGES.md`; the owner, 2027-01-01): a page for each paper and one for the advice from Leiden. Nothing leads to the old site any more, and no words speak of it: `scripts/own-parts.mjs` fails the build on both.
- **The look** → `website/travelling/look.js` (2026-12-30): the 25 things one can choose and the 51 colours that follow, each with a name. Pages, drawings and the film's people listen to it: say `var(--c-doctor)`, never the number;
  `look.css` is written from it (`scripts/travelling-look.mjs`, in `build.sh`). The pattern sheet with a control for each is at `/travelling/?look` (`Board.jsx`), and Framer has the same list.
- **The session film** → `website/travelling/reel/` (read its README; the owner, 2027-01-01): a player of our own, so quotes play in place, the film knows the pages and the pages the film
  (fifteen chapters, `moments.js`; small buttons in the picture to what one reads about it, `signs.js`). It is at `SESSION_FILE` (`system/content/films.js`; Bunny), with the teal and titles in the picture and our subtitles over it. **The clean footage never goes online, nor stills from it, until the owner has cleared it.** `scripts/film-web.mjs` makes the files from a finished film.
- **The logo** → `website/travelling/Logo.jsx`: the owner's own, and its movement too. One on a screen, in the corner; it opens the contents (there is no other button for that), and its movement is hardly there. Never more of it (the owner, 2027-01-02: "it's not about branding, it's just a very cool logo").
- **The story by itself** → `website/travelling/autoplay.js` (the owner, 2027-01-02, for stands and conferences): one button plays it and runs it back (`Rewind.jsx`); a scene that gets longer needs its seconds in `STAYS`. `scripts/travelling-autoplay.mjs` checks it.
- **Peeks** → `website/travelling/peek/` (read its README): what one sees of a page, a section, a sheet or a paper by pointing at a link to it. How much is decided by two short lists
  (`levels.js`: where the link stands, what it points at; the lower counts), never per link; a new section has one by itself.
- **What a picture says of itself** → `website/travelling/tells/` (read its README; the owner, 2027-01-01): point at a picture and its alt text comes beside it, the same words a screen reader gets; one text, in `wider/figures/alt.js`.
  A new drawing needs its sentence there (a scrollytell one per stop). `scripts/travelling-tells.mjs` (needs `dist/` served) opens every page and counts.
- **Our own parts** → `website/wider/OWN-PARTS.md`: what the old toolbox was used for, and where the new site does that itself; `scripts/own-parts.mjs` (in `build.sh`)
  counts what still leans on it. A sheet's size on paper is measured (`scripts/travelling-paper.mjs`, needs `dist/` served, then build again), and its Word file is made by the build.
- **The site in Framer** → `website/framer/` (2026-12-29, for the Framer Awards; since 2026-12-31 it is neoflix.care itself): a bridge that takes this site as it is; never a fork. The site from before stays on Netlify, from `main`, at neoflixduplicate.netlify.app; since 2027-01-02 nothing here links to it. A new stylesheet needs its place in `STYLES` (`build.mjs`). After every release: `node framer/live.mjs` and `node framer/links.mjs` (every link on the live site). What the owner has on hold is kept as it is live by `framer/held.patch`. `framer/native/` is a sample of two pages with Framer's own tools and no code, in a project apart (its README).
- **Illustration for those pages** → `website/wider/figures/` (read `BRIEF.md`, then `LOG.md`): charts, flows, diagrams and small
  drawings that take the place of reading, with a session of its own since 2026-12-28.
- **Two surfaces** → each of Home/Neoflix/Publications renders a
  desktop tree or a mobile tree (`< 600px`) — separate lazy chunks.
  **`/travelling` is the exception (the owner, 2026-12-23, who looks at it on a
  Galaxy A25): there a phone gets the film and the story too (`.pocket`),
  and `travelling-sweep.mjs phone` checks it. It has its own words and pace
  there (`travelling/phone.js`; the owner, 2026-12-29: "it needs more space
  and beats, spacing it out"): one thought at a time, a swipe for the next.
  The story's lines are the owner's own (2026-12-30, `travelling/SIXTEEN-SLIDES.md`, word for word; the build holds `places.js` against it): dark says it, blue finishes the thought; every slide works alone.
  A phone has the same lines, from the same list, one at a time; a page that
  stands in `travelling/phone-pages.js` has its own words there too, held against the page by the build.** For the rest:
  **Mobile is out of scope for design work (owner's decision, 2026-11).**
  The phone trees stay as they are; new work is designed for desktop only
  and isn't adapted, checked or screenshotted for phones. Only keep phones
  from breaking outright (no crash, nothing unreachable).
- **Motion system** → `RouteSlider` (page slide), `BackdropProvider`
  (persistent video backdrop), `ScrollSnap` + `SectionManager` +
  `ScrollSection` (desktop home), `TransitionContext` (shared direction
  state). It is deliberate and documented in-file; read before changing.
- **SEO surface** → `shared/routeMeta.js`, consumed by BOTH
  `hooks/useDocumentMeta.js` (runtime) and `scripts/build-route-html.mjs`
  (build). It must stay **Node-safe**: no `import.meta.env`, no Vite-only
  imports. Same constraint for `pages/publications/records.js`.

## Hard rules

1. **`docs-content/` is a mirror.** A GitHub Action in
   `LennartvdM/NFLX-nieuwe-structuur` overwrites it from GitBook. Edits made
   here can be silently reverted by the next mirror push. Edit docs in
   GitBook, or retire the chain first (decision documented in AUDIT.md §7.1).
2. **`generated/` and `public/docs-assets/` are build output.** Never
   hand-edit; never commit files into them. Hand-placed images belong in
   `public/previews/` or another tracked directory.
3. **Copy changes on the homepage must hit BOTH surfaces.** Desktop
   headlines: `pages/home/story/story.data.js`.
   Phone panels (same sentences, different shape):
   `pages/home/HomePhone.jsx` (`MOBILE_PANELS`). The files
   carry warning comments. `/neoflix` and `/publications` share section
   data between surfaces, but their phone files have their own hero
   strings near the top.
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

8. **No cookies, no analytics without an explicit cookieless choice** —
   the site's privacy posture is "no banner needed" and it should stay so.
9. **Netlify config**: there is intentionally NO `/* → /index.html`
   rewrite. Every route is a physical file; unknown paths must 404 via
   `404.html`. New routes need an entry in `routeMeta.js` (that alone makes
   the build emit the HTML and sitemap entry).
10. **Docs typography must not reach into the world map.** The map under
    `framer-map/` is compiled Framer code that injects its own `<style>`
    at runtime, and its rules (`h2.framer-text`) tie on specificity with
    `docs.css`'s (`.docs-body h2`). Whichever the browser injected last
    wins, so the map's appearance depended on how the visitor arrived —
    deep-link the toolbox and Framer won, arrive via the home slide (which
    mounts the same map) and the docs headings hijacked the map's labels.
    `index.css` now restates the component's own declarations, scoped
    to `.worldmap-mount`, one notch more specific than either sheet.
    **Any new bare-element rule under `.docs-body` (`p`, `a`, `ul`, `li`,
    `img`…) can re-open this**: check it doesn't also match Framer markup,
    and extend that block rather than raising `.docs-body`'s specificity.
    Never edit the `framer-map/` chunks — patch from `index.css`.

11. **Page-level overlays portal into the route slide, not `document.body`.**
    `RouteSlider`'s animated wrapper carries `data-route-slide` for this.
    The docs sidebar's active-row tab is portal'd out of the sidebar to
    escape its stacking context; parked on `<body>` it ignored the page
    transition and hung over the incoming page after the sidebar had slid
    away. Anchored in the wrapper it rides the same transform and is
    clipped with the page. Position such overlays from offsets **relative
    to the host**, never viewport coordinates — inside a transformed
    ancestor the two stack and the overlay lands at double the slide
    offset.

12. **The toolbox loads as ONE bundle.** `docsIndex.js` lazily imports a
    single `docs-pages.json` when a visitor enters `/toolbox`; after that
    `getPage` is synchronous. Splitting it per page puts a network round
    trip in front of every click and the whole toolbox visibly reloads;
    eager-importing it puts all 74 pages in the main chunk for every
    visitor on every route. A toolbox record must also never wait for that
    bundle to render — its header, local graph and modules come from the
    eager manifest, so only the text module's body waits
    (`system/modules/index.jsx`, Text).

## Verifying changes

- `bash build.sh` must pass (includes smoke checks).
- For visual changes, screenshot with Playwright against a static server on
  `dist/` at 1440×900. (Phones are out of scope — see "Two surfaces".)
- CI (`.github/workflows/build.yml`) runs the same build on every PR.
