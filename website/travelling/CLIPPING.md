# Clipping: the brief

The owner, 2026-12-26: *"The bigger heads intersect a lot, mostly with stuff they're holding or interacting with walking past. Lets delegate a
session with a heartbeat but it can close if it has solved most of the egregious clipping. Though ideally with log tests, storyboards miss a lot."*
And right after it: *"You only have to analyse head intersection."* So: heads, against everything. Not hands against props, not bodies against furniture, not tubes.

Heads became 70% larger on 2026-12-25 (`BUILD`, `HEAD` in `film/kit.js`); the acting was made for small ones. This is one job with an end: a logger that
sees it, the worst of it solved, and then this session switches its heartbeats off.

## 1. First the logger, then the repairs

`scripts/travelling-clips.mjs` passes everywhere and is blind to this: to it a person is a round of 0.34 on the floor, and a head reaches 0.43. It does not know heads,
nor props, furniture and seated crowds (drawn in one go), nor anything above the floor. (It did find the walking through each other, and it must stay good.) The owner has been here before: *"it also means I don't trust your intersect logger"*.

Make one that looks at the real shapes, e.g. `scripts/travelling-heads.mjs`. A way that should work: a head is a ball of a known size, so for every visible head, in its own
measure, ask of every other thing in the picture whether a triangle of it comes inside, and how deep. Leave out what belongs to that head (cap, mask, ties, glasses, the
camera on the forehead) by who it hangs from, not by a list of names. Heads against heads, too. That is all it has to know.

- Prove it first: put a known bad case in front of it (a clipboard halfway in a head) and one that is only near, and see that it tells them apart. Then compare its worst ten with pictures.
- It has to rank: how deep, how long, how large on the screen, and whether the camera can see it at all. The top of the list is the work. Many small touches are not.
- Everywhere: the fifteen story stations in order and backwards, the way from each to the next, waiting at each for 40 seconds or more (the idle acts), the fork, the eight questions with all four
  units and the switch between units, `yours`; and in the first-person corridor. In the wide frame and in a phone's.
- The film knows no chance: the same second is the same picture. So a hit has an address (scene, unit, second), and a repair can be shown before and after.
- Split over a few pages at once and keep one run near a minute, or people stop running it.
- Keep a baseline of what is accepted, with the reason, and fail on anything new. When it is quick and steady enough, say so: then it can go into `build.sh`.

## 2. What counts

Egregious: seen by somebody who isn't looking for it. Something they hold or work at through their face or head, two heads in each other when they pass, a head through a board, a screen, a door frame or a wall, a hand inside a head.
*"Grazes are fine"* (the owner, 2026-12-23): a cap that touches a shoulder for a moment.

## 3. How to solve it

- The heads stay (70%, the outline, everything about how they look). The acting goes round them: hold it lower or further out, reach round, turn the head away, step aside, lean less, a larger table, a longer arm.
  Best in one place for all (`grips`, `grasp`, `overhead`, `past`, `placed`, the clipboard, the mug, the phone) before scene by scene.
- *"You solved the problem by spacing them far enough apart that they wouldn't intersect. That's lame."* Said of the three rooms, which mask each other on purpose. Distance is not always the answer; one in front of the other often is.
- Nobody's elbows or hands may go odd for it: *"that's not how elbows work"*. After every repair the other loggers too: `-hands`, `-motion` (no jitter), `-clips`, `-behind`, `-corridors`.
- Two without a face who stand close and turn to each other look like they are kissing. Nobody walks backwards. In a room the camera stands still. Props stay large enough to read. The blue doctor keeps the clipboard. No warm colours.
- Look at every repair yourself, in the picture and just before and after it. A logger that is content with something ugly is not finished.

## 4. Whose is what

- Yours for as long as this lasts: how people move and hold things, in `film/scenes/**`, `film/carry.js`, `acting.js`, `improv.js`, `life.js`, `company.js`, `coffee.js`, `meeting.js`, `thinker.js`, `handiwork.js`, `cable.js`, `passers.js`' ways of walking, and the loggers.
- The story's session (branch `claude/vigilant-gates-7qrzzs`) keeps the words, the page, the order, new scenes, the preview. It leaves movement alone while you are at it.
- The performance session (branch `claude/neoflix-performance`) keeps the engine: `stage.js`, `cel.js`, `outline.js`, `haze.js`, `pace.js`, `soften.js`, `perf.js`, `building.js`, how things are drawn in `kit.js` and `headcam.js`. No lamps in scenes, no new material for every person, nothing made per frame.
- `scenes/moment.js`, and how people look, are in a baked video as well (`film/opening.js`). Whoever changes those bakes it again: `node scripts/travelling-opening.mjs phone` and `wide` (some 8 minutes each, in the background), then `--check`. So save up changes there and bake once.

## 5. A round

Merge `claude/vigilant-gates-7qrzzs` into your branch `claude/neoflix-clipping`; take the worst that is left; say what you expect; repair; log again; look; keep or drop. Write in `CLIPPING-LOG.md` what it taught, dead ends included. `bash build.sh` has to
pass, and after that open the page itself (the build does not notice a name that isn't there): `node scripts/travelling-sweep.mjs` (`tale`, `phone`). Push to `claude/neoflix-clipping` only, no force-push, no pull request, no artifact of your own.
When a round is done and green, one short message to the story's session, with the commit; it merges and updates the one preview.

## 6. The end

Done when a whole run, there and back, all units, wide and phone, has nothing egregious left in it. Not when it has nothing left at all. Then: the logger documented in `travelling/README.md`, what is left over in the log with why, a last message to the
story's session, both heartbeats off, and two lines to the owner. Two rounds in a row that find nothing worth repairing are the end as well.
