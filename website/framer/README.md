# website/framer/ — the site in Framer

For the Framer Awards 2026 (the owner, 2026-12-29). Since 2026-12-31 this is neoflix.care itself (the owner: "push all this to the framer site, neoflix.care not story.neoflix.care"); this is the bridge to the project in Framer. The site from before (papers, PDFs, the old toolbox) stays whole on Netlify's own address, neoflixduplicate.netlify.app. Nothing here links to it any more (`scripts/own-parts.mjs` holds to that), and `moved.html` sends its old addresses to their page here; only its loose pictures and files still come from there. So `main` must go on being built there. The log: `LOG.md`.

```bash
cd website
node framer/build.mjs                    # everything Framer needs → framer/out/ (not in git)
node framer/stand-in.mjs                 # Framer's part played by us: server render, then the browser
node framer/look.mjs <folder> '/@9000'   # pictures of that, and what goes wrong or is fetched
node framer/live.mjs                       # after a release, on neoflix.care itself: does the opening play (the stand-in has all files at one address, the site doesn't)
node framer/links.mjs                      # after a release: every link on neoflix.care leads somewhere, and nothing to the site from before, GitBook or Vimeo (a minute)
npm i --no-save framer-api@5.2.1
node framer/push.mjs --dry               # the whole way, nobody at the other end
FRAMER_PROJECT=… FRAMER_API_KEY=… node framer/push.mjs   # into the project. Never publishes.
```

A newer version of the site drops in by running `build` and `push` again; without a key: `build`, `stand-in` to look, `send`, upload `code.json` and `content.json`, `send` again with their addresses, upload `programs.json`, and run its three programs (`code`, `cms`, `sheet`: the end of `send.mjs` says how), publish. What `send` names as "by themselves" goes up first, and into `on-framer.json`. Nothing of the site is copied or forked; the few swaps are listed at the top of `build.mjs`.

**What the owner has on hold** stays as it is live: `held.patch` puts that wording back in the source while `build.mjs` runs, which stops without it. From the root of the repository: `git apply website/framer/held.patch`, build, and `git apply -R website/framer/held.patch` before anything is committed. Now: the new wording of "What if it captured a mistake?". It waits for Veerle (the owner, 2027-01-02). Once the owner says it may go live, take the patch away. `build.mjs` also stops on an address of the site from before, GitBook or Vimeo anywhere in what it made.

## What is native, what is code (to say so in the entry)

| Framer's own | Code components |
|---|---|
| Pages, their addresses (`/questions/<slug>`), navigation, layout, breakpoints | `NeoflixStory`: the site's whole interface: the 3D film one walks through, and beside it the pages (`/?read=<slug>`) with their column, threads and sheets |
| All text of the pages: two CMS collections, Pages and Parts, in Framer's text styles | `NeoflixScene`: one living place of that film above a page; the place comes out of the CMS |
| Tables, lists, sources, page before and next | `NeoflixFigure`: the drawing that belongs to a part; about 50 of them hold the words of that part as well |

`NeoflixFrame` stands between the two; `NeoflixEngine` and `engine/` are three.js and our own source, bundled. The engine is handed Framer's React.
`NeoflixLookup` is the search on the contents.
Overrides on what is Framer's own: `NeoflixBack` (back to that place in the film), `NeoflixParts` (an address for each part), `NeoflixUse` (the lines of "What there is to use" lead to a part).

## The pages in Framer

`stand-in.mjs` draws them as they are to be made there; its CSS is the measure.

- `/` is `NeoflixStory`, all of the window.
- `/questions`: the collection Pages as three lists by Chapter (The story, Eight questions, Your unit): Picture, Tag, Title.
- `/questions/<slug>`, the page of the collection Pages. Left, the text: Title, Answer with Not known and Sources beside it; where Has units is on, four cards (Leiden, Vienna, Philadelphia, Melbourne), each with `NeoflixFigure`, Unit 0 to 3; then
  the collection Parts, filtered on Page, by Order: Name, Text beside `NeoflixFigure` (Figure is its Part; Text only where Says all is off), From. Right, 340 wide and sticky: `NeoflixScene` with Place, "Back to the film" (Film address), before and next.
- Text styles: Space Grotesk 500 at 58, 30 and 18; Inter at 17, 15 and 13; labels Inter 600 at 12, wide, #0c6a70. Ink #16163a, headings #1c1c6e, links #3b5bdb, ground #dfe7f3.

## Rights

The owner, 2026-12-29: "Everything on the site is copyright to either Veerle or me … she owns the rights, but the design is all mine … outside of us there's no copyrighted work." So copyright holds nothing back. Veerle's yes to entering it is
the owner's to get. And: "The movie is public. And the old version of the site is
public." So the footage in the film, the stills of the session film and the units' mail addresses are in; `--no-footage` and `--no-mail` leave them out. The toolbox's three clips aren't taken along yet. There is no hospital logo. Going live stays the owner's yes.

## The key

Site Settings → General → API keys. The client signs in at `api.framer.com` with `Authorization: Token <key>`, over a WebSocket. In a Claude cloud session the key is saved with
the secure form (`request_credential`: that host, header Authorization, prefix Token) and never seen by anybody; `FRAMER_API_KEY` is then any word.
