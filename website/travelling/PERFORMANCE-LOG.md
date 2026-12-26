# Fast on a phone: the log

Newest first. The brief is `PERFORMANCE.md`. Every round: what was expected, what was measured before and after, what it taught.
Milliseconds "in software" are this container's, which draws without a graphics card: good for comparing old with new, no more. They
say much about filling in, too little about triangles, and nothing about how a phone's own card works.

## For the owner

- One screenshot from the Galaxy A25: open the measured preview (or `/travelling?perf`), walk through the story, tap the line under the name, press
  "Test this slide" on a slow one, and take a picture of the screen. It says which part of a frame takes the time there. Nothing is sent.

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
