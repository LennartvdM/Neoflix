# Fast on a phone: the log

Newest first. The brief is `PERFORMANCE.md`. Every round: what was expected, what was measured before and after, what it taught.
Milliseconds "in software" are this container's, which draws without a graphics card: good for comparing old with new, no more. They
say much about filling in, too little about triangles, and nothing about how a phone's own card works.

## For the owner

- One screenshot from the Galaxy A25: open the measured preview (or `/travelling?perf`), walk through the story, tap the line under the name, press
  "Test this slide" on a slow one, and take a picture of the screen. It says which part of a frame takes the time there. Nothing is sent.
- Beside a page the small film is drawn 20 times a second on a phone while one reads. Is that calm, or choppy? (round 23)
- On the slide with the four units: do the hands on the small screens stutter? They are drawn five times a second there, to save time (round 5).

## 27 · One line, and the opening with it (2026-12-28)

**From the owner,** through the story's session: "now the outlines appear to have their own thin black stroke on the inner and outer side". That session has the finer line (`cel.js`) leave the outlines alone. **Expected:** up to five looks more, only
at a point where there is such a line: nothing to speak of.

| ms a frame, in software, twice each | before | now |
| --- | --- | --- |
| `packet` | 125, 125 | 136, 117 |
| `units` | 191, 185 | 181, 175 |
| `fork` | 151, 139 | 137, 145 |
| `moment` | 135, 115 | 115, 114 |

**The opening** was 2.01% other than the film by it on a phone, 0.36% wide. Baked again: 0.18 and 0.05%, and a little smaller (868 and 1635 kB: thin dark lines are dear). **Compared,** enlarged, at 2.8, 1 and 2 points to a px: one line, no dark ones beside it.

## 26 · 297 heads (2026-12-28)

**From the story's session:** "What people said afterwards" on `the-room` moves 297 heads in one drawing: does it stutter on a slow phone? (Processor four times slower, the film's own drawing left out, 2.6 s from each stop; two runs.)

| pictures a second | |
| --- | --- |
| reading, the heads out of sight | 60 |
| the first and the last stop | 57, 55 |
| from all to 179 forms; safe enough to speak | 28, 20; 23, 20 (longest standstill 133 to 267 ms) |
| the two after that | 41 to 48 |

It is coarser for the two seconds in which they all change places, and smooth but for that. Nobody is scrolling or steering then. **Left as it is.**

**Tried:** without the change of colour (25 and 20 a second), all at the same time and not row by row (20 and 21): no difference to speak of. It is that many shapes painted anew. If it has to be better: draw them on a canvas; but then one can't point at them as now.

## 25 · The illustrations have come (2026-12-28)

**Expected:** figures on the pages (15 kB of code, all drawn) cost next to nothing. **Seen:** who arrives on a page had its text a quarter of a second later. Not by their weight: the page's chunk has a style sheet of its own now, and that was only asked for
once the code was there. One more round trip.

**Now** (`styleOf`, `figures` in `build-route-html.mjs`) the HTML names the styles of a page as well, and its figures behind it (`low`).

| processor four times slower, 4.5 Mbit/s, the text is there after | |
| --- | --- |
| before the figures (three) | 1.42 to 1.44 s |
| with them (nine) | 1.63 to 1.74 s |
| now (six) | 1.35 to 1.56 s |

Walking on with a page open: the page stands still for 167 to 233 ms as a step begins (183 before), 433 for `the-first-look` (367). `/travelling` opens as it did.

**Learnt:** the third time it is the same (rounds 16 and 17): not what is added, but that nobody says beforehand that it is needed. After every merge with new chunks: look at what the page asks for late.

## 24 · The text that comes along with a step (2026-12-28)

**From the story's session:** with a page open the next text is put up at the first moment of a step now, not 0.9 s after it. **Expected:** a hitch as the journey begins, on a slow phone.

**Seen** (phone, processor four times slower, the drawing itself left out; how long the page stands still, in ms, for six steps):

| | as the step begins | on the way |
| --- | --- | --- |
| text after 0.9 s | 133, 133, 100, 117, 0, 283 | up to 100, five of them |
| text at once | 150, 183, 150, 183, 0, 400 | up to 100, three of them |

