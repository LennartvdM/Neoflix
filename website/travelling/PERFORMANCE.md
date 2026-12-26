# Fast on a phone: the brief

For the session that works on nothing else. Branch `claude/neoflix-performance`, from `claude/vigilant-gates-7qrzzs`.

## The owner's words (2026-12-26)

> "It runs quite slowly on my galaxy A25, but worse it slows down with every subsequent slide and eventually crashes around five
> ish slides in. My phone isn't great, granted but it also suggests poor memory management"

> "it's be great if we added a performance session that could start running on this with a heartbeat. And it's allowed to do anything,
> even rust, webassembly. We couls virtualise characters that are passed by quickly and add concessions based on device stenght"

## The goal

`/travelling` runs smoothly on a Galaxy A25 (384 px wide, some 700 high, three device pixels to one; a middling graphics chip), from the first
slide to the last and back, without growing. 30 frames a second everywhere and steady is a first goal, 60 where it can be. A strong machine loses nothing of what it
shows now. First the phone, then an ordinary laptop with a graphics chip of its own processor.

## What is known

- The crash had one cause, and it is gone (round 232 in `EXPLORATION.md`: read it). 3,000 MB on the card after six slides; now 100 to 250.
  `scripts/travelling-memory.mjs` watches it, in the build.
- **There is no graphics card in the container.** What can be counted here: bytes, draw calls, triangles, passes, pixels filled, shader programs, JavaScript's own
  time. What cannot: how long a frame takes on the phone. So one of the first things to make is a way to find out: for instance `?perf` in the
  address, which shows a few large figures on the page (milliseconds a frame, which part of them is ours and which the card's, what was given up,
  memory) that the owner can take one screenshot of. Never sent anywhere: no analytics (CLAUDE.md, rule 8).
- `scripts/travelling-weight.mjs`: up to 870,000 triangles and 450 draw calls a frame, all passes together. That is much for this phone. `--what 15`: which shapes.
- A frame is several passes: the shadows (VSM, with a blur), the scene on a sheet of four samples, a line round everybody (everyone drawn a second time, `outline.js`),
  the drawn lines out of the depth (`cel.js`, nine looks a pixel); and the same once more for a picture in the picture (`headcam.js`), up to five times.
- `film/pace.js` gives things up in steps when frames take too long. A phone begins with the first step since 232.
- Not looked at yet: 265 shader programs over the whole film (each is made the moment it is needed: a hitch), the page's own memory (90 MB, 275 at the end), what
  a first visit has to fetch and unpack, heat (a phone that gets warm slows down after a few minutes), and what React does while the film runs.

## Where it may be won, for you to weigh

Measure before you build, and say what you expect. In no order: characters who pass by quickly or stand in the haze as pictures of themselves, or as one instanced
crowd (the owner's idea); fewer triangles for who is small in the picture; bodies merged per person; shadows baked, or a soft spot under those who are far; the outline and the drawing in one pass;
fewer kinds of material, and those made ready beforehand; pictures in the picture at half the size; tiers by what a device turns out to be able to do, tried in the
first second and remembered; drawing off the main thread (OffscreenCanvas in a worker); WebGPU where it exists. Rust and WebAssembly are allowed; they help with
arithmetic, so first find out whether arithmetic is what takes the time.

## Rules

- `CLAUDE.md` and `travelling/README.md` hold. The owner's decisions about how it looks stay: outline (3.4 px, colour 2, brightness 2), large heads, soft roundness with
  a cut-out shadow, no black, no warm colours, hands of good quality, nobody through anybody. What a weaker machine gives up is first what nobody sees.
  Compare old with new, the same moments (`scripts/film-strip.mjs`, also `--upright`), and look at them yourself.
- **Whose files.** Yours: the engine (`film/stage.js`, `cel.js`, `outline.js`, `haze.js`, `pace.js`, `kit.js`, `Film.jsx`, the drawing in `headcam.js`, `corridors.js`, `passers.js`, `building.js`) and
  `scripts/travelling-{memory,weight,pace}.mjs`. The story's session owns the scenes, the words and the page (`film/scenes/**`, `captions.js`, `places.js`, `Travelling.jsx`, `travelling.css`): small changes a
  measure needs are fine there, keep them small and name them in the commit. What changes what a scene shows: ask that session.
- **How it comes together.** Take `claude/vigilant-gates-7qrzzs` into your branch at the start of every round (merge, no rebase, no force-push). When a round is done, green and
  looks the same, say so in one message to the story's session: it merges your branch into its own, and the owner's preview has it.
- `bash build.sh` before a push. Only to your own branch, no pull request. After a round, open the page itself: a name that does not exist goes through the build unnoticed.
- Log in `travelling/PERFORMANCE-LOG.md`: what was expected, what was measured before and after, what it taught, dead ends included.
