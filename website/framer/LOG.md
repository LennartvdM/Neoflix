# Log

Newest at the bottom. "Seen" is what was run here; "read" is what Framer's pages say (29 December 2026).

## 1 · What is possible, and the bridge (2026-12-29)

**The rules, read again.** "Your site must have been built with Framer in 2026 and be live on a custom domain." Nothing says a snapshot is taken, nothing says it isn't. Nothing on code components, custom code or AI. An entry can be edited; categories can be changed until entries close. A site can be a finalist in one category only. An account made in 2026 competes for Best Newcomer as well, by itself.

**Two ways in.**
- Seen: the Server API can be reached from here. `framer-api` 5.2.1 with a dummy key gets Framer's own refusal ("API key does not have access to this project"). The proxy's notes say WebSocket upgrades aren't supported; this one went through. Not seen: whether the proxy puts a saved key into it.
- Read: Framer has a connector for Claude (`mcp.framer.com/mcp`): create a project, edit the canvas, upload. For the design; the bulk (2 MB of code) goes by the Server API.
- The API makes code files, pages, collections, text styles and uploads; `publish` on the main branch goes straight to production when staging is off. So `push.mjs` doesn't have it at all.

**What Framer runs.** Seen: React 18.3.1 on framer.com itself; ours is 18 as well. Read: `window` belongs in `useEffect`; on the canvas `useIsStaticRenderer` is true; npm imports are "experimental" and large libraries "will likely not yield the expected results". So three.js is in our own bundle, and the engine gets React handed over instead of importing it.

**Read, on limits.** Free: 5 MB a file, 5 GB a month, no custom domain. Basic: $10 a month, 30 pages, 2 collections, 1,000 items, 50 GB. Pro: $30, 150 pages, 10 collections, static files. How large a file may be on Basic is not on the pricing page (others say 5 or 10 MB); our largest is 1.6 MB. How large a code file may be is nowhere; our largest is 0.9 MB. That is the first thing to try in the project.

**Analytics.** Read: Framer's own is built in, and uses no cookies and stores no IP address. The site's rule is no analytics without an explicit choice, so that is the owner's: see whether it can be off.

**Made.** `build.mjs`, `content.mjs`, `push.mjs`, `stand-in.mjs`, `look.mjs`, and the code components. Seen in the stand-in: all 22 pages render on a server; the story plays, walks on, and "Read more" goes to the page; a place of the film lives above a page; the drawings draw; no errors, and no footage asked for.

**Dead ends.**
- The body of a page as one rich text: then the drawings can't stand between the parts. Hence the second collection, Parts.
- The stylesheet came out four times over (one copy per door of the engine): 504 kB, now 171.
- An npm package or a file on neoflix.care for the engine: that makes something public, or touches the live site. Only if Framer refuses the code files.

**Not known until there is a project.** Whether Framer takes a code file of 0.9 MB, `import()` between code files, folders in their names, a `.webm` or `.woff2` as an upload, and a table in the CMS's rich text. The fallback for the first two: one file, or the engine at an address.

**Not good yet.** The pages have no layout in Framer. The film is cut off at the top in a low band. The contents (`/questions`) isn't there, though the story's button goes to it. A sheet can't be printed by itself. The branch this starts from is older than the story's newest work.

**For the owner.** Account, connector, plan, domain, key, rights.

## 2 · The newest version through the bridge, and the pages as they will look (2026-12-29)

**The newest version** (c4212c5) merged; `build.mjs` took it without a line changed: 31 code files, 2.1 MB. The bridge is repeatable.

**The pages.** Matched to the site's own: the film in a column on the right that stays, notes beside the answer, the four units as four cards. For that the units are four fields of Pages, not one text in Parts. The contents (`/questions`) is there: 21 pages with
their pictures, so the story's button leads somewhere. Seen in the stand-in: 23 pages, six looked at, no errors.

**The owner:** the extension in Chrome "can also do a lot". Seen: this session has no Chrome tools, no computer linked, and no Framer connector yet. So it is prompts to paste (`BROWSER.md`).
**The owner on rights:** it is all Veerle's or theirs (README.md, "Rights").