**Nothing changed: it is better like this.** The beginning takes some 50 ms longer, when nothing has moved yet, and the hitch in the middle of the walk is gone in the first three steps. (400: `the-first-look`, a long page and a room with it.)

## 23 · The film beside a page: a strip, and fewer pictures (2026-12-27)

**With the story's round "the story stays in the window"** the film is always to be seen while somebody reads, small, in a strip above the page or beside it. So the rest of round 16 (nothing drawn under the paper) is gone, and round 18 (fewer points) with it.
**Expected,** from that session: drawing only the strip, a fifth of the window, saves most of it.

| ms a frame, in software | whole window | only the strip |
| --- | --- | --- |
| phone, `what-it-costs` / `the-room` | 111 / 150 | 93 / 135 |
| wide, `what-it-costs` / `what-changed` | 302 / 338 | 279 / 294 |

(From one run to the next these differ by as much as a fifth, and with them the points a machine gives up.) A tenth or so: it is not the window that takes long but who is in it, their shadows and what is on the screens. **Kept** (`bares`, `stage.js`; `strip`, `cel.js`): the camera looks only there, and the sheet it is drawn on is as large as that.

**What does help: fewer pictures.** It is a bookmark there (the owner: "mainly cosmetic"). Once everybody is where they were going and nobody points at it: 20 a second on a phone, 30 elsewhere (`QUIET`, `Film.jsx`). Counted, with drawing itself left out:

| pictures a second | reading | pointing at it | walking on | page shut |
| --- | --- | --- | --- | --- |
| phone | 20 (was 60) | | 60 | 60 |
| wide | 30 (was 60) | 60 | 58 | 41 |

(A phone that does not get to 20 there gains nothing by it.)

**Compared:** four places, whole pages, old beside new: the same. All pages in both windows, the four ways of opening.

**For the owner:** does it look choppy, the small film beside a page, on the phone? `QUIET.light` is the one number.

## 22 · The opening as a plain picture (2026-12-27)

**From the owner's own browser,** through the story's session: black grains along the one side of everybody, white along the other. The browser lays the see-through part of a video a point beside its colours. Not to be seen in this container,
so round 21 had not found it. That session has the page put the two together itself (`lays`, `Opening.jsx`): above the colours, below how much of it is there, in a video like any other. **Expected:** the same picture for the same bytes.

**Seen:** a far better one. An ordinary video may look back and ahead further (`alt-ref`), one with an alpha channel may not.

| phone, off along the edges (the film itself: 7.1) | off | kB, 4 s |
| --- | --- | --- |
| see-through, 720, crf 36 / 40 | 7.2 / 7.6 | 411 / 296 |
| plain, 720, crf 38 / 46 / 50 | 6.3 / 6.7 / 7.0 | 474 / 291 / 232 |

**Now** crf 48 and 46: `phone.webm` 924 kB (1232 in round 21), `wide.webm` 1763. Baked anew, for the cap has one edge now. Other than the film: 0.16 and 0.05%.

**What it costs:** without a graphics card the page takes every picture out of the video itself, 10 ms (wide: 31), and with a processor four times slower that is all of its time: the film takes over after 13.5 to 14.3 s instead of 9.6 to 9.8. A phone's own card does that,
so there it should be next to nothing; **not measured.** For a machine where it is not: once they have all come in, one that needs more than `DEAR` ms draws every other picture. Here: 12.4 to 12.8 s. The video begins 0.1 s later (1.7 to 1.8 s).

**Learnt:** what the owner sees is not what this container shows. A complaint about how it looks: ask for a picture of their screen first, and then bake.

## 21 · The silhouettes of the opening (2026-12-27)

**From the owner:** "On page load the silhouette is grainy, but elsewhere it looks much better now than before." It is the video. **Expected:** packed too hard, so more bytes.

**Measured:** the first four seconds without any packing (four times, twice the points), and how far each way of packing them is off along the edges and lines (0 to 255), over the page's grey, at the size it is shown.

