# From the film into a page, and back

The owner, 2026-12-29: "I don't like the movie to text chapter transition, it's clunky and inhumane. … the movie's minimisation (which is a good idea) drags in motion and gets punked into the side bar … while the
rest of the site just shoves upwards without any regard for what just happened. I want the upward motion sure, but i want it to get the feeling that it carefully (but swiftly) assembles. No fancy bloated aniumations that
serve no purpose either, it's all subtle but the transition should convey the role of each element that comes in and that role should be conveyed in deference to the movie that just made way for everything."

The times are in `into.js` (`INTO`, `BACK`), what the stage does is in `into.css`, the film's own move is in `film/Film.jsx` (`placed`). To look at it: `node scripts/travelling-into.mjs <folder> --at desk --sizes 1185x880`.

## What it was, measured (1185 by 880)

- **It dragged:** the film took 1.6 s, and began slowly (halfway only after 0.8 s). The page was there after 0.7 s. So for 0.9 s the film was still on its way beside a text that had long been lying still.
- **It was punked:** the paper came over the film while that still stood there large. Until about 0.7 s the column showed an empty corner of the room, and then its people came out from under the paper.
- **It shoved:** all of the page, the column too, came up 616 px as one plate.
- The film leapt 3% at the first moment (543 px high, then 558), because the stage is a little larger under a page.
- Going quiet, what is on film goes over from one picture into the next. While the film moved one saw it twice.
- **Back** there was nothing: the page was gone from one picture to the next (its way out was written, but never switched on), and then the film grew for 1.6 s.

## What it is

In ms from the moment the page is there. One clock (`into.js`), also for the film.

| from | until | what | how | because |
|---|---|---|---|---|
| 0 | 480 | the film | to its place in one move, evenly larger or smaller, a hair (1%) past it and back | it acts, everything else answers |
| 0 | 160 | the film's sentence and buttons | the sentence goes up 14 px and away; the buttons are gone | it has been said; the page's name comes after it the same way |
| 110 | 350 | the paper, and the ground of the column | comes up out of the wall, where it is | ground doesn't fly. It waits until the people are out from where it comes |
| 170 | 590 | the page's name, or the part one is brought to | up 32 px into its place | it is what one came to read |
| +55 each | 865 at most | the answer, what stands beside it, the parts one sees | the same | from above to below, as one reads. After the sixth they come together |
| 260 | 520 | the film's words in the column | come up where they are | they belong to the film, so they are there when it is |
| 370 | 630 | the bar, "Before this", "Back to the film", the column's ways on, the marks | the same | they are there to help, and that is last |
| 480 | 900 | what is on film goes quiet | | only once it lies still |

One can read after about 0.3 s.

**Back** (`BACK`): what helps goes first (110 ms), the text sinks 18 px and is gone (170), the ground clears (50 to 260). The film goes from 70 and is there at 550, with its colours. Its sentence comes down into its place from 200, the
buttons from 360. The film's buttons can be pressed from the first moment.

Nothing waits for it. What moves is only shown lower than it is, so a turn of the wheel, a click or Escape works at once. Whoever shuts it halfway sees it go from where it had come.

## In the other cases

- **Opened by its address:** no film has made way, so the page is simply there.
- **At a part of a page** (most doors in the story, and a thing one presses in the film): the parts one sees come up; the page's own name is in the column then.
- **From the contents button, or with the browser's Back and Forward:** the same as by a door.
- **From page to page:** as it was, to the side.
- **A narrow window, a phone:** the same clock; the film goes up into the strip and the text comes under it. A phone opened at a part has the paper over the film from the start.
- **No film (no WebGL):** the same order, 110 ms sooner, for nobody has to make way.
- **Reduced motion:** everything is there, and gone, at once.

## For whoever changes it

- Only `translate` and `opacity`. The paper gets its place once. The canvas keeps its size: only the frame in it moves.
- Whoever measures where something in the text is while it comes in, takes off `lifted(el)`.
- The page stays in the document for 640 ms after it is shut (`.trv-pg.clears`), out of reach of pointer, keys and screen readers.
- Its code is fetched while the film stands still, so the first page isn't late.
- The focus goes to the page's name, and back to what one had pressed.
- `scripts/travelling-pages.mjs --only into` checks where everything ends up.

## Considered and left out

- The paper sliding up, shorter or with a soft edge: still a plate over the film.
- The film's sentence turning into the page's name: they are different sentences, and it would be a trick.
- A longer way for what stands lower: it reads as a wave, and says nothing.

## Not solved

- The stage has a margin of 16 px in a window, and a page has none. That margin goes and comes in one moment, pale beside pale.
- Everything was looked at on a clock of our own and with a slowed processor, not on a real Galaxy A25.