**Not good yet.** Nothing of this has been in Framer. "Look something up" and "What there is to use" aren't on the contents. Some drawings that are read along with (Walk) leave tall gaps in this column. A mail address is still in the engine's code, unseen.

**And then:** "The movie is public. And the old version of the site is public. But this is such a substantial rehaul that it's a new site for all intents and purposes." Checked: the three clips and the four units' mail addresses are on neoflix.care's toolbox now. So
both are in by default. The real footage is small and stays as light as on the site: 1.2 MB of video, only fetched when it is to be seen.

## 3 · In Framer (2026-12-29)

The owner connected Framer. The account is from 2024 or earlier, so Best Newcomer is out. A new, empty project, "Neoflix", in the workspace Expendables (free plan): `YN4ysVX42EL4GxTFdMRV`. Their other projects weren't touched.

**How it went in, without a key.** The connector gives an address to upload a file to (20 MB at most); a program that runs inside the project reads it with `fetch` and writes the code files and the CMS. So `code.json`, `images.json` and `content.json` in one go, and the videos and
letters one by one. `push.mjs` with a key does the same and is still the one command for later; it has never run against a real project.

**Settled, all seen in the project:**
- A code file of 0.9 MB: taken in three seconds. 32 code files, folders in their names and `import()` between them: no diagnostics. Whether they *run* there shows only on a published page.
- `.webm`, `.woff2`, `.mp4`: taken, served with `access-control-allow-origin: *`.
- Rich text from HTML: bold, links, lists, tables with a head, quotes. A numbered list that goes on from the one before (`start`) begins at 1 again.
- A link can't hold a query (`/?at=plan`). So "Back to the film" is Framer's own button, linked to `/`, with an override (`NeoflixBack.tsx`) that knows the place.

**There now:** home (the story), `/questions` (three CMS lists), `/questions/:page` (the template), at three widths; ten colour styles, nine text styles, link, table and quote styles; Pages (21) and Parts (126).

**Not seen yet:** any of it running. On the canvas code stands still, on purpose. That needs a publish to the project's own framer.app address: the owner's yes.

**Dead end:** `api.store` doesn't hold between programs; read ids back from the tree.
**To mend:** `push.mjs` has other fields than what stands in the project now (Shows text, Has figure, Sheet, Page slug): bring them together before it is used.

## 4 · It runs in Framer (2026-12-29)

The owner's yes: "Publish to framer.app". https://beloved-apartment-780989.framer.app

**First time:** pages, text and interface were there; the film fell back to the map, and Framer's optimiser failed. Cause: the largest file had been written first, as a test, before the small one it asks for existed. Framer then compiles that import as `!missing/./chunk….tsx`, says nothing
about it (no diagnostics), and everything built on it inherits it. **A file goes in after all it asks for**, as `push.mjs` does. Mended by writing it and all that depends on it again, in order.

**Second time:** the optimiser says ready. Seen on the live address: the film plays; walking on works; "Read more" goes to the page and "Back to the film" to that place of the film; before and next; drawings draw; tablet not looked at, phone fits its width; no errors in the browser; no cookies. The text is in the page as the server
sends it.

**Not good yet:** the drawings one reads along with leave large gaps; the film loads some four seconds on a machine without a graphics card; Framer's analytics script (`events.framer.com`) is on; the badge goes with a paid plan (read, not seen); the search and "What there is to use" are missing from the contents.

## 5 · The gaps, and what there is to use (2026-12-29)

**The gaps** beside the drawings one reads along with. `Walk.jsx` stands still as one panel, but measures and moves `.trv-pg__scroll`, the site's own scrolling page; in Framer the window scrolls, so it gave up and laid everything under each other. Now it gets a stand-in (`engine/page.js`): a real
element, out of sight, that answers for the window. The figures' source isn't touched. Then the panel was 300 px wide: `.trv` centres its content (`place-items`), and Chrome now heeds that for ordinary blocks as well.

**What there is to use** stands on the contents, in Framer's own frames, texts and links. By hand, out of `wider/content/tools.js`; the links lead to the page, not yet to the part of it.