| phone (747 real px high) | off | kB, 4 s |
| --- | --- | --- |
| the film itself, there | 7.1 | |
| 512 high, crf 36: what it was | 10.2 | 225 |
| 512, crf 26 / crf 16 | 9.3 / 8.8 | 457 / 816 |
| 720, crf 40 / crf 36 | 7.6 / 7.2 | 296 / 411 |
| 798, crf 48 / crf 36 | 8.4 / 6.8 | 193 / 515 |

A wide window (786 high): 840, crf 38, what it was: 5.7; 1200, crf 42: 4.9; crf 36: 4.4. With two points to a px: 12.4, 9.8, 9.0.

So not more bytes: **more points.** The colours of a video have half its points, and a line is thin. And a mistake of mine: it was drawn as if it were shown as large as the video is, so that on a phone a drawn line was half as thick as
the film's. **Now** (`SIZES` in `opening.js`): 720 high at crf 38 and 1200 at crf 40, drawn at the size at which it is shown.

| | before | now |
| --- | --- | --- |
| `phone.webm` / `wide.webm` | 900 / 1380 kB | 1232 / 1797 kB |
| phone, processor four times slower, 4.5 Mbit/s, four each: the video begins | 1.68 to 1.70 s | 1.64 to 1.68 s |
| the film takes over | 9.7 to 10.0 s | 9.9 to 10.0 s |
| frames it left out | 0 to 3 of 240 | 0 |

On the phone it costs the start nothing: it begins long before it is all there. In a wide window (processor twice as slow, 20 Mbit/s, two each) the video begins as soon as it did (1.13 to 1.15 s), and the film takes over 0.6 s later
(11.3 against 10.7), under the video. **Compared,** the page itself, enlarged, at 2.8, 1 and 2 points to a px. Other than the film: 0.12 and 0.07%.

**What stays:** a teal line of 2 px has a little less colour than in the film.

## 20 · A line that leaves depth, and the opening once more (2026-12-27)

**From the owner,** through the story's session: "Outlines are buggy actually, they're more like halos through which anything can pass." That session had the line leave depth (`outline.js`, one word). It had been left without on purpose
(what is see-through is drawn after it), and nothing needed that. **Expected:** no cost; if anything a gain, for what lies behind a line is passed over.

| ms a frame, in software, twice each | before | now |
| --- | --- | --- |
| `packet` | 118, 124 | 127, 133 |
| `units` | 177, 170 | 183, 201 |
| `fork` | 156, 173 | 144, 130 |
| `moment` | 116, 119 | 123, 114 |

Some up, some down: nothing one can tell from chance. It stays.

**But** the video it opens with had the old line in it still: 0.58% other than the film on a phone, 0.37% wide. Baked again: 0.14 and 0.10%. Whoever changes how people look has to bake (`travelling-opening.mjs --check` says so).

## 19 · The small drawings on a page (2026-12-27)

**From the story's session:** "What changed?" has living drawings now, with a renderer of their own beside the film's, in a window (a phone has their pictures). **Expected:** two at once is much.
**Read:** it is well arranged already (`wider/director.js`): fetched when one comes near, mostly one at a time, half the frames, smaller where it takes too long; and by then the paper lies over the film, which rests (round 16). Nothing to win.

