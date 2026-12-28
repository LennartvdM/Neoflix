# Footage in warm, real colours

The brief for the session that does this, and its log. Branch `claude/neoflix-footage`.

## What the owner said (2026-12-28)

> I'm also toying with the idea of giving everything that's "footage" rich warm realistic colours to set it apart from the purgatory mood in the rest of the website. That
> way the footage becomes the star of the show, the reality that we can transmit and share and care for.

"Toying with": it is a direction, and how far it goes is still open. So it begins with stills of a few degrees, in scenes and not as swatches, and then goes on with the best one without waiting.

## What it changes

The rule was: no warm colours anywhere (a deviation from sterility), except the real clips. Now there are two worlds: **outside the footage nothing changes** (pale, blue and green,
haze, no warmth, no black), and **inside it there is warmth**. The contrast is the point, so warmth that leaks out of a screen weakens it: nothing else on the site gets it, no button, no heading.

## What is footage

- What the camera on the forehead records, wherever it plays: carried, on wheels, at the desk, on a phone or tablet, in the hall, in the collage, on the small screens (`headcam.js`, and `carry.js`,
  `playback.js`, `brings.js`, `scenes/recorded.js`, `firstlook.js`, `kept.js`, `units.js`, `wider.js`, and so on).
- The moments when the film itself is the recording: the first-person walk and the operation (`scenes/rounds.js`, `onfilm.js`), and the dives into a lens (`recorded.js`).
- The real clips (`broll.js`): already in colour. What is drawn and what is real should now look like one family.
- On the pages: every little screen in a figure (`Screen` in `wider/figures/props.jsx`, `Shows` in `stage.jsx`, the one in `comes.jsx`, the viewfinder in `onday.jsx`).

To decide by looking, and to log with the reason:

- The thought cloud at the start is **not** footage: it is only in his head. If it stays pale, colour comes into the story for the first time at the moment he records. That may be the strongest use of it.
- The whiteboard animation (`teach`) is drawn with a marker: probably not footage.
- What happens at the edge: when the first person view becomes a screen, the world around it is pale and the picture stays warm. And when a recording is deleted (`kept`), its colour goes with it.
- The two gloves, caps and coats have the characters' own colours. They must still be recognisable as the same people.

## Rich, warm and realistic, for these figures

Skin, the wood and fabric of a room, a warm lamp over the table, a towel, the baby's own colour, depth in the shadows. Not: an orange filter over the blue picture, saturated toys, gore, or a
photo look that the round heads can't carry. The faces stay empty. No black. It is about a baby and somebody's work: tender, not dramatic. The cell shading with soft rounding stays, and the outlines keep their own themed colours.

## Whose is what

- This session: the colour and light of all footage. In `headcam.js` and the engine (`stage.js`, `cel.js`, `outline.js`, `haze.js`, `soften.js`, `pace.js`) the performance session worked
  until 2026-12-28; the owner has ended it and all of its work is merged. So the engine is yours to touch where the colour needs it: `PERFORMANCE-LOG.md` says what was measured and why things
  are as they are. Measure what your change costs on a slow phone (the owner has a Galaxy A25).
- The scenes and the story: `session_0192rgp7SgqkAmqySQeC3vFf`, branch `claude/vigilant-gates-7qrzzs`, which also merges and updates the preview. The figures: `session_0192rgp6iX4nkLrK2MUsuBbg`,
  branch `claude/neoflix-illustration`. In the figures you change only the colours of what is on a screen, and you say so.
- Never change a geometry or a material that is shared in place: `.clone()` it first. The same characters stand in both worlds.
- If what the opening shows changes, the opening video has to be recorded again (`scripts/travelling-opening.mjs`, `--check` says whether it differs).

## How to work

1. Read `DIRECTION.md`, `CLAUDE.md`, and the last entries of `../EXPLORATION.md`. Look at the film yourself before you change anything.
2. First: stills of three degrees (a little warmer; warm and rich; as far as it goes) in the same five scenes, on one sheet, in one artifact of your own. Then go on with the best one.
3. The palette for footage stands in one place, with names, so that film and figures use the same one.
4. Look at every scene that has footage, in a window and on a phone, and at the transitions in between: no colour that jumps.
5. `bash build.sh`, `scripts/travelling-pages.mjs` and the film sweeps (`scripts/travelling-sweep.mjs`) pass before a push. Small rounds, each one finished, so that they can be merged.

## Log

(newest at the bottom)

## For the owner

(what is theirs to decide, with what was assumed meanwhile)