**A newer version goes in by** `build.mjs`, `send.mjs`, one upload, and `in-framer.js`. It leaves alone what hasn't changed and clears away what nobody asks for.

**Plan:** advised Basic, monthly; Pro only for the finals. **Still missing:** looking something up; analytics on or off. New on the wider site's and the illustration's branches (7 and 9 commits): waits until the story's session has merged them.

## 6 · The domain (2026-12-29)

The owner bought Basic and asked for the domain. The first try was refused ("this site's plan doesn't include custom domains"); a little later, in a newly opened session, the limit read 50 GB and `api.domains.add("story.neoflix.care")` went through. Status: pending.

**The record, at Netlify DNS, by the owner:** CNAME, name `story`, value `sites.framer.app`. Nothing else at neoflix.care changes. The domain has no version yet: once the record is there, see whether it serves the site by itself or needs one more publish.

## 7 · Snags of Framer's own (2026-12-29)

The owner: don't carry along what the other sessions make, "it's going to burn a lot of tokens … hunt Framer-specific snags instead", and says when a sprint of theirs is ready. So this is still the site as of c4212c5. **When it comes in: code and CMS together.** A drawing is found by its position in
`more.js`, and the order of parts has changed since (the-first-look, what-changed); new code on the old CMS puts drawings with the wrong part. There is no program yet that brings the CMS up to date: that has to be made first.

**No drawing knew how narrow it was.** Their rules for little room ask a container (`part`, `leaf`) that the site's page is, and in Framer nothing was. Four pages were wider than a phone (to 492 px). Now the box of a drawing is that container (`NeoflixFrame`). All 24 addresses at 390: none wider.

**Each part has an address**: `/questions/a-session#a-session-04`. Framer can't give an anchor to what a CMS list repeats (`elementId` takes no variable), so the list has an override (`NeoflixParts`), which also holds the place while what is above it goes on loading.
"What there is to use" leads to the part itself (`NeoflixUse`, addresses made by `build.mjs` out of `tools.js`); six lines that were missing there are in. The film may ask for a part by its name, as it does in the newer version (`engine/anchors.js`; that way is only checked in a table, not walked).

**Also:** the site's icon instead of Framer's; a picture for sharing (`share.png`, out of the film; a page has its own); a 404 of our own. The badge went by itself with the paid plan. There are no numbered lists that go on from another, so that snag didn't exist.

**Seen live** (framer.app): five parts opened at their address, at three widths, and one by way of the contents, all within 10 px of where they should be; 21 pages, home, contents and 404 without errors at 390. At 810 and 1440 the round before these changes: nothing too wide, no errors.

**Open:**
- In the browser most pages get the description of the whole site; what the server sends is right, so search and sharing are too.
- Looking something up on the contents. The toolbox's clip. Safari, and a real phone.

## 8 · Live on story.neoflix.care (2026-12-29)

The owner added the record; it worked at once, certificate and all, without publishing again. Seen on that address, 19:31 UTC: the film plays; the contents and the pages at 1440 without errors (one of them, a-mistake, failed to connect in the browser and answers 200 when asked again); canonical, sitemap and sharing name the new address; no cookies.
**No badge, and no "Edit content" button** there: that one is only on framer.app. It has to stay live until the winners are announced (15 February 2027), so the plan has to run until then.

## 9 · The CMS goes along (2026-12-29)