**One leak, mended:** whoever left the page while the drawings were still being fetched left a renderer behind that nobody cleared away, one more each time. Counted: 2 contexts after leaving, now 1 (the film's).

## 18 · As many points as it is large (2026-12-27)

**Expected** (round 16): above a page the film stands there small and is drawn as large as ever; drawn as large as it is, half the work goes, on a phone too.
**Seen:** in a wide window it is half as large, on a phone hardly smaller (the 0.7 in round 16 was a guess, and wrong).

**Now** (`small`, `Travelling.jsx` to `Film.jsx`): once the page has come up, the canvas has the points it needs there; the moment the page is shut it has them all again, before the first picture.

| ms a frame above a page, in software | before | now |
| --- | --- | --- |
| 1440 x 900 | 562 to 674 | 281 to 384 |
| phone | 206 to 239 | the same |

**Compared:** above the page the lines are a little softer (they were drawn twice as large and made smaller by the browser), the rest is the same; after shutting it is as sharp as it was. All pages in two windows, the four ways of opening.

**Built and taken out:** drawing only the strip that is not under the paper, for the phone (197 to 204 ms against 206 to 239: hardly outside what chance does). Under the paper there is empty floor on a phone, and empty points are passed over since long.

## 17 · Arriving on a page (2026-12-27)

**From the story's session:** a page has an address of its own now (`/questions/…`), the film stands above it; the HTML there named nothing beforehand, and the film might wait until its band is in sight.
**Expected:** a round trip or two less before the text is there. **Now** (`filmLinks` in `build-route-html.mjs`) that HTML names what the page is made of first, the film's chunks after it (`low`), and the letters it really uses.

| processor four times slower, 4.5 Mbit/s, three arrivals each | before | now |
| --- | --- | --- |
| the text is there | 1.56 to 1.68 s | 1.37 to 1.51 s |
| the last of the film's code is in | 2.7 to 2.8 s | 1.7 to 1.8 s |
| the film moves | 9.7 to 10.0 s | 7.9 to 10.1 s |

So 0.2 s for the reader; the film sooner now and then, but not surely. What `/travelling` names has not changed.

**Looked at and not built:** making the film only once its band is in sight. While somebody reads is the best moment there is to make it: afterwards "Back to the film" would mean six seconds of waiting. It is made, plays until everybody is where
they should be, and then rests under the page (round 16). The page has its hands full in pieces of 0.1 to 0.5 s meanwhile, on such a processor.

**Checked:** all pages in two windows, the four ways of opening. Nothing of how it is drawn was touched.

## 16 · The film rests under a page, and is fetched ahead again (2026-12-27)

**With the story's round 284** a page comes up under the film (`ONE-SITE.md`), and the wider site is one with this one. **Expected:** the start is heavier by it; and somebody who reads has a film running that they don't see.

**Seen, the start:** the film took over 1.2 s later. Not by what there is more to fetch: another page draws with the film's shapes now, so the bundler cut the film otherwise, and what was named in the HTML to be fetched beforehand was
a small part of `stage` and not the 766 kB it needs. **Now** (`filmLinks` in `build-route-html.mjs`) it names whatever a chunk needs, and what that needs; also the page's own, which had come later as well (`world`).

| processor four times slower, 4.5 Mbit/s, three openings each | before the merge | after it | now |
| --- | --- | --- | --- |
| the page is up, and asks for the film's canvas | 1.0 s | 1.3 s | 1.0 s |
| the film takes over | 12.6 to 13.5 s | 14.0 to 14.3 s | 10.9 to 12.5 s |

**Seen, reading:** with the paper over the whole picture 1,100 to 2,000 things a second were drawn, for nobody. **Now** 0: `Page.jsx` says when it covers everything (`flightRef.current.covered`), and `Film.jsx` stands still, once nobody is
on the way anywhere (else the walk would still have to be done after the page is shut). Back at the top, or shut, it goes on where it was. That is what keeps a phone cool.

**Checked:** all 20 pages in two windows (`travelling-pages.mjs`), the four ways of opening, what is baked (0.14%). How anything is drawn has not changed.

**Learnt:** a list of names by hand is right until somebody else adds a page. Measure the start after every large merge.

**Next here:** at the top of a page the film stands there small (on a phone some 0.7 of its size, on a window less) and is drawn as large as ever. And the texts of all pages are in the first chunk of every page of the site (12 kB, for
the titles in `routeMeta.js`).

## 15 · Every head is one head (2026-12-26)

**Expected:** a second less for who presses on at once, by leaving out what need not be there yet. **Looked, turn by turn:** nearly all of it has to be there; but most of it was made over and over. Every person had a body, a head and a cap of
their own, worked out anew, and every rounded block, ball and pill as well.

**Now** (`shape` in `kit.js`) a shape is made once, and whoever is of that shape has the same one; what `bake` makes lighter, too.

| | before | now |
| --- | --- | --- |
| the page's own memory, after all 24 slides | 238 MB | 163 MB |
| shapes on the card, `packet` / after all | 44 / 35 MB | 26 / 24 MB |
| making `fork`, `kept`, `recorded` (ours, ms) | 425, 147, 184 | 284, 104, 165 |
| making the first scene, mean of four | 508 | 396 |
| pressed on after 1.5 s, waits (processor four times slower) | 5.9, 5.8 s | 5.7, 6.3 s |

So: a third less memory, a fifth to a third less time for a slide to be made; and the wait after an early press **not** measurably shorter. (All of these are slower than in round 14, old and new alike: the container has its days.)

**Compared:** 27 moments in all 24 slides, not one pixel is another; and what is baked still is what the film shows (0.14%).

**A rule from now on:** nobody changes a shape that comes from `ball`, `pill`, `slab`, `rim`, `hoop` or `person`; whoever wants to, takes a `clone()`. Nobody did.

**Tried and taken out:** having the shaders of both scenes made before one leaves. Half as many are left to be made at that moment (20 to 11), and it took as long. The 1.3 s right after leaving is the first picture as large as the
window, painted without a card.

## 14 · Whoever goes on at once (2026-12-26)

**From round 260 of the story** (the owner: "the text and its mask cover the travel right off the first walk"): who presses on before there is a film now waits for it, and does not leave without it. So how long the film takes is
felt, for the first time, by somebody who is waiting. **Seen:** pressed after 1.5 s, one waits 6.4. And for 2.8 of those nothing is done: the film leaves the machine alone until everybody has come in (round 243), and who has pressed on
is not looking at that any more.

**Now** the film begins the moment somebody goes on (`calm` in `Film.jsx`).

| processor four times slower, 4.5 Mbit/s, twice each | before | now |
| --- | --- | --- |
| pressed after 1.5 s, waits | 6.3 and 6.5 s | 4.6 and 4.9 s |
| pressed after 3.5 s, waits | 4.6 and 4.7 s | 4.7 s (by then it was about to begin anyway) |

What is left is work: some four seconds of it on such a processor, in turns of half a second, the last of 1.2 (the first scene is made after all, for who is in the video goes along). The code is there by then.

**Checked:** the four ways of opening, and `travelling-words.mjs --fresh`, which comes in by the front door and presses on.

**Next here:** that last turn of 1.2 s; and what need not be made at all before one can leave (the other floor of the building, whoever goes by in the corridor of the second floor).

## 13 · The frosted glass stays (2026-12-26)

**Expected:** the panel over the questions and the signposts blur what is behind them, and behind them is a film: blurred anew at every frame. **Seen**, on and off in turns in the same page, a phone's window with three
points to a pixel: 157, 190, 195, 323 ms a frame with it, 172, 177, 178, 230 without. No difference. **Nothing changed.** It is a strip of 67 px high; a phone may still tell otherwise, and then it is two lines of css.

**Also:** the clipping session's work came in; ten slides cost what they did, and the opening still is what the film shows (0.14%). What would come next, a person drawn as fewer things (18 now, all passes together), waits for figures from the phone.

## 12 · The stage itself, in turns (2026-12-26)

**Expected:** the last long block at the start is the film's code being read, and the stage made. **Seen:** read is only a quarter of it. A third is making whoever goes by in the building (nine kinds, kept once
they are made); and the light of the room is worked out by the card, and waited for.

