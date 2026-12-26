# Fast on a phone: the log

Newest first. The brief is `PERFORMANCE.md`. Every round: what was expected, what was measured before and after, what it taught.
Milliseconds "in software" are this container's, which draws without a graphics card: good for comparing old with new, no more. They
say much about filling in, too little about triangles, and nothing about how a phone's own card works.

## For the owner

- One screenshot from the Galaxy A25: open the measured preview (or `/travelling?perf`), walk through the story, tap the line under the name, press
  "Test this slide" on a slow one, and take a picture of the screen. It says which part of a frame takes the time there. Nothing is sent.

## 3 · Every other frame, really (2026-12-26)

**First, which part costs what** (in software, ms a frame, with that part left out):

| | all | no picture in the picture | no shadows drawn | neither | one sample, not four | no line round people |
| --- | --- | --- | --- | --- | --- | --- |
| `moment` | 127 | 74 | 86 | 45 | 102 | 121 |
| `desk` | 162 | 85 | 118 | 55 | 131 | 165 |
| `together` | 163 | 99 | 109 | 53 | 138 | 154 |
| `units` | 278 | 85 | 197 | 52 | 218 | 260 |
| `fork` | 144 | 148 | 103 | 100 | 116 | 130 |

The picture in the picture is half of a frame. **Expected:** it to be drawn every other frame, as a phone begins (`pace.js`, round 199 of the story). **Seen:** it was
drawn at *every* frame in all the slides where somebody carries or watches it. It only skipped one while it stood still in the window, compared to the last digit; and in a
window higher than wide the film comes to rest ever more slowly and never quite does.

**Now** a picture that is on a screen keeps the placing it was drawn with, however it is carried about meanwhile (`keeps`, `kept` in `headcam.js`). So it can
skip while it moves as well. All there is to see (`rounds`, `onfilm`), it is drawn at every frame, as before.

| in software, ms a frame (one in ten takes longer than) | `desk` | `together` | `wider` | `moment`, `units`, `fork` |
| --- | --- | --- | --- | --- |
| before | 156 (186) | 158 (192) | 153 (185) | |
| now | 124 (134) | 129 (134) | 119 (128) | the same: they took turns already, or have none |

And it is even: hardly a frame is longer than the next. Our own time: `desk` 1.8 to 1.3 ms, `together` 2.6 to 1.7.

**Compared**, 40 moments upright, in steps of a frame where it could be: what differs is the picture itself being one frame older (0.1% of the pixels), and nothing at its edges.

**With round 234 of the story** (its two lamps out): 109 shader programs over the whole film, 15 while something moves. It was 236 and 49 this morning. The limit in
`travelling-shaders.mjs` went down with it.

**Learnt:** "while it stands still" compared to the last digit is never. And `travelling-passes.mjs` had shown it in round 1 already: two times `in soft` where there should have been one. I read past it.

**Next:** the shadows, a third of a frame everywhere, with or without the picture: in an upright window half of the sheet they are drawn on is outside the window. And `units`, twice as heavy as anything else, with five pictures at once.

## 2 · A lamp nobody saw (2026-12-26)

**Expected:** a phone stands still while it makes a shader program, and there were 236 of them over the film. How many of those are made while something
moves, and why so many? **Seen** (`scripts/travelling-shaders.mjs`, new; `--why`): 49 of them, 16 at one step, in `rounds`. Nearly all were the same materials once
more, for *another number of lamps*: three.js writes the number into every program. In the recording hung a little lamp (`hero.js`). It was out nearly everywhere, but it
came and went with the recording, and with it every material in the room.

**Now** it is gone. It burned in three places only (the fork, the beginning of `recorded` and of `firstlook`, Leiden), and there nobody could see it: 11 moments, old against
new, at most 4 in 255 in any pixel.

| | before | now |
| --- | --- | --- |
| made over the whole film | 236 | 194 |
| of them while something moves | 49 | 24 |
| there are, at the end of the story before the fork | 91 | 58 |
| at the step into `rounds` | 16 | 2 |

Milliseconds a frame in software: the same, within what it varies by (`moment` 128 to 125, `desk` 162 to 159, `units` and `fork` nothing). So this is about standing still, not about pace.

**Learnt:** a light with nothing in it still costs: one more light to work out for every point of every surface, and one more kind of every material.

**Not known:** how long the A25 takes over one program. `?perf` shows it as the third number of a slide, its longest frame.

**Next:** the same twice over in the questions. The day in `kept` and the lamp in `shown` are there with nothing in them for three of the four units:
26 and 54 programs in one go, and the day throws a shadow that every surface looks up. Those are scenes: ask the story's session. And the sheet of four samples, as before.

## 1 · A way to see it, and the shadows (2026-12-26)

**Made first: a way to find out.** `?perf` (`film/perf.js`): pictures a second, milliseconds, how much of it is ours; opened up: the machine, what
was given up, every slide so far (on the way, once there, the worst), and a test that draws the same moment a dozen times with one thing left out,
each time until the card is really done. And here: `scripts/travelling-passes.mjs`, what every pass draws in a phone's window, and our own time by function.

**Expected:** triangles and draw calls weigh most (`travelling-weight.mjs`: up to 870,000 and 450). **Seen:** as a phone draws it, 250,000 to 900,000
triangles and 90 to 410 calls, and in software the *shadows* were half of a frame at the first slide (155 ms, 78 without), with hardly any triangles
in them: it is the making soft, 2 × 1024 × 1024 points with 16 looks each, for the room and again for every picture in the picture.

| in software, ms a frame | `moment` | `desk` | `together` | `wider` | `units` | `fork` |
| --- | --- | --- | --- | --- | --- | --- |
| before (one in ten takes longer than) | 173 (296) | 228 (268) | 228 (274) | 224 (267) | 385 (444) | 155 (204) |
| now | 123 (146) | 156 (186) | 158 (192) | 153 (185) | 273 (321) | 134 (173) |

What was done, on a phone only unless it says otherwise:

- Ten looks instead of 16 for the room's shadow: there are nine points under them.
- A picture that is on a screen (some 150 px wide) has shadows of 512 points instead of 1024. All there is to see, it keeps the 1024.
- The shadow and the picture in the picture took turns, every other frame, but the *same* other frame: one long, one short. Now each has its own.
- Everywhere: where nothing is, no line is looked for (`cel.js`): on a phone the lower half of the window.
- Everywhere: our own time. The sleeves worked out their roundness with three's own function, an eighth of everything: written out on bare numbers it is a
  quarter of that. The line round people had one set of skins for the window and for the picture in it, so its program was looked up anew twice a frame:
  now two sets. `units` 4.1 to 2.4 ms, `desk` 2.3 to 1.8, `changed` 4.0 to 2.0.

**Compared**, old and new, 28 moments upright and wide: at most 0.11% of the pixels differ by more than 8 in 255, along the edges of shadows and one frame of time.

**Learnt**

- The first picture came out with a grey patch: the shadow waited for its turn, and there was none yet. Only the pictures side by side showed it.
- Written with a small list per corner (`const [a, b, c] = …`) the sleeves were as slow as before. In a loop this long: bare names.
- The number of looks is compiled into the one program that all shadows share: two lights with another number, and it is looked up anew at every pass.

**Not known:** all of this on the phone itself. Its card draws in tiles, and there the sheet with four samples to a pixel (34 MB of them, written and read
back every frame, twice with a picture in the picture) may well weigh more than all of the above.

**Next, unless the phone says otherwise:** that sheet; the shadow's own window (it is twice as wide as an upright window sees); `recorded` looks up 39
programs a frame; 265 programs made at the moment they are needed.
