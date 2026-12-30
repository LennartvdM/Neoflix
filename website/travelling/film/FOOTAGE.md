# Footage in warm, real colours

The brief for the session that does this, and its log. Branch `claude/neoflix-footage`.

## What the owner said (2026-12-28)

> I'm also toying with the idea of giving everything that's "footage" rich warm realistic colours to set it apart from the purgatory mood in the rest of the website. That
> way the footage becomes the star of the show, the reality that we can transmit and share and care for.

"Toying with": it is a direction, and how far it goes is still open. So it begins with stills of a few degrees, in scenes and not as swatches, and then goes on with the best one without waiting.

## What it changes

The rule was: no warm colours anywhere (a deviation from sterility), except the real clips. Now there are two worlds: **outside the footage nothing changes** (pale, blue and green,
haze, no warmth, no black), and **inside it there is warmth**. The contrast is the point, so warmth that leaks out of a screen weakens it: nothing else on the site gets it, no button, no heading.

**Beside a text (2026-12-29)** the footage is in the colours of all the rest, until one points at it: "just do the muted parts in full site palette, that's less confusing" (the owner). So every name in `palette.js` has a `REAL`
and a `PALE` colour, `colours(yes)` in `footage.js` says which, and whoever gives something a footage colour by hand uses `colour(name)` or `develops(…)`, never `real(name)` alone.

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

### 1 · Everything on film has its colours (2026-12-28)

**Expected:** that a yellow filter over the blue picture would look like a filter, so every thing needs a colour of its own: skin, wood, scrubs, a towel.
**Made:** `palette.js` (the colours by name, in three degrees; `DEGREE` picks) and `footage.js` (who and what gets which, and the light it stands in). `scripts/film-strip.mjs … --degree 0|1|2`
draws a scene in another degree. Three degrees in the same scenes on one sheet, for the owner. Built: the middle one.
**Where:** the walk and the operation (`headcam.js`, `corridors.js`), so every screen that shows them; what the cameras of `recorded` see (the pale room is given its real colours for as long as the picture is taken);
the small screens in the wall of rooms (`fork-acts.js`); the beads a deleted recording falls apart into have its colours (`kept.js`). The light under the words in the corridor is that floor's, much lighter: it was a blue cloud on brown.

**Decided by looking**
- *The thought at the start stays pale.* Colour comes into the story when the camera looks for the first time (`rounds`, the frame before his forehead).
- *The thought at the end (`yours`) has its colours*, in one head and then in four: it has been on film, and they have all seen it.
- *The endoscope's picture (`moment`) stays pale:* nobody records it, and in colour it would be there before the camera is.
- *The whiteboard stays pale:* drawn with a marker.
- *Everybody keeps the hue of their clothes* (blue, green, violet, grey), so they are known in both worlds. Skins differ.
- *The baby's cap* was red first: close up, in `recorded`, that looked like a wound. It is soft green now, as it is mint outside.
- *The light that says it records* is red, on film only.
- *The thread* keeps its indigo and mint: against wood and skin it stands out more than it did.

**What it costs:** nothing in drawing (the same calls and triangles in seven scenes, `travelling-passes.mjs`). Our own time a frame is within what it varies by.
**Not known:** how it looks on the phone itself, on its own screen.

### 2 · The screens in the figures (2026-12-28)

Their session had just put the film's own picture on every screen (`Recorded` in `wider/figures/child.jsx`), so one change does them all: that picture, the still on a sheet (`watched.jsx`) and the whole
view through the camera (`onday.jsx`) have the colours of `palette.js`. A child in a room, a thought (`bare`) and everybody before the screen stay pale. **Looked at:** the sheet of all figures, and "On the day" stop by stop, in a window and on a phone.

### 3 · Less haze behind the hands (2026-12-28)

**Seen:** on every screen the room behind the working hands was three fifths haze, so just there, where people look at it, most of the colour was gone. The haze was made for blue hands before a blue room.
**Tried:** the haze over 2.6 and over 4 metres in place of 1.15 (`HAZE.filmed`, `headcam.js`). At 4 the crew come forward as well. **Kept:** 2.6: whoever is across the table has their own colour, those behind are still paler, the hands come first.
A thought keeps the old haze.