**Now** (`before` and `airs` in `stage.js`, the turns in `Film.jsx`): the kinds two or three at a time, the gloves, then the stage, then its light, then as before.

| processor four times slower, 4.5 Mbit/s, two openings each | before | now |
| --- | --- | --- |
| that block | 1.2 and 1.3 s | 0.5 and 0.6 s at most |
| the longest anywhere at the start | 1.2 and 1.3 s | 0.75 and 0.65 s (the recorder) |
| the film takes over | 13.7 and 14.2 s | 14.0 and 14.2 s |

It was 3.2 s in one go this morning (round 6). All of it is under the playing opening.

**Compared:** 4 moments, not one pixel is another; the four ways of opening; and without WebGL, where the map comes. That one needed mending: what goes wrong in a turn is not caught by who asked for all of
them, and there would have been nothing at all.

**The start is done as far as it can be seen from here.** What is left are blocks of half a second on a slow processor, and the drawing itself. The next thing to go for is what the phone says.

## 11 · The second slide, in turns (2026-12-26)

**From the story's session**, with the whole browser on one core (`taskset -c 0`): just before the film takes over from the opening there is a block of 2.3 s, `prepare` of the second slide in one go, and once the video stood
still with it. **Expected:** in turns, as `makes`, and it is gone.

**Seen**, step by step in software: of the 190 ms that takes, 164 were the card's, and nearly all of those were the one picture of the recorder that is drawn beforehand since round 8 (`early`). That is for the slide with
the four units, a dozen slides on. **Now** (`steps` in `stage.js`) it is not done under the opening any more, and what is prepared goes in steps with a breath in between, there and at every later slide.

