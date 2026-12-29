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
