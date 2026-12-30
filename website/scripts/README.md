# app/scripts/

The four steps `build.sh` runs, in order. Each is plain Node — no bundler, no
framework — so any of them can be run on its own while debugging.

| Script | Does |
|---|---|
| `build-docs.mjs` | Turns the mirrored GitBook markdown in `docs-content/` into the Toolbox's compiled pages, and copies across **only the images and attachments a page actually links to** |
| `build-publications-zip.mjs` | Bundles the paper PDFs into the single archive the Publications page offers |
| `build-route-html.mjs` | Gives every route its own HTML file with the right title, description and link-preview tags, then writes the sitemap, `robots.txt`, `404.html` and the redirects for old URLs. Driven by `shared/routeMeta.js`. |
| `travelling-check.mjs` | Walks all 32 places of the travelling map at every depth, and the story (the way in and the closing station): nothing may overlap, and what comes up round a station, with a full pile of carried cards above it, must fit the window where the camera rests. The map is laid out by rules, so nobody sees every place by hand. |
| `travelling-memory.mjs` | What the film holds on to, slide after slide, in a phone's window: MB on the graphics card, things gone through at every frame, the page's own memory. In the build: it fails when that grows. (It was 3,000 MB after six slides, and the owner's phone gave up.) `--wander`: back, across and twice round (over a minute, not in the build); `--wide`, `--short`. |
| `travelling-corridors.mjs` | The walk through the corridors in the film, seen from the walker's own eyes: twenty minutes of it, and into a door every few seconds, measuring how much room is left between him and everyone he meets. Fails when he would walk into somebody. Two seconds. |
| `travelling-gestures.mjs` | One gesture is one step on the travelling map: runs its reading of the wheel (`travelling/gesture.js`) on recorded trackpads and mice (`wheel-recordings.json`), and on 1600 rows of three flicks made from them. `--all` lists the rows that go wrong. |
| `smoke-check.mjs` | Seven assertions against the finished build. Fails the deploy rather than shipping a site that compiled but is broken. |
| `travelling-sweep.mjs` | Not part of the build (it needs a browser): opens the built page at all 32 places and measures the words themselves: text over text, text cut off, hanging out of its card or lying under another, a headline word broken in two, and at 800 px wide anything outside the window. `node scripts/travelling-sweep.mjs` after a build; about half a minute. |
| `travelling-behind.mjs` | Not part of the build (it needs a browser and `dist/`): what the film does behind the words at every moment, per answer, and what touches the source note in the top bar. `--show out.png` draws each worst moment. |
| `travelling-preview.mjs` | Not part of the build: makes a folder of the travelling interface for the shared preview page, loaded as the site is. `node scripts/travelling-preview.mjs <folder>`; its last line lists the files to update the page with |
| `travelling-preview-walk.mjs` | Not part of the build: walks the whole visit in that packed file (the story, the fork, all eight questions, the fork again, the way out), with motion, and fails on whatever breaks on the way. Run it before the preview is updated: `node scripts/travelling-preview-walk.mjs <preview.html>`. |
| `travelling-slow.mjs` | Not part of the build (it needs a browser): stays on the page until it has let go of its shadows and lines, as on a slow machine or phone, walks the eight questions and fails on anything black in the picture. Four minutes. `node scripts/travelling-slow.mjs [390x780] [unit]` |
| `travelling-words.mjs` | Not part of the build (it needs a browser, and `dist/` on port 4179): the words on the way, at a quarter of the speed, every frame: cut off, over each other, or with the film behind them. `phone` or `wide`, `--only 0,3`, `--pictures <folder>`, `--prove`. Run it after any change to `captions.js` or `Words.jsx`. |
| `footage-look.mjs` | Not part of the build (it needs a browser, and `dist/` on port 4179): the footage of real people as a visitor sees it, with the words there, at any width and any moment of the shot. `--back`: coming from the other side |
| `travelling-leaves.mjs` | Not part of the build (it needs a browser): enters every scene of the film and leaves it again at several moments of the journey, both ways, without drawing; fails when that stops the film. Run it after any change to a scene or to `stage.js`. |
| `travelling-pages.mjs` | Not part of the build (it needs a browser, and `dist/` on port 4179): opens every page under the story in two windows, on a phone and on paper, looks something up, follows it, scrolls it and points at its drawings. `--only window,phone,paper,sections,pointing,colour,ends,into` for a part of it |
| `travelling-into.mjs` | Not part of the build (it needs a browser and `dist/`): from the film into a page and back, on a clock of its own: a strip of pictures and a table of where everything is at each moment. `node scripts/travelling-into.mjs <folder> --at desk --sizes 1185x880`; `--numbers` for the table only. One size at a time takes half a minute |
| `travelling-layout.mjs` | Not part of the build (as above): every section of every page in nine widths, with its own texts, far too short ones and far too long ones: nothing over, out of, cut off or squeezed. The film isn't there then, but its column is |
| `travelling-peeks.mjs` | Not part of the build (as above): the small previews one gets by pointing at a link (`travelling/peek/`): every link has one, in every place at its level, in the window, never over the link, gone when one leaves. `--pictures <folder>` |
| `travelling-paper.mjs` | Not part of the build (as above): measures how large every sheet can be printed and still stay on its paper, and writes that to `travelling/paper.js`. Run it when a sheet has changed, and build again |
| `build-sheets-word.mjs` | Makes a Word file of the sheets that are there to be changed (`dist/sheets/<id>.docx`) |
| `own-parts.mjs` | Counts what on the new pages still leans on the old toolbox (`wider/OWN-PARTS.md`) |

`build-route-html.mjs` must run *after* Vite, because it rewrites the HTML
Vite emits.

The smoke checks exist because each one encodes a mistake that actually
shipped — the share image every page pointed at was missing for months, and
nothing noticed. If you find a new class of silent breakage, add an assertion
here.

## Licence of the wheel recordings

`wheel-recordings.json` is taken from the tests of
[wheel-gestures](https://github.com/xiel/wheel-gestures) 2.3.0:

> MIT License
>
> Copyright (c) 2020 Felix Leupold
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.