| `beside`, in software | before | now |
| --- | --- | --- |
| under the opening | 190 ms in one go | four steps, 13 ms all together |

**On the page itself, one core, it cannot be told apart from chance:** the last block before the film was 0.9, 1.0, 2.5, 2.8 s; now 0.3, 0.7, 1.4, 1.8, and once 4.2 in a run in which everything was slow. What is left of it is not a
step at all: it is the film's first picture as large as the window, which this container paints without a card.

**Compared:** 5 moments, not one pixel is another; the four ways of opening. 115 shader programs, as before.

**Learnt:** what I had put there myself was the heaviest. And a step has two parts, ours and the card's: a profile of our own time showed nothing at all here.

**Now I know what this container can no longer tell.** What is left at the start is the drawing itself, and for that there is no card here. From here on a figure from the phone is worth more than another round of guessing.

**Still to do without it:** the block in which the film's code is read and the stage made (1.0 to 1.3 s, processor two to four times slower); `fork`, whose nine rooms are made in one go of 0.3 s (over 1 s on a phone) while they look at `units`.

## 10 · Who comes into it, in four turns (2026-12-26)

**With round 242 of the story:** the video goes first, and the film is not even fetched before it plays. That does what round 9 did, and better: what 9 had for it is out again. Left were two blocks under the
playing video, in which a swipe has to wait and the words hang half blurred: the film's own code, and making the first scene. This is the second.

**Seen:** of that block a third is the corridors of the hospital, a quarter the shape of the gloves, the rest the recorder, and only a tenth the scene itself.
**Now** (`makes` in `stage.js`) each has a turn of its own.

| processor four times slower, 4.5 Mbit/s, four openings each | before | now |
| --- | --- | --- |
| making the scene: the longest it stands still | 1.6 to 1.7 s | 0.5 to 0.7 s |
| the film takes over | 11.8 to 11.9 s | 11.3 to 11.9 s |

**Tried and taken back the same round:** the corridors only when the third slide is on, for nobody walks there before the fourth. The film came 0.8 s sooner; and the third slide got a hitch of 0.7 s in the middle of its doings.
The owner finds only the start slow: so not a hitch later for a second at the start, behind a video.

**Also:** the shape of a glove is asked for at 112,000 points in the air. Where that is far from the hand it goes in larger steps now (`surface` in `hands.js`). The same shape to the last digit; it saves less than hoped, 152 to 139 ms.

**Compared:** 12 moments through the first six slides, not one pixel is another. The four ways of opening.

**Next:** the other block, 1.1 s: the film's code is read, and the stage made (the building with everybody in it, the light of the room). It can have turns too.

## 9 · The opening may begin (2026-12-26)

**With round 241 of the story:** the first seconds are a video, and the film takes over under it. **Expected:** the film can be ready sooner. **Seen**, with a clock on every step (processor four times slower,
4.5 Mbit/s): the video was there after 2.7 s and began after 4.8. Two blocks of our own work, 1.1 and 1.5 s, stood before it: a video goes on by itself, but it has to be *begun* by a page that is free.

**Now** the heavier of the two (making who comes into the scene) waits until the video is to be seen, 1.5 s at most (`LETS` in `Film.jsx`, `comes` in `Opening.jsx`).

| seconds after opening the page | before (8 times) | now (6 times) |
| --- | --- | --- |
| somebody in the picture | 4.5 to 5.1 | 2.8 to 3.2 |
| the film takes over | 9.4 to 11.1 | 9.1 to 11.6 |

**Looked at** as pictures of the screen, not of the page: people come in at 3.8 s where there was only the ring, and they keep moving through the block after that. Opened in the usual four ways; and what is baked still is what the film shows (0.14%).

**Learnt**

