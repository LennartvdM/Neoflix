# Things in the film one can click

The owner, 2026-12-28: "Assets in the story movie should be clickable (like the globe, being an obvious candidate) that should take the visitor the corresponding text section."

## The brief

A visitor who is curious about a thing in the picture (the globe, the camera on a forehead, the whiteboard, the parcel, the monitor) clicks it, and is at the part of the text that is about it. Not at the top of a page: at the heading.

- **Only things that lead somewhere.** First a list, per place of the story (16) and per question and unit (8 × 4): which thing, which page, which part of it (`wider/content/more.js` has one name per part; `wider/find.js` and the contents already lead straight to a part). A thing that has no good text gets no click. Two or three to a scene is plenty; one good one is better.
- **One sees it before one clicks.** Pointing at it: the thing answers, small and in its own way (the globe turns a little, the lid lifts), stiff and faint, with a slight overshoot, as the owner asked of all hovering. With it a short label with where it goes ("Elsewhere in the world"), in the look of "Read more". The pointer changes. No pulsing dots or hotspots all over the picture: the scene stays calm.
- **Touch and keyboard as well.** On a phone (384 × 700) there is no hovering: decide how one finds out, without cluttering the picture. For a keyboard and a screen reader there are real links with real names in the order of the scene, and focus shows where the thing is.
- **What is there keeps working.** Scrolling walks on, also with the pointer over a thing. A click on nothing does what it does now. While the film travels nothing is clickable. In the fork the rooms are already chosen by pointing (`picks`). On a page, where the film is small above or beside the text, a click on a thing goes to its part of the text there.
- **The way there is the way there is now**: how a page opens, and the rides between places. Back brings one back to the scene.
- **It costs next to nothing.** No ray through every shape on every movement of the mouse: a few balls or boxes a scene, asked at most once a frame. Nothing at all as long as nobody points.
- The words lie over the picture: what lies under them, under a button or behind something else is not clickable.
- Things move. The place of a thing comes from the scene itself at that moment (`flightRef.current.where`, `holds`, `picks` in `stage.js` do this already for a few), not from a number written down.

## Whose files are whose

