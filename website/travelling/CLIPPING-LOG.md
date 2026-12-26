# Clipping: the log

The brief is `CLIPPING.md`. Newest round first. Scores are those of `scripts/travelling-heads.mjs`: how large the seam is that shows (px), times how deep, times the root of how long.

## For the owner

- Nothing to decide.

## Where it stands (2026-12-26)

| | things in a head | the worst |
| --- | --- | --- |
| before, wide | 217 (some 110 pairs) | 147 |
| now, wide | 0, and 18 accepted (with why, in the script) | 23 |
| now, a phone | 0 | under 30, and shorter than a third of a second |

67 minutes of film: the story there and back, the fork, all questions in all units, the switches between them, `yours`, and what is on the recordings. (The first number is of the logger as it was then; a few of those were its own mistakes, see below.)

## Round 1 (2026-12-26)

### The logger

- A head is a ball; of everything else the triangles are asked whether they come inside. What hangs from that head, or sits round the very same point, belongs to it. No list of names.
- It looks for the **seam**: where the thing goes in. Of that, rays to the eye say how much is to be seen. That is what made the ranking good: the worst twenty were twenty that anybody sees.
- It begins with nine cases of which the answer is known, and stops if it gets one wrong. It caught two mistakes of its own there.
- `travelling-heads-look.mjs` draws what it found, in the same second, before and after a repair. `travelling-heads-passers.mjs` takes whoever goes by through everything they do, in two seconds: the film shows only some of that.

**It was wrong itself, five times**, and each time the picture said so:
- looking at every other frame missed whatever lasted a tenth of a second, and each run missed something else;
- a recording on a screen shows only a part of what was filmed: it reported people who had long stepped out of it;
- the picture on a screen is drawn see-through (it dissolves), and it looked right through it;
- somebody's own hair, in the crowd of `units`, was a stranger to it;
- a test that begins on a scene begins from nowhere: the first four seconds do not count.

### What was the matter, mostly

1. **What they carry was still where hands used to be.** Whoever goes by in the building got small bodies, and their hands came down (`onBody`); the cup, the clipboard, the flowers, the bar of the bed and the wheelchair did not. The doctor's coffee floated in their face, and the hand hung empty below it. One rule: everything one holds goes through `onBody` too.
2. **What faces us goes through who stands sideways.** The clouds in `beside` always have their front to us; whoever holds one stands at an angle, so its near edge was in their head. Now it goes by the front of a head (`before` in `troupe.js`), and the hands with it. Not further apart: one before the other.
3. **Straight on, where the way bends.** In the hall they walked to their seat in a straight line, and the rows are round: through the desk behind them. Now along the row (`bends`).
4. **Two at the same height, too near**: the pair in the corridor, the little rooms of the fork, the table with the time-out.

### Mistakes that turned up, and had nothing to do with heads

- **From Philadelphia to Leiden in "Can the family see it?" the nurse stood inside the screen for half a minute.** Two places were worked out in the same variable, so they walked to the wrong edge.
- **Leaving Melbourne's room while two are changing places**: everybody's way was worked out from where they belong, not from where they were, and those two went right through a neighbour.
- In the first-person corridor, whoever walks along the wall went through whoever stands there. They go round now, and start a little further on, so that the doctor still gets past.

### Dead ends

- Setting the pairs in the corridor wide apart: then the doctor with the camera could not get past any more (`-corridors` said so). They have to be clear of each other without being wider.
- In the room: more pushing apart in `ways` helped nobody. The ways were right; the beginning was not.
- Looking less often when nothing happens saves a third of the time and misses nothing longer than a fifth of a second. Asking less often whether it is to be *seen* saves nothing and misses a lot.

### Left over

In the script, each with why (`ACCEPTED`):
- **As it should be:** the faces on the calendar (`plan`); whoever is ill lies in their pillow (`wider`).
- **Small and short:** the edge of a tray against a mask, from straight above (`recorded`); the hop onto the stool, past the papers (`wider`, under a second); the group far off in `firstlook`; one group past the other in `changed`; the recording that comes past the doctor at the edge of the window as the fork is left.
- **Brushes of under a third of a second**, mostly while everybody in a room changes places. They count only from a score of 30.
- Not looked at: gloves (they are skinned), and what one sees through.

`-clips` still names one of before this (person 33 and 8, at 70.4 s of the questions), and a wheelchair that brushes somebody by a hair for one frame.