- First it worked every other time. The video played, but was not to be seen: what says so is drawn by React, and that came after the block. Now it is said at once, and it gets a quarter of a second.
- A build made without `build-route-html.mjs` loads the film a second and a half later than the real one (what is to be fetched beforehand is written there). I compared the two and believed it for a moment.

**Not nice yet:** the second line of words comes up in the middle of that block now, and hangs half blurred for about a second. Making the scene in three or four pieces would mend that.

## 8 · The later slides: hardly anything to win (2026-12-26)

**From the owner**, passed on by the story's session: on the A25 "the only thing that loads slow is the start". That session is making an opening for it that is ready beforehand.

**Expected** ("probably the best yet", round 7): what was done for the first slide, every later one drawn once in pieces while they look at the one before, takes the hitches out of the way there.
**Measured first this time:** most slides have none to speak of. **Built all the same, and dropped:** 0 to 23% less time lost at a slide (within what it varies by), for up to 14 pieces and a second of extra
work while somebody is looking.

**What was wrong, and is not any more:** screens that come into sight together were all drawn in that one frame. My own rule, of rounds 3 and 5: "one that was not there a moment ago is drawn at once".
Now each is drawn once beforehand, one per slide, while nothing is asked (`early` in `headcam.js`), and then they take turns like the others. The first frame of `units`, in software: 588 to 385 ms, all the time lost
there 271 to 73. Each of the three slides before that has some 100 ms more to do, in a quiet moment.

Also: `recorded` films its own room, and its shaders were prepared while its people were out of it (`prepare`): one shader less while something moves (14).

**Compared:** 12 moments, frame by frame, not one pixel is another.

**Not solved:** `recorded` stands still for 0.8 s at its sixth second, in software. It is not the screens and hardly the shaders: it is the first time the whole room is drawn as seen by one of its own cameras. It may well be
this container's way of drawing. The panel on the phone would tell: the third number behind `recorded`.

**Learnt:** the round before had promised this one. A promise in a log is a guess with a date on it: measure it before building.

## 7 · In pieces, in a corner (2026-12-26)

**Expected:** `warms` draws everything of the first scene once before anybody comes, so that nothing has to be made the moment they appear. It was one block of two seconds: in three pieces, three of a third.

**Tried first:** three pieces on a small sheet of its own, 32 points wide. Half as long (1.3 s), but 20 shaders made on the way instead of 15: drawn into a picture three.js writes other colours than drawn
to the window, and that is another program. So all of it had been got ready for a sheet nobody uses. **Now** (`parts` in `stage.js`) it is a corner of the real one, 45 things at a time, everything
that is new once (another person of the same shape and stuff is not), and the picture that is there stays until it is done.

| on the built page, processor four times slower, four openings each | before | now |
| --- | --- | --- |
| the longest it stands still once the room is there | 2.0 s | 0.15 s |
| the longest before that (who comes into it is made) | 1.1 s | 1.1 s |
| until somebody comes | 5.65 s | 5.8 s |
| shaders made while something moves | 15 | 15 |

**Compared:** five moments, not one pixel is another. Opened in five ways, also by a link to an answer, moment by moment beside the old one.

**Learnt:** what took the time was the card's first use of every shape and shader, not the number of points: a sheet of 32 points took hardly less than the whole window. So it is the number of new things in a go that counts.

**Next, and probably the best yet for a phone:** the same for every *later* slide. `prepare` makes the shaders of the next one while they look, but its shapes go to the card, and every shader is used for the first
time, when it comes into sight: on the way, while everything moves.

## 6 · Standing still at the start (2026-12-26)

