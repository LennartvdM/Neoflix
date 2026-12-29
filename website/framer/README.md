# website/framer/ — the site in Framer

For the Framer Awards 2026 (the owner, 2026-12-29). neoflix.care stays on Netlify as it is; this is the bridge to a project in Framer. The log: `LOG.md`.

```bash
cd website
node framer/build.mjs                    # everything Framer needs → framer/out/ (not in git)
node framer/stand-in.mjs                 # Framer's part played by us: server render, then the browser
node framer/look.mjs <folder> '/@9000'   # pictures of that, and what goes wrong or is fetched
npm i --no-save framer-api@5.2.1
node framer/push.mjs --dry               # the whole way, nobody at the other end
FRAMER_PROJECT=… FRAMER_API_KEY=… node framer/push.mjs   # into the project. Never publishes.
```

A newer version of the site drops in by running `build` and `push` again. Nothing of the site is copied or forked; the few swaps are listed at the top of `build.mjs`.

## What is native, what is code (to say so in the entry)

| Framer's own | Code components |
|---|---|
| Pages, their addresses (`/questions/<slug>`), navigation, layout, breakpoints | `NeoflixStory`: the 3D film one walks through, with its own captions and buttons |
| All text of the pages: two CMS collections, Pages and Parts, in Framer's text styles | `NeoflixScene`: one living place of that film above a page; the place comes out of the CMS |
| Tables, lists, sources, page before and next | `NeoflixFigure`: the drawing that belongs to a part; about 50 of them hold the words of that part as well |

`NeoflixFrame` stands between the two; `NeoflixEngine` and `engine/` are three.js and our own source, bundled. The engine is handed Framer's React.
Planned, not made yet: the pages and the text styles in the project itself.

## Rights: out until the owner says otherwise

- People of flesh and blood in the film (`--footage` puts them in). Without it nothing of them is shown, fetched or uploaded.
- The toolbox's real clips on "What do you record?", and the stills on "We already debrief".
- Parts with mail addresses of people at the four hospitals (`--settled`). (The engine's own code still holds that text, unseen.)

In, and to be confirmed: the units' and researchers' names, the first name of a colleague in lines from the session film, and passages word for word from the papers and the film. There is no hospital logo.

## The key

Site Settings → General → API keys. The client signs in at `api.framer.com` with `Authorization: Token <key>`, over a WebSocket. In a Claude cloud session the key is saved with
the secure form (`request_credential`: that host, header Authorization, prefix Token) and never seen by anybody; `FRAMER_API_KEY` is then any word.
