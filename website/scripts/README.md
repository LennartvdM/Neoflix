# app/scripts/

The four steps `build.sh` runs, in order. Each is plain Node — no bundler, no
framework — so any of them can be run on its own while debugging.

| Script | Does |
|---|---|
| `build-docs.mjs` | Turns the mirrored GitBook markdown in `docs-content/` into the Toolbox's compiled pages, and copies across **only the images and attachments a page actually links to** |
| `build-publications-zip.mjs` | Bundles the paper PDFs into the single archive the Publications page offers |
| `build-route-html.mjs` | Gives every route its own HTML file with the right title, description and link-preview tags, then writes the sitemap, `robots.txt`, `404.html` and the redirects for old URLs. Driven by `shared/routeMeta.js`. |
| `travelling-check.mjs` | Walks all 32 places of the travelling map at every depth, and the story (the way in and the closing station): nothing may overlap, and what comes up round a station, with a full pile of carried cards above it, must fit the window where the camera rests. The map is laid out by rules, so nobody sees every place by hand. |
| `smoke-check.mjs` | Seven assertions against the finished build. Fails the deploy rather than shipping a site that compiled but is broken. |
| `travelling-sweep.mjs` | Not part of the build (it needs a browser): opens the built page at all 32 places and measures the words themselves: text over text, text cut off, hanging out of its card or lying under another, a headline word broken in two, and at 800 px wide anything outside the window. `node scripts/travelling-sweep.mjs` after a build; about half a minute. |
| `travelling-preview.mjs` | Not part of the build: packs the travelling interface into one HTML file for the shared preview page. `node scripts/travelling-preview.mjs <out.html>` |

`build-route-html.mjs` must run *after* Vite, because it rewrites the HTML
Vite emits.

The smoke checks exist because each one encodes a mistake that actually
shipped — the share image every page pointed at was missing for months, and
nothing noticed. If you find a new class of silent breakage, add an assertion
here.