**Seen first:** of our own time before the first picture (1.0 s here, after the story's session had already taken a third off it) a quarter was three.js asking every shader whether
it had come out right, one by one, and standing still for each answer.

**Expected:** ask nothing, have them all made at once, go on meanwhile, and the start is that quarter shorter, and more on a phone, which can make several at a time.

**Three tries, on the built page, the processor four times slower:** first all shaders and then the film: the room was there a second *later* (6.0 s for 4.8). Then only those of the empty room first: still a
second later, because the waiting was idle. Then the people made during that wait: as quick as it was.

| eight openings, four each, seconds | before | now |
| --- | --- | --- |
| the longest it stands still, mean | 2.8 | 2.4 |
| until somebody comes, mean | 7.9 | 7.4 (they differ by 1 to 2 from one to the next: no gain to speak of) |

**Kept**, for the shorter blocks, and because every later slide has it too: what `prepare` had made is not asked about any more the moment it is first drawn. Scripts still ask (`checks`), or a broken
shader would go by unseen; on the page the browser itself still complains.

**Compared:** opened as the story, by a link to an answer, without motion, in a wide window, and by somebody in a hurry who goes on twice before it has begun. All of them come.

**Learnt:** waiting without standing still is still waiting: it only helps if something else is done meanwhile. And the first figure, our own time with a card that does nothing, said a quarter less; the page said nearly nothing.

**Not known:** the gain on the phone. Browsers there can be asked whether a shader is ready without standing still (`KHR_parallel_shader_compile`); the one in this container cannot.

**Next at the start:** `warms`, the one block of 2.4 s that is left, in two or three pieces.

## 5 · One picture a frame (2026-12-26)

**Expected:** `units` has five pictures of hands at once (four units' and a thought). On a phone they took turns by odd and even, so two or three of them in every frame, each with its own
shadows. One a frame should save over half of that. The story's session is fine with it, as long as every hospital keeps its own hands.

**Now** (`turnOf` in `headcam.js`, only as a phone begins or a slow machine ends): one a frame, whoever has waited longest, the first counting double. All there is to see, it is drawn at every
frame; one that was not there a moment ago at once.

| | before | now |
| --- | --- | --- |
| `units`, in software, ms a frame (one in ten takes longer than) | 267 (304) | 169 (203) |
| triangles a frame | 775,000 (round 1) | 532,000 |
| our own time, ms | 2.6 | 1.9 |

Where there are one or two pictures nothing changes: they had a frame each already.

**Compared**, 13 moments upright, frame by frame up to there: every screen has its own hands, and they are a few frames older than they were (0.12% of the pixels).

**What it gives up:** at 30 frames a second the large screen shows some 10 pictures a second and the small ones 5. They are 35 to 50 px wide there and the hands go slowly. If it is
seen to stutter on the phone, `turnOf` is the place.

**In software `recorded` is now the heaviest of those timed** (179).

## 4 · Soft only where there is a shadow (2026-12-26)

**Expected:** the sheet the light draws its shadows on is twice as wide as an upright window sees, so half of it need not be drawn. **Built, and dropped the same round:** the part that
can be seen, worked out exactly, was 86 to 97% of it. The light looks in at an angle: what is far to the left and what is near to the right lie at opposite ends. To the pixel the same, and nothing gained.

**What it did show:** drawing who throws a shadow is cheap; making it soft afterwards is what costs, ten looks (on a computer 16) at every point of the sheet, twice. And most of it is
empty floor. **Now** (`film/soften.js`) it is kept, while they are drawn, where on the sheet they are, and only those squares are made soft: 11% of the sheet in `moment`, 28% in `fork`,
half in the picture in the picture. The rest gets one look instead of ten.

| in software, ms a frame, in one go | `moment` | `desk` | `together` | `wider` | `units` | `fork` |
| --- | --- | --- | --- | --- | --- | --- |
| before | 129 | 124 | 126 | 122 | 313 | 140 |
| now | 110 | 113 | 116 | 113 | 262 | 138 |

A computer's window, where that sheet has four times as many points and is made at every frame: `moment` 607 to 375, `desk` 687 to 574. So this one is for an ordinary laptop too.
Our own time: up to 0.3 ms more (`units` 2.6 to 2.9).

**Compared:** 27 moments, upright and wide, the picture in the picture as large as the window as well: not one pixel is another.

**Learnt**

- The first try did the whole sheet all the same: the floor is on it too, and lies under everything. It has to be: a shadow is as soft as it is far from what it falls on. But a flat floor made soft is the same flat floor, so one look will do.
- "Half of it is outside the window" was a guess in this log, two rounds long. It took ten minutes to count.
- Two of the numbers were nonsense at first: measured while pictures were being made next to it. One thing at a time, when it is about time.

**Next:** `units`, with five pictures at once. The story's session is fine with the three small ones being drawn less often, as long as every hospital keeps its own hands. After that the sheet of four samples.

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