### 4 · Beside the real clips (2026-12-28)

**Measured** (seven real pictures, five drawn): as warm as each other (saturation 0.12 to 0.34 for the real ones, one that was filmed under blue light aside; 0.18 to 0.32 drawn). So it is not too orange. What the drawn ones lacked is
depth: their darkest twentieth was at 0.34 to 0.50 of white, that of the real ones mostly at 0.05 to 0.36.
**Tried:** less light from all round and more from one side, in three strengths. Strong: the whole corridor went dull, and in the collage, whose own light is strong already, the towel lay in the dark.
**Kept:** a mild one (`DEEP`, `footage.js`), only in the room of the recording. Hands, heads and the towel are round now. The collage keeps its light.
**Looked at as well:** going in through his forehead, picture by picture. We go through his blue cap, and the colours come up out of that blue within a quarter of a second: no jump, left as it is.
Not touched: `films` (p003) is blue because it was filmed so.

### 5 · Outlines, hair, and the light under the words (2026-12-28)

Seen by the story's session in the preview. **The lines** round who walks by were bright green, yellow and blue: the line's own rule gives every colour the same saturation, right for pale clothes, too much for real ones.
On film they have less of it and are darker (`LINED`, `footage.js`; a scene tells `outline.js` by `userData.lined`). Darker alone was tried first and wasn't enough. **The first one he passes** was one orange ball: brown hair now, light skin,
and a patient's pale gown in place of yellow. **The light under the words** had an edge: softer, and as long as the corridor isn't there yet (a link straight to it, a slow machine) it is the pale room's (`data-whole` on the film's canvas, set by `stage.js`).

### 6 · Browns beside purples, and who has which skin (2026-12-28)

The owner, on the colours in the preview (as passed on by the story's session, which made this, 48776e7): warm works, but everything was brown; browns *and* desaturated purples, for contrast. And nearly everybody on the staff had become dark-skinned: as in Leiden, mostly white,
a few not, and never the janitor. **Now:** walls, panelling, air and shadow purple; floor, doors and wood brown; the skins said per person (the rule stands at `PEOPLE` in `footage.js`).
**Learnt:** a warm colour is only warm beside something that is not. And a skin is not a colour like that of a wall: with one per colour of clothes, chance said something nobody meant.
The pictures of the places (`public/travelling/places`) and the owner's sheet made again.

### 7 · A purple floor under a brown table, and skin in the shade (2026-12-28, the story's session)

The owner, of the operating room: "either the floor or the table needs to be desaturated purple, both brown is lacking contrast". The floor is (`floorIn`), the table stays brown. And "the kids have a ghoulish skin colour": one face was missing from
the table, and every skin went blue-grey in the shade. Its shaded side is warmer now (`cel.js`; there is skin only on film).
Since 2026-12-30 the other cameras see that floor too (`floorLit`): it is one room.

**Next:** nothing large left. The two people drawn on a screen by hand in the newest figures (`gaps.jsx`, `aside.jsx`): the figures' session does those.

## For the owner

(what is theirs to decide, with what was assumed meanwhile)

- **Which degree?** Built in the middle one, "warm and rich" (since round 6: browns beside calm purples, on the owner's word). Another is one number (`DEGREE` in `palette.js`).
- **The thought at the end in colour:** assumed yes.

## Beside a text (2026-12-29)

The owner: "the sidebar shouldn't be louder than the text ... Not the film. But definitely the warm footage." In the column beside a page the film keeps its colours, and what is warm in it (red over blue, so whatever is on film)
is washed: `calm` in `cel.js`, in the last pass over the whole window, never in a picture itself. 1 beside the text, 0.85 with the pointer over the column, 0 over the film; in the story and on a phone always 0.
The same day: "the 'warm' footage needs extra muting as it's already a spot colour that only works if it's the focus of the story". So washed is all but without colour now, and the small pictures of places (in the column, the contents, under a page) do the same until one points at them: `Picture.jsx`, `--warm`.
