# Footage of real people

Every bit of film or photo with real people in it, in the film and on the pages. (`FOOTAGE.md` is something else: the
cartoon's own recordings, in warm colours.) Code: `broll.js`. Cuts: `scripts/broll-cut.py`. To look: `scripts/film-strip.mjs`
(every picture of a cut) and `scripts/footage-look.mjs` (on the real page, any width).

The owner, 2026-12-29: "it's pretty teribly handled. There's all kinds of arbitrary effect debris so to speak and many shots
aren't the best ones you could use. Time for a full pass."

## The rules

1. **A plain picture with a normal edge** (the owner, 2026-12-31: "The real life footage has the feather border again which is a funeral vibe. Normal borders is good just make it fade blur in and out"). Whole, sharp to
   its edge, corners a little round. No frame round it, no line, no shadow, no soft edge: a portrait that dissolves at its sides is what stands on a coffin. In full colour, brief, and behind everything: that much of
   "impressionistic, just vibes and brief social proof" (2026-12-30) stays.
2. **It comes out of the blur and goes back into it**, picture and edge together (`KEYS`: 0.7 s and 0.6 s), the same everywhere. The owner: "blur entries and exits help a lot". Nothing baked into the clip.
3. **It moves, or it isn't in the film.** One frame is a photograph, and a photograph belongs on a page.
4. **Somebody does something you can catch at a glance**, more or less what the scene says at that moment. It need not be read, only recognised: people, doing this.
5. **Large, and behind everything:** the recording, the thoughts and whoever stands there may be in front of it. Never behind the words.
6. **A cut inside a shot is a plain cut**, on a movement, between two moments that look alike.
7. **Three to five seconds, once a visit**, and once more for who comes back. Never sound: it isn't in the file either.
8. **Its own colours.** The owner's shots are as delivered; only the dim room of the GoPro and the glasses is opened up. Nothing done to anybody's face or body.
9. **Only the owner's footage,** and people only in the situation they were in. No real baby. Somebody's ward doesn't hang over another hospital's name.
10. **Not there in time, then not this visit.** For who wants less motion or has a slow line the whole film stands still, at `offer` just before the shot: no real picture there, and nothing missing.
    (Looked at on 2026-12-29: a clip that never arrives, less motion, a slow line; at `offer` only.)

At `yours` it is on a phone, and fills its screen.

**What this replaces.** Two rounds with a soft edge (until 2026-12-29, and 2026-12-30), and one in between as screens, with a frame and a shadow, which made things in the room of them. Neither again.

**How it stays without a line.** `cel.js` draws a line round things afterwards, by their depth, and takes a pixel that is almost solid for an edge. So it ran round the heart
of the picture, and the lines of the building behind ran through it. The way it is mixed in (`blendAlpha` in `broll.js`) says: no line here.

## Stock-taking, 2026-12-29

| Where | The story says | What it was | Effects on it | Verdict |
|---|---|---|---|---|
| `offer` | "Would you wear this?" | Ruben puts on the glasses; moves | blur, fade, soft edge, zoom, a baked blur halfway | recut |
| `onfilm` | "Explain what you do." | p003, one frame, posing as a shot | blur, fade, soft edge, zoom; blue, a timecode burnt in; over the recording's corner | out |
| `peer` | "Then show one colleague." | p034, one frame | blur, fade, soft edge, zoom; the skyline through it; the same two stand beside the words | replaced |
| `plan` | "So find a time that suits everyone." | p013, one frame | blur, fade, soft edge, zoom; half behind the calendar | out |
| `together` | "Then watch it together." | p126, one frame | blur, fade, soft edge, zoom; behind the recording and its notes; mostly the back of a head | out |
| `units` | "Four units already do this." | p017, one frame, mid-step | blur, fade, soft edge, zoom; Leiden's ward, hanging over Vienna | out |
| `yours` | "A phone will do." | the GoPro is set up; moves | blur, fade, on a screen that falls over meanwhile; dark | recut |
| Page *What do you record?* | In use | three whole films: 14, 5 and 48 MB, with sound in the files | a blurred copy of itself behind the tall one | recut |
| Page *What does a session look like?* | five moments | p023, p047, p078, p109, p135 | none | stays |
| Beside the words | what somebody said there | p003, p023, p047, p109, p131, small | none | stays (new pictures 2026-12-30) |

`wider/pages/WhatChanged.jsx` has p131 in it, but the page at `/questions/what-changed` doesn't show it.

## What there is now (the shots of round 2, 2026-12-29; without a frame since round 3, 2026-12-30)

The owner sent thirty shots from the session film, "Neoflix web clips": full HD, no titles, no sound. Too large to keep in here (170 MB);
`scripts/broll-cut.py` says which second of which file each cut is. Two rules came with them: **their colour is final** (no grading, no opening up),
and **nothing out of `patient-check-first/`** (04, 10, 12) until the owner has cleared it.

| Shot | Where | Out of | What happens |
|---|---|---|---|
| `glasses`, 4.5 s | `offer`, while the drawn one puts the camera on | *Ruben zet bril op*, 5.75–8.6 and 9.95–11.6 | takes them up, on they go, and he looks. The cut lies where both hands are behind the head |
| `notes`, 3.9 s | `notes`, while the drawn pen is on the board | 13, 8.7–12.6 | a hand writes, beside the screen with the clips. Cropped to the hand and the paper; no badge in it |
| `points`, 3 s | `peer` | 11, whole | points at one of the clips; the colleague writes it down |
| `plans`, 4 s | `plan`, behind the calendar | 05, 0.2–4.2 | writes the next session on the board |
| `agreed`, 3.9 s | `plan`, when the day is found and they all nod | the session film itself, 1:46.6–1:49.4 | turns round from that same board, smiles, and a thumb up (the owner, 2027-01-02: "That matches the second part of the jira chapter"). The film dissolves half a second later, so the last picture stays while it goes. The one place with two shots: the hand that writes, and whose it is |
| `watch`, 4.2 s | `together`, behind the recording | 16, 11.4–15.6 | in a row at the table, and all of them look at the same screen |
| `setup`, 4.6 s | `yours`, on the phone once it stands | *GoPro aangezet*, 5.3–9.9 | lets go, steps back, a hand before the lens to see whether it works, and off to the others |

In `watch` the screen they look at is out of the picture; at that moment it has the opening slides on it, not the recording. The shots in which the recording itself is on
the wall (17, 18, 19, 23) show the procedure faintly, and mostly backs of heads.

`shows` (the glasses' own recording: a colleague with a phone) was at `peer` for one round. `points` says the same at a glance, sharp and in daylight; `shows` had to be
explained. Out, so its colleague is now only on the page, in the glasses' own film.

**The five photographs on "What does a session look like?"** are taken again out of the same shots, at 1200 px (`STILLS` in the script). The last one now shows what its
words say: everybody with their phone up, filling in the questions. In 23 the wall behind the one who speaks was looked at: a player's buttons, nothing of the procedure.

**The five cards with a line somebody says** (`film` in `travelling/places.js`, drawn by `Moment` in `Words.jsx`; 2026-12-30) have the same five people, now out of the owner's
shots, at 1200 px, closer by, and while they say it: 4:32 out of 23, 0:05 out of 02, 0:57 out of 08, 1:54 out of 16, 5:25 out of 27. All five moments were there. Line, speaker and time are untouched.
They keep their edge: they are a quotation with its source, to be read, and not a glimpse in the film.

**Looked at and left out:** 02 (blue, a viewfinder drawn over it, people dissolving into each other; the GoPro shows it better), 03 (the same as `glasses`, with blur baked in),
06 and 07 (the ward: beautiful, but they say "Leiden" and nothing about recording), 14 (the board from further off), 15 (somebody on the phone), 20 to 22 and 25 to 28 (talk round the table: good for a page, too slow for three seconds).

On the page "What do you record?" the three films are whole but for what is empty (the first 33 seconds of the glasses' own recording are a table): 1.9, 1.3 and 2.8 MB, no sound.

**Found:** what the glasses recorded was the same occasion as *Ruben zet bril op*; that very clip is on the phone in it. The page said "on another occasion"; corrected.

## Not to be used

- `urgency`, `focus`, `coordination`, `skills`, `team`, `perspectives` (and their blurred and phone versions): painted scenes. Evidence of nothing.
- `mobile/neoflix_intro_blur_montage.mp4`: only exists blurred, and most of its shots can't be placed.

## The shot list, for the owner

Four to six seconds each, a second extra on both sides, landscape, 1280×720 or larger, no sound needed, without subtitles or titles in the picture.

| | What it shows | Where, and what it does there | Until then |
|---|---|---|---|
| **1** | Through the glasses or a head camera: hands practising on a doll, or walking the ward. No patient | `rounds`, "Show what you see." Nothing real shows yet what such a camera sees of the work | nothing |
| **2** | One shot each from Vienna, Philadelphia and Melbourne: their own people recording or watching | `units`, "Four units already do this." All there is, is Leiden's | nothing |

The rest of the first list came on 2026-12-29.

**To put one in:** a line in `CUTS` (`scripts/broll-cut.py`), a line in `BROLL`, and in the scene `broll(name, { h })`, `.plays(second)` and a place behind it all, away from the words.

## Waits for the owner

- The shots above.
- Do the people in it agree to being seen on this site? They are recognisable, and in the glasses' own film on the page a colleague, masked, comes close by.
- The old toolbox's own page still offers the three films whole, with sound (`docs-content` is a mirror; only GitBook can change that).