- **Yours:** this file, one new list of what leads where (Node-safe, so that `bash build.sh` can fail on a page or part that isn't there), the code for pointing and the label, a check of your own in `scripts/`.
- **With care:** `stage.js`, `Travelling.jsx`, `travelling.css`, the scenes: small changes, each one said in the log. A scene gets a name for a thing and perhaps a small answer; its timing and its cast stay.
- **Not yours:** the texts (`wider/content/**`, the session for the wider site), the figures (`wider/figures/**`, the illustration session), the palette (`palette.js`, `footage.js`), the opening video.
- If what the opening shows changes, say so: the story's session bakes the video again.

## The owner's rules that count here

No warm colours outside footage, no black in the animations, nothing loops, no jitter, no brain symbols. Words plain and short, as one colleague to another. Decisions of the owner go under "For the owner"; meanwhile assume the best and build it.

## What leads where

What is built is `../leads.js` (plain data; `scripts/travelling-leads.mjs`, in `build.sh`, fails on a page, part or sheet that isn't there). This is the whole walk through the
film, 2026-12-28.

| Place | Thing | Page · part |
|---|---|---|
| moment | the thought | we-debrief · What people remember afterwards |
| beside | the small blurred clouds | we-debrief · What you get from each |
| offer | the camera, held out and then on the forehead | what-is-recorded · The equipment |
| rounds | nothing: there the picture is what the camera sees, and it goes by | |
| onfilm | the recording over their head | does-it-work · What we know so far |
| desk | the recording | the-first-look · Ruben looks back |
| notes | the three notes on the screen's edge | the-first-look · the sheet "Questions for a first look" |
| peer | what the colleague makes of it (the cloud) | other-uses · Coaching in Melbourne |
| plan | the board with everybody's week | what-it-costs · The hours in Leiden |
| together | the recording (not the clouds: they do not see it yet, and no part is about that) | a-session · Half an hour, from beginning to end |
| packet | the other group; the globe; the cabinet | two-units · How they went about it; elsewhere · Where else it has been done; kept-for · How long, where, and for whom |
| wider | nothing: the three rooms open already when pointed at, and nobody has described those cases | |
| teach | the whiteboard | other-uses · For teaching |
| units | the large screen; the three small ones | like-ours · Which one looks like yours?, Side by side |
| fork | nothing: its rooms are doors already | |
| yours | the phone; the camera that is held out to you | what-is-recorded · On the day; how-to-begin · Step by step |
| What do you record? | the monitor; the camera on the ceiling; Melbourne's warm one | what-is-recorded · What the units use, The equipment |
| Who sees it first? | the recording | the-first-look · From the recording to the session, How the units arrange it; other-uses · Coaching in Melbourne |
| Who is in the room? | the recording (Leiden, Vienna); Philadelphia's calendar; Melbourne's two screens | the-room · Who comes, and how often, What staff in Melbourne said |
| Is your team all right with it? | the three ticks; the blind; the megaphone; the sheet that is signed | the-staffs-say · Asking three times, If somebody says no, What people were hesitant about; the sheet "An agreement with the staff" |
| Is the family all right with it? | Philadelphia's calendar; the clipboard; the suitcase | the-familys-say · What the units ask, What a family will want to know, the sheet "What you can tell a parent"; other-uses · Before any other use |
| How long do you keep it? | the cabinet; the lock; the calendars | kept-for · How long, where, and for whom, To arrange with IT |
| Can the family see it too? | the copy in their lap; the recording that is turned away | the-family-sees-it · What parents can see in Leiden, To agree on before you offer it |
| What changed because of it? | the gloves by the sink; the command; the halt; Vienna's things; Philadelphia's recording; the doll | what-changed · How a point is followed up, The gloves by the sink, One command, two meanings, How it came to a time-out; two-units · Seven differences; other-uses · For teaching |

## How it works

- `leads(o, 'globe', …)` where a scene makes the thing (`pointing.js`) says what it is called, and that is all a scene does. Its answer is `gives` (`notice.js`), as before.
- `pointing.js` knows which of them is at a point of the picture: one box a thing, looked up once a second, its corners put on the picture when somebody asks. Whoever stands before it is before it.
- `../Leads.jsx` listens, puts the label beside the thing (where there is room, nothing is said and nobody stands) and has the real links. It stands in the stage, and in the strip above or beside a page.
- **A finger:** the first press brings the label, the second goes there. And once at every place, some four seconds after it has been said, one thing answers by itself and its label stands there for five seconds. Then the picture is
  quiet, and one knows. No dots.
- A press is asked of the picture before the stage or the strip hears of it; the wheel and the swipe never notice.
- `node scripts/travelling-clicks.mjs` clicks everything, with a mouse, a finger and by the keyboard, and looks whether it lands at its heading and Back is the scene again.

## Log

### 4. The keyboard is there before the thing is (2026-12-28)

**Seen by the story's session:** at 1440 x 900, reached by Tab, "The gloves by the sink" stood under the middle group and "The hours it takes" over the doctor. Who uses the keyboard is at the link at once, and the sink comes only when they have walked there. The label waited in the middle of the picture, whoever stood
there, and later kept the side it had chosen there, over the words. Now it waits where nothing is, and chooses anew when its thing comes. **Learnt:** my check waited until the thing was there before it pressed Tab; nobody does that. It presses at once now.

### 3. Above a page, on a phone, and standing still (2026-12-28)

**Expected:** faults where I had not looked: in the small film above or beside a page, at the questions on a phone, and for who has no motion. **Tried:** all three land where they should; on the page one is reading already the text goes there and one sees it go, on another the film stays. On a phone all labels
stand inside the picture. One in Melbourne ("What changed?") lay over the line with the unit's name: a label keeps further from words now than from anything else. **Learnt:** a thing that has just shown itself goes at the first press, and that is right: one has seen where to.
`travelling-clicks.mjs` tries the strip as well from now on. That found at once what I had not: in the strip most things were not there at all, because of round 2 ("not under the panel" leaves out the top of the window, and that is where
the strip is). My three tries had happened to be the ones that did work. Three good ones say little; all of them say something.

### 2. The rest of the film (2026-12-28)

**Expected:** that every place has one thing that asks to be read about, and that the list above holds once one sees it. **Built:** 52 things in 42 scenes and units; without any are the corridors, the three rooms and the wall (see the list). Where a label says something else than the heading, that is because
it belongs to the thing: at the notes "Questions for a first look", at the lock "What to arrange with IT".

**Seen:** all of them with their label up, in a window, and the story's on a phone as well. In "What changed?" each of Leiden's three corners is one thing, with who is at it: pointing at a glove of 20 px is a game of skill. A label of two lines had an empty strip at its side: they are one line now.
In "What do you record?" the largest camera hangs above the window, behind the panel, and got the label: the one that can be seen best has it now. There the picture goes into a camera and out again, and nothing leads anywhere meanwhile.

**Dropped:** the clouds round the table (they don't see it yet, and "When somebody is worried" is about something else); the towels in Vienna's team; the cake.

**Changed outside my own files:** a name for a thing, and where it had none its small answer (`nudges`, for a camera somebody wears), in `thinker.js`, `headcam.js`, `blind.js`, `asks.js`, `beside.js`, `changed.js`, `megaphone.js`, `recorded.js`, `room.js`, `shown.js`, `suitcase.js`, `teach.js`, `units.js`, `yours.js`. Nobody moves otherwise than before. **The opening:** `moment` shows the same.

### 1. The globe, and what answered already (2026-12-28)

**Expected:** that one thing done whole (pointing, the answer, the label, the click, the heading, Back) shows what the others need. **Built** for the globe, and then for what gave way under a pointer already: the cabinets, Vienna's lock, the calendars; with them
the board with everybody's week and the other group in "Passed on". Ten things in eight places.

**Seen:** the globe went once round when it was touched. For something one is about to press that is a lot: it goes a little way on now, and back (`spins`, `notice.js`). The label first stood under its thing, always, and so it lay on the baby's cot
(the calendar is on a high pole) and on who sits at the table. It looks now where there is room; and of a calendar only the leaves count, not the pole. In the strip beside a page the label was larger than the globe: there it is one line, without "Read more", for one is
reading already.

**Found with it:** a page that is opened at a part of it landed 52 px too far wherever the column beside the text comes loose: that happens a moment after, and what is above gets shorter. It is brought there again for a second and a half now,
unless somebody scrolls first (`SETTLES`, `Page.jsx`). So looking something up lands better as well.

**Changed outside my own files:** `stage.js` (four questions one can ask it, and the recording has a name), `Film.jsx` (hands those on), `notice.js` (`spins`; what is pointed at as a way in is what is meant), `calendar.js`, `plan.js`, `packet.js`, `kept.js`,
`kept-locked.js` (a name each; the board and that cabinet give way), `Travelling.jsx` and `Page.jsx` (they have `Leads`; a page can be opened at a part by its name), `build.sh` (one line). The opening shows nothing else than it did.

**2027-01-02, out of the small film.** The owner: "The minimized film has the same hover elements but it gets in the way, the minimized film should only be about bringing back the full story." So beside a page nothing in
the picture has a label or leads anywhere: wherever one presses it, the story is back, and its button lights up while one points. What is above about the strip beside a page was so until then.

## For the owner

- **On a phone** one thing at every place shows its label by itself, once, for five seconds. Enough to find out, or too much?
