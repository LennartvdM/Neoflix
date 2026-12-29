# Footage of real people

Every bit of film or photo with real people in it, in the film and on the pages. (`FOOTAGE.md` is something else: the
cartoon's own recordings, in warm colours.) Code: `broll.js`. Cuts: `scripts/broll-cut.py`. To look: `scripts/film-strip.mjs`
(every picture of a cut) and `scripts/footage-look.mjs` (on the real page, any width).

The owner, 2026-12-29: "it's pretty teribly handled. There's all kinds of arbitrary effect debris so to speak and many shots
aren't the best ones you could use. Time for a full pass."

## The rules

1. **Its job is evidence.** It proves that people do this, at the moment the story says so. If it needs explaining, it isn't the shot.
2. **It moves, or it isn't in the film.** One frame is a photograph, and a photograph belongs on a page, where it looks like one.
3. **Somebody does something you can read at a glance**, and it is what the scene says at that moment. No fumbling, no backs of heads.
4. **One way in, one way out.** It is there at once, whole and out of focus, finds its focus in 0.4 s, and loses it again in the last 0.3 s
   (`KEYS`). No fading, no soft edge, no zoom, nothing baked into the clip.
5. **A cut inside a shot is a plain cut**, on a movement, between two moments that look alike.
6. **A screen like the film's other screens:** hard edge, round corners, never see-through.
7. **Three to five seconds, once a visit**, and once more for who comes back. Never sound: it isn't in the file either.
8. **Clear of everything:** the words, hands, the cartoon's own recording, thoughts.
9. **Its own colours.** Only a dark room is opened up. No tint, nothing done to anybody's face or body.
10. **Only the owner's footage,** and people only in the situation they were in. No real baby (p032 and p061 of the session film are out).
    Somebody's ward doesn't hang over another hospital's name.
11. **Not there in time, then not this visit.** For who wants less motion or has a slow line the whole film stands still, at `offer` just before the shot: no real picture there, and nothing missing.
    (Looked at on 2026-12-29: a clip that never arrives, less motion, a slow line; at `offer` only.)

**Why the blur stayed.** It was the owner's own idea ("a camera sliding in and out of focus rather than a fading postcard of better days").
Frame by frame it was not the focus that looked wrong but what had been hung on it: the picture was half transparent while it was blurred, so it was
a grey smudge with the wall showing through; its edge went wide and came back; it grew by 5%; and in the middle of the glasses a second blur was
baked in. With those gone it reads as what was asked for. A bare cut was not tried in motion.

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
| Beside the words | what somebody said there | p003, p023, p047, p109, p131, small | none | stays |

`wider/pages/WhatChanged.jsx` has p131 in it, but the page at `/questions/what-changed` doesn't show it.

## What there is now

| Shot | Where | Out of | What happens |
|---|---|---|---|
| `glasses`, 4.5 s | `offer`, while the drawn one puts the camera on | *Ruben zet bril op*, 5.75–8.6 and 9.95–11.6 | takes them up, on they go, and he looks. The cut lies where both hands are behind the head |
| `shows`, 3.4 s | `peer` | *opzetten tobii bril*, 45.65–49.0 | through the glasses: a colleague comes over with a phone, and on it is the clip that was just made of the wearer. Two people looking at a recording together |
| `setup`, 4.6 s | `yours`, on the phone once it stands | *GoPro aangezet*, 5.3–9.9 | lets go, steps back, a hand before the lens to see whether it works, and off to the others |

On the page the three films are whole but for what is empty (the first 33 seconds of the glasses' own recording are a table): 1.9, 1.3 and 2.8 MB, no sound.

**Found:** what the glasses recorded was the same occasion as *Ruben zet bril op*; that very clip is on the phone in it. The page said "on another occasion"; corrected.

## Not to be used

- `urgency`, `focus`, `coordination`, `skills`, `team`, `perspectives` (and their blurred and phone versions): painted scenes. Evidence of nothing.
- `mobile/neoflix_intro_blur_montage.mp4`: only exists blurred, and most of its shots can't be placed.

## The shot list, for the owner

Four to six seconds each, a second extra on both sides, landscape, 1280×720 or larger, no sound needed, without subtitles or titles in the picture.
Easiest of all: the whole session film as one .mp4. Times are read off the stills, so roughly.

| | What it shows | Where, and what it does there | From | Until then |
|---|---|---|---|---|
| **1** | The table while the recording plays: faces watching. No real baby in view | `together`, "Then watch it together." The heart of it, and now it has nobody real | session film, 4:18–4:28, or else 5:06–5:18 | the colleague's face and line beside the words |
| **2** | The hand writing the next session on the board | `plan`, "So find a time that suits everyone." | session film, 0:28–0:35 | nothing |
| **3** | Through the glasses or a head camera: hands practising on a doll, or walking the ward. No patient | `rounds`, "Show what you see." Nothing real shows yet what such a camera sees of the work | not in the session film, as far as the stills show | nothing |
| **4** | One shot each from Vienna, Philadelphia and Melbourne: their own people recording or watching | `units`, "Four units already do this." All there is, is Leiden's | those units | nothing |
| 5 | Somebody alone, looking at their own recording | `desk`, "You see it first." | session film, somewhere in 0:51–1:22, if there is a moment without the baby on the screen | nothing |

Dropped from the earlier wishes: the camera starting (0:05), which the GoPro shows better; the corridor (0:40), which says "Leiden" and nothing about recording;
two before a screen (1:23), for which `shows` is a real moment.

**To put one in:** a line in `CUTS` (`scripts/broll-cut.py`), a line in `BROLL`, and in the scene `broll(name, { h })`, `.plays(second)` and a place that is clear.
Where they stood before: `git show 20aadf0 -- website/travelling/film/scenes/`.

## Waits for the owner

- The shots above.
- Do the people in it agree to being seen on this site? They are recognisable. In `shows` that is new: a colleague, masked, close by.
- The old toolbox's own page still offers the three films whole, with sound (`docs-content` is a mirror; only GitBook can change that).
