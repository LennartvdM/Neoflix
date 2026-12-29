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

## The first round, and why it went

The film first, and then everything came up out of nothing where it belongs, with 14 to 32 px of movement. The owner, the same day: "I don't like the fade appearances for the assembly. Fading is allowed but it can't be what carries it."
The film's own move and the order stayed. How the parts come is new.

## What it is

(The second round. The owner, of the recording of it beside the first: "yes that's much better".)

**Nothing comes out of thin air.** Everything comes from behind an edge that is really there, and goes back behind it. What one reads comes up from the foot of the window, what frames it comes down from the top. Look at it with
`--unfaded`: without any fading it has to read just as well.

In ms from the moment the page is there. One clock and one way of moving (`into.js`), also for the film.

| from | there at | what | how | because |
|---|---|---|---|---|
| 0 | 480 | the film | to its place in one move, evenly larger or smaller, a hair (1%) past it and back | it acts, everything else answers |
| 0 | 220 | the film's buttons at the top | out over the edge | |
| 90 | 570 | the paper, and the ground of the column | laid upwards, just behind the film's feet, as the film withdraws. The film's sentence stays where it is, and goes under it | it takes the room the film gives, and no more |
| 105 | 585 | the page's name, or the part one is brought to | up with the paper's edge | it takes over from the sentence |
| +50 each | 835 at most | the answer, what stands beside it, the parts one sees | each a little later than the one above it: they start apart, and come to lie against each other | that is the assembling |
| 190, 240, 290 | 620 to 720 | in the column: "Back to the film", the ways on, the marks | the same, against the film | they belong to it, and are there to help |
| 335 | 625 | the bar, "Before this", the film's words in the column | down from the top | they frame it, and are last |
| 480 | 900 | what is on film goes quiet | | only once it lies still |

What still fades: what the film says at the things in its picture (for the picture leaves those), and what of the stage no paper comes over.

**Back** (`BACK`): the bar goes up and out, the last part goes down first, then the ones above it, and the paper after them (from 45). The film goes from 70 and is there at 550, with its colours. Its sentence isn't brought back: it lies there, and
the paper uncovers it. The buttons at the top come down last (280 to 620).

Nothing waits for it. What moves is only shown lower than it is, so a turn of the wheel, a click or Escape works at once. Whoever shuts it halfway sees it go from where it had come.

## In the other cases

- **Opened by its address:** no film has made way, so the page is simply there.
- **At a part of a page** (most doors in the story, and a thing one presses in the film): the parts one sees come up; the page's own name is in the column then.
- **From the contents button, or with the browser's Back and Forward:** the same as by a door.
- **From page to page:** as it was, to the side.
- **A narrow window, a phone:** the same clock; the film goes up into the strip and the paper follows it; the bar is the head of the paper there, and comes with it. On a phone opened at a part the paper goes on over the film.
- **No film (no WebGL):** the same order, 90 ms sooner, for nobody has to make way.
- **Reduced motion:** everything is there, and gone, at once.

## For whoever changes it

- Only `translate`. The paper is a layer by itself (`.trv-pg__ground`), under all that is on it. The paper gets its place once. The canvas keeps its size: only the frame in it moves.
- Whoever measures where something in the text is while it comes in, takes off `lifted(el)`, or asks `topOf(el)`.
- Everything in a row goes equally far, there and back: when each went only as far as the foot of the window, they lay over each other on the way.
- The page stays in the document for 640 ms after it is shut (`.trv-pg.clears`), out of reach of pointer, keys and screen readers.
- Its code is fetched while the film stands still, so the first page isn't late.
- The focus goes to the page's name, and back to what one had pressed.
- `scripts/travelling-pages.mjs --only into` checks where everything ends up.

## Considered and left out

- Every part coming from under a line of its own, where it stands: a dozen small edges that aren't there otherwise.
- The film's sentence turning into the page's name: they are different sentences, and it would be a trick.

## Not solved

- The stage has a margin of 16 px in a window, and a page has none. That margin goes and comes in one moment, pale beside pale.
- Everything was looked at on a clock of our own and with a slowed processor, not on a real Galaxy A25.