`cms-in-framer.js`: brings Pages and Parts up to date by slug, in place, and says what it did. Tried dry against the project, with the version that is in it: nothing new, nothing gone, no field different, except that a page linked twice on end was counted differently on the two sides (evened out since, not run again; not yet run for real).
**The newer texts link to a part by its name** (`/questions/<page>#<name>`, 85 times, says the story's session). `placeOf` in `engine/anchors.js` turns that into its address here, in the CMS and in the code. Framer keeps such a link in a text (tried in the CMS, and taken away again).

**Waiting:** the story's session has merged everything (claude/vigilant-gates-7qrzzs, 62dd21e). It goes in when the owner says so. Whatever stills or videos are new in it have to be uploaded first; `in-framer.js` names them and stops.

## 10 · Looking something up (2026-12-29)

`NeoflixLookup` stands on the contents, under the introduction: the site's own search (`wider/find.js`), its own examples and its own dress; what it finds leads to that part here. Only its few lines of markup are written again (`engine/lookup.jsx`), because `Lookup` in `Page.jsx` isn't exported. Seen on story.neoflix.care at 1440 and 390: it finds, the link opens, no errors; all 24 addresses at 390 again: nothing too wide.

**Left:** the toolbox's clip; Safari and a real phone; the whole site's description in the browser (harmless). Apart from those: the sprint.

## 11 · The current build, whole (2026-12-30)

The owner: "The framer site lacks a ton of things that the current build has." Right: I had cut the site's own pages out of the interface and made plain ones in Framer in their place, so "Read more" left the film, and the column, the threads, "On this page", the dots, the moments, the clips, the sheets and the page-by-page turning were gone.
**Now `Page.jsx` is not swapped any more.** A page opens beside the film, which goes on, as on the site; its address is `/?read=<slug>`, the way `site.js` itself has it where it has no addresses. So a next sprint brings everything along by itself.
**Framer's own pages stay** at `/questions/<slug>`, out of the CMS, for links, for search and to edit; their button now is "Read this beside the film" and opens that same page there. Who walks in by the film doesn't meet them: say so honestly in the entry.
**Brought in:** claude/vigilant-gates-7qrzzs as of 57ce417b, code and CMS. The CMS program ran for real for the first time: 54 items changed, none new, none gone.
**On the way:** a pale picture is found by its file's name, which Framer changes (`paleOf`). `on-framer.json` keeps what is on Framer's servers by its contents: only what changed goes up. Sheets to write in stand in the code as data. On paper Framer's boxes cut a page off after one sheet: opened for print.
**Seen live:** opening a page out of the film, Back and Forward, a line of "What there is to use" landing on its part, column and dots, a phone, the way from a Framer page to the film; 24 addresses at 390 without errors. Printing whole seen in the stand-in.
**Left:** the plain pages lack the clips. Safari, a real phone.

## 12 · A sheet with everything on it, to come (2026-12-30)

The owner, to the story's session (passed on by it): "Framer probably wants to see one of those design pattern sheets that break down all the elements and allow them to be tweaked through it all like a control board … it demonstrates clear ontology, so let's give them that." The story's session makes the list of everything the look is made of, and the specimens; here come the styles by the same names, the controls by the same groups, and the page on the canvas.
**Tried on the canvas, and taken away:** a colour style given to a control reaches the component as `var(--token-…)` and works on as a CSS variable; controls in groups (`ControlType.Object`) work; two components side by side don't touch each other if the variables stand on their own root; a component does run its effects on the canvas. The controls of a new file are there only in a later program.

## 13 · What it is made of (2026-12-30)

**In the project: Design pages → "What it is made of".** The six groups of `travelling/look.js` in Framer's own frames, texts and swatches, and under them twelve living things out of the site (`NeoflixSpecimen`, one component with "Shows" and a control for everything, in the same groups). Made by `sheet-in-framer.js`, that can be run again:
a colour style that is there keeps its value, the page is made anew.
**The colours are the project's own colour styles**, by the names of the list (five were renamed, nine are new), and everything of ours hangs on them: the story on the home page, the scenes and drawings on Framer's pages, the twelve on the sheet. Tried: "Doctor" to magenta, the sheet went along at once; put back. What comes out as it is on the site
counts as nothing set (`engine/look.js`), so that the film keeps its opening video.
**Not one place for all:** type, space, corners and movement are controls on each thing by itself; only the colours are shared.
The assets are in folders: People, Colours, Text styles, Links tables quotes, Components, The engine.
**A sample needs some seconds** to load on the canvas; a picture of the sheet taken at once has empty places. A top frame on a design page doesn't grow by itself: its height is a number (6480).

**The site as of 6b53362 is in the project, not published**: the owner's yes first. New in it: a 22nd page ("about-neoflix"), four clips, the comic. Programs now go up as a file and are run from there (`send.mjs` with two addresses → `programs.json`): much shorter. The CMS made eleven items by itself.

**No other looks on show** (the owner, about a test picture in other colours: "I definitely don't like whatever this is"; passed on by the story's session): everything stands in our own look, no example variants on the canvas or in the entry's pictures. The two other corners went off the sheet.

## 14 · To neoflix.care itself (2026-12-31)

The owner: "Good let's push all this to the framer site, neoflix.care not story.neoflix.care." Done by the story's session.
**In and published:** the site of that day (nobody speaks but the lawyer; "So, a gopro"), code, CMS and the sheet: 15 fields brought up to date, three parts new, 27 pictures and the two opening videos new. Version `d38c96aa7`, on story.neoflix.care.
**The old addresses.** 210 links here led to neoflix.care, to papers and toolbox pages this project doesn't have. They now go to neoflixduplicate.netlify.app, Netlify's own address of the same site, that stays when the domain leaves it. Redirects aren't in the Basic plan, so a snippet
in the head of our 404 page sends an old address on (`moved.html`; in Framer: Custom Code, "Old addresses"). A visitor doesn't notice; a search engine sees a 404 there, so those pages lose their place in Google. With a plan that has redirects that would be solved.
**The styles stood in another order** than on the site: page.css after column.css, so "or scroll over it" lay across "Back to the film" and headings had other sizes. The order is a list in `build.mjs` now, and a stylesheet that isn't in it stops the build. Compared after that: 535 elements of a page, live and at home, not one difference.
**Seen live:** 22 pages at 1440 and 390 without errors, nothing too wide; 57 links to ourselves and the old site, none dead; old addresses arrive; no cookies.

**The domain: tried, and put back (31 December, 21:28 to 21:39 UTC).** A site in Framer can have one domain of its own, so story.neoflix.care went off first (`api.domains.remove`: the owner confirms it in Framer). `api.domains.add('neoflix.care')` was then refused: the owner's old project
"Working Sidebar (copy)" (sCU31jMoGdYfxt7Pm8TT) holds www.neoflix.care, status pending, serving nothing. The owner: "If the DNS doesn't update in the next hour the site isn't technically hosted in 2026." So story.neoflix.care is back, ready at once, its record at Netlify had stayed.
**The order, whenever it is done:** the old project has let go of www.neoflix.care (done by the owner, the same evening, and read back); then change the domain here. Then at Netlify, by the owner: take neoflix.care off the project (Domain management), and in the DNS zone put Framer's records where the
NETLIFY ones are. The zone itself has to stay, and in it the two MX records of ImprovMX: they are info@neoflix.care. In between, the new site has no address of its own: not on an evening that counts. For the Awards story.neoflix.care is enough ("live on a custom domain", at the top of this log).

**Live on neoflix.care (31 December, 21:51 UTC; the owner wanted it there before the year was out).** The order that worked: Netlify first, Framer last. The Chrome extension took neoflix.care and www off the project neoflixduplicate (the NETLIFY records went with that by themselves) and added
A `@` 31.43.160.6, A `@` 31.43.161.6, CNAME `www` sites.framer.app; the MX, SPF, docs and story records stayed. The new records were seen by the world within minutes. Then the owner confirmed the removal of story.neoflix.care, `api.domains.add('neoflix.care')` was ready at once, certificate and all, www leads on to it.
Published once more (`cb03e3356`), because canonical, sitemap and sharing named the story address. Seen there: 22 pages at 1440 and 390, nothing wrong; 57 links, none dead; three old addresses arrive at the old site; no cookies.
story.neoflix.care no longer answers (one domain per site); links to it that were given out are dead. The old site names www.neoflix.care as its own address to search engines.

## 15 · The same with Framer's own tools: a sample (2026-12-31)

The owner: "Build the sample." The third slide and "Does it work?" stand in a project of their own (5A7kBxJVHcNKujM1T6Ms), without a line of code in it, next to the real ones hardly to be told apart as still pictures. What became what, what got flatter and what wasn't tried: `native/README.md`. The live project wasn't touched. Published the same evening, with the owner's yes: https://make-teams-742068.framer.app. Seeing it move brought up what still pictures hadn't: words over a head on a tablet, pause on a phone that led to the desktop's state, a scrollytell not in line at 1920, and no title of its own. All four are right now.
**Learnt about `exec`:** absolute places are in px, with `centerAnchorX/Y` in percent; a new rich text begins with an empty paragraph (`v:<id>:n0`, take it out); an SVG without `intrinsicWidth/Height` is stretched from a square; an alias is good for one program only; `tree.serialize` has to be awaited.

## 16 · "How this site is made" (2026-12-31)

The owner: "Make that page." A 23rd page, live since `971388616`. It came in by the ordinary way (code, cms, sheet, publish). What it brought up: a page without a source showed "Where this is from" with nothing under it (the FAQ had that too): the notes are now only visible when Sources is set (`visible: {from, transforms: [{name: 'isSet'}]}`), and `content.mjs` sends nothing where there is nothing. A figure in half a page here is about 27em wide, so a rule for phones has to stay under that. Neither neoflix.care nor a framer.app address refuses to be shown in a frame.

## 17 · The lawyer slide from parts (2026-12-31)

The owner: "Rebuild the lawyer slide". What it is: `native/README.md`, the second half. On neoflix.care it is the third picture on "How this site is made" (live version `84941b7ec`, 144 parts).
**The film engine got a door for this** (`engine/scene.jsx`): `story`, `points`, `calls`, `plays`, `tells`. Left alone they change nothing for the live site.
**Learnt about Framer:** a state inherits from the primary one only, so what is changed in "Tablet" has to be changed in "Tablet, lawyer" and "Tablet, paused" as well. A new frame is white until `fill: null`. A list of texts goes in as `[{ value: 'text' }]`. `createComponentFromFrame` makes a component of layers, and what set a state in there comes out as an event by itself. A width of `1fr` only works in a stack. An upload address is good for a few minutes: ask for it after the build, not before.

## 18 · Quotes that look like quotes, live (2027-01-01)

**The owner:** "Put quotes live". Live version `b22627212`. 16 code files new, 8 changed, 15 gone; in the CMS only the text of the eleven passages (seen in a dry run first: in the program of `programs.json`, `const dry = true`). The player for the session film went along, and is not to be seen as long as
`SESSION_FILE` is `null`: links to the film go to Vimeo. Seen on neoflix.care: the quotes on a full page, on a phone and on one of Framer's plain pages; no errors; `live.mjs` good.
Once, `programs.json` came back empty from Framer's own address, right after it had been read: ask for its text first, and look at the length.

**Seen while looking, and older than this release** (since 30 December): on the plain pages between about 810 and 1200 wide, where the film is a wide band, the still stayed behind the living film, and everybody was there twice. `NeoflixScene` never took it away; in the column they stand in nearly the same place. Now it
fades once the film is there (`.nfx-before`, `NeoflixFrame.tsx`). Seen in the stand-in, and on the live pages with the rule put in by hand at 820, 1000 and 1185 wide. The stand-in doesn't have Framer's breakpoints, so look at a real page at those widths after a release.
**Live** the same day, at the owner's word: version `059ab5ddb`. Seen on neoflix.care at 384, 820, 1185 and 1440 wide: everybody once, no errors; `live.mjs` good.

## 19 · What a picture says of itself, live (2027-01-01)

**The owner:** "Put it on neoflix.care", and while it went up: "'in picture' is redundant and it needs to be more subtle". Live version `336f96d88` (before it, in the same hour, `4e92ea021` and `80cfc8f0b`). Only code: nothing in the CMS changed (seen in a dry run). On Framer's own pages a drawing is a component by itself, that Framer cuts off
at its edges: there the words lie on the page (`engine/figure.jsx`, `.nfx-tells`). The button for the Tab key is only on the full pages. An upload address from Framer is good for some minutes only, and `programs.json` can be empty right after it went up: ask again.

## 20 · The film of our own, its buttons and the glass cards, live (2027-01-01)

**The owner:** "Put it on neoflix.care". Live version `cdf06b09b` (before it, in the same hour, `b884fac72`). In the CMS one text: the line in the FAQ about where the film plays. Three new pictures went up (`videos/session/{sheet,asks,form}.webp`), stills from the finished film, with the teal.
**Files in a ring can't go in.** A drawing could hold the film, the film the peeks, and the peeks that drawing: `in-framer.js` takes a file in after all it asks for, and went round until it fell over ("Maximum call stack size exceeded"; nothing had been changed). The story hands the peeks to the film now (`Reel peeks={…}`), and
`send.mjs` says so before anything goes up.
**A card can hang inside the page's own scroller** (the one of the film does). A scrollytell in it took itself for one on the page, laid itself out and stood on a pale sheet. In a peek it stands still now, wherever that hangs (`Walk.jsx`, `pageOf`; `along.jsx`).
Seen on neoflix.care: the film from film.neoflix.care in place, a button with its card, the press that goes to the section, the FAQ's line, four widths, no errors; `live.mjs` good. On Framer's own pages a link to the film still opens it at Vimeo: there is no player there. Not seen: Safari, an iPhone, a real phone.

## 21 · A page for every source, our own film everywhere, and a check of every link (2027-01-02)

**The owner:** "Let's publish this, then check the published site for broken links, old links, or links that still link to either the old site or vimeo or other detritus". Two releases: `33cac5204`, and after the check `382ce1714`.

**Went up:** seven new pages (the six papers and the advice from Leiden; 30 in the CMS, 197 parts), four papers as PDF, the clip with the thumbs-up, and all that the preview had since 1 January. The contents in Framer says "Record, reflect, refine" with its three steps and has a fourth list, "Where it comes from".
The custom code "Old addresses" is the new one (`moved.mjs`): an old address goes to its page here. **Held back:** the new wording of the chapter about a mistake (`held.patch`, README).
**A link to the film** is our own page now, `/?read=a-session&film=<second>`, also on Framer's own pages.
**A part whose drawing says it all** hid its opening line (`gist`) with its text; the drawing's component says that line now.

**Found by the check** (`links.mjs`, new; run it after every release): no link to the site from before, GitBook or Vimeo. But on the full pages 153 links to a part, and those to the sheets, only worked with a click: opened in a new tab they came to a page without that part, or to none at all. They have the address of the full page now
(`linkTo`, `sheetAddress` in `travelling/site.js`). The units' sheets and two notes in the panel still named the old toolbox; gone, and `own-parts.mjs` knows the words.
**Can't be done here:** an old address that ends in `.pdf` gets Framer's bare "Not found", before any code of ours. And `docs.neoflix.care` is still the old GitBook: nothing here leads to it, but it's on the same domain (DNS, the owner's).
**Small, for next time:** in a narrow table on a plain page "Confidentiality" breaks in the middle (1185 wide, "The review of the literature").

## 22 · The story by itself, the logo in its corner, plainer headings (2027-01-02)

**The owner:** "Put it on neoflix.care". Release `106a4eea7`, up to commit `86e933c`. Held back as before: the chapter about a mistake (`held.patch`).

**Went up:** the button that plays the story and runs it back (`travelling/autoplay.js`), the logo's place, and the headings without clipped tails (24 parts with another name or text).
**Typed in Framer itself**, so not in any file of ours and changed there by hand: the links under "What there is to use" on the contents (their source is `wider/content/tools.js`) and the headings of the chapter's own page. Five of them still had the old wording. Whoever renames a tool changes it in both places.
**Checked live:** `live.mjs` and `links.mjs` all good (63 pages, 2187 links within the site); play, rewind and beginning again work on neoflix.care.

## 23 · The rewind in 3D, and a button for each thing (2027-01-02)

**The owner:** "Put it on neoflix.care". Release `a1c4a74c4`, `EXPLORATION.md` round 517. Only code: no text in the CMS, no look, nothing typed in Framer. Held back as before: the chapter about a mistake (`held.patch`). Not in it either: the new contents page on the branch `claude/neoflix-integrated`, which the owner has not released.
**Checked live:** `live.mjs` and `links.mjs` all good (63 pages, 2187 links within the site); from the four units the logo runs it back and it begins again; Autoplay on, and off with Space; "Skip to the end" leads to the four units; the logo opens the contents at the start; the labels at the wall of questions fit.
`publishing.status()` names no changes when only code files changed: that is not a sign that there is nothing to publish.
