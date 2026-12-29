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
