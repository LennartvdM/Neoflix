# app/scripts/

The steps `build.sh` runs, in order. Each is plain Node — no bundler, no
framework — so any of them can be run on its own while debugging.

| Script | Does |
|---|---|
| `fill-in.mjs` | Only on Netlify, and only in a new site that hasn't written down its address and repository: takes them from the host, for that build. |
| `build-docs.mjs` | Turns the GitBook-dialect markdown in `docs-content/` into the Toolbox's compiled pages, and copies across **only the images and attachments a page actually links to** |
| `build-publications-zip.mjs` | Bundles the paper PDFs into the single archive the Publications page offers |
| `build-route-html.mjs` | Gives every route its own HTML file with the right title, description and link-preview tags, then writes the sitemap, `robots.txt`, `404.html` and the redirects for old URLs. Driven by `shared/routeMeta.js`. |
| `smoke-check.mjs` | Nine assertions against the finished build. Fails the deploy rather than shipping a site that compiled but is broken. |
| `lib/compile-docs.mjs` | The GitBook-markdown compiler itself (`compilePage`), used by `build-docs.mjs` **and** by the Studio's previews, so the preview is the build. Pure: no filesystem access, safe in the browser. |
| `lib/assemble-toolbox.mjs` | Every file of `docs-content/` in, the whole toolbox out (`assembleToolbox`): the manifest and all compiled pages. `build-docs.mjs` reads the files, calls it and writes the result; the Studio calls it in the browser on every edit, for the preview tab, with a cache so only the changed page is compiled again. Pure, like the compiler. |
| `lib/camera-data.mjs` | Takes out of a picture or film what the camera wrote in it (place, time, device), without touching what you see. The Studio uses it when a file is added, `build-docs.mjs` for the copy on the site. Pure, like the compiler. |

Not part of the build:

| Script | Does |
|---|---|
| `open-check.mjs` | Opens every page of the finished build in a browser, as a laptop and as a phone, and fails on one that throws, shows the error page or stays empty. `npm run check:pages`; GitHub runs it on every pull request. |
| `bake-site-peeks.mjs` | Snapshots of Home, Neoflix and Publications for the Studio (`studio/app/assets/site-peeks/`): what the thumbnail of a site page shows until the live page has loaded behind it. Run by hand after a page's first screen changes visibly — `npm run bake:site-peeks -- --base http://localhost:5173` with the site running. Needs Playwright, which the site does not depend on. |
| `new-site.mjs` | Makes a new site in a new folder: the shared code and the files of `starter/`. `lib/site-files.mjs` says which files are shared. |
| `update.mjs` | In a site made that way: shows what is new in the shared code and, with `--take`, brings it in. What the site changed itself stays. Without a terminal, the site's workflow *Get the newest Studio* (`starter/.github/workflows/update.yml`) runs it. `lib/update-plan.mjs` decides per file, from the site's record `website/shared-code.json`. |
| `moving-out.mjs` | Goes through the steps of `MOVING-OUT.md` and says for each: done, not yet, or can't be checked from here. Only looks. `node website/scripts/moving-out.mjs`, or with `--offline`. |

`build-route-html.mjs` must run *after* Vite, because it rewrites the HTML
Vite emits.

The smoke checks exist because each one encodes a mistake that actually
shipped — the share image every page pointed at was missing for months, and
nothing noticed. If you find a new class of silent breakage, add an assertion
here.
