# Exploration log

Open-ended rounds on the travelling interface (the owner, 2026-12-21:
"back to exploring again, open ended"). One idea per round: what was
expected, what was seen, kept or dropped. Newest first. How things work
is in `README.md`; this file is why they were tried.

## Next

- **Heads**: a new scene, or a new way of holding something, goes past `node scripts/travelling-heads.mjs <scene>` (`CLIPPING-LOG.md`). What somebody holds goes through `onBody`, like their hands; what is flat and faces us goes by a head with `before()` (troupe.js).
- **More footage** (132, 133): moving, once the film's own file is here (For the owner). Two of the film's stills (p032, p061)
  show a real baby on a screen: not used.
- **The film on a real graphics card**: is it smooth, and where not? The
  heaviest frames are near a million triangles and 450 draw calls, all passes together (160; `travelling-weight.mjs`).
- **The route and the signposts still both say "next".** The arrows in
  the panel are gone (round 5); these two are different enough (the whole
  line, one way) that it may be fine.

- **The story's own pictures as panels in a page** (`film-strip.mjs`; 284), only where a drawing doesn't do it already.

**Before touching the words in `places.js`, or `film/broll.js`:** the story can be edited in the Studio on another branch
(`claude/charming-hopper-wb6k7b`, 5c58c3b, 2026-12-23; not merged here). It took this folder as of d18ed9a. There, `STORY` and `QUESTIONS` are plain
data, a question's `slug` is `id`, an answer with `parts` has no `b`, and a scene with real footage has `clip: { name, on: true }`. Take those parts over
first, or it is done twice. No check should depend on what the words are or how long.

## For the owner

*One list, true on 2026-12-31 (round 487). The wider site's and the FAQ's questions are in it too; what is settled is gone.*

**Now that it is live**

1. **neoflix.care is the Framer version** since 2026-12-31, 22:51 in Amsterdam: done (`framer/LOG.md`, 14). The old site stays whole at neoflixduplicate.netlify.app, though nothing here links to it any more (513). So what follows is about a site that is live.
2. **Leiden has to have seen it.** The pages say "we" and that the wording isn't the researchers'. Who is "we", and has the team read them?
3. **The fifteen questions for Veerle** are ready to send: `wider/QUESTIONS.md`. Four of them are your own points to check: all four units happy with "They've figured out the awkward parts"; the filmed session, real or partly acted; the lawyer's last line about the name; and whether the units stand behind being paraphrased as "we".
4. **The people in the real footage** are recognisable. Have they agreed to be seen on this site?
5. **Papers with a publisher's licence:** `/publications` offers the PDFs of all six, two of them are the publisher's. Is that allowed?

**Five answers the FAQ waits for** (with a proposal for each: `wider/FAQ.md`): speakers and who pays their travel; whether the Neoflix network exists; who reads info@neoflix.care; ask before reuse, or an open licence; who keeps the site up now the PhD is finished.

**Only you can say**

- **"What if it captured a mistake?"**: the new wording waits until you have talked to Veerle ("Wait for Veerle", 2027-01-02). Everything in it is from the papers or the advice from Leiden; your own point about being watched isn't in it. Until then neoflix.care has the old wording (513).
- **docs.neoflix.care** is still the old GitBook. Nothing leads there from the site. May that address go? (A line in the DNS; so is story.neoflix.care, which leads nowhere.)

- **The slide made three times** (488 to 490) is on neoflix.care/questions/how-this-is-made: as it is, without code, and from parts with two small tools of our own. Is one of them what you want to show the jury first?
- **The old toolbox:** how long it stays beside the new pages; the PowerPoint that compares care to Formula 1, keep it or not; who reads the legal lines of the sample protocol (`wider/OLD-TOOLBOX.md`).
- **Framer:** the entry for the Awards closes on 31 January 2027.
- **The session film:** whether the clean footage may ever be seen; now the teal covers it, in the file itself (`reel/README.md`). `2 Subtitles.vtt`, for the right times. And credit at Bunny before about 15 January, or the film goes off.
- **Is it smooth on your phone,** and on a computer with a graphics card? Here it can only be counted, not timed.

**Small, no hurry**

- The three real clips on "What do you record?" are silent, though they have the sound of the room. Is there something in it people should hear?
- Some of the units' 32 headlines in the film are slicker than the pages ("Seven years. The state says so."). Two outside readers noticed (293).
- "Wait, do I have to become a film director?" (Leiden, "What do you record?") is our own note, and says so.
- The drawn map is only there without WebGL now (29). Let it go altogether?
- The shots that are still wanted: `film/REAL-FOOTAGE.md`.

## Rounds

### 284 · The site comes up under the film (the owner, 2026-12-27)

"Now i want the entire site to seamlessly floe out of this story not as this journey. That's not functional, but the same story, which the other session started on but was quite meagre about, substance wise, finally it merges
seamlessly into the toolbox but we may need a new toolbox a well for an integral site that does everything". Read and written up in `website/ONE-SITE.md`.

**Expected:** that a page which rises under the picture, with the picture and its sentence still above it, reads as the same place said in full, and not as another site; and that the story's own order is a better contents than a list of questions.
**Made:** the wider site's branch merged in (its nineteen pages and five sheets). `site.js` gives every page a home in the story; `Page.jsx` is the page under the film (the answer, the four units side by side, moments of the session film,
`more`, the sheet whole and printable by itself, what isn't known, sources, the old toolbox's pages, before and next), and the contents: the story down the left, its pages on the right. Doors: "Read more" on every slide, "The whole story"
on an answer, "Contents" on the wall, and walking on from the last slide. In the address as `?read=`, one Back shuts it. "How do we start?" got the toolbox's fourteen steps, each leading to where it is told.
**Looked at:** at 927x640 and on a phone: the band is the slide in small, the page reads as a page, the contents reads as the story. From a slide's own door the film first walked off to the page's home (a question's room), so shutting
it left one somewhere else: a door now leaves the film where it is; only going on from page to page moves it.
**Kept.** `scripts/travelling-pages.mjs` opens all twenty in two windows.
**The same day, from the wider site's session:** substance for three pages (`wider/content/more.js`: "What do you record?" with the equipment compared and what each unit uses, "Who is in the room?", "Who sees it first?"), merged and drawn: tables
as wide as the page (on a phone every row is a card with its columns' names), what was said in the film as a script, a source under every part. The fourteen steps moved there too. An answer's "The whole story" took a line of its own
and pushed its sources out of small windows (39 faults in the sweeps): it stands where "More on this" stood now, and in a small window the row is that and the first source.

### 285. One address (2026-12-27)

**Expected:** that a page has one address, `/questions/<slug>`, and that it is the same thing whether one comes through the story's door or by a link: until now the
door led to `/travelling?read=…` and the link to the wider site's plain page, two versions of one page. **Built:** `App.jsx` gives `/questions…` to the story, which
opens with that page under its film; `site.js` reads and writes the address; the window is called what the page is called; `?read=` stays for the preview, which
has no addresses. **Seen:** all twenty by their address in two windows, through the door at a place of the story and one Back to it, both sweeps 96 good.
Merged with it: the wider site's "How do we start?" (what Leiden ran into) and the performance session's round 16 (the film rests when the page covers it).
**Kept.** What it costs: who comes by a link to a page fetches the film too (it comes after the page, at low priority). `/sheets/<id>` is still the plain sheet.

### 286. The small drawings, in the page (2026-12-27)

One address had cost the wider site's "What changed?" its own page, the one with eight small living drawings (the wider session said so). **Expected:** that they
belong in the new page, beside what they tell, and that four steps with a drawing each read as a strip. **Built:** `draw: 'changed/gloves1'` on a part or a step
(`more.js`); `Page.jsx` shows it with the wider site's own `Act` (beside a few lines, between a table's name and its body, a panel a step). **Seen:** at 927 the
gloves are two by two, at 1440 four in a row, on the phone one under the other as stills (a second moving picture beside the film is much for it). They play in
the preview too. **Kept.** The first try had four narrow columns at 927: the people were too small to read, and the number floated over the picture.
Merged with it: "What does it cost?", "What changed?" in words, performance 17 (the page's HTML names the page's code first, the film's after).

### 287. The contents is the story, in pictures (2026-12-27)

All nineteen pages have their material now (the wider site's session; merged, with performance 18 and 19). **Expected:** that the contents, which was the
story's lines with pages beside them, reads as the story itself once every place is a picture out of the film. **Built:** `scripts/travelling-stills.mjs`
(eleven places, one moment each, chosen by hand, none with a photograph of somebody real; `film-strip.mjs` got `--plain` and writes .webp) into
`public/travelling/places/`, about 20 kB each; the contents shows them, and a picture leads to that place in the film. **Seen:** at 927 and on the phone it is a
storyboard down the left with what there is to read beside it. **Kept.** Make the pictures again when a scene changes.

### 288. The old toolbox's clips, and two pages it still had (2026-12-27)

The wider site's session went through all 74 pages of the old toolbox (`wider/OLD-TOOLBOX.md`: where each went, what is still only there, what was left on
purpose). Two subjects were nowhere: they are pages now, and have their place in the order ("How do you keep it going?" after "How do we start?"; "What else
can you use it for?" under "Your turn to teach", which has its own page with it, and its picture in the contents). And three real clips: the GoPro switched
on, the glasses put on, twice. **Built:** kind `clip` (`more.js`, `Page.jsx`): a row of clips, each its picture (`public/travelling/clips/`) until somebody
plays it, nothing fetched before; in "What do you record?" right under the equipment. **Seen:** at 927 three beside each other, on the phone one under the
other. The preview has the two light ones; the third (48 MB) shows its picture there and says that it plays on the site. **Kept.** Not built: a file to
download (the PowerPoint), until the owner has decided about it.

### 289. On this page (2026-12-27)

**Seen first:** all 21 pages whole, on the phone, side by side. They read well, and they are long: "What do you record?" is 24 screens of the A25, with
eleven things on it, and nothing says what is further down. **Expected:** the names of a page's parts as a row of small doors under the answer make a long
page one can find one's way on (the owner: "consistent threads and breadcrumbs"). **Built:** `Outline` in `Page.jsx`: only for a page with four named things
or more (ten of the 21), what is to take along marked as such; a door scrolls there, calmly, under the bar. Not in print. `travelling-pages` checks that every
door has what it names and lands at the top. **Seen:** at 927 one or two rows, on the phone four; it reads as the page's own contents. **Kept.**

**The facts, checked (same day).** The wider site's session had its 21 pages checked claim by claim against the papers by a reader without its context (twenty
corrections, merged), and read the story's 32 unit answers against the units' pages and the papers itself. They hold. One correction: in Leiden the people in
a recording watch it first with the session's *chair*, not "our coordinator" (papers 2 to 4). Left as they are, on purpose: Leiden's "We delete recordings
with faces after use" (the unit's own page says so; paper 4 says "at the end of the project": the page under it gives both, and it is a question for Veerle),
and the aside about AI (the owner's own thought, and it says so in the code). Not in Leiden's answer to "What do you record?": the eye-tracking glasses; they
are in the table on the page under it.

### 290. A page, on paper (2026-12-27)

ONE-SITE.md says a page is one "one can read, find and print"; nobody had printed one. **Seen first** (three pages as PDF): it came out readable, but the
table of what the units use lost its last column (on screen it scrolls; paper doesn't), cards, drawings and steps were cut in two by the edge of a sheet, a
heading stood alone at the bottom, the clips showed their play buttons, and no sheet said where it was from. **Built** (`page.css`, print): tables take the
sheet's width, smaller; nothing that is one thing is cut, a heading stays with what follows; no play buttons; no "On this page", no old-toolbox list; and one
small line on top: "Neoflix · www.neoflix.care/questions/…". **Seen:** six sheets for "What do you record?", every table whole, the drawings whole. Half a
sheet stays white where the four units move on together: left so. `travelling-pages` now also opens every page as paper (tables fit, the line is there, the
bar is not). **Kept.**

### 291. The seam with the old toolbox, walked (2026-12-27)

The owner: "finally it merges seamlessly into the toolbox". **Walked** as a visitor: a page ("How long do you keep it?"), its "In the old toolbox" list, an
old page, and back. It holds: the old page says there is a newer answer and names it, a card leads back to where one was, and Back returns to the page.
**Found:** the window kept the page's name in the toolbox (somebody who came in by a page's own address took that name along; `Page.jsx` put back "what it
was called before"). Now a page only puts a name back if nobody has named the window since, and in the story it is the story's name. And the old page called
the new answer "shorter", which it no longer is: "a newer answer to this, with its sources". **Not solved:** the old toolbox itself (the composition) is
cramped at 927 wide; whether it stays is the owner's decision (OLD-TOOLBOX.md).

### 292. The new toolbox: looking something up, and what there is to use (2026-12-27)

The owner: "we may need a new toolbox as well for an integral site that does everything". The pages stand in the story's order, which is right for a reader;
somebody with a session on Thursday, or a question about GDPR, had no quick way in. The wider site's session made the two modules (`wider/content/tools.js`:
thirty things to use by the moment one needs them, each a part of a page or a sheet; `wider/find.js`: a search through all pages and sheets as one types,
nothing fetched). **Built** on the contents (`/questions`): a field "Look something up" with what is found right under it (the part's name, its page, the
sentence with the words marked), the story in pictures as it was, and "What there is to use" in five groups in place of "To take along" (its four sheets are
in it). Each leads straight to that part of its page. **Found while trying:** Back from a page opened out of the contents left the site (from page to page
is one stop, on purpose). Out of the contents a page is now a stop of its own: Back is the contents again, at the same height, with what one had asked.
**Seen:** at 927 and on the phone; "GDPR" gives eight parts, the second opens at "What a family will want to know". **Kept.** `travelling-pages` looks
something up, follows it, goes back, and opens three of the things to use.

### 293. One door to the contents, from the film (2026-12-27)

The contents is the toolbox's front door now; **looked** at how one gets there from the film: only at the wall of questions ("Everything in order ·
Contents"), elsewhere by way of a page and its bar. And on the phone that one door lay over the wall's first label ("What do you record?" under "Contents");
no check had seen it. **Built:** one small door "Contents" beside the name, in the same spot at every place of the way in (window); upright there is only
room for it at the wall, where it takes the spot "Skip to the questions" has elsewhere. The wall's own door is gone, and with it what it covered.
**Seen:** at 927 at a story place and at the wall; on the phone at the wall. **Kept.** Not solved: on the phone, at a story place, the contents is still two
steps away (Read more, then Contents): the bar is full there. In the questions' bar nothing changed (the name there leads to the start of the path).
`travelling-pages` opens the contents by this door and goes back.

**The units' answers on a page (same day).** The wider site's session had the pages read by a sceptical charge nurse and an attending (readers without
context). About the story's 32 short answers they said: on a page, next to plain text, the headings "sound like a different, slicker author than the rest"
("First a word, then a firm yes.", "Seven years. The state says so.", "It gets us talking."…). In the film they are captions under a picture and stay as
they are. On the pages ("The four units, in short") the caption now opens the unit's answer as its first sentence, in the text's own letter, instead of
standing over it as a headline: the same words (nothing rewritten, and "Seven years" and the yes or no stay where one looks), without the row of headlines.
**Seen** at 927 and on the phone: it reads as a unit speaking. **Kept**; whether the wording itself should be plainer is the owner's (see "For the owner").

### 294. The map, brought up to date (2026-12-27)

Nothing to see. `CLAUDE.md` ("One site, out of the story") and this folder's README said what was true at round 284; since then the pages got their
substance, their address, the contents became the toolbox (looking up, what there is to use), a page lists its parts and prints. Both say so now, so that a
next session starts from what is there.

### 295. The way on, with its picture (2026-12-27)

**Expected:** at the foot of a page "Before this" and "Next" are two cards of words; with the picture of where they lead, reading on is the story going on,
as on the contents. **Built:** each of the two carries the picture of its place of the story; a question's page the picture of that question's room in
Leiden (eight new stills, under the page's own name in `public/travelling/places/`; `travelling-stills.mjs` makes them). **Seen** at 927 and on the phone, on
a question, a story page and "Your unit": the pictures are small and calm, the titles keep their size, and the three pages of "Your unit" share one picture
(they are one place). **Kept.** The questions' stills are not used on the contents (there the wall of questions is one picture, and that is what it is).

**A sheet by itself is one sheet of paper (same day).** The wider site's session corrected the sheets after reading them as a data protection officer, a
staff representative and a parent (they promised things a hospital can't keep), and asked whether the longest still fits one page when printed from within
a page. **Measured:** it did not. "Print this" gave the proposal three sheets of paper, the agreement and "What you can tell a parent" two each, the first of
them empty but for the address: the sheet is a box that hides what overflows, and such a box is moved whole to the next sheet of paper and cut there.
**Built:** by itself a sheet no longer hides overflow, is set in paper sizes (10 pt), fills two even columns, not rows of a grid (a short part beside a
long one left a hole), and the page's own air round it is gone (that alone still sent the proposal to a second sheet). **Seen** as PDFs: all six on one
sheet each. `travelling-pages` now prints every sheet by itself and counts. Lesson: I had looked at whole pages on paper in round 290, never at "Print
this"; a button is a door too.

### 296. Every button on a page, pressed once (2026-12-27)

After "Print this": which other buttons had nobody pressed? **Pressed** each kind once: a unit's name, the place in the bar, "Back to the film", the band,
a picture on the contents, "In the old toolbox"; and followed every link of all 22 pages (97 inside the site: all exist; outside: the film and three
papers, each in a new window; no anchor without its part). **Found one fault:** a picture on the contents says "To this place in the film", and gave the
whole journey to that place first: 33 to 49 seconds without a word on this machine (a step on foot takes 22 here). A journey is for who walks; who chooses a
place by name wants to be there. **Built:** leaving a page for a place one chose there, the film lands as after a second press (`flight.soon`, the same
hurry). About 6 seconds here. "Back to the film" where the film already is was right and stays. `travelling-pages` follows a picture and waits for the words.

### 297. What one could ask (2026-12-27)

The wider site's session made looking up take a whole question ("can parents refuse"). **Expected:** nobody tries that if the field only shows words
("consent, GDPR, a camera…"); four questions under the empty field show it and give a hesitant visitor somewhere to start. **Built:** the field says "A
word, or a whole question", and under it, while it is empty: "For instance" and four questions (`ASK` in `site.js`: can parents refuse, a mistake on the
recording, how long we keep one, which camera). Pressing one asks it. **Seen** at 927 and on the phone: quiet, one or two lines, and gone once something is
asked. **Kept.** `travelling-pages` checks that each leads to its page first and that pressing one finds something. On paper the field is left out.

### 298. How much of the pages loads before the film (2026-12-27): measured, left

`site.js` needs every page's title (the door "Read more"), and takes `wider/content/places.js` whole for it: the pages' opening texts come along in the
story's first file. **Expected** a gain for the start on a phone from taking only the titles. **Measured:** that text is 8 kB of the 30 kB (compressed) the
story's own file weighs, and the start as a whole is some 440 kB compressed before any picture (the site's frame 169, React 52, the story 30, the film's
engine 192). Two per cent. **Left as it is:** a second file of titles beside `places.js` would be one more thing to keep equal, for nothing one can see.
The large parts of the start are the frame and the engine, and those are the performance session's.

### 299. Where the story ends and the pages begin (2026-12-27): looked, in order

The owner's sentence ends with "finally it merges seamlessly into the toolbox". **Looked** at the closing place in both windows and walked on from it by
button, wheel and key: each opens "How do we start?" under the film; from there "Next" goes to "How do you keep it going?", "For a head of department" and
the contents (with what there is to use); Back is the film again. Nothing to build. `CLAUDE.md` still said the closing goes on to the old Quick-start: put
right. `travelling-pages` now walks from the wall's ninth room over the closing place into that page. (`leads.to` in `places.js` is only what a browser
without that page would get, and what the smoke check looks up.)

### 300. The line round somebody is a thing, not a halo (2026-12-27; the owner)

The owner: "Outlines are buggy actually, they're more like halos through which anything can pass." **Found:** the line is a second skin, inside out, and
it was drawn without leaving depth. So nothing knew it was there: the line of whoever stood behind ran through it (a hand's ring through a baby's line, a
body's line through its own hand's ring), and so did everything drawn late because it is see-through. **Measured** by drawing thirteen frames both ways:
1,400 to 9,700 pixels differ per frame, all of them on a line. **Built:** it leaves depth (`depthWrite`, `film/outline.js`). What is nearer covers what is
behind, lines included. **Seen** in those thirteen frames, enlarged: lines are whole where they were eaten, rings lie on bodies; the three rooms that mask
each other and the wall of nine rooms hold. One thing moves with it: the fine ink line (the one found from depth, `cel.js`) now runs along the outside of
the coloured line, where it ran between body and line: the coloured line reads as the edge of the body, closed off, not as a glow round it. **Kept.**
Lesson: a still shows a line; only laying two drawings over each other shows what passes through it. (I had first set out to make the name "Neoflix" a
door to the contents on the phone; not begun, it stays in "Next".)

### 301. The name is the door to all of it (2026-12-27)

Left over from 293: on the phone, at a story place, the contents was two taps away (the bar is full). **Expected:** the name itself can be that door; a
name that leads to everything is what people try anyway. **Built:** "Neoflix" opens the contents, in the bar of the way in and in the bar of the questions
(there it led to the start of the path: that is now the first picture on the contents, which lands there). A finger gets more than the letters, also where
only the four dots are left (the questions' bar on the phone). **Tried** in both windows, at a story place and at a question, with a finger on the phone:
it opens the contents, Back is where one was. **Kept.** On the desk the word "Contents" beside the name stays: there the door is also said.

### 308. The small film is aimed (2026-12-28)

**The owner:** "The small story needs to aim the camera better so it's better in frame … It's mainly the vertical positioning that's off, and indeed it varies per scene".

**What it was.** One crop for all: the middle of the room, 5.6 high. But a scene is seldom that high (four people in "An idea" are 2 units, the hall of Leiden is 5), so in the band they stood low and small, and a
column cut people in half at both sides.

**Built.** `scripts/travelling-aim.mjs` plays every scene without its building and measures what of the picture is filled, and how often; who only passes by does not count. That box, per scene and for a question per unit, is `AIM`
in `captions.js`. `besidePage` works out what is free in the strip (between the words and the way on, or between the words and the marks) and fits the box in it: large, whole, in the middle of it. While one walks on the
strip stays as it is and the camera already aims at the next scene in it.

**With it.** Columns are now only the four that are as high as they are wide (what is recorded, on film, round the table, passed on); "An idea", the room and what changed are wide and went to the band. The shots of real life do not
come in the small film: they were a blot at its edge. What hangs from a ceiling fades out behind the words.

**A scene that changes** what stands where: measure it again, and put the box in `AIM`.

### 309. The column comes loose, the text goes first, and the rides are shorter (2026-12-28)

**The owner:** "scrolling down the text should let the sidebar dislodge and scroll into the top so it gives the user some ground … And then top scene readjusts smoothly and with some inertia, to the left to make way for it";
"anything navigation that should stay accessible regardless of where you scroll on the text"; "the skip animations got a bit slow, should be bezier curved more"; and, a little later: "horizontal text panel
transitions shouldn't be at a delay … the text comes first and because the text arrives fast the user gets better context for the animation that plays above … the animation remains unchanged".

**The column** (`Loose`, `Page.jsx`). "On this page" stands beside the text, comes loose on the first px, goes up with the text exactly (a scroll timeline where the browser has one), over the edge of the paper, and stays at the top of
the strip. It says which part one is at; where it has to be shorter than its list it shows the ones round that, and opens when pointed at. First everything was in it, "What we don't know" and the sources as well: in the strip that
was half a sentence of grey, and the list was cut off for it. **Dropped:** those stand under the answer now, two beside each other. Where there is no such column (a phone, the film as a column) a button "On this page" is in the bar as
soon as the row of parts has gone by.

**The scene makes way** (`yields`, `stage.js`): a second frame for the strip without its last 300 px, and a spring between the two that goes a sixth too far first.

**The text goes first.** It waited 900 ms until one stood still; that timer is gone, and so is what the page needed to wait (`laid`). The swipe is 0.45 s instead of 0.6. The scene above goes as it did.

**The rides.** 1.9 s instead of 2.8 (with a wheelchair race 2.7 instead of 3.7), on cubic-bezier(0.7, 0, 0.12, 1): slowly off, very fast, a long landing. Drawn picture by picture something older came out: in the first tenth of a
second the doctor and the recording were gone from the room one was still looking at, and from the first places a huge empty frame came by, because there is one doctor and one recording and the next room had them already. Now the
room one leaves stays whole until it is out of the window (`rides` and `arrives`, `stage.js`). **Kept.** Out of the first-person corridor and the view from above it still goes the old way: there the picture is the room.

**Checked:** `travelling-pages.mjs` also looks whether the column goes along px for px, stays in the strip and names one part, whether the button is there on a phone, and whether the next text is there within 0.7 s.
Merged as well: the wider session's round on "Does it work?" with four studies.

### 310. The empty whiteboard can be written on (2026-12-28)

**First a doubt of 309:** the next text is built at the start of a step now; does a slow phone feel that? On a processor six times slower it holds everything up for 90 to 200 ms, half of it layout. It falls in the first moment of a step, when
nothing moves yet, and the swipe goes on by itself. In parts it would fall where the journey is fastest. **Left as it is**; a real A25 has the last word. The contents' pictures were made again as well: no difference to be seen, so the old ones stay.

**Then the next hover.** At the desk he has nothing to note yet and the board stands empty. Going over it with the pointer now leaves a line of marker, which rubs itself out from its beginning after 2.6 s, and whoever stands near follows the pen
(`writes.js`, `notice.js`). It was on every board first: over his own drawing and over the board film it is a scribble across what one is to look at. **Kept** where the board is empty, **dropped** elsewhere (`full`).

### 311. Far down the contents there is something to go by as well (2026-12-28)

The column of 309 looked at in 927, 1280 (low) and 1720 wide: it holds. But on the contents, the longest page there is, nothing was left once the field had scrolled away, and that is the page one comes to for navigating. **Built:** the same button "On this page"
in the bar there: "Look something up" (which ends with the cursor in the field), "The story, in pictures", "What there is to use". **Kept**; `travelling-pages.mjs` goes down 2000 px and has to get back into the field.

The performance session measured the text that goes first on its slow phone: 150 to 180 ms of standstill before a step begins (was 100 to 133), and in three of the five steps that change the page the hitch halfway is gone. It stays.

### 312. Nobody stands in the words of the strip (2026-12-28)

In a window 1720 wide the scene is as large as the strip is high, so there is room left at both sides, and one sees more of the room than was measured (308): whoever waits just outside it, or comes in, stood in the words, and the lines on the wall ran
through them. **Built:** the spare room goes for 85% to the side of the words (`besidePage`), and behind the words it is hazy (`trv-pg__back`). In "The family sees it" he still comes in past the words, in the haze, and is gone in a moment.
**Kept**, at 1026 as well.

### 313. A short list is a short card (2026-12-28)

Seen by the wider site's session: with two parts "On this page" was a tall card, mostly empty. The height it may at least have was also what it had. **Mended** (`Loose`, `shut`); and where the card ends above the bar, "Back to the film" goes back to its place.
Merged: their round with a district hospital in Tanzania and what people in Toronto asked beforehand; the numbers compared with the two summaries: right.

### 314. Overtaken, and then they come by (2026-12-28)

Expected: a second gag for the rides by a link, by turns with the two wheelchairs. **Seen first:** since the rides got their sharper curve (309) the wheelchairs are in the picture for 0.4 s; nobody can see that it is a race. So the gag goes on after the ride:
one overtakes them halfway, arrives, has forgotten them, and three seconds later they come by behind the scene, in the haze, the one who was behind ahead now (`HURRIES`, `building.js`). And the second: a family on its way to see the baby, the
children in front, balloon and all. The ride itself is as short as the others now (it was 2.7 s for the race's sake).
**Measured** (`travelling-clips.mjs`, which takes `scene@s~` for a ride now) in 28 places and units, twice each: the wheels went through who stood along the wall and through each other, so nobody stands there then and they are further apart. Not in the
office, the theatre, "Who sees it first?" and "The family sees it": there is somebody or something in the way; and not where one wouldn't see them (`HURRY.clear`, `stage.js`). **Kept.**

### 315. The recording gives, and the lock doesn't (2026-12-28)

Expected: the recording is in nearly every scene and the largest thing in it, and it was the one thing that did nothing when it was pointed at. Now it goes askew for a moment, as if one had touched its corner, and whoever stands near looks (`hangs`,
`notice.js`; it isn't in a scene's group, so the stage hands it over). The same for the calendars, for what somebody says, and for Leiden's cabinet, that is too heavy to do much. And Vienna's lock rattles, and stays shut: the one of these that says what the scene says.
**Seen** in six scenes; with a thing in front of it (a head, a sheet) that one is meant, as before. **Kept.** Next: a scene that answers with its subject, like the lock, is worth more than another thing that gives.

### 316. A blind one can't look under (2026-12-28)

Expected: the second of those that say what their scene says (315). In "Is your team all right with it?" and "And the family?" the recording is behind a blind until everybody has said yes. **Built:** touch it and it goes up a little way, a strip of the monitor's line shows, and it
drops again, with one small bounce; whoever stands there looks round at it (`blind.js`, `peeks`). In Vienna, where there is a lock on it, it hardly moves.
**Seen first:** nothing at all: the recording behind it was as large and took the push. What covers something goes before it now, and what is smaller, as the lock, before both. **Kept.**

### 317. Somebody in the theatre has a question (2026-12-28)

Expected: in "Who is in the room?" (and "Who sees it first?" where there are rows) nobody noticed the pointer: an audience is drawn all at once (`crowd`, `seat.js`) and has nobody in it that `notice.js` knows. **Built:** the audience says where its heads are, and whoever is pointed at raises a hand;
the three beside them look round. **Seen first:** a hand without an arm, among twenty heads, is a dot on somebody else's cap. So they have something to ask as well, over their head, and a hand beside it. That reads at once, and it says what the scene says: in that room anybody may ask. **Kept.**

### 318. A unit's name brings that unit on above the text (2026-12-28)

I read a long page from top to bottom ("Who is in the room?", 5000 px). It reads well, but below the first screen the text and the film above it had nothing to do with each other any more, and a unit's name on its card shut the page. **Built** (`UnitName`, `Playing` in `Page.jsx`): on the page of one of the eight a unit's name shows that unit in the film, above or beside
the text, and one stays where one was reading. The one that is on is a full pill, and leads into the film itself. The same names at the head of a table's row do it too (only where the row is about that unit as it is now: "Leiden, in 2018" isn't). So four short answers are four rooms to look into, without leaving the page. **Kept.** `travelling-pages.mjs` clicks one.
Not done: letting the film go along by itself while one scrolls past a unit. Something moving that one didn't ask for, beside a text one is reading, is a distraction.

### 319. The contents at a glance (2026-12-28)

I read the contents as somebody who looks for something, in the owner's window: every place of the story was a picture with its caption under it and one or two questions beside it, so mostly empty, and what there is to use began some 4500 px down. **Built:** picture, caption beside it, questions beside that. A place is as high as its picture now, the eight questions stand in two columns under theirs,
and the page went from 5560 to 4090 px with nothing taken out. Also: four drawn steps stand two and two ("The gloves by the sink" was three and one, as if something was missing). **Kept.** On a phone and on paper it is as it was.
Looked at first and not needed: something for the pointer in six more scenes. The globe turns already; what is left there are people, and they look up.

### 320. The sheets as sheets (2026-12-28)

All seven sheets ("To take along") photographed side by side. Those with four or five parts stood in rows of three, so the last ones were under the first two with half a sheet of nothing beside them. **Built:** from four parts on they run in two columns, read down, as they already did on paper. "The whole of it on one page" went from 911 to 676 px high, the proposal from 1135 to 965; and by luck
the proposal now has what we want on the left and what is to be filled in on the right. **Kept.** (To photograph a page's part: make the window as tall as the page. Taking the scroller's clipping off instead shows only the background.)

### 321. What is on the page, also beside the film (2026-12-28)

The first screen of all 21 pages side by side, in the owner's window. Seventeen show "On this page" at once; the four with the film beside the text ("Does it work?", "What does a session look like?", "Can two units watch together?", "What do you record?") showed it only as a button, and only after one had scrolled past a row that is under the first screen. The owner asked for the opposite ("anything navigation that should stay accessible
regardless of where you scroll"). **Built:** there the button is in the bar from the start. **Kept.** Considered: the whole list in the column with the film, which has room above and under the scene. With eight parts in 180 px it is as high as the scene, and the scene is what that column is for.

### 322. Every place of the story has an address (2026-12-28)

I wanted all sixteen scenes side by side in the owner's window and got sixteen times the first one: only the wall and the questions had an address. So whoever reloaded at the desk was back at the beginning, and nobody could send a colleague a link to one scene. **Built:** `/travelling?at=desk`, `?at=notes` and so on, by the name each place has in `places.js`; the address goes along as one walks, with nothing added to the history, so Back
does what it did. The first place has none: that is `/travelling` itself. **Kept.**

With that the sixteen could be looked at after all, and in the corridor "at your back." stood behind "Read more", in every wide window. The words stand higher there now. The sweep knew: its part `tale` reports it in four windows, but I had been running only `phone` and `desk` since that button came. A check that is not run finds nothing; the three go together from here on.

### 323. A ground under the route (2026-12-28)

After the story the questions, twelve of the 32 side by side in the owner's window. Eleven stand on the pale floor and the route under them reads well. At "What do you record?" the picture goes all the way down, and there "The room", "Your team" and "The family sees it" lay over teal heads and a monitor. **Built:** a fade under the route, in the floor's own colour, so that where there is floor nothing is to be seen of it. **Kept.** The sweep cannot find this one: it measures words
against words and buttons, not against the picture. That takes looking.

### 324. The wider site's corrections, and three parts are a list too (2026-12-28)

Merged 2d96a7a from the wider site's session: a fresh reader held the newest parts against their sources. Three things we had wrong are right now (Pemba recorded for four weeks; twelve of its mothers had not answered, which is not the same as uncomfortable; trauma centres that stopped had named problems, not reasons), and "Does it work?" has one table of studies, newborns first. Joining two tables left that page with three parts, and "On this page" came from four on: so it went, a round after it had come (321). Beside the
film it comes from three now: the page is some 3,500 px long, and there the button is the only way to what is under the first screen.

### 325. Clear of the signposts (2026-12-28)

The other twenty answers side by side in the owner's window. Most stand well. The parents in Vienna ("The family sees it") sat behind "Same question", and so did the birthday in Melbourne ("Keeping it"). Rather than go on looking by eye I held the measured box of every scene (`AIM`, made for the small film) against the signposts, in two windows: that found the same two and one more, the pair that watches by themselves in Philadelphia ("Who sees it first?"). **Built:** Vienna stands higher; in Melbourne and
Philadelphia the words went from over the picture to beside it, where whoever brought the recording goes off, as with the other units. In Melbourne's room the last line of the sources ran into the chairs and is on two lines now. **Kept**, and the sweep does this sum from now on for the wide windows. What a measurement was made for is not all it is good for.

### 326. The balloon gets away (2026-12-28)

The third gag for the rides by a link, and the first that goes on from another: after the two wheelchairs and the family with the balloon there is, the time after that, only the balloon, with the child jumping for it and somebody with flowers running after the child (`loose`, `passers.js`). It is just out of reach, and jumping gives it a push. **Seen** in nine pictures behind the round table; nobody goes through anybody in sixteen scenes and units. **Kept.** They come by for some three seconds, in the haze, one
ride in three: who is reading misses nothing.

**Found with it:** by a link back to where one had just been, nobody came by, and the turn was gone all the same, so somebody who goes to and fro never saw the next. That way is still laid from before, with who is on it. The turn stays for the next ride now.

### 327. Figures on the pages (2026-12-28)

Merged from the illustration session: 45 figures on 20 of the pages (`wider/figures/`, its own `LOG.md`). **Looked at** on seven pages, whole, at 1026 wide. What was a table is now something one sees before reading: the one nurse among fourteen doctors in 2018, 28 days next to seven years, who moved between Leiden and Vienna. The words are still there, folded under it, and
the build fails when a figure no longer says what the page says. **Kept.**

It also saw that a step from `?at=desk` now and then did nothing in the check. Twenty-three tries at all moments, thirteen of them on a processor eight times slower, all went. What is left is the one frame between the picture and the listening; the story listens before the first picture now, and the check says whether the key was heard.

### 328. Shorter answers, and three more figures (2026-12-28)

Merged from two sessions at once: the seven longest answers are up to a third shorter (what stands in the table or the figure under it is said there only), and the units side by side, what they use and two years of sessions can be seen. **Looked at** three of those pages, whole; the qualifications are still in the answers. They fit each other: a figure lets the text above it say less. **Kept.**

### 329. A part lands where one can read its name (2026-12-28)

Seen in a photo of the preview: whoever goes to a part by "On this page" or by a link found its heading half faded. The text brought it to 18 px from the top, and what fades there is 34 px high. **Measured** on all pages: 73 of 73 landed in it (two more are too near the end to come up that far). Now 34 px, and all are clear; `travelling-pages.mjs` clicks one. The fade came with the text's own scroll and nobody had
looked at a page straight after a jump. **Kept.**

Merged with it: a small picture at the foot of each unit's card on the eight questions, by the illustration session.

### 330. Reading along with a picture (2026-12-28)

**The owner**, about the figures: "The illustrations shouldn't cannibalise the text but enrich the text though the text can be rewritten to use the illustrations where appropriate. We're going to handhold the user through everything and the tex and illustrations can overlap and dance and riff and interact." And while it was being built: "We have no quantity constraints. We're building a gentle and pleasant story. Medical professionals are overwhelmed as it is, they're also practically inclined.
Slow and steady."

That is the opposite of what 328 praised (a figure lets the text say less). **Built** as the example, on Who is in the room?: "Who comes, and how often" is one room that stays while the text goes by (`wider/figures/Walk.jsx`, `comes.jsx`). Fourteen doctors and one nurse; the text says that nurses were invited, and they walk in from where the text is; walls come down in Melbourne; it ends with five people on one's own ward and two things to arrange. The words point at whoever they
are about, once, one after the other, and pointing at somebody lights up the words.

**Seen** at 1026 and 1440 wide and on a phone, every stop. The first version was too quick and had the next paragraph already in view: now there is one paragraph at a time, a stop more for Leiden, and everybody takes 1.7 s to walk. The table is still there, folded under it, for who only looks something up. **Kept**, as the pattern: `wider/figures/BRIEF.md`, "Text and picture together". From here text and picture of a page come from one hand: the pages are divided between
the two sessions.

### 331. Caps that are caps, and the second walk

The owner: "The figures are starting to look like they're wearing hijabs or niqabs rather than medical caps". Right, and the reason was one line of drawing: an ellipse of face in a round of colour, so that the
colour went under the chin as well. The film never had that; its cap covers the top half and slants to the nape. The flat people now wear that one (`CAP`, `figures/people.jsx`), everywhere at once. Two things came to
light by it: a knot in the middle of the back of a head is a nose, so it moved to the nape; and the parents had been wearing caps all along, against the owner's rule of 2026-12-22. They have hair now, as in the film.
**A simplification is worth holding next to what it simplifies**, once, large.

Second walk on `/questions/the-room`, "What people said afterwards" (`figures/forms.jsx`): a head for each of the 297 times somebody came. The first version had everybody change places at every stop, a swarm; now
whoever fills in a form stays seated and the others get up, so that the empty seats are the four in ten nobody knows about. That is also what the text says there. The answer at the top of the page has back what was cut
for the figure (fourteen doctors and a single nurse; the senior nurse whose concern Ruben can answer).

Merged: performance round 25 (a6fab3f), the wider site (9ca4897), illustration (0d05a4e).

### 332. Three walks from the other two, and one body

Merged: "Step by step" on `/questions/how-to-begin` (the wider site, a5ded27), "Asking three times" on the-staffs-say and "On the day" on what-is-recorded (illustration, 49bce5c). Looked at every stop at 1026×712: they
hold the pace, and they end on the reader's own ward or this week. Both had made a `stage.jsx` within the same ten minutes; the wider site's is `cast.jsx` now. All of them had copied the old head along
with the room, so the people in a walk are drawn in one place from now on (`Body`, `figures/people.jsx`). My first merge was committed with its conflict marks in it, because a `;` stood where the chain should have
stopped; it never left this machine without the repair on top.

### 333. Two more walks, and merging without accidents

Merged: "If something goes wrong" on `/questions/a-mistake` (the wider site, 2d0e61f), "How long, where, and for whom" on kept-for (illustration, c265794), performance round 26 (only its log). The scale that moves on from two months
to seven years, so that 28 days all but disappears, is the best a picture has done for a text so far. Corrected while looking: parents with caps, and "you" written across somebody's head (it stands under the feet
now, in the front row). The names the sessions had given their files themselves are kept: `stage.jsx` (the wider site), `props.jsx` (illustration).

For next time: `figures/all.jsx` has one figure on a line now, so that three sessions can add to it; a merge goes through a check for conflict marks before it is committed; and git may take a renamed file for a removed
one, so look at what is deleted. The 297 heads of round 331 run at 20 to 28 pictures a second for two seconds at two stops on the slow phone profile, and smoothly otherwise (the performance session's numbers): left as it is.

### 334. Five more, and a warning to ourselves

Merged: does-it-work and to-decide (the wider site, 30b759a); the-first-look, the-familys-say and the-family-sees-it (illustration, d8cde63). Looked at all thirty stops at 1026×712. "How it was for parents in Leiden" is still on
purpose: four of the children had died, so nobody there walks, hops or waves. "Does it work?" says of every study what is weak about it before the next one comes. Put right: a nurse with her cap against a bar (Norway).

Twelve walks on eleven pages within two hours, and most have the same room with the same people in a row. Each of them is good; together they could become the format that the owner wanted to leave. Hence a paragraph in the figures'
`BRIEF.md` ("When every page has a walk"): from here on variety and rest rather than more.

### 335. The room, from top to bottom

Merged from the wider site: being-recorded and what-it-costs (bfc8ad8); they were ready before the request for variety came. The best thing in them is the dashed, empty bar for the hours nobody has described.
The request goes for my own page as well, so I read "Who is in the room?" whole. Two walks stood back to back, and after them came a third crowd of heads (101 of 125) for one fact. Now "What had to be adjusted" stands between the
walks, as a rest, and it introduces the nine months that the second one speaks of; the 101 is a sentence in that walk. "So the form changed" became "So the sessions changed", since forms are what people fill in, a little further on.

### 336. The page's name in the story box, and "Back to the film" at the head of the index

The owner (2026-12-28): once the page's title scrolls away it "takes the place of" the film's words in the story box, "the user never loses sight of what page they're on", and those duck away until one is back at the top. The name comes
up from below, the way it was going; the words go up and away before it; at the top it is the other way round. It happens as the last line of the title goes into the fade (`NAME_GOES`). Pointing at a mark of the story still says that place.
In a column and on a phone too, where the bar has no room for the page's name.
And: "it's better if the back to film is part of the sidebar that moves to the top … a nice comfortable strut against the top". It is the head of what comes loose now (`Loose`), so the dodge with its overshoot is gone, and with it the
room it took. The contents, a phone, and a film beside the text have no such column; there it stays in the bar.

**A merge that git calls clean can still be broken.** With a09f856 one import in `figures/all.jsx` was gone. The build passed, `figures-check` passed, and not one figure came on any page, since the door swallows the error. I only noticed because
I photographed the walks at phone size. `figures-check` now fails when a figure's name isn't imported. It was never in the preview.

### 337. A line with lines of its own, and room round the way back

The owner (2026-12-28, with a screenshot): "now the outlines appear to have their own thin black stroke on the inner and outer side". They did, since the outlines leave depth (fb7428f): the older, finer line is drawn wherever the depth
jumps (`cel.js`), and so it went along both sides of the new one. The outline now says in its alpha that it is a line (`LINED`, haze.js, just past the most haze there can be), and neither it nor what lies against it gets that finer line.
Things without an outline keep theirs. The opening is a recording, so it has to be baked again with it.

And of the index: "'back to the film' should sit at the vertical center of the strip", with "comfortable headspace" and space "in between it and the index", and more padding at the sides. The button stands in the middle of the strip, however
high that is; the card goes on over it to the top of the window; 26 px under it, 28 at the sides. For that room the index hangs a little into the text, as far as it fades there, and shows the part one is in with its neighbours.

### 338. The pages get forms of their own (merged)

From the other two sessions, up to 8fac3ed and 6c018dd. After a stretch in which every page had a walk, most of these have something else: half an hour as one long picture that goes by (What does a session look like?), what people were
hesitant about as four pairs, a family's questions with what to have ready, the road of a recording until it's deleted, and three pages that are told in text with one drawing. Looked at whole at 1026 wide, and the long picture going by in a
window and in pieces on a phone (384 x 700). A check that looked after a fixed time failed on a busy machine, here and there; it waits for what it looks at now.

### 339. The walks on a phone, and light behind the title

Five walks looked at at 384 x 700, stop by stop (what-is-recorded, does-it-work, a-mistake, the-first-look, what-it-costs): the picture stays over the text and everything can be read. What did stand out is the strip over them. Since the page's
title stays there (336), it has to be readable all the time, and on "What if a mistake is on it?" the film walks through the corridor, with doors going by behind the words. There is light behind them now, in every strip: in a room one doesn't
see it, since that wall is bare already. Merged as well: "On the day", seen through the camera (6de6624).

### 340. No gleam round the ring

The owner (2026-12-28, with a screenshot of the first scene, everybody in it): "This blue streak that goes round the circle is distracting and also seems to intersect the characters". It was the gleam for a slow phone, for as long as nobody
has come yet: flat, over the picture, and so over whoever stands there. In four ways of coming in (as it is, four times slower, the video three seconds late, from a page) it was only there with nobody in the ring, so how it stayed on isn't
known. It has no work left either: since the opening is a video they are there within a second or two. Out, and the ring stays white.

### 341. Dashes in the thin line: tried twice, dropped twice

Enlarged three times, the fine line round things (cel.js; not the outline of people) goes in steps where it is nearly level, on a screen with one point to a pixel: the depth it comes from has one value to a pixel. The video of the opening is
recorded larger and hides it. Tried: the film drawn one and a half times finer on such screens (2.25 times the points, and the steps are still there), and the line weighed with its four neighbours at an edge (hardly to be told apart). At its
real size one hardly sees it to begin with. Both out. If it ever comes back: a second pass that looks for where a step ends, not more points.

Merged: "Outside neonatology" tells three studies, one of them without a clear difference (45b3c93); what-is-recorded and the-staffs-say open with two paragraphs, and the other 45 of the 125 hadn't recorded a procedure themselves (9bceae9).

### 342. White round the text

The owner, to the illustration session (2026-12-28): "Yeah good, make sure the text has plenty of white space padding for a calm vibe". They did it for every page (ed331de): one margin, `--edge`, that the text, the bar, the strip and its
marks all keep; about twice the space between parts; more between lines and in cards, tables and sheets. Looked at here with the frame: strip, column beside the text while it goes up and once it has docked, film beside the text, and a phone.
Nothing had to be moved for it. New things on a page take `--edge` and not a number of their own.

### 343. The words stand in the picture on the pages too (2026-12-28)

The owner: "the background blur overlap doesn't work yet because the text and image are still separate and cleanly divided", and of the rings round the bedside: "large concentric rings which is
calm enough to slip it behind the text with a blur". Right: text and picture each had a column, so there was nothing to blur. Now the room of a walk is as wide as the page and the words stand
in it; there it is out of focus (`Walk.jsx`, `Beyond`; `figures.css`, `.nfg-walk__soft`). What was off stage before stands behind the words now: whoever isn't needed yet waits there, near by, large and
vague, and walks into focus when it is their turn. The rings run on under the text and nothing else stands there. The title of a picture moved to the right, away from the text's own.

Dropped: a monitor behind the words. Blurred it was a dark patch that looked like the highlighter. A window stayed, pale. On a phone nothing changed: there the picture is above the text.

Then turned down from 7 to 2 px, with a little more white over it. The owner, of the figures: "too blurred, you can still use the original element but it should sit slightly out of focus so it's not
obtrusive … camera effects are appropriate, only subtly". At 7 px it was a smudge; at 2 one sees colleagues, or the servers, and the words stay easy to read.
Merged with it (db89128, 13f44ec): the people in the figures have the build of the film's, every screen shows the film's own picture, who has hair has an ear, the titles that said the same twice are
gone, thirteen small corrections against the papers. The performance session has been ended by the owner; its rules are in `PERFORMANCE-LOG.md`.

Also: on a phone the light behind the title in the strip goes no further than the words (it made the people beside them pale). Merged: the softer highlighter, drawings out of focus behind their own
labels, `other-uses` and `like-ours` retold. New: a session for footage in warm, real colours (`film/FOOTAGE.md`).

### 344. An ear for who has hair, in the film too (2026-12-28)

The owner, of the drawings on the pages: "Maybe a small round ident in the headpiece for the characters that have hair, to suggest ears and differentiate them from caps which also separates them from
medical personnel". The drawings had it, the film didn't, and they stand above each other in one window. Three tries: a round piece in the colour of the face in the middle of the side (looked like
headphones), a notch cut out of the hair itself (got a corner at the back), and the round piece at the hairline, so that it opens into the face. The last one stayed.

Seen on the way: the hairline was ragged from close by, because it was two coarse balls cutting through each other. The hair is now one shape whose edge is worked out (`hairGeometry`, kit.js), with
fewer triangles than before (it stops where the head begins). The passers in the corridors have it too. The opening doesn't change: nobody in it has hair.

### 345. The eight question pages held against their sources (2026-12-28)

A fresh reader held the seven question pages and the-room against the papers, the toolbox and the units' own pages, as the wider site's session had done with its thirteen. Thirteen differences, none in a
study's result; corrected. They were all of one kind: something said a little rounder or wider than the source has it. The largest: Melbourne does film the whole room; its eight mixed sessions
were junior doctors with consultants among others, not doctors with nurses; the reason why Leiden recorded what it did was ours; "much of it follows from whether people can be recognised" holds for Leiden only.
Drawings can say something wrong as well: 80 blue heads made 80 doctors of "80 of 125", and 52 filled weeks a number of Vienna's "weekly".

Not checked, since we don't have them here: Weimar 2025, den Boer 2021, Hill 2026, Murray 2025, Dainty 2021. The pages don't contradict themselves about them. Hill 2026 is worth a look in the paper: nine
hospitals on one page, eight programmes on another.
The film sweeps ran again for the first time since the new outlines: 336 places, all good.

### 346. What is on film has warm, real colours (2026-12-28)

The owner: "giving everything that's "footage" rich warm realistic colours to set it apart from the purgatory mood in the rest of the website. That way the footage becomes the star of the show, the reality that we
can transmit and share and care for". Made by the footage session (`film/FOOTAGE.md`, its log has the decisions); merged here. Looked at on the way in, too: from the pale corridor through the lens into the warm one
is the best moment of the walk now. Opened directly at `?at=rounds` the light under the words is there a moment before the picture is: only on a slow machine, and passed on.
Passed on as well: outlines in bright green and yellow round who walks by (the owner wanted outlines not too saturated), and the first head one passes is one big orange ball.

### 347. The line lies on the thing, and is its own colour (2026-12-28)

The owner, with a picture of the thought: "We have to rethink that dirty black outline … it's a thin half-pixel space sitting in between the asset and the void. I suppose dropping the blackness and making it
slightly thicker but intruding on the asset itself will solve some of it." It does. The line was one pixel wide, where the edge itself is half a pixel of the thing and half of what is behind it, and nearly the ink's own
colour: on white that is dirt. Now it looks 2.6 px to either side (`WIDE`, cel.js), so it comes in from the edge, softest inside; and its colour is the thing's own, a little deeper and a little towards the ink
(`TINT`), never darker than that: periwinkle on white, on film a warm one. The first try, 2.1 px and deeper, was still a bit grey on what is shaded. The opening has to be baked again for it.

### 382. The column speaks more softly than the text (2026-12-29)

The owner: "the sidebar shouldn't be louder than the text so create muted colour versions, still readable but washed", half of the colour with the pointer over it and all of it for the one thing one points at. And meanwhile: "Not the film.
But definitely the warm footage."
**Built** with one number, `--lit` (0, 0.5, 1; `column.css`): every colour in the column is mixed from its own and one washed blue-grey, which is 4.9 to 1 on that ground. The black button is a pale one until one is on it. First the film had a
veil as well: too much, and it is gone. The film's last pass now washes only what is warm (`calm`, `film/cel.js`), so the cartoon stays as it was and the recordings in it, on a screen or all over, go quiet.
**Kept.** What it taught: "what is on film is the only warm thing there is" is a rule one can build on; no list of screens was needed.
**After it:** with reduced motion the film draws one picture and no more, so it was never washed: the first one now is at once. And the small pictures lose less of their colour (0.7): with less left, a warm one went a muddy grey.

### 425. The check of the whole story is green again, and two new sessions (2026-12-30)

travelling-sweep had three complaints nobody had looked at. A click on a source: it used to open a card, and opens the page under the film now, so the check follows it there and back. "Toolbox 10.1" hung out of its card without a film (a title of three lines): the card grows with its words. The others
were a busy machine. Merged: illustration 115 to 117 (a calendar, a scene at "Who does it belong to?", phone pace for the figures with a picture at every step), the wider site's new part, and the Framer bridge as a folder of its own (`website/framer/`; nothing on the site uses it).

**The owner:** an FAQ "about Neoflix itself and not about the process" (a fee: absolutely not; paid by the KNAW Van Walree Fund; taking part, sharing, feedback, speakers), and previews as in the CMS and Gitzbook, but whose "complexity depends on the context in which its shown and also the target". Each has a
session with a heartbeat: `claude/neoflix-faq`, `claude/neoflix-previews`.

### 426. One picture that grows, and a card into the text (2026-12-30)

The owner, about the small film beside a text: "there's a hover scale effect and a recoloring which is a second layer on top, that's fine
[…] The problem is that they don't scale and thus heavy ghosting shows", and: "I mean scale synchronously".

**Cause.** With the pointer over it the footage gets its colours back: the picture of that moment is kept and dissolves into the new one
(`cel.keeps`). The camera already goes in at the same time (`lean`), and the kept picture stayed as large as it was. **Now** it is drawn every
frame with the same scale and the same shift as the live one (`goes` in cel.js, worked out in stage.js). Seen in slow motion, old beside new:
everybody double before, one clean picture now.

The owner: "'Your Team' story slides don't have cards that point to the text sections, they only point to more story beats." True for all
eight questions: there it was only a small link, "The whole story". **Now** they have the same card as the story, in the same spot: "Read more",
with the question (`doorTo` in world.js). In a window lower than 600 px, upright and on a phone the words need that spot; there the
link stays under them. In a narrow window one link stands under the words instead of two.

Merged: the FAQ about Neoflix itself (`/questions/about-neoflix`), the researcher's strip in four pictures (two-units), the footage's second round (four
new shots), illustration 118, and the wider site's round 137. The owner wants the small real cards under the answers renewed from the fuller
material: with the footage session.

**Caught on the way:** in the built preview the pages of text had lost their styles. The builder took the first stylesheet it found for the main
one, and with a new file name that was another one. It now asks for it by name, and `travelling-preview-walk.mjs` also opens a page of
text and fails when it is bare (tried on the broken build: it does).

### 427. Previews at the links, and the real shots as a glimpse (2026-12-30)

Merged and looked at. **Previews** (`peek/README.md`; the owner: "the preview thumbnail's complexity depends on the context in which its shown and also
the target that it is showing"): a tag in running text, the drawing or table itself beside a list, a page's parts at "Next".
**Real footage, round 3** (the owner: "impressionistic, just vibes and brief social proof"): no frame and no corner, sharp at its heart,
dissolving into the room. Seen at 1185 in all five places. In `together` it passes partly behind the screen; there it still reads.
Not tried: a real phone, a real graphics card.

### 428. The words make room for their card (2026-12-30)

The card of round 426 stood in the way: under four answers with a quote (Leiden at what is recorded, the first look and the room; Vienna at what changed) the
links lay on it, also in large windows. I had only run the narrow half of the sweep; the footage session ran the other half and saw it.
**Now** the words end above the card: a block that would reach it goes up by just that much (`place` in Words.jsx: `translate: 0 min(-50%, …)`,
because only there its own height is known). In a narrow window an answer with a quote leaves out its links; the page has them.
**Learnt:** what is added to the film's foot asks for the whole sweep, `desk` as well as `beside`.

Merged: the five small portraits beside a quote, new from the owner's own shots, each of who says it while they say it.

### 429. Pictures for the FAQ (2026-12-30)

Merged and looked at (1185 and 384 wide), from the illustration session: a price tag with a nought, the recordings behind a lock in one's own hospital, an empty cookie jar, and
"What can we use and share?" as a card by kind of material, with its text in full folded under it. No words changed.

### 430. The one red spot in the story's check was the check (2026-12-30)

`travelling-sweep.mjs tale` had timed out at "narrow: s:1" since the phone got its own pace, and everybody, I as well, took it for a slow machine. Run alone it failed every time.
In a window as narrow as a phone the story is told in beats, also with a mouse (`isPhone`: under 480); the check only counted on them with a touch screen, went one
beat on and waited for the next place. It now goes beat by beat there too: 201 places instead of 167, all good.
**Learnt:** a fault that is always the same one isn't the machine.

Merged: the second round of the previews (a read-along picture is shown at the stop that says most; none is ever empty).

### 431. "Contents" on the questions too (2026-12-30)

At every place of the story there is a button "Contents"; at the questions it was gone, and the name Neoflix led there without saying so. It stands in the panel now, in the
same spot beside the name; upright beside the pause button. Measured with the longest name ("The family sees it") in nine windows: nothing touches. A phone has no room for it
and keeps the door in the pages.

Merged: a second scene beside the longest text on "Outside neonatology"; the team's sheet half a point smaller on paper.

### 432. Paper had the window's air (2026-12-30)

Found by the illustration session: between two sections there should be 56 px on paper, and there were some 200. `page.css` said so, but `layout.css` is read after it and says
how it is in a window. The distance is now decided in one file, for both (`layout.css`). All 22 pages together: 140 sheets, from 156. Looked at: does-it-work, what-changed,
the-familys-say, about-neoflix. **Learnt:** when a value moves to another file, its exceptions move along.

### 433. A night of merges, checked; and the source note (2026-12-30)

Run again after some twenty merges: opening (0.04% other than the film), gestures, the story on a phone, the walk, behind the words: all good. (Four heavy ones at once made two of
them fail; alone they pass.) Left was what `travelling-behind` had been saying for days: "staff:0: the source note touches All four". Measured for all 32 answers in seven windows
it was more: the three Leiden answers with two sources ran into the hospitals, or nearly, at 821 to 927, just above 1330 and upright. Such a note takes two lines now, everywhere, and the
hospitals stand a little closer in a narrow window: at least 10 px free.

Merged from the illustration session: a small scene under each strip of "What gets missed"; 22 pairs of heads that were close and turned to each other, moved or turned (the owner's
"it looks like they're kissing"; `scripts/figures-pairs.mjs` finds them); the squares of "Even with a stopwatch" show by how much.

### 434. Heads together, looked for in the whole film (2026-12-30)

The illustration session measured its drawings for two faceless heads close and turned to each other; the film, where the owner's remark came from, had never been measured. `travelling-heads.mjs
--pairs` does that now: all 67 minutes in 41 seconds. Eleven times it lasts longer than a second; nine are people passing, talking in the back row, or a parent and somebody else over a
child. One was wrong, up to fifteen seconds at a time: the middle room of `wider`, therapist and patient forehead to forehead at the bars. Whoever walks now stays a step further off (hardly at the
wall, where there is no room), and when it is done the two stand side by side and look out, proud, and at each other only for what they do together. **Learnt:** `turn` is the body, `see` the head.

Merged: in "Even with a stopwatch" it is *more than* half of the 48 (27, counted once more in the paper's table by the wider site's session), on the page, in the drawing (5, 22, 17, 4) and now on the
phone too; "Who does it belong to?" shows with whom each publication leaves the recording.

### 435. The baked pictures, held against the film (2026-12-30)

The film was measured in 434; what is baked from it wasn't. The 24 pictures of the small acts (`public/wider`): nobody forehead to forehead. The 40 pictures of the places, drawn again and compared
pixel by pixel: 38 the same, only `wider` was one round behind, and is renewed. So they can be made again at any time and nothing else moves (`travelling-stills.mjs`, two and a half minutes).

Merged: "Who does it belong to?" now accounts for all eleven publications; the wider site's session looked up our other rounded numbers again.

### 436. Everything that can be clicked in the film, clicked again (2026-12-30)

Not run since the "Read more" cards and the calm phone. All 163 ways (mouse, finger, keys, and in the strip beside a page) lead to their heading, and Back is the scene again; no card lies over a thing.
What was behind was the check: a phone has had nothing to press in the picture since its own pace (e74b7df), so the finger is now a tablet's (1024 x 768); and a sheet begins some 130 px down since the roomier
spacing, which counted as "doesn't land". Each wrong one waited 50 seconds, twice: 26 minutes without a word. It now says each fault as it is found. In two halves: two and a half and five minutes.

Also run again: memory on a phone (228 MB at most over 24 slides, no more than before the new footage) and heads (67 minutes: nothing in anybody's head).

### 437. A board for the look (2026-12-30)

**The owner:** "Framer probably wants to see one of those design pattern sheets that break down all the elements and allow them to be tweaked through it all like a control board … it
demonstrates clear ontology, so let's give them that."

**What it needed first:** one list. Colours stood as numbers in some 850 places. Now `look.js` has 24 things one can choose, in six groups (people, colours, type, space, corners, movement), each with
a sentence on what it is for, and 50 colours that go along with them. Pages, drawings and peeks say a colour by its name (`var(--c-doctor)`); `look.css` is written from the list, and
`scripts/travelling-look.mjs` (in the build) fails on a name that isn't there. Held against the build before it: every element of 23 pages in two widths looks as it did.

**The film listens as well** (`film/tints.js`): whoever is the doctor, the nurse or the senior is so by one colour, so their clothes, skin, mask, gloves and the line round them can go along. What is
on a recording keeps its own colours: that is real. The room does too.

**The board** is at `/travelling/?look` (`Board.jsx`): left the controls, right everything from small to large: people, colours, letters, things, a text with a drawing, steps, a table, what was said, a
passage, a sheet, what leads somewhere, and a living scene. None of it is a copy: they are the parts of the pages, with their own words. Pointing at a colour says in how many places each has it, and
whoever hasn't steps back.

**Not in it:** shadows (they differ per thing, and nothing is gained by turning them all at once), the colours of footage (the owner has settled those), and the small pictures of the places, which are
baked. The opening video is baked too: with another look the film begins without it.

**A trap:** `.trv` has `justify-items: center`, and browsers now do that to plain blocks as well: what stands in a `.trv` without a width of its own shrinks to nothing.

### 438. The board to its ends (2026-12-30)

**Expected:** whoever gets a slider drags it to its end, so every page has to hold there too: letters 0.85 to 1.25, lines 480 to 820 px, corners 0 to 2, sections close together and far apart.

**Tried:** `scripts/travelling-layout.mjs --look letters=1.25,measure=480,air=0.3,corners=2`: the check there was, in another look. With our own words four spots gave way, all with the largest
letters: the road a recording takes (kept-for), the sound in Leiden and a table (what-is-recorded), and "Afterwards", broken in two (a-session).

**The cause was one:** a section goes by the room its frame has, but that room was in pixels, and with larger letters the same pixels are less room. So the frames are measured in letters now (`em`):
80 breakpoints, 640 px is 37.65 letters. At our own size nothing moved; larger letters fold a section sooner, as a narrower frame would. The build refuses a new one in px.

**Kept.** With texts twice as long *and* the largest letters some cards are still squeezed; that is two extremes at once, and left.

The column beside the text, which that check doesn't look at, by eye in five windows (round 439): it holds, and leaves "or scroll over it" out by itself when there is no room for it. A title of three lines
touched the film, so that one grows less than the rest; and the space under "Back to the film" grows with the button now.

### 440. A picture for "Contents" (2026-12-30)

At the end of a page both ways on have a picture of where they go; only "Contents", on the first page and the last and where a thread ends, had none, and stood there like a card that hadn't loaded.
It has the wall with the nine little rooms now: everything there is, in one picture. **Kept.**

### 441. One room, one floor (2026-12-30)

On "What do you record?" the same operating room had a purple floor through the glasses and a brown one from every other camera, and in the collage they lie side by side. The owner had said it of the first
("floor should also be colder hue", 2026-12-28); it goes for the others as well (`floorLit`, `film/palette.js`). **Seen**, in all four units: the faces and the child stand out, where they lay on their own colour. **Kept.**
Looked at in the same round and left: in `together` the real shot passes partly behind the screen (it gives depth, and one sees who it is), and somebody's flat head there is a hop, drawn on purpose.

### 442. The story is a conversation (2026-12-30)

The owner: "The story's narration can be better and it can work like a dialogue. Dark text makes claims, lighter blue texts asks clarifying questions that the dark text then clarifies in the next slide." On the first version, where the
blue voice was the reader's ("Couldn't I just explain it?"): "I don't think the second voice should be first person." On the second, all questions: "The second voice shouldn't just ask questions, it should have its own conclusions."

All sixteen places are written again (`places.js`; the lines stand under each other in README.md). What it taught:
- **Three versions, and each remark made the second voice more of a person.** With only questions it was there to hand the other one his lines. With a conclusion of its own ("If they can't follow it, others can't either.") the next slide has
  something to go into ("Then it's worth showing the whole team."), and the reader is met in what they were thinking anyway: "Not all of that is for everyone", "They're never all free at once", "Easier said than done".
- **What the story is for is now said by the doubter:** at the table, beside a colleague's real remark, "They see things you've stopped noticing." That is the gain for the one who is good at it, and it is worth more from that side.
- A line that goes into another is nothing by itself, so where a place stands alone (the contents, the film beside a text) it has a line of its own (`alone`).
- What goes with a claim (your hands, your words) stands under the claim, and the second voice comes after all of it, a moment later. On a phone it has the last beat of a place.
- Longer lines: at 200% zoom three of them ran under the buttons; the letters are smaller there.
**For the owner to feel:** whether the moment between the two voices (now one to two seconds) is right.

### 443. The storyboard, with what happens in between (2026-12-30)

The owner: "Can you show the entire story as a storyboard, you already gave the main slides but what I need is, where they exist, the intermediary beats that are relevant as well."

`film/storyboard.js` names the beats of every place (on the way, where the words stand, what follows, what there is for who stays), and `scripts/travelling-storyboard.mjs <folder>` draws them out of the film itself and sets
the two voices beside them, from `places.js`. So a changed sentence or scene is a run away from a right board (`page` as the place writes only the words again). 103 beats; the owner has it as a page of its own ("Neoflix storyboard").
What it shows when it all lies side by side:
- **The weight is where it should be:** the most happens on the way into the operating room (six beats before a word is said) and round the table (six after).
- **Two places are thin:** the desk ("and again", "and now what?", which is the joke, but it is one joke), and the four units, where nothing follows once everyone is watching.
- The words now come before what they are about, nearly everywhere: "it gets blurry" and then it blurs; "if they can't follow it" and then the colleague can't. The second voice sees it coming.
It is there in words as well (`story.md`; the owner: "also add a textual compendium, that way I can check it with another session"): what the site is, who is in it, both voices, every beat, the phone's words and the eight questions,
for whoever has not seen it; and on five sheets (`storyboard-1.jpg` to `-5.jpg`) to pass on with it. Every beat has a number, the same in all three. Writing that made the captions better too: "they" was now the doctor, now the crew, and only the picture knew.
Also: in the contents "Film anything you want to pass on" stood by itself and raised the question it answers in the film (anything? without asking?), as the wider site's session saw; there it is now "It works outside surgery too."

### 444. The four units see you (2026-12-30)

The storyboard (443) said it: at the four units nothing followed once everyone was watching. Expected: if they look up when the blue voice says "Then they'll know what to watch out for", the next line, "Ask them", has somebody to ask.
So who brought the recording turns round, a hand up: there is somebody here. The pair with the tablet looks up, the one at the desk, the hall row by row, the two with the phone; each unit's name goes dark as it does. Then they go on
watching, and one in the hall only then turns round (`NOTICES` in `scenes/units.js`). Kept: twelve backs that become faces is the most there has ever been to see in that hall, and it costs nothing, nobody walks anywhere.
What it taught: whoever holds something turns only their head. The first time the tablet's hands went round with the body and hung beside it in the air; the turns of `sees` had that all along. And who sits with their back to us turns
round by their own side of the row, or two next to each other look each other in the face.
And the movement check earned its keep: a pointing hand that used to begin while it was already up now began from nothing, and jumped. No picture showed it.

### 445. The doctor looks behind the screen (2026-12-30)

The other thin place of the storyboard: at the desk, after "What is there to look for?", they only watched. Expected: one small act that is that question. So they lean in, one side, the other side; and then they get up, walk round, and
look behind the screen. A head comes round its edge: it goes on, there at the front. Back to the chair, and bored it is (`searches` in `scenes/idle.js`, second of the first minute; after that it comes round like the rest).
A dead end first: looking over the top of it from the chair. Seen from behind, somebody who stretches is somebody who sits, a little larger; a face past an edge one reads at once. Whoever scrolls on meanwhile sees them walk back round
the desk and begin (looked at, at the worst moment).

### 446. The two new acts on a phone, and a screen that stood beside its stand (2026-12-30)

Looked at 444 and 445 on a phone (384 by 700): both read. But by a link, or back from the eight questions, one came in after everybody at the four units had looked up; now it happens then too (`now` in `scenes/units.js`).
Those pictures showed something older: back from the eight questions, on a computer, the large screen stood at the right edge for about five seconds, its foot bare, and then leapt onto it. At the fork it is put away out of sight, and who
goes back takes nothing along, so it was kept "where it was", which is just inside a wide window of the four units. What was out of sight on leaving isn't kept any more (`had` in `film/stage.js`).
Two wrong turnings, for whoever looks next. (1) "A machine that skips pictures": the page never goes on by more than a tenth of a second (`Film.jsx`), so a check for that was written and thrown away. (2) `--step` of film-strip draws finely
only after the LAST place of a plan: a long plan is coarse everywhere else, and two coarse strips agree on the same fault. One passage at a time, then, wide (520 by 200) against narrow (300 by 200): all 46, and this was the only one.
A check is worth something once it has found the fault it is for.
The child who leaps in the corridor (445) does so outside the picture: nothing to do.

### 447. Merged, and the checks that hadn't run since the conversation (2026-12-30)

The illustration's rounds 139 to 142 are in (the last repairs a blue face on "What you could keep count of"; on a phone no letter in a drawing is under 12 pixels any more). Not run since the story became a conversation (442), and all good now:
`travelling-pages` (window, phone, paper), and the sweeps `desk` (96 places) and `beside` (80).

### 448. What fifteen and nine count (2026-12-30)

The illustration's round 144 put the first attempt with and without a video laryngoscope under "Something they hadn't known". Beside it the text says twenty newborns, and 15 and 9 are 24. The paper itself (Hill 2025, open access, PMC12069077): it is the first
attempt with *that kind* of laryngoscope, so at least four babies are in both rows. The figure says so now. **Learned:** a number can be right and its label not; add up what stands beside each other on a page. The sweeps `phone` (96 places) and `tale`
are all good too, with which everything has run again since the story became a conversation, but the layout check with long and short texts.

### 449. What somebody has to know to think along about the story (2026-12-30)

The owner showed the script to another session. Its advice had the right intuition (build it round one concrete case) and lacked nearly all the context; the owner's answer: the site does that already, with the bend. So `STORY-BRIEFING.md`: who has to be
persuaded and in which order, what each place is there to do, the bend in the catheter as the looping line, what the research says and doesn't, what a place can hold, what was tried and why it went, what is fixed and what is open.
**Learned:** the storyboard and the words show what there is, not why, and without the why the first thing anybody proposes is a fault that a camera finds. And one real point came out of writing it: the words nowhere name the bend; only the pictures and the
colleague's line beside place 10 do.

### 450. On paper a source stays with its text (2026-12-30)

Printed, two pages ended with a sheet that held one line, "From: ...", and three more sheets began with one. Now where something is from never begins a sheet, and the paragraph before it stays whole (`page.css`, print). The seven bad sheets are
gone, for one sheet more on the whole site (139 to 140). **Learned:** `break-before: avoid` by itself moved one line of the paragraph along, against `widows: 3`; only when that paragraph isn't broken either does the heading come along too.

### 451. The pause sign hung over what they stopped the film for (2026-12-30)

**Looked at:** whether a visitor sees one and the same trick being passed on. The story's concrete case is a bend in a line, so I put every moment with that line side by side: on film, on the board, in the colleague's
head, in everybody's. From the board on it does: the same loop each time, wrong at first, then right. But where it starts, on film, the pause sign hung in the middle of the picture, right over the hands and the line. Three
places in a row somebody stops the film because of exactly that.
**Made:** the sign stands in the picture's upper left corner, a little smaller (`headcam.js`). Seen at the desk, at the colleague's, with all of them, and on a phone. The still of `together` for the contents was made again.
**Kept.** The storyboard that was sent still has the sign in the middle.
**Checked besides:** `travelling-layout.mjs`, the last one still to run since the story became a conversation (448): 621 looks, nothing over, out of, cut off or squeezed.

### 452. Silence, beside a text about a child that died (2026-12-30)

The illustration session found (their round 147) that in "How it was for parents in Leiden" the recording lost its colours right after "Four of these children had died": the child in it turned white. Mended there, and
merged; their advice was to look at the film in the same way. **Looked at:** every text that speaks of a death, with what stands beside it. Beside the parents the film is calm: two parents with their child in their arms, watching. Beside
"If it ended badly" (a mistake) it wasn't: "Sometimes nobody made a mistake, and the child died", and next to it somebody strolled on through the corridor, past granny and the people in bow ties.
**Made:** beside such a section the film comes to a standstill, in a second and a half (`SILENT` in `threads.js`, one line per section; `Film.jsx`, `hush`). Pointed at it goes on, and with the next section too.
**Measured:** the same picture four times in a row there; before it, after it, under the pointer and back in the film it moves. **Kept.**
**Learned:** what is right beside most of a page can be wrong beside one paragraph of it. The film goes by the page, the text by the paragraph.

### 453. The film, seen by somebody without its words (2026-12-30)

What the illustration session did with the drawings, done with the film: somebody who knows nothing of us got the sixteen places as pictures only, in order, and said of each what they saw.
**It carries by itself.** Their story: "A doctor finds she can't pass on what she experienced during an operation. She films it from her forehead, reviews it, simplifies it and discusses it with her team. The recording spreads,
others learn the method, and in the end everyone carries the same picture." `beside` and `peer` were the clearest. The looping line they were sure of only at `peer`, the eighth.
**Mended:** on the wall of the fork, the room of "What changed because of it?" ("a green room with an empty table and a small object on the wall means nothing to me"). There was a joke of ours in it, a box on a shelf just too
high; its page and Leiden's own room tell of gloves beside a sink. So does the wall now: somebody washes, shakes their hands, the drops land on the gloves; who looks sees a colleague put them where it is dry. The basin is made in one place
(`water` in `changed-bits.js`). `travelling-heads.mjs`: first the basin's edge in a head, then nothing, on a phone neither. **Kept.**
**Left, from the same reading:** the round picture on the first scene's monitor was taken for a heart or a tumour: it should be a way in, not a lump (it is in the baked opening as well: `travelling-opening.mjs`, some 25 minutes). `packet`: a ribbon,
a suitcase, a shelf and a globe at once. The real footage "feels like it comes from another film" (from stills: how it comes and goes wasn't in them; how it looks is the owner's choice).
**Learned:** a small act has to tell the same thing as what it leads to, or it is a riddle. And a reader without the words costs one question and finds what we can't see any more.

### 454. The first monitor shows a way in, not a lump (2026-12-30)

From the same reading as 453: the round picture on the first scene's monitor was "a heart or a tumour". It was five three-cornered folds with the darkest at the end; seen small, the dark one is the thing, and it has the shape of a heart.
**Now** seven ribs, each with a light edge at its upper left, rounder and closer together the further they are, and the last a plain round dark. It moves as it did. **Kept.**
**Learned:** depth is told by the edges and by what gets regular, not by getting darker. And flat layers this close together (two thousandths) drew a grain over each other: they are drawn by turns now (`renderOrder`, no `depthWrite`).
The baked opening is made again with it (`travelling-opening.mjs`).
**Also:** Vienna's place at "Who sees it first?" said "Their answer isn't here yet", while its page says what is known. It now says "They don't say who sees it first", and what they do say; an answer can be `open: true` with words of its own.
The wider site's two drawings on `what-changed` are in: the box of gloves stands free of the nurse's face, and "One command, two meanings" is one laryngoscope lifted in two ways.

### 455. One thing at a time when it is passed on, and nothing drawn under the text (2026-12-30)

**`packet`.** The last of 453: "a gift, a suitcase, a bookshelf and a globe" at once. All of them came in while the ribbon was still being tied, some two to four seconds before anybody did anything with them, and the case is only for a joke much later.
**Now** each comes when it is its turn: the bow, the others, the world, the cabinet. The case rolls in once they are done. What the others stand on has the floor's colour (white it was a podium). The picture at rest has no case in it. **Kept.**
**Learned:** a stage may be full in the end if it filled up one by one; what stands there before it is needed is a question.
**The film under the text, on a phone.** The illustration session measured that a page scrolls half as fast with the film above it. The film did stop once the text lay over it, but only when everybody in it had got where they were going, and they were drawn until then:
just while somebody begins to scroll. Now their clock runs on and nothing is drawn. Slowed down four times, from four seconds after opening: 153 pictures in eight seconds before, 294 after. Whoever goes back up finds everybody seated. **Kept.** (Not measured on a real phone.)

### 456. By the bed one sees who isn't listening (2026-12-30)

From 453 as well: in `wider`, "what is done at the bed is unreadable". The act is good: somebody reads about the one lying there, who has something to say; the papers go down, a stool that is too high, down with it, a hand on a hand. But the papers were held
behind the end of the bed (since the heads grew nobody had looked), and the patient spoke while the room was still coming forward. So it began with somebody bent over nothing.
**Now** the papers are a quarter larger, before the face, the lines to us; it begins a second later, and the two other rooms with it, so the hand on the hand is still played to its end. **Kept.**
**Learned:** an act nobody understands may only lack its first second. Look at what the first gesture is about, and whether that is to be seen, before writing another act.

### 457. Stools, and one question mark (2026-12-30)

The last two of that reading (453). **By the calendar** "pan lids, or bedpans": the four empty stools had a leg that came up through the seat, a knob in the middle. There is one stool now (`seatFor` in `meeting.js`), the same they sit on a scene later.
**Round the table** a wrong thought looked like a question mark, with a real one beside it: half of the loop, on its side. Two of the four think something else now, still wrong. **Kept.**
Left as it is: whoever plans wipes a colleague's shift "high-handed"; that is the joke of `plan` (the owner, 2026-12-28), and they do object.
**Learned:** what stands empty is looked at as a thing. Whatever people sit on, hold or stand behind has to be seen once without them.

### 458. Three plates, of the site itself (2026-12-30)

The owner: "the initial story boards didn't match the site at all. Give the story in 3 plates". The storyboard has bare film with the words beside it; on the site the words stand in the picture, and that is half of what the page is.
`scripts/travelling-plates.mjs <folder>` photographs the built page: every place when both voices are there, three moments of the same visit under it, one question with its four answers, and the page the story ends on. **Kept.**
**Learned:** whoever has to judge the site gets photographs of the site. The film on its own is a drawing of it.

### 459. The scrollytell's camera on a phone too (2026-12-30)

In a wide window the camera of a scrollytell brings whoever it is about near (`figures/frame.js`). On a phone it stood still: three small people low in an empty card. The illustration session worked out what it takes; tried here on four pages, twelve stops, beside what was. **Kept**: people are up to 1.4 times as large, never smaller than drawn (the letters in it are as small as they may be), and the card's foot fades into the page.

### 460. Read as somebody from another hospital (2026-12-30)

A reader who knew nothing got the three plates (458) and was asked to read them as a busy, slightly wary senior physician. They understood it, and named the places where the sentences don't hold. **Mended, a sentence each:**
9. "If they can't follow it, others can't either." → "Then it's worth showing the whole team" says: show it because it failed. That the colleague gets it in the end is only in the picture. Now "Once they follow it, show the whole team."
11. "Pack that up": the film, the notes or the lesson? With a globe above it that looks like patients' footage going round the world. Now "Pack up what you learned, so others can use it too."
16. "And there's more where that came from" is a sales line, to people who have no time for one. Now "And the very first step?", and the button under it answers.
**Left:** "So nobody else ever sees it" with three people at the table (that is what the pale one is for); eight questions and nine rooms (the ninth is a way to begin).
**Next, from the same reading:** they would have left at the fourth screen: "still no word on what this is, who is behind it or which specialty". One quiet line on the first screen could say that.
**For the owner:** "Film anything you want to pass on", over a patient in a bed, sounded careless to them without a word on permission. What we may say there depends on what the units do, and that is a question to Veerle already (`wider/QUESTIONS.md` 7).
**Learned:** a line that answers the one before it has to answer the words, not what happened in the picture in between.

### 461. What this is, under the name (2026-12-30)

The reader of 460 would have left at the fourth screen: nothing had said what this is, who is behind it or which specialty. **Expected:** two quiet lines do that without a slide of their own, and the story still begins where it begins.
**Built:** "Looking back at recordings of your own work. / From the neonatal unit in Leiden." (`WHAT` in `places.js`), in the text's letter, small, under the name; at the first place only, gone with the first step. Upright and on a phone on its side it stands beside the name, where there is no room under it.
**Kept.** One sees it after the picture and the sentence, which is the right order; it takes nothing from them.
**Caught:** in a narrow upright window it lay under "Read more", and nothing said so: the sweep only knew the words in the picture. It looks at this line now, and found a second one by itself (a laptop at 200%).

### 462. Fifty worries, typed into the lookup (2026-12-30)

The reader of 460 named worries the story never touches. **Asked:** does the site answer them when somebody types them? Some fifty, from "disciplinary" to "faces blurred". **Most do**, on the right page.
**Not:** whether a camera on you, or talking while you work, gets in the way. The sources do say something (narrative review: staff with a body-worn camera didn't think it interfered with their job; Leiden: they forgot about it), and no
page has it. Also nothing for "how long does it take", "AI", "subpoena", "if someone cries"; "complaint" lands on the family's page. All of it went to the wider site's session, whose text it is.
**The ball** in the room where somebody learns to walk, which the same reader couldn't place: in its own act it is plain (two bars, a therapist walking backwards, and sat on it). Left alone.

### 463. A part of a page has an address (2026-12-30)

Found while looking at a new part ("Does it get in the way?", the wider site's answer to 462): its link, opened from outside, led to the top of the page. Inside the site a link to a part always worked, by the click; the address never said which part.
For a site that colleagues are to send each other pieces of, that is the wrong half to have.
**Built** (`site.js`: `partAddress`, `partAt`, `atPart`): `/questions/being-recorded#does-it-get-in-the-way`, made from the part's name, so a new part has one by itself. It opens there, on a phone too; every link to a part carries it (a new tab,
"copy link"); and the address goes along with what one is reading, half a second later, without adding stops for Back. A name that is no more opens the page at its top.
**Kept.** `travelling-pages.mjs address` tries it: from outside, loaded again, typed, followed, Back.
**To know:** renaming a part changes its address. Once the site is live an old name may need a line that leads on.

### 464. The sixteen slides, the owner's own lines (2026-12-30)

The owner sent the story's text as a document that "replaces all earlier versions" (`SIXTEEN-SLIDES.md`, word for word). All sixteen titles and pairs of lines are in, and the build compares them with its table.
A phone takes the same two from the same list ("No separate text"), one per swipe; it had 3 or 4 of its own. The three words under "On film" are the blue line now. At the fork blue counts down, on a phone too.
"On film" waits with its words until there is a film ("Now everyone can see"): they came five seconds earlier, with the camera still on the forehead. Lines break where a person would pause: "a procedure", "(not affiliated)".
Checks: `tale` 183 places, all good. Still to build: the sentence that doesn't fit, the lawyer, the sentence finished, the camera that stays, the alt texts.

### 465. The sixteen slides: what was extra (2026-12-30)

All the extras of `SIXTEEN-SLIDES.md` are in. **1**: the sentence that doesn't fit stands in the lead's place and the crew shoves it off, letters tumbling (`film/unfinished.js`; the opening video is baked again with it). **3**: the lawyer (`film/lawyer.js`, his text in
`film/smallprint.js`), by mouse, finger or keyboard; everybody holds still by one clock that stops, so nothing jumps when he has gone. On a phone his block has the full width under him and the slide's own lines step aside. Without motion the whole block is there at once, without him.
**10**: the sentence finished, right under the bar, so that the recording stays free, and beside the sign in a narrow window; two quotes from the film. **15**: he sits in the room about your team, says nothing, case at his feet (with it on his knees it was a camera before his face). **16**: the pale one puts the camera down in front
and goes back to work. **What a screen reader hears** (`told.js`) is written again for all sixteen, gags included.
Checks: `tale` 183 and `phone` 96 places, all good (they time out when something else draws at the same time); nothing in anybody's head: the check found his in the back wall of that little room. The storyboard's beats are changed with it.
**The owner, the same evening: "too many sessions running indefinitely while their role has been mostly saturated".** The heartbeats of illustration, the wider site and this session are off.

### 466. Whoever is pointed at takes their time (2026-12-31)

The owner, of the heads that turn to whoever hovers: "much slower and on delay and eventually the user loses their attention again". They turned at once, in a fifth of a second, and stared for as long as the pointer stayed. Now (`film/notice.js`, `LOOKS`, `BESIDE`) the pointer has to stay for 0.9 s, the head
takes 1.8 s, they look for about five seconds and go back to what they were doing, pointer or not. Who stands beside them joins in later and has seen it sooner; everybody has a pace of their own. A pointer that only passes over is not noticed, and who has just looked doesn't do it again within 4 s.
Things that are touched still give at once, so a hover is answered. `film-strip.mjs --quick` plays the steps in between without drawing them: 15 s where it was over 100.

### 467. The lawyer stands at the glass (2026-12-31)

The owner: "I mean the lawyer himself is meant to be stale but you seem to have interpreted to make his entry meagre as well. But he's a gag. He should be out in front in the face of the camera"; "his disclaimer should be continuously typed animation but also paced per word burst"; "up and close to the screen, showing he's clearly not
part of the play"; "while hovering he must already peek around the edge of the screen"; and why he is there at all: "It actually justifies the gopro namedrop because now it's a parody". He walked in among the others and was as small as they are.
Now (`film/lawyer.js`) his head comes round the edge of the picture the moment one points, right before the lens; he steps in, slams his case on the bottom edge (they all jump), the play pales behind him, he knocks on the glass twice, and reads. He does what each paragraph says, with the least a man can do: where a forehead is, and a reasonable
point above it; you; whose heads are to scale. "Give him annoying glasses": two pairs were turned down ("wrong rendering style"; "those look like swimming goggles"), then there was a sheet of twelve, and the owner chose: "browline, but simplify it, no temples and no under rim of the glass" (`film/spectacles.js`). They come down while he reads, he pushes them back up with one finger, and they gleam. "Your" no longer refers to you but to the proverbial you, with what they put at the end of films (the owner); he looks whether there is a resemblance, and waves it away. "So" is an interjection, and no causality may be inferred from it (the owner's idea, tidied). It is longer than the room over his head by now: there what he said first goes out at the top. Two of them run at the lens and drag him off; a hand comes back for his case. Pointed elsewhere while he peeks: he pulls his head back. Later: he looks, and goes down behind his case like a lift.
The text (`film/smallprint.js`, `WORDS`) is typed letter by letter, each word in one burst, with a breath at a comma and a longer one at a full stop, 25 s in all; he nods with the same words. What is still to come is laid out already, so nothing jumps to the next line. Where he stands is one list of four windows (`spotIn`), which the film and the page both read.

### 468. The real footage has a normal edge (2026-12-31)

The owner: "The real life footage has the feather border again which is a funeral vibe. Normal borders is good just make it fade blur in and out". All six shots (`film/broll.js`) are whole and sharp to their edge, with corners a little round; only while a shot comes and goes it is out of focus, and its edge with it. No frame and no shadow: that was the round with
the screens. With an edge one sees where it is cut off, so two are smaller: at `offer` it had run under the buttons, at `together` out of the window. While the lawyer talks (467) the shot goes out of sight, and it goes on where it was when he has left. Rule 1 in `REAL-FOOTAGE.md` is rewritten.

### 469. A disclaimer, not a fine print (2026-12-31)

The owner, of 467 on a phone: "The phone joke doesn't land because the header text disappears and people forgot why there's a lawyer in their face. Also the glasses still need work, his current ones make him look evil. Also the disclaimer text itself is ugly and small. It's a disclaimer, not a fine print".

- **The sentence stays.** On a phone, and wherever the words are under the picture, he stands above them with his case on them, and what he says is typed under them: what set him off, himself, and what comes of it, all three at once.
- **Large.** The grey block is gone. In the letters of the story, and it piles up (the owner, seeing one clause at a time: "I do like it if the text piles up"): the new one is typed on top and pushes the others down, a line at a time, paler, until they fade out at the foot of the room there is. It stays a moment when it is said (`PACE.reads`), for who reads slower than he does. The letters are as large as the longest clause can be there. (`film/disclaimer.js`; it was smallprint.js.)
- **He goes on where he was** (the owner): pointed elsewhere, he sinks behind his case; called back within seven seconds he comes up again, no knocking, and the pile is there with the next word on it. After seven seconds, or when one comes back to the slide, he begins anew. Where nothing moves the page keeps the seconds itself.
- **When he has to begin anew he is in at once** (the owner: "he just should do it faster upon reset"): the same entrance, 2.6 times as fast. The first time in a visit to the slide keeps its peek and its knocking.
- **His outline is slate, as he is.** It was a plain grey, and between all this blue that is brown (the owner). The line's maker gives every hue the same strength; now a line can ask for less (`calm`, outline.js). A little bluer than what it is round, so that a warm screen doesn't turn it brown again.
- **On nobody's account.** "Dead" and the hairline are out of what he reads (the owner: "things that make people self-conscious"). “Forehead” now goes "up to a reasonable point". The joke is on him, never on who reads it.
- **"(not affiliated)" is warm yellow** when it is pointed at, and as long as he is there: the owner wants it out of place. It is the one warm colour outside footage and the sun; in the look it is called `odd`.
- **"With regard to the name Neofl"** stays as it is; the owner, on why it works: it is layered. The name is an obvious spin on Netflix, and neoflix.com can't even be bought, because whoever sells domains guards against names that near to it; hence neoflix.care. (Not said on the site: a line about it would be the owner's and Leiden's to decide.)
- **Glasses.** Nobody here has eyes, so a brow is all there is to read; heavy, dark and coming down in the middle is a scowl. So they hang a little at the outer ends. First large, round and thick: "you picked a wrong set, these look like lab glasses"; it is the big pane that does that. Now thin, blue ("the blue rims help"), small and a little square, with hardly any pane; chosen out of six on his head. (`film-strip.mjs --swap` tries one thing otherwise in one file.)
- Where nothing moves the clauses come one by one as well, not typed.
- Seen afterwards: under his case he went on, faintly, through the words. Where the case stands on the words he is nothing below it until they lift him.

### 508. The small film only brings the story back (2027-01-02)

The owner: "The minimized film has the same hover elements but it gets in the way, the minimized film should only be about bringing back the full story". Beside a page the things in the picture still had their labels, and a press on
one went to another part of the text. Gone: wherever one presses the small film, the story is back, and "Back to the film" under it lights up while one points, so picture and button are one. In the large film nothing changed.

### 509. A question always has a way into its text (2027-01-02)

The owner, with a question's slide in a window 891 by 590: "The stories that flow out of these have no ingress into chapters. It keeps the user into a rails that they can't get out of, quite claustrophobic".

- The card "Read more" into the text was left out of every window lower than 600, and the preview's is often that. It is there now: in such a low window the moment of the film and the two small links under the words go (the page has them), so that the card has its room.
- It comes with the picture, before "Ask Vienna" and "Next", and it is the only card with a colour. Where the corner has no room for it (upright, or a phone on its side) a button in its colour stands under the words, in place of the small link "The whole story".
- The way back to the wall, the button with nine dots, has its name over it: "All".

### 510. The logo in the corner, a preview one can go to, a list that comes by pointing (2027-01-02)

- **The logo.** The owner: "I designed this myself and it's animated so it'd be a waste not to subtly include, like in the top as a home button. No need to slap it everywhere as that makes it a corporate vibe, it's not about branding, it's just a very cool logo". It stands where four dots and the typed name were (`Logo.jsx`), one on a screen: in the story's corner, in the panel at a question, and before "Contents" on a page (there only its eye; on the contents with its name). Its drawing, its colour and its spring are the owner's, from the old homepage. It swings into place once per visit, turns a little when one points at it and does it all again when pressed. It leads to the start of the story. Before, the name opened the contents, as the button beside it does.
- **Previews.** "This tooltip is unreachable because it disappears as soon as the mouse hovers off the button to the tooltip." One can go to it now: it waits as long as one is on the way to it, also over other links, and pressed it does what its link does (peek/README.md).
- **On this page.** "index menu needs to be hover and not click". It comes by pointing, stays while one is in it or at the preview beside it, and goes after that. On a phone and with the keys it opens by pressing, as before.

### 511. The logo is the contents (2027-01-02)

"Let the logo eat the 'contents' function so it gets more space, and make the animation much more subtle". The button "Contents" beside it is gone everywhere, and the logo has its room: a third to a half larger, with its name on every page too. It opens the contents, also from a question on a phone, where there was no way to them; on the contents it leads to the start of the story. Its rings settle from 13 and 18 degrees (was 62 and 97), give three when pointed at, go past their place once, just, and no longer come apart when pressed.

### 507. Titles by hand, and a thumb up (2027-01-02)

The owner: "The 2d white board animation is also perfect to add record reflect refine as chapter titles in between the animations. And with him writing them quickly by
hand to flex even more animation skill".

On the board of `teach` (slide 13) the drawing now has three chapters. Before each he shoves the drawing aside, runs along the board and writes the word in two seconds and a
bit, up on his toes for what is high, runs back with the line under it, and looks at us. The word goes up into its corner and stays there as the name of the chapter, and the
drawing comes in again where it was. The words are the three steps themselves (`PHASES`), the letters are strokes of a pen and not a typeface (`film/lettering.js`), so the
hand is always where the line ends. *Record* comes before the camera does, *Reflect* when it has been filmed, *Refine* when they have all looked. A round takes twelve seconds
longer by it; nothing in the drawing itself went faster or slower.

**Went wrong first:** the chapter before came back for a blink under the new title; the small title touched the thought cloud; he wrote with his hand a metre over his head.

And the owner, of the session film: "The real life footage has a woman (that's veerle btw) putting her thumbs up in front of a white board. That matches the second part of the
jira chapter". It is at 1:49. On slide 9 there was already a hand that writes on that very board, at the beginning; now, when the day is found and the last of them nods, one sees
whose hand it is: she turns round, smiles, and up goes her thumb (`agreed`). The film dissolves half a second after that, so its last picture stays for a second while it goes.

### 506. The step one is in, in giant letters (2027-01-02)
The owner: "What if we placed record reflect refine in giant letters in the backdrop of the story, subtle but large, almost like subliminal".
Record from slide 3 to 5, Reflect from 6 to 10, Refine from 11 to 13. Nowhere else: before it nobody has an idea yet, and after it, it is about your unit.
First they stood behind the building, in the page. The owner: "It's too obscured and the scene transitions go too fast to read anything, though obviously don't slow those down. What if the words slowly scrolled in the background".
Now they are in the film (`film/giants.js`) and go by slowly and by themselves, whatever the scene does: whoever walks sees the building go past and the word drift on.
For a moment they were before the wall, over all of it, and smaller. The owner: "It should still be behind the wall panels", "And larger". And then: "The text should be lower and be part of the scene. It breaks perspective otherwise on transitions. We rely on the scroll to let people read it".
So they stand on the floor right behind the wall, at every place its own: in the opening there, and in the window of the office before the city. They come and go with the building; on the way the word stands still, and once one is there it goes by slowly, from its first letter on.
White: a pale blue was gone before that city. They are not there beside a page one reads, and not in what is recorded in the room.

### 505. Record, reflect, refine is back (2027-01-02)
The owner, over the text of the site from before: "Record reflect refine is genuinely good and the catchphrase. It's gone missing entirely". It had shrunk to the title of one paper.
It stands under the name on the first slide now, and the contents begin with it: three steps, each with a picture out of the story, what one does, and the three pages it leads to (`PHASES` in `wider/content/places.js`). The sixteen slides are as they were.
**Open, the owner's:** whether the pages themselves go in this order too. It would put "what it is" before the objections (504).

### 504. Say what it is before you draw it (2027-01-02)
The owner: "mind if the entire story is coherent and not overwrought, a lot of it visualised the papers like infographics but might miss grounded guidance as to what's going on".

**Read from beginning to end, as a visitor:** they are right. A part is mostly a name and then a drawing ("The equipment", "Settings", "What the units use"), and nothing in between says what it is for or what to take from it. What one can do oneself comes last, in the last stop of a scrollytell or in the last part.
And the first door of the story ("We already debrief") answers an objection to something nobody has explained yet; what a session looks like is the sixth page.
**Made, on one page, to judge it by:** a part can have a `gist`, a line or two before its picture. "What do you record?" begins with what one does, and the cameras of the four units come last. Only from the papers and the advice that page rested on already.
**Open, the owner's:** whether the other pages get it; which door comes first (the door titles are in `SIXTEEN-SLIDES.md`); what happens to the parts that don't rest on Veerle's work.

### 503. Everybody was there twice, and a chapter that says what it is about (2027-01-01)
The owner: "Going from siteload quickly to the first side chapter leads to ghosting on the minimised story movie box. That's probably because the loading imposter is messing with the resizing."

**It was:** the picture of the place in the column went away only for the film itself, and not for the video that stands in for it: the two lay over each other for as long as the film took to come (four to nine seconds here). And the video was at its small place at once, where the film glides.
**Made:** the video counts as the film (`column.css`), and glides with the page's clock, there and back (`Film.jsx`, `glides`; `Opening.jsx`, `lies`).

"What if it captured a mistake?" is the page's name now, in the owner's words. "And the chapter beats around the bush, it's the fear of liability. It's okay to be honest about it." It begins with that, and the court and the legal department come right after the scrollytell.
Only what rests on Veerle's own work. A part on a wider concern of the owner's was made and taken out again the same day: "Don't put my own topics live before I talk it over with Veerle. Also not tucked away somewhere." So nothing of it stands on the site, in the search or in the questions. The chapter isn't live until the owner says so.

### 502. The film points at the site (2027-01-01)
The owner: "we're going to add subtle overlays on the video referring back to the site, the overlays are discrete subtle buttons but hovering shows the preview thumbnail".

**Made:** twenty-six small round buttons in the picture, one at a time, each on a thing one sees: the whiteboard, the folder with recordings, the empty chair, the notes, the QR code. On the teal titles it stands under the words.
Point at one: the glimpse that links have everywhere (`peek/`), and the film holds as long as one looks. Press it: one is at that part of the page, and the film waits beside it. Over the story it shuts, as with the chapters.
A phone has no pointing: there the button says in words where it leads, in the corner. The chapters beside the large film have glimpses too.
**They go along with the camera**, which is in somebody's hand: `scripts/film-signs.py` finds the thing in every picture (`signs-go.js`). A button that stood still drifted onto faces.
**Found on the way:** on the whole screen the subtitles stood left of the middle; a list that scrolls by itself took a glimpse elsewhere away; a card level with its button lay over the film's titles, so there it hangs.
**Not known:** how subtle it is over seven minutes, and whether twenty-six is too many. That is for the owner to see.
**Then glass** (the owner: "We can even bake a background blur into the tooltips."): the glimpses, what a picture says of itself and the bubble on the film's line are frosted glass (`--glass` in `travelling.css`). Put on the card itself
the blur gave out near the right and the bottom edge, and one read the page's own words through it, sharp; now it reaches 42px further and is cut to the card. The words on it are a little darker, for over the dark of the film.
A button stands still under the pointer: with the camera moving it slipped away, and its card stayed behind.

And "The illustrations themselves can have backgroundblurs rather than white canvasses": in a hover card the drawing has no canvas any more and stands on the glass itself (`peek.css`: in a glimpse `--c-card` is nothing inside a drawing, and the sheet and the floor of a scrollytell picture are left out). White by itself is still white: paper, screens, the child. A stamp keeps its ground, or it would have no edge. On the pages it was tried as well, with a soft ground out of focus in blue and teal: nothing lies behind a figure there but one flat tone, so a blur shows nothing, and the colours became a haze behind words one has to read. So not there.

### 501. The film is here, and speaks English (2027-01-01)

**The owner** had the film rebuilt in layers by another session, and put it at film.neoflix.care: with the teal and the titles in the picture, without subtitles. Offered and not taken (not yet): teal in the file and the titles drawn by the site. **Measured first:** the teal is there during all 24 pieces of
narration, so it hides what it hid; the cut is the same (6:44.52), so quotes and chapters fit; any second of it can be asked for. **New:** subtitles in the picture, because everybody speaks Dutch (`reel/subtitles.js`), on a dark ground of their own, for what is behind them is white coats; a button puts them off. The
chapters have a picture each, never one of a title while there is another. The sheet with small pictures ran up to four seconds behind (ffmpeg's `fps`): it takes the exact seconds now. **Not known:** whether a subtitle inside a long turn comes at the right moment, until the film's own subtitle file is here; the sound;
an iPhone, which shows the film alone on its whole screen and gets the subtitles as a track.

### 500. What a picture says of itself (2027-01-01)

**The owner:** "Accessibility now, but not just alt-text. The alt text has its own hover tooltip effect so non-lesser-abled people also get the access to the accessibility". **Measured first**, on all 24 pages: names, headings, contrast and the order of the Tab key were in order (the rounds of 2026-12-29), nothing is lost at
400 % or with wider letter spacing. But 312 drawings, those in lists and in scrollytells, said nothing to who can't see them. **Now** every one does: 357 sentences in `wider/figures/alt.js`, one per drawing and one per stop.
**And everybody gets them** (`tells/`, its README has the whole of it): point at a picture for a moment, and the same words come beside it, out of a blur, where they cover the least. They are read out of the picture's accessible name, so there's one text and not two. In the film the pointer is over the picture all the time: there a button with
an eye shows them, and pressed it goes along from place to place, like subtitles. With the keys: a button only they come across, that makes the Tab key stop at the pictures as well. Also: three tables had a heading without words, on a phone the dots of the story's line had no name for who hears them, and the four units' buttons there were just too low to press easily.
**The owner, when it was live:** "'in picture' is redundant and it needs to be more subtle". So the label went, and the eye in the card, and it is smaller, softer and a little later. **Left as it is:** the small marks of the story's line under the small film are 10 px wide, less than the 24 that is advised. They can't be wider in that row, and every place in it can be reached by the contents, the arrows and scrolling too. **Not tried:** a real screen reader.

### 499. Quotes that look like quotes (2027-01-01)

**The owner:** "there's a lot of quotes in the chapters, make them more clearly quotes. The design is good but I mean typographically". **Seen:** a passage out of a paper was set as an ordinary paragraph with a line beside it, without a single quotation mark, and in the half hour as one long picture the name of
who speaks ran on into what is said. **Now** one rule: what is word for word stands between quotation marks, and nothing else does (the units' answers are paraphrased, and have none). A passage is in the letter of the titles, a little larger, its opening mark outside the lines; under it the name, and
on a line of its own where it is from. In the balloons the opening mark stands outside the lines as well. **Kept.**

### 498. The session film comes into the site (2027-01-01)

**The owner:** "the main weakness is that the site draws heavily from the movie … but the whole thing is hosted on vimeo out of our reach", and later: "build a player that's fit for this site, cut segment it, chapterise it … whatever it requires to bring the movie back into the site".
**Made** (`reel/`, its README has the whole of it): one player, that moves to where it's needed. Press a quote and it's heard there, with a line running along under it; the film stands in the cartoon's place beside the text, and nothing in the text moves. The film is cut into fifteen
chapters, each with the parts of the site that go on about it: while it plays the column says so, and while one reads, a part that is in the film leads to those minutes of it. The line under it has a piece for every chapter. Looking something up looks in the film as well.
In the story a card with a quote opens it large, and at "Now everyone can see what you saw." the screen in the room is a way in: the film grows out of it. Beside the large one stands what is in it. **Found on the way:** the title over the film lay under it (two sheets with equally strong
rules, and the later one won). **Not there yet:** the film itself. The file is in the owner's Drive, too large to be fetched from here, and another session rebuilds it without titles in the picture; until `SESSION_FILE` has an address all of this is invisible and every link goes to Vimeo.
Ideas that wait: an address for a moment of the film, to send to a colleague. **Kept**, to be looked at again with the real film.

### 497. The opening never played in Framer (2027-01-01)

**Found** while trying 496 on neoflix.care, after the owner's "the initial slide takes longer to load": the video of the first seconds was fetched, and then not shown. In Framer the files come from another address, and a picture out of such a video may only be drawn if it was asked for with `crossOrigin`.
Nothing said so: the opening stays away when something is wrong, and the characters came with the film itself, seconds later. **Now** it is asked for that way. **Learned:** what is tried here on one address can't show this; `framer/live.mjs` looks at the site itself, after every release.

### 496. "Everyone is locked in." waits for everyone (2027-01-01)

**The owner:** "'everyone is locked in' then hits too early, it should be tethered to the completion of the appearnce of the characters, not pre-empt them". It had a stopwatch of its own (1.6 s from the opening of the page), and the characters come when their video can play.
**Now** it asks the picture: once everybody has come in (`IN` in `film/opening.js`, second 2.2 of the scene), in the video or in the film where that doesn't play. If nobody ever comes it is said after twenty seconds. And slide 2, in the owner's words: "Everything may lean on just one perspective."
Also: `--only into` found a drawing out of its place; the check's own pointer lay on it (what one points at takes a step forward). The pointer goes aside now. **Kept.**

### 495. A page turns on a spring (2027-01-01)

**The owner:** "The pagenation transitions feel a bit icky and fast. Might need a more confident spring". **Seen:** the turn began at its top speed (about 7500 px a second, in a window of 1185) and only braked, so half of it was over in two or three frames: a jump with a soft
end. **Now** a true spring (damping 0.82, 9 a second): from rest, fastest after a tenth of a second at less than half that speed, there after half a second, 1% past it, settled. The two pages go as one strip with 56 px between them. Because it takes longer, somebody may
go on before it has settled: that page goes on from where it is. **Learned:** the first version of that took the whole page away (it read a ref declared further down); nothing in the build sees that, only going on in the middle of a turn does, so that is a check now
(`travelling-pages.mjs --only ends`). **Kept.**

### 494. Slow clicks (2027-01-01)

**Expected:** that somebody who clicks slowly is still carried one click past a section, for that click is made before one sees that it has come. **Seen:** yes, two clicks 600 ms apart ended 99 px past it. A click counts as a new one only once the text has come to rest, where it was from 8 px before it: now 0. A third one goes on, and should. Who is in a hurry: unchanged. **Kept.**

### 493. A scroll that knows where you are going (2027-01-01)

The owner: "The scrolling in the chapters is still wack. It overshoots. Which is my fault. I wanted people to be able to scroll fast through pages and not be braked by the scroll snap. But that meant that people who aren't in a rush add their scroll to the snap and overshoot", and "I basically want a telepathic scroll system, as unreasonable as that sounds".

**Seen first, in px:** one turn of three clicks that began 80 to 280 px before a section ended 200 px past it, five clicks 400 px past. And who was in a hurry got up to 950 px more than they had asked for: every section on the way gave them some.
**The rule now** (`sections.js`): what the catch goes ahead by is a loan. The clicks after it, of the same turn of the hand, pay that back first, and bring it there sooner instead of further. Who goes on well past it gets all of those clicks at once. Who has been turning for a whole window is in a hurry: nothing is caught on the way, only where they stop, and then as part of the same movement.
And it learns the hand: somebody whose turns are always six clicks long isn't in a hurry with six.
**Seen after:** turns of two to five clicks that reach a section end at 0 px from it, on and back; 30 quick clicks are good for 3000 px and bring one 3000. In a scrollytell one turn is one stop, of one click or of four (three was two stops already: `MORE`, beats.js). On a trackpad a flick, or one stroke of two fingers, ends at the section; a hard flick goes through; who keeps pulling goes on from there.
**Learned:** 403 ("added to the motion and not capped by it") was right for the hurried and wrong for the calm. They can't be told apart at a click, but they can at the end of the turn, and until then it costs neither of them anything. And a stale one, found by the trackpad: a new flick after a landing was still counted with the one before. The build holds it now (`--only sections`). Not felt under a real hand here. **Kept.**

### 492. Every live page once more (2027-01-01)

**Expected:** nothing wrong after the two releases of last night. **Seen:** 23 pages in two widths without an error, 58 links to ourselves and the old site and none dead; www leads on, a wrong address gives the page for it. One flaw: that page itself stood in the sitemap as `/404`. It says `noindex` now and is out of it (live version `6e199ed1f`). **Kept.**

### 491. The two copies by keyboard alone (2026-12-31)

**Expected:** that the lawyer couldn't be called without a mouse. **Seen:** he could (Enter, and Enter again sends him away), but the pause button and the place to point at had no name, so a screen reader had nothing to say there. Both slides have the names now ("Not affiliated: read the disclaimer", "Pause the film", "Play the film"), and both are buttons to it.
**Learnt:** in Framer a layer takes `ariaLabel` and `ariaRole`; what one can press is reached with Tab by itself. Not heard with a real screen reader. **Kept.**

### 490. The lawyer slide from parts (2026-12-31)

The owner: "Rebuild the lawyer slide", after "I was wondering if there aren't smarter, more impressive ways to do things, nesting stuff, or maybe creating framer code modules in which you add the tools".
**Expected:** far fewer states, and a lawyer who remembers where he was. **Built:** two tools for Framer, a living scene (the film as one layer with controls) and a typist, which share a cue; everything else nested components of Framer's own. Nine states instead of 39.
**Seen:** as a still picture hardly to be told from the real one. In an upright window the words stood over the people, because the film took its upright framing while the words stayed at the left; only a phone has that framing now. With less movement the paragraphs stood over a thought cloud; they have a quiet ground there.
On "How this site is made" the three stand in a row, with a part about the third. Details: `framer/native/README.md`, `framer/LOG.md` 17. **Kept.**

### 489. How this site is made (2026-12-31)

The owner: "Make that page." The last page of the site, `/questions/how-this-is-made`: the third slide twice, side by side, as it is here and as it was made with Framer's own tools (488); what became what, what got lost, and what is Framer's own on the real site. Words in `wider/content/made.js`, the figure in `wider/figures/made.jsx`: two pictures first, and "Play both" puts the real slides in their place, each a window of 1440 x 900 made smaller. Scrolling over ours scrolls the page (`letGo`), or the story in it would hold one up. A phone keeps the pictures and the links.
**Seen:** all pages in two windows, a phone and paper; layout in nine widths; live, both slides playing and one made larger. Side by side they are hardly to be told apart until something moves.
**The owner about the copy:** "that's nuts. But the lawyers doesn't work yet though … I was wondering if there aren't smarter, more impressive ways to do things, nesting stuff, or maybe creating framer code modules in which you add the tools". Looked at again at six sizes: he starts at every one, but in a low or narrower window his disclaimer ran through the "Read more" card; the card steps aside now, and the wide arrangement begins at 1400. What remains is the way it is built: 39 states because a state is the only memory Framer has, so he forgets where he was and every paragraph is a picture of its own.

### 488. Unpacked into Framer's own tools: a sample (2026-12-31)

The owner: "it might impress the judges if I can demonstrate that it could technically be build with Framer's own tools", and "Build the sample". The third slide and "Does it work?" are rebuilt without code in a project of their own: the film as a video, the lawyer as eleven states that follow each other, the scrollytell as seven, the chart as frames. `framer/native/README.md` says what became what and what got flatter. It is published and moves (https://make-teams-742068.framer.app). Whether the rest follows is the owner's to say.

### 487. To neoflix.care, by way of Framer (2026-12-31)

The owner: "Good let's push all this to the framer site, neoflix.care not story.neoflix.care." The newest version is in Framer and published; what was found on the way, and what the domain still needs: `framer/LOG.md`, 14.

### 486. So, a gopro (2026-12-31)

**The owner:** "So, a gopro (no capitals) to your forehead". Slide 3 reads that now, sticker and all. The lawyer still says GoPro with its capitals: that is how the trademark is written, and he would. And his "So" clause has become true: with a comma behind it, it is an interjection.

### 485. They mime; only the lawyer talks (2026-12-31)

**The owner:** "The characters (except for the laywer) shouldn't speak. It doesn't work. They're miming and gesticulation and then suddenly the start talking makes it look dysfunctional. It was a bad idea."

**Out:** the sentence that didn't fit on slide 1 ("So if I put a small bend in the catheter here, it"), the shove and the ducking round it, and its end above the table on slide 10; `film/unfinished.js` with it. (Built from the sixteen slides, 464; the owner's own document says so at its top now, its text is untouched.) The first slide is what it was before that: the thought is there after a second, and the two lines come 2.4 seconds sooner. On a phone the first line stands in the page again before there is any code.
**Stayed:** what isn't language. A thought is a picture; a balloon has one sign in it (?, a tick, a cross, three dots), and the lines beside a face are quotes of real people from the real film.
**The rule:** nobody in the film says words. What they mean is in what they do, or in a picture over their head. The lawyer may talk because he isn't part of the play.
**And a false alarm:** the sweep said that slide 3 was "never said" in narrow windows. It skips a line whose turn it isn't yet, but looked only at the letters' own parent, and since the sticker (483) some stand a layer deeper.

### 484. A mouse that only lies there (2026-12-31)

With the large area of 483 a mouse that rests at the left calls the lawyer by itself. Walked in with the keys and the mouse at 150, 215: he was called a second before the sentence was there, and three before the sticker. So he comes for who points: a mouse that lay there already when the sticker came has to move first (6 px), one that comes from outside calls him at once. *Learnt:* the browser says "enter" when something appears under a mouse that doesn't move, and says nothing more once it is on it. So what counts is the first movement, wherever it began.

And while the slide left, the sentence was for a moment the old one: "(not affiliated)" in full size, a line longer. The sticker stays on it now, on the way out, and on a phone when the second sentence comes.

### 483. "Not affiliated" is a sticker (2026-12-31)

The owner about the mark of 482: "we still haven't figured 'not affiliated' out". Making it smaller left a note in the middle of a sentence. So six ways on the real slide, on one sheet: the mark, an asterisk with a footnote, squeezed in above, under the sentence, a sticker, only a trademark sign. I would have taken the asterisk. The owner: "5 works best", the sticker.

"So GoPro / to your forehead. / And off you go!" now reads as if there were nothing. Then, about a second and a half after the words, somebody from legal sticks it on the corner of the name, a little askew: white, and yellow when it is pointed at, with dark letters (white ones on that yellow can't be read well). It lies beside the name's last letter and not on it: on my first try it covered "ro", and without the name there is no plug to notice. It has no brackets to the eye, and has them when it is read aloud, for there it does stand in the sentence. Who has asked for no movement finds it there at once.

Afterwards the owner: "The hover hit box of the label needs to be much larger as there's nothing else to hover there anyway". It is the whole first line now, and well round the sticker: 260 by 104 px at 900 wide, on no other button in four windows.

### 482. The lawyer is in, and "(not affiliated)" is a mark (2026-12-31)

The owner, in his session: "yeah that's good enough". Merged (4410d40): 0 of 809 letters move while they're typed. And then: "the only thing that bothers me is that [not affiliated] takes a huge part of the text and breaks up the message … a balance between someone noticing that a brand is being promoted clumsily, investigating and then noticing it was a trap to a gag".

It stood in the size of the sentence, on a line of its own, so the sentence couldn't be read without it. Now it is a mark on the name, like a trademark sign that says too much: "So GoPro(not affiliated) / to your forehead." The first line is the clumsy plug, the dotted line under the mark is the reason to look, yellow and the lawyer are the trap. The words are the same ones, and are read aloud the same.

- **"So" stays with it.** In the owner's window (900 wide) it stood alone on a line first. And "to your" stays together.
- **On a phone it is half the sentence's size** instead of a third: at a third it was 9 px. What one can hit is larger than what one sees, everywhere.

### 481. Does anything move while one reads? (2026-12-31, nothing changed)

The lawyer's words hopped from line to line while they were typed, and the owner: "a great way to give anyone trying to read it a headache". So: where else does text move by itself? He is the only one who types. And every page and the contents, loaded and scrolled through at 1366x768 and 384x700, with the browser's own count of what shifts (`layout-shift`): on a computer nothing while loading, and after that only the button and the dots under the column on two pages (0.01). On a phone only `.trv-pg__ground`, the sheet that slides over the film along with the text. (In a headless Chromium, one pass each.)

The new lawyer was tried together with the story in a folder of its own: merges, builds, plays. The owner: "Not yet". *A trap:* `build.sh` begins with `npm ci`, and that empties `node_modules` through a link to it. A trial folder gets its own.

### 480. One list of what waits for the owner (2026-12-31)

It stood in three files, thirty points, half of them settled: sessions long merged, a "coordinator" who has been the chair since papers 2 to 4 were read, an outline picked on the 26th. Each held against what is there now. What is left is at the top of this file, in the order in which it is in the way of going live.

### 479. The story on a low phone (2026-12-31)

All sixteen, both sentences, at 384 × 560 (a phone inside the Claude app). They fit. One thing touched: on the first slide "From the neonatal unit in Leiden" ran into the thought. The picture there is baked, so the two lines stand a little higher and closer in a window that low.
**Not a fault, and it looked like one:** a black tablet at the four units and a dark first slide. That was the quick clock of `travelling-lawyer.mjs`, which doesn't draw what isn't photographed; drawn in full both are as they should be. It says so there now.

**The 32 unit answers in the same window, a round later:** all fit, nothing changed. With the quick clock three rooms were empty and some dark; drawn in full (`left > 2` to `false`, a step of a tenth: 19 s for four) they are there.

*Afterwards, with the whole check (`travelling-sweep.mjs phone`: 96 places; `travelling-pages.mjs --only phone`: 23 pages): all good.*

### 478. The 32 answers against their pages (2026-12-31)

After the slides (473, 474) the units' short answers in the film, each beside what its page says: times, numbers, who, and which of the two hospitals in Philadelphia. **They agree, all 32.** One was in the wrong voice, and it was mine, of yesterday: Vienna at "Who sees it first?" said "They don't say who sees it first", where every answer is in the unit's own "we". It says "Our page doesn't say" now, as the two other gaps do (Vienna on how long, Philadelphia on its Children's Hospital).

### 477. The lawyer has a session of his own (2026-12-31)

The owner: "The lawyer gag still needs work, make it its own session". All that was said about him, what is there, and what I see in it: `film/LAWYER.md`; that session keeps its log there, on the branch `claude/neoflix-lawyer`. New: `scripts/travelling-lawyer.mjs`, the whole act as pictures on one sheet in under a minute (what isn't photographed is played and not drawn). Until his work is merged this session leaves `lawyer.js`, `spectacles.js`, `disclaimer.js` and `Disclaimer` in `Words.jsx` alone.

### 476. The table in a low window (2026-12-31)

All sixteen slides measured in thirteen low and narrow windows, down to 700 × 520 (the words against the bar above them and the card into their page below). **Fifteen had room everywhere. The table didn't:** with its two moments from the session film it is the tallest, and in a window of 820 × 700 "Round the table" stood against the bar, in lower ones under it. The words gave way upwards for the card, and nothing held them below the bar; now there is a highest place for them too (`UNDER_BAR`, `Words.jsx`), for every slide.
**Two things that weren't wrong:** in pictures of all sixteen the screens were empty after thirteen seconds: that is this machine drawing three films at once, they fill. And my first measure took a label in the picture for the words: the picture showed it was fine at 1366 × 625.

### 475. Seventy things somebody might type (2026-12-31)

"AI" had shown that the lookup finds what the pages lack (472), so I asked it seventy things a doctor, a nurse or a manager might. Twenty-four gave nothing. **Fourteen of those we do answer, in other words:** "can I say no" (nothing but small words), "IRB", "DPO", "encryption", "tripod", "iPad", "performance review", "psychologist" … it knows them now. **"Bad news" was a mistake of its own:** the lookup took the s off and looked for "new". And of two pieces as good it shows the text now, and no longer the small print.
**One was missing in the pages:** a colleague who asks for the clip on WhatsApp. *To arrange with IT* says it now: they look at it in the folder, so it isn't sent round (ours, and it says so).
**Kept in the build:** fifteen of these questions, with the page that has to be first or second (`wider-more.mjs`, where such a list was already; I had begun a second one in another script, and the first caught that "my boss says no" went wrong by it). **Still nothing, rightly:** "transcript", "interpreter", "accreditation", "twins": the pages don't say anything on those.

### 474. Finding a time (2026-12-31)

The next slide that didn't hold (473): slide 9 ("Now find a time that suits everyone. That may take a few tries.") opened on the hours a session costs. **New on that page:** *Finding a time*, from what Leiden did and the old toolbox's *Scheduling for success*, that hadn't come along to the new pages: look for it once, a fixed time every other week; the ones in the recording first; stop after half an hour; and that not everybody comes (101 of the 125, once at least, in nine months). The slide leads there. The drawing beside it (`afternoon`) is the film's own board: a full week, and one afternoon that is free for both.
**Also:** on a phone a link to a part landed on its name, with the feet of its drawing cut off above it. Scrolling already took the drawing for the beginning of the part; now a link does too, on every page.
**The other fourteen** I read against their page too: they hold.

### 473. A chat at the bedside counts too, and now there is something about it (2026-12-31)

After 472 I read the page under each slide against what the slide says. One didn't hold: slide 12 ("It doesn't have to be a procedure. A chat at the bedside counts too.") led to *Outside neonatology*, trauma and operations, with not a word on recording a conversation. **New there, first:** *When it's a conversation*, and the slide leads straight to it (`PARTS`). Read for it: Ho 2019 in full (open licence; five rheumatologists in Vancouver, twenty appointments, looked at by each other and then by themselves), Boss 2016 the summary only (nineteen conversations with parents on a neonatal ward, sound only), and what the old toolbox says on camera and sound. A drawing beside it (`conversation`), a stop on the thread *Other departments*, and the lookup knows "conversation", "consultation", "bad news".
One of the five said of it: "The main and most powerful element in this whole thing is getting to see yourself." That is slides 6 and 7, from people who had nothing to do with Neoflix.
**Learned:** in a check on a phone the right arrow is the next *place* and the down arrow the next *sentence*; "Read more" is there only after the last one. Twice I took my own wrong key for a fault.

### 472. "AI" in the lookup (2026-12-31)

Known since 462: it found nothing. The film does say something about it, in the owner's own aside at "What do you record?" ("AI can help put it together, as long as it runs on a computer of your own"), and leads to *Cutting and blurring*, where there was not a word on it. So it wasn't the lookup: whoever followed that link came to a page that didn't answer. One sentence there, in the row on where one does it, because it is the same rule: the recording doesn't leave the hospital. "ai", "artificial intelligence", "chatgpt" and "copilot" lead there now. **Nothing, still:** "transcript" and "whatsapp"; the pages say nothing on those, and we haven't read anything about them.

### 471. How the lawyer's act ends, seen again (2026-12-31)

After all that changed in 469, his exit from "This disclaimer remains in force" to the crew being back in the circle, on a desktop and a phone. Nothing to mend: the pile breaks off at "Neofl" and goes with him, the hand comes for his case, the real footage waits for the crew. "(not affiliated)" stays yellow after he is gone, until one moves away: as he said it would.

### 470. The green heart in the doctor's thought (2026-12-31)

Known since 467. In the first slides the edge of the thought cloud has a notch right over the assistant's head, and cut her cap into a large green heart: the brightest thing there, beside a patient. A thought has less room than a screen. **Tried,** six places, each at three moments: only lower and she is a green ball without a face; further aside and another notch gets her. A step back, a little aside and lower (`ASIDE`, headcam.js) she is whole at every moment, and behind the hands it is about. On a screen she stands where she stood.

### 424. A page can be shut from the moment one sees it (2026-12-29)

With several checks running side by side, Escape right after a page opened did nothing, once in five runs. The page only began to listen after it had been painted; on a busy machine that leaves a gap in which one sees it and can't shut it. It listens before it is painted now. Merged with it, the
illustration session's round 114: at "Asking three times" the heads of the front row no longer lie across the words, and the four small pictures of "What helps" stand two and two where a full row doesn't fit.

### 423. The assembly moves, and doesn't fade (2026-12-29)

The second round of the transition, merged, on the owner's "fading is allowed but it can't be what carries it". Nothing on the page fades in any more. The paper is laid upwards right behind the film's feet as that withdraws, over the film's sentence; the name, the answer and what stands
beside it start apart and come to lie against each other; what frames it comes down from the top, last. Back, the paper sinks and uncovers the sentence, which had never left. Looked at every 60 ms, there and back, at 1185: with every fade taken out it reads the same.
**The owner, on the recording of it: "yes that's much better".** The merge had missed its last fix (at 927 the box under the answer lay over the answer's last lines on the way up); that came in just after round 424.

### 422. The two cards at the end of a page are alike (2026-12-29)

"Next" had an empty strip at its foot, kept for "Scroll on", so it stood askew beside "Before this". The badge comes in the corner at the top now, where it says what place the page belongs to; that steps aside for it.

### 421. Merged: acted out on a bed, and four small pictures for what helps (2026-12-29)

The illustration session's rounds 112 and 113: a colleague who plays the patient beside "In your own department", and "What helps, according to Leiden" with a picture for each line where there was one scene that also stood elsewhere. High contrast in Windows no longer shows
the ground under a scrollytell. Looked at in 1185 and 384.

### 420. From the film into the text: the film makes way, then the page assembles (2026-12-29)

The first round of the session for it, merged (`INTO-THE-TEXT.md` has the times and the reasons). What was wrong could be measured: the film took 1.6 s and began slowly, while the page came over it as one plate in 0.7 s. Now the film goes to its place in
0.48 s, and in the room it leaves come the paper, the page's name, the answer, the film's own words, and last what helps. Back is the reverse; there was nothing there before. Looked at every 60 ms at 1185: nothing covers the people on their way. (In the
quick strips the film seems to go pale at 640 ms: that is the photographing. `--frames` paints everything.)
**The owner on it, the same evening:** "I don't like the fade appearances for the assembly. Fading is allowed but it can't be what carries it." So the parts have to arrive by moving, each in a way that says what it is; back to the session for a second round. The test: with
every fade taken out it must still read.

### 419. The contents leads on as well (2026-12-29)

Since 415 one can scroll up out of the first page, to the contents; from there scrolling on went nowhere. At its end there is a card now, "From the beginning: We already debrief", that lights up and goes as on any page, and who comes from the first page comes in at that end.
So all 22 pages are one row, both ways. With a hospital or a subject chosen it isn't there: then the contents has other ways on. Also in: the illustration session's round 111, the turquoise marker for two more drawings.

### 418. Real footage: three shots that move, and nothing hung on them (2026-12-29)

The first round of the footage session, merged. Seven became three (`offer`, `peer`, `yours`), all of them film; four were single frames posing as shots. They're there at once, whole and out of focus, and find their focus: no fade, soft edge or zoom.
At `peer` there is a real moment now of two people looking at a recording together. The three clips on "What do you record?" are 6 MB instead of 67. Looked at frame by frame at 1185: they stand clear of the words and of everybody. The rules and the
list of shots the owner may have are in `film/REAL-FOOTAGE.md`.

### 417. Fewer sheets of paper, and less white on them (2026-12-29)

From the illustration session (round 110), who printed all 21 pages: 170 sheets, many of them half empty. A section was moved on to the next sheet as a whole, because the text is a grid and a browser doesn't break those, and because the cards refused to
be broken. On paper it is one column of blocks now, and lists and tables break between rows. Their count with both halves: 164 sheets. A sheet to take along still begins on one of its own.

### 416. The highlighter is a marker, in turquoise (2026-12-29)

The owner, with a picture of the nurse: "the text highlighter should carry the turquoise of this nurse. The grey smudge doesn't work". The words that light up with the drawing in a scrollytell had a patch of thin indigo behind them, with a blur (2026-12-28: "more
subtle"): on white that is grey. Now it is a stroke with an edge, in her colour, drawn from left to right in a third of a second, with a little room at the sides. It lies over the words and multiplies (the owner: "the text on top of it should multiply through the marker"), so ink, a line under it and the marker mix as on paper. The line under those words is the same colour, and so is what one selects
oneself and what the lookup found: one highlighter for all of it (`--highlighter`, page.css).

### 415. Back, as well as on (2026-12-29)

The owner: "Scrolling down arms the 'next' button and then once scrolled it flips to the next chapter with no recourse. But that's because there's no 'back' button at the top as well. That way you can have the inverse, scrolling towards
the top arms the 'back' button." So over the name of every page there is a quiet line now, "Before this", with the page before (the first one has the contents before it; along a thread it is the stop before). At the top it lights up, and the next
turn of the wheel, key or pull of a finger takes it. It opens the page before **at its end**: whoever went on by accident is back where they were with two turns up, and the site reads as one long text, both ways. Pressed, it opens at the beginning.

- Up isn't quite down in a mirror: many people spin to the top, and spin on a bit when they're there. So clicks that come one after another never go back, only one after a pause (`PAUSE`, 240 ms), and it takes a little longer to be ready.
- It waits for somebody to scroll: a page that has just been opened is at its top already, and nothing is lit up then.
- `travelling-pages.mjs --only ends` goes back and forth.
- The illustration session's six small things from the desk beside their own rows ("What there is to decide") came in with it.

### 414. Merged: "Doing both", "Who you need", and the two ways side by side (2026-12-29)

From the illustration session (rounds 107 and 108): a scene for each of the four steps of "Doing both", everybody beside their own words at "Who you need" at every width, and "What you get from each" keeps its two columns beside each other in
a narrow section. Looked at in 1185, 836 and 384. Nothing changed on the way in.

### 413. A section without a thread gets what is most like it (2026-12-29)

Looking at the new drawings of "From a recording to a study" (illustration: a scene for each of the five steps) the column beside them said **Melbourne: Under stress you see little more than your own task**. The piece is
about a study in Leiden. Fifteen of the hundred and one sections lie on no thread, and those got the threads of their page: Melbourne, because of the coaching further up. **Now** such a section gets the places that
say the most like it, wherever they are, up to four, and none that is much less like it than the first; only where nothing is, its page's threads as before. "How much sedation is needed" leads to what
Leiden learned about comfort from Vienna, "Three more questions, and why" to what somebody got out of it, "Doing both" to where it made little difference.

- Tried first: a hospital only where the section names it, and the subjects in the order of their likeness. That kept the wrong place away and brought nothing better: a subject may fit while the stop it offers doesn't.
  So the places are chosen, and the thread is only the heading over them. Words alone are a coarse measure (below 0.09 it is noise); a thread given by hand still goes before it.
- The wider site's session read all fifteen: ten right, five with the same words about something else. Those five are given by hand now (`BESIDE` in `threads.js`; the build checks that they exist).

### 412. Without the film the column stays (2026-12-29)

The wider site's session followed that check frame by frame and found the cause: it keeps the film from loading, and when the film gave up the column went with it, so the text beside it went from 865 to 1185 px wide
and everything moved under the pointer. (I had blamed the browser, and let the check try three times. That is out again: a check that has to try again is telling something.) **A visitor whose film fails got the
same jump,** in the middle of a sentence; and a browser without WebGL never had the column, so no "More about this" either. **Now** the column stays, with the picture of the place that already stood in for the film
while it loads, and the button says "Back to the story". In a window too narrow for a column it is as it was. The same check sees to it.

- **And the layout check had been measuring the wrong widths.** It also runs without the film, so every page it looked at was wider than what a visitor has. With the column there it found, in windows of 1000 to 1250:
  "To arrange with IT" as five strips of 117 px, the first ten lines long; "Recording" broken in two in the budget; and, only with longer texts, the first column of four tables, a name in a dialogue and the places in the contents.
  All have their room now, and the check looks at nine widths instead of seven, the new ones where the column is at its widest for the window.
- With it: larger letters in the drawings, mostly on a phone, and everybody beside their own words at "Who you need" (illustration). At "Who sees it first?" the film leads to "From recording to session" instead of
  "Cutting and blurring", which is about files (the wider site's remark, and right).

### 411. A link goes to the section it means (2026-12-29)

From the wider site: 85 links in the texts now open at the section they are about, instead of at the top of a page. The first page had to wait for its words on a phone, which must have the same links; now it has
them too. Three threads got a stop: "When once wasn’t enough" (Does it help?), "Cutting and blurring" (Who can see it), and at Vienna "A form with which parents can say no" instead of the consent to watch together,
which Leiden asks as well. Twelve drawings that were on no page are gone (illustration).

- The check on pointing failed there four times out of five. What I made of it here was wrong; see 412.

### 410. The film leads to our own parts (2026-12-29)

The pages had their own parts by now, and the film still sent people to the old toolbox: at each of the eight questions two links under the answer, "Recording equipment, Toolbox 6". **Now** they are two
parts of our own pages, by what one gets there ("What gets missed", "If somebody says no", "A session, minute by minute"), and they open under the film, at that part. Where an answer comes from stays said in
the panel; what the page rests on stays on the page. The build fails when a part is no longer called that.

- **"As published" is gone from the film's panel:** the old toolbox's tree, to compare with, was for us and not for a visitor. What was left under the arrow was then a caption ("a design study") and 32 dots, and
  stepping back shows those better. So on a larger screen the arrow is gone and the panel is one line. On a phone the arrow opens whose words these are, in a fold two thirds as high.
- The map (a browser without WebGL) still has all of it.
- Merged with it: six small scenes for "How they went about it" (illustration), and three pages in a better order (wider site).
- **Seen on the way:** the entry for the Framer Awards has its own session and folder, `website/framer/`.

### 409. Where one is, without seeing it (2026-12-29)

**Expected:** a lot wrong on the page itself for a keyboard and a screen reader; the drawings had been done. **Found:** less than that. Every control has a name and a ring, a page opens at its title, and since
long ago the film says what is in its picture. Three things were wrong, all of them about moving:

- **Back in the film** the focus was nowhere, so the next Tab began at the top of the site. It is on the door to that page now ("Read more"), and the arrows walk on from there.
- **While one reads the film kept quiet only to the eye:** its line was announced over the new page's title. Now it says nothing until one is back.
- **The story had no headings.** Its line is one now. And the column's "More about this" isn't: it stood above the page's own title.
- No link to skip to the text: whoever opens a page is there already. Not tried with a real screen reader, only by listing what it would get.

**With it, rounds 7 and 8 of our own parts** (which recording to show; when once wasn't enough; introducing something new) and five scenes "On your own ward". A table of four columns gave its first one too little
with long words: 24 hundredths of its width instead of 22 (`layout.css`), found by the look with long texts.
- The last of our own parts came in with it (that session is finished), and the lists under "What there is to use" have a small scene each, on a wide window.

### 408. A sheet to write in (2026-12-29)

**Mine with rounds 2 to 4 of our own parts** (what to tell the team; the papers as sources where the old toolbox stood; seven sheets as a Word file): the link beside "Print this". A sheet that says "change what isn't
so with you" couldn't be changed until now. The preview doesn't carry the files, so the link isn't there.

- **A button's own look never quite applied:** `.trv-pg button` was stronger than any one class, so "Read all of it" had been larger and paler than it was drawn, for days. Two buttons side by side showed it.
  The general rule is now `:where(.trv-pg) button`: weaker than whatever a button says of itself. For a CMS that matters more than the two buttons.
- **With rounds 5 and 6** (what came out of a session, as a sheet; cutting and blurring): the film's "do I have to become a film director?" opens that part right under it, where it sent people to the old toolbox.
- `travelling-pages.mjs` times the next text twice before it calls it late: a hiccup in a long run isn't slowness (seen by the wider site's session: 794 ms, and nine times about 200).

### 407. The first parts of our own (2026-12-29)

The owner asked for a session that replaces what still leads to the old neoflix.care with parts of the site's own, "adopt the utility", not the parts. It is there
(`wider/OWN-PARTS.md`, branch `claude/neoflix-own-parts`), and its first round came back within a quarter of an hour: a sheet for each of the four units, with everything that unit wrote about itself under
the same nine headings. **Mine with it:** the film leads there too (`UNITS[].page`), its last way on goes to our own "How do we start?", and a mail address on a sheet can be written to.

- **All four took two pages on paper** at the ordinary size, and only the check saw it. How large a sheet is printed was a number set by hand; now `scripts/travelling-paper.mjs` measures it for
  every sheet (`travelling/paper.js`), since from now on more of them come in than anybody will try out by hand.
- **Smaller type isn't always shorter:** two columns with parts that don't break; at 10.5 Philadelphia once took more paper than at 11. So a size counts only when half a point less fits as well.
- Still leading out from the film: the sources (`SOURCES`) and the aside about blurring. They follow when that session has a part for them.

### 406. For whoever sees less, or nothing (2026-12-29)

The owner had the illustration session start on "alt text and accesibility features"; what is the page's own part of it is here. In high contrast the paper was see-through and the film lay behind the words: it is opaque now, and buttons have an edge. At 200%
(a window of 640 by 400) the picture of a scrollytell stayed and left three lines to read: in a window that low every stop has its own picture beside it, as on paper (`LOW`, Walk.jsx). The words that point in a scrollytell are no longer "buttons" to a screen reader: several in
every paragraph, and none did anything one could notice. Links in running text have a thin line under them: they were told by colour alone. And "the one in green" (the-room) is gone.

### 405. The first step waits for the film (2026-12-29)

The owner: "The opening slide also needs scroll protection initially to avoid having the user scroll into next slides while the entire side is still loading the initial slide serves as a pacifier so they don't notice they're being stalled". Whoever scrolled at
once was at the second place while the first was still being made, and there everything stood still. Now the first step waits until the film is here and the place after it is made (`stays`, Film.jsx; `walks`, Travelling.jsx). Asking does begin the heavy work
at once, under the video; the picture gives eleven px under one's hand and comes back; who asked less than two seconds ago goes on by itself when it can, who asked earlier isn't moved any more. On a phone the sentences of the first place go on as they did: only the
step to the next place waits. A link, the contents and a page go through. It lets go after 7 s if the film isn't here at all, after 14 s if it nearly is. **Not measured:** the A25 itself; the machine here is many times slower than either.

### 404. What one points at takes a step forward (2026-12-29)

The owner: "subtle hover animations for the illustrations would be nice. Some have it, like they coloration of the footage, but alone it's still too subtle … a small upward position or scale (or both if balanced against each other) matched with a simple … just
pure tactile hover response". One rule for every illustration on a page, and nothing to be said about it where one is made (`forward.js`): some nine px higher, grown from its foot, a little past it and back, with a soft shadow. Footage gets its own colours in the
same step, so no longer by pointing at the text beside it: one answer to pointing. In px and not in percent, or the table of the week jumps and a face doesn't move. **Learned:** a thing that goes up as a whole comes loose from the pointer at its lower edge
and goes to and fro there; grown from its foot it can't (`--only pointing` tries that edge). While one scrolls nothing steps forward: only for a pointer that moves.

### 403. The catch adds to one's scrolling, and never takes from it (2026-12-29)

The owner, of 401: "Better but it can still have a stronger bezier and it hits too late so the user is scrolling a part that feels it should snap which then snaps and then the prior scrolling feels like a waste of scroll ticks", and "the scroll snap motion
becomes a limiter on someone who wants to scroll through it faster. So the user's own scrolling has to be added to the motion and not be capped by it".

So it is no animation with a length any more but a place to go to, on a spring that never swings past (`glider`, gesture.js): quickly off, softly down, and whoever scrolls on during it moves the place. A click is added to where it was going. What is left of a
flick isn't, unless the flick would have ended half a window further. Nothing is held any more. And earlier: as soon as the next heading is halfway up the window; from a section one sees all of, one turn goes to the next. (One that would have ended just past
a start still ends there.) The stops of a scrollytell go the same way: turning on goes to the next stop but one, where it used to wait.

**Measured** (every kind of hand, `hands`): 30 quick clicks are good for 3000 px and take one 3669, and 3285 where a scrollytell is on the way (it was 2785 there, and 84 px back: the page and the glide both moved it. Past its last stop the clicks are now added too). 300 px to a section: a third in 0.15 s, nine tenths in 0.45 s. A slow pull is taken along and goes on at its own speed. **Learned:** 401 repaired "too rough" with
later and slower, and both were wrong: what was rough was that it pulled at one, not when or how fast.

### 402. The catch under a trackpad (2026-12-29)

401 was measured with the clicks of a wheel. A trackpad sends a stream: a flick that fades, or fingers that go on pulling. A flick was fine: it glides in and stays. A slow steady pull got stuck at every section until one lifted one's fingers, since all that is
small was taken for the end of a flick. What tells them apart is that a flick fades: still as strong 450 ms after it arrived, it is a pull, and goes on (`STILL`, sections.js). Measured: it slows down before the section, rests for half a second, and goes on at
its own speed. (The places of the sections move by some 300 px while the drawings below come in: measure after one has scrolled through once.) The stops of a scrollytell are left as they are: there one gesture is one step.

### 401. The catch is gentler, and a section comes out of the faint (2026-12-29)

The owner: "The scroll snap works but should be gentler so it doesn't bumrush the reader", and "maybe started slightly faded out so it comes into view and the reader doesn't feel gaslit about the sudden jump … so it increases to 100% while it comes into view".

- **When.** It took hold with the next section still a third of the window away: the last lines of the one before stood there yet, and were pulled out from under one's eyes. Now at 13%, less than the room between two sections: by then those lines have
  as good as gone.
- **How fast.** 270 px in 0.27 s; now 170 px in 0.67 s. It goes on at the speed the text already had and only slows down from there (`glides`, gesture.js): no push, and no hesitation first either. A flick of a finger is slowed the same way.
- **What one sees.** A section comes up at 30% and is all there at its place (`dawns`, sections.js), by where it is and not by the clock, so it holds for a wheel, a finger and the bar. Going back it stays. Who pauses with the next one already well in view gets it in
  full after two seconds, slowly. **First** that came at once, after 0.9 s: a jump again, only in the light. On paper and with reduced motion everything is simply there.
- The stops of a scrollytell move the same way (`beats.js`), and it takes the text above it in just as late.

Also merged: a sum with the numbers of one's own ward on What does it take? (the illustration's session).

### 400. What one sees where a section is caught (2026-12-29)

396 measured that every section is caught; this looked at what is then in view, for 27 of them on five pages at 1185 by 820, twelve with the film running. The heading stands at the same height every time, the one before it is gone, and a short
section has only its own end or a glimpse of the next under it. Nothing to change. (A line across the page in the contact sheet was the shrinking, not the page: look at the full size before repairing something.) New, from the
illustration's session: "How long is thirty seconds?" on We already debrief, the first thing on these pages one does instead of reads.

### 399. The mouse on the text (2026-12-29)

Found by the illustration's session: `article:hover` gives a drawing its real colours, and the page's text is an `<article>` too, so with the mouse anywhere on the text every drawing was in full colour. Their fix is in, in the new way of muting; what is
about watching a recording (`.watched`) always has its colours. Their camera in `stage.jsx` is left out: `frame.js` has one. **Measured:** do bars with one scale stay comparable while that camera moves in? "Three hours" is 174, 182 and 188 px
wide at the three stops where it stands: 8% at most, with the number beside it, and within a stop it is always one scale. Left as it is.

### 398. The horizon stays with the picture (2026-12-29)

The owner, with a stop of a scrollytell where the floor ran on under the words: "The horizon is cool for the image but a nuisance in the text, fade it out, but do it elegantly". The floor was part of the drawing, far wider than
that; now it lies in the panel (`.nfg-walk__floor`, Walk.jsx: `ground`), on the horizon of the drawing as the camera has it. Its middle is at the outer edge, and toward the words it thins out in a curve. When the picture goes over to
the other side the floor goes with it. **Tried first:** a strip with a fade at its ends: one saw an upright edge. With the words under the picture (a narrow page) it is as it was: there the line isn't in the text.

### 397. The notes beside the text are in the margin (2026-12-29)

The owner, of "What we don't know / Where this is from": "needs to be more separate from the main text, typographically, so I'd say smaller, and slightly less dark". 13 px instead of 15, one soft ink, the links in nearly that ink until one
points at them, and a hair line between the two. On a phone it is the end of the page and has its own size (394).

### 396. One feels a new section (2026-12-29)

The owner: "I want more vertical space between the sections and a subtle scroll snap that the user can feel as a new distinct section". Between two sections there is now a fifth of the window (`--apart`: it was 52 to 88 px; 150 on a
phone, was 112), so when one comes to its place the one before it is out of sight. And `sections.js`: within a section one scrolls as anywhere; where the next has come up to 44% of the window the same turn of the wheel takes it to its
place and holds it for a moment, going back the same. No second movement after the first, which is what the owner disliked in the scrollytell's first snap. Under a finger: a flick doesn't go past the start of a section. Followed tick by tick on
three pages: every section met, on and back (`travelling-pages.mjs --only sections` holds it to that), and with real touches on a phone page.

### 395. What is muted is in the site's own colours (2026-12-29)

The owner: "the 2D muting looks a bit grim, like old sepia film … the muting should lean towards the site's main scheme (but not the entire way)", and an hour later, of the film beside the text: "It looks like a colour blind mode rather than a muted
palette. If the hybrids are too difficult just do the muted parts in full site palette, that's less confusing."

**First:** a tint over the drawings, in three strengths. Better than grey, still a filter over warm colours. **Then what the owner says:** nothing is laid over anything any more. What is on film has two palettes (`film/palette.js`: `REAL` and `PALE`, by the same names)
and is painted in one or the other:
- the film: `colours(yes)` in `footage.js`; every scene that develops footage goes along by itself. Between the two the pictures go over into each other in 0.4 s (`cel.keeps`), in the window only;
- the drawings: `wider/figures/filmed.js` gives both, and `--film` (0 or 1, it can be animated) says which;
- the small pictures: two of each (`<place>.webp` and `<place>-pale.webp`, `travelling-stills.mjs`), and half of one over the other only in passing.
The sum that washed warm pixels (`calms` in cel.js, `Cools` in Picture.jsx) is gone.

### 394. The end of a page, calmer on a phone (2026-12-29)

"What we don't know" is a text there like the others, the sources fold under one line, and the way back is a line and not a second card that touches the first.

### 393. The film gets its colours back (2026-12-29)

The owner: "There's a bug in the movie which has absorbed the muted colours." True: beside a text what is on film is washed, and back in the film it stayed washed, on every screen, until the site was loaded again. When a page goes, one cleanup
let the colours go and the next one, meant for the pointer leaving the film, washed them again (`Band` in Page.jsx).
**Why no check saw it:** they looked at the pages, never at the film after one. `travelling-pages.mjs` has a part `colour` now: it counts the warm pixels on the screen on his desk before a page, beside it, and after each of three ways back. On the
old build 0 of 5411 were left.

### 392. The contents on a phone, in layers (2026-12-29)

Expected: the contents is the busiest page there (twelve buttons before the story begins, forty links under it, and the eight questions with their text in a column of 160 px beside a small picture), and it needs layers more than shorter words.
On a phone now: the hospitals and subjects behind one line, "What there is to use" as five moments that open one by one with how much is in each, the places of the story 84 px apart, and at the eight questions the text under its picture over the
full width. A third shorter, and nothing is gone. In a larger window it all lies open as it did.
With the phone on its side the note "Swipe here to walk on" lay in two lines over the film; it's gone where the column is that narrow.
**Kept.** **Next:** as at 391. The four examples under the lookup are a lot for a phone as well, but which ones stay is the owner's.

### 391. One page told for a phone (2026-12-29)

A try, on "We already debrief", the first page under the story (`phone-pages.js`). Expected: the same facts, told as one would tell a colleague, read lighter than the large window's text cut at its sentences.
The first version wasn't it: shorter sentences, each with the same white round it, and it droned. What makes it speech is that the pauses differ: sentences that belong together stand 15 px apart, and before the
next thought there are 58. Every page that is told this way is held against the page itself: the numbers and the links are the same, or the build stops (`phoneFaults`, travelling-check.mjs).
**Kept as a try**, for one page: the other twenty have the cut text still. It opens with "Keep doing that. A recording doesn't replace it.", which answers the title at once; the large window has that only in its fourth part.
**For the owner:** does this page read better on the phone than for instance "Being recorded yourself"? Then the others follow, one or two a round.
**Next:** if it holds, the pages that hang closest to the story first: being-recorded, a-session, how-to-begin.

### 390. The drawings on a phone (2026-12-29)

I had written that the drawings beside a text come after it on a phone. They weren't there at all: under 520 px `layout.css` leaves them out, from the time a phone was a narrow window. Thirty-six of them, so a
page there was words from top to bottom. Expected: over its section, small and in the middle, such a drawing is a beat without reading, and one knows what it is about before the heading says it.
Looked at all 36 at 384 by 520. **Kept**, with one exception: the six that count something ("4 of the 8 that use it") are a riddle before the text, and stand under it. Print and narrow columns on a computer are as they were.
Merged with it: the illustration session's own answer to the same words of the owner (every larger scene as wide as the text, one at a time, some 70 px before the next). The four units' cards got 36 px between them.

### 389. A scrollytell on a phone, one step to a window (2026-12-29)

After 387 the scrollytells were the busiest thing left on a phone: a step's whole text at once, close under the picture, with the next step's heading already in sight. Expected: the same measures as the pages
(a thought or two at a time, 34 px between) and all the room under the picture for one step is enough, without a swipe per sentence: that would make seventeen of them on one page.
Looked at on being-recorded (384 by 700) and the-room (384 by 560). The first try stopped with the last lines of a longer step in what fades at the foot; it now goes 72 px further. In a low window the picture gives up some width.
**Kept.** 111 steps, 269 thoughts; the words that light something up in the picture all came through whole.

### 388. Under the paper the film rests (2026-12-29)

387 left the film playing under the text of a page on a phone, for nobody. Expected: it can stop there without anyone seeing it. Counted in drawing calls per 2.5 s at 384 by 700: about 11,000 with the film in
sight, 0 once the paper has gone over it, 11,000 again back at the top, where it goes on from where it was. Whoever is on their way to another scene gets there first (`covered` in Film.jsx, set by Page.jsx).
**Kept.** What it does for the warmth and the battery of an A25 isn't measured.

### 387. A phone has its own words and its own pace (2026-12-29)

The owner: "Mobile site still feels quite hectic. And im starting to think that maybe it needs its own prose and cadence". Counted: six to eight things to look at on each of sixteen screens, and pages of
fifteen to twenty screens with the film moving over them all the while. First I made it shorter (ten places, a sentence or two each). The owner, meanwhile: "It's not just about shortening the text, it needs
more space and beats, spacing it out". So the other way round: all the places are back, and what was said at once is said one thought at a time (`phone.js`).
- **The story:** a swipe is the next beat, in the same scene; after the last the story walks on. Nobody arrives at words: 0.9 s of only the place first. One voice, one colour, no labels, no signs in the picture,
  no clip under it. Along the foot three quiet things, and "Read more" only once a place has said its own. At `wider` each beat opens its room.
- **The eight questions:** the same, with what they do first and then what goes with it, each apart. What it rests on is on its page.
- **The pages:** the film stands over them without words, and as soon as one reads the paper goes over it. The same text, cut at its sentences into a thought or two at a time (`paced`; never what is quoted), 112 px between
  sections, sources and "What we don't know" after the page instead of in the middle, one "More about this" at its end instead of under every section. Three plain words in the bar.
**Kept.** Learnt: calm isn't less, it is less at once. Checks: `travelling-sweep.mjs phone` measures every beat, `beats` walks the whole story that way, `travelling-pages.mjs --only phone`.
**Next:** the prose of the pages is still the large window's, only set with more room; a page at a time it could be told for a phone.

### 386. A strip out of a picture (2026-12-29)

In the column every small picture was cut to the same strip out of its middle, right through a globe, a screen, a tablet. Now each has its own height for it (`AIMS` in `Picture.jsx`, 0 to 100); one that isn't named there keeps the middle. Tried on
thirteen of them beside each other: every strip is a scene of its own. **Kept.** Also: with the film at "Your notes" the column called the page "Eight questions"; where places share a page it now says the one the film is at.

### 385. The text goes along within a page as well (2026-12-29)

"A page for the desk, the notes and the colleague" stood on the list, since the three share "Who sees it first?". Looked at: that page has a part for each of them already, and three thin pages would only repeat it. What was missing is that the text stood
still while the story walked past three places. **Built:** `PARTS` in `site.js` gives a place its part of a shared page (the notes: the questions to look with; one colleague: Ruben and a colleague; "Beside you": what people remember afterwards).
Walking on beside the text it glides there, and the door in the film names that part and opens at it. **Kept.** The build fails when a part is renamed and this isn't; `travelling-pages.mjs` walks it there and back.

### 384. The page stood a strip too high (2026-12-29)

Looking at the drawings with footage in them (washed as well now, by the illustration session; a little more here, `saturate(0.3)`), two pictures had the whole page 28 and 52 px up, its bar cut off. My script had asked the browser to bring
something into view, and `overflow: hidden` only hides: a browser may still scroll it, and does for "find on page" and for a link one tabs to. `overflow: clip` can't be scrolled. `travelling-pages.mjs` tries it.

### 383. Warm only where one looks (2026-12-29)

The owner: "The 'warm' footage needs extra muting as it's already a spot colour that only works if it's the focus of the story."
**Built.** Beside a text the footage is all but without colour, also with the pointer elsewhere over the column (0.85); on the film itself it comes back whole. The small pictures were faded as a whole, warm and cool alike; now each has a washed
copy over it of what is warm in it and nothing else (`Picture.jsx`, one svg filter with the sum of `calm` in `cel.js`), and that goes when one points at it. Also in the contents and under a page: nine small brown spots under each other were
nine times "look here". **Kept.** Left as they are: the story, the real clips, and the drawings in the text (those are the illustration session's; told).

### 381. What a page is about (2026-12-29)

Over every page stood "Contents › On film", "› An idea", "› On the calendar": scenes of the film, and they stand over the film already. As a sort they say nothing, and the owner had said it: "our information is poorly categorised".
Expected: the page's own subject there says at a glance where it belongs, and it can be a way in. Looked first at how the subjects lie over the pages: sixteen have one that is clearly theirs, five don't, and those five just say "Contents".
**Kept.** Pressed, the subject opens whole in the column beside the text, with where one is in it; pressed again it closes. In a low window and on a phone all is as it was. `travelling-check` fails when a page is said to be about something that
doesn't come by on it.

### 380. Eight questions, eight pictures (2026-12-29)

The contents, read to the end like a page. At 836 "Eight questions" had one picture and a list of eight beside it: more than a window high, with nothing at all on the left. Expected: a place with many pages wants the whole width
under it, and each of those pages has a picture of its own already (the room its question is asked in). Kept: two beside each other in a narrow window, four in a wide one, on a phone a small picture beside each. With a hospital or a
subject chosen the pictures step aside for what is said about it, in the same two columns.

Looked at and left alone: the picture that goes along with the table on "What does a session look like?" (it never covers the row one is reading), and the swap of the column's title. A screenshot showed two lines printed over each other;
frame by frame the first is gone before the second comes. A still taken in the middle of a transition is no evidence: ask the browser.

### 379. All twenty-one read to the end (2026-12-29)

The last ten pages, screen by screen at 836 ("Outside neonatology" and "For a head of department" a round later than the others; nothing to change there). They go well. Three flaws, all of them small and all of them seen at once by eye: "Colleagu-e" under a head in "Ruben looks back"; "One command, two meanings" in a column
three words wide beside its drawing (a drawing beside a text gives way first now, and keeps a third); and "Next ·" with nothing behind its dot (in a narrow window it only says "Next").

What it taught: `travelling-layout` was green all the time. It now also finds a short word broken in two (and found a fourth by itself: "Afterward-s" on "What does a session look like?"), and calls a text squeezed a little sooner.

### 378. Tables with room for their words (2026-12-29)

Three more pages read to their end: "We already debrief", "What does it take?" and "Can two units watch together?". What was cramped was the plain table: names of one word had a third of the width, and beside them the
text broke every three words. **Built**, for all of them: at full width the names get what the longest needs; in a narrow section (430 to 640 px) with two or more columns of words the name stands over them, and each
column says what it is. "What to put in a budget", "Which one looks like yours?" and "Where the 120 points went" have twice the room for a line now. **Kept.**

What it taught: a width with a % and px together (`min(31%, …px)`) does nothing in a table cell, and no check says so. The columns had been exact thirds. In widths of the section (`cqi`) it works.

### 377. The real clips, without the browser's bar (2026-12-29)

Three more pages read to their end. On "What do you record?" the three real clips had the browser's own control bar over their lower half, a black band with "0:00" in it, and the tall one stood alone in an empty box.
**Built:** a white button in the middle; it plays once, without sound, a thin white line under it says how far it is, and its picture comes back. A press holds it, a small button in the corner makes it as large as
the screen. The tall one stands in front of itself, out of focus. **Kept.**

And the bar named the last part of a page too early ("What you can tell a parent" while one read "In the United States"): near the end the reading line ran to the foot of the window. It goes down no further
now than the last part needs.

### 376. A page read to its end (2026-12-29)

"How do we start?" and "How do you keep it going?" screen by screen at 836, as somebody reads them. With all the scenes in it they go well, until the end: "How do we start?" closed with five screens of small
lists, two sheets to print, written out. Now one sees a sheet's beginning and "Read all of it"; whoever comes for it (from the contents, a link, the list of what is on the page) finds it open, and on paper it is
always whole. And the bar went on naming the last section while one read a sheet; it says the sheet's name now.

The first version cut the whole card at 430 px. With long texts in it the head took all of that and nothing of the sheet was left to see, so what is cut is its body, never its head.
`travelling-layout` looks at the closed sheets for that, and then opens them, so that all their words are measured as before.

**Kept.** What it taught: the end of a page is where nobody looks, us included. And a check whose output goes through `tail` says nothing about how it ended: this was committed once with its faults in it.

### 375. The story as Melbourne tells it, and a Back that goes back (2026-12-29)

A hospital chosen in the contents lay in the column, and the long list beside it took no notice. Now each page in the list says what it has about that hospital (or subject) and leads straight to it; a page
without any is one quiet line. First those only faded, pictures and all: a window full of pale pictures with nothing to read. As lines one sees the whole thread nearly at once.

Trying it, Back left the site. The pages counted as one stop in the browser's history, from when one only walked through them in order. With the threads one jumps, so a page one asks for is now a stop of its
own, and Back returns to where one was reading on the page before, to the pixel. Walking on in the story still adds nothing.

**Kept.** What it taught: a mesh of links needs a Back more than anything else it can offer. `travelling-pages.mjs` tries both now.

### 374. A strip of text on paper (2026-12-29)

With 372 a text beside a scene came out of the printer in a strip: the scene isn't printed, and its column still was. The illustration session saw it by printing; our check on paper said all was well. It is
one column on paper now, and the check fails on a text narrower than 300 px there (tried without the repair: it says so).

**Kept.** What it taught: hiding a thing doesn't hide its column. And a new check first has to fail once.

### 373. What else drops out in a narrower window (2026-12-29)

After 372 every page was laid at 1440 and then at 836, and everything that was there first and not after was listed. Nearly all of it is a table's heading that comes back in every row. One was a loss: in
"What holds other units back" the flow (95 asked, 52 answered, nine would like to) was gone, and the heading "for those nine" under it meant nothing. It has a small version now, and the names stand beside
their squares again instead of under somebody else's. On a phone the flow still isn't there; the note under it says the same.

**Kept.** The list is made by laying a page wide, then narrow, and comparing what has a size.

### 372. The scenes beside a text, also in the owner's window (2026-12-29)

Thirty-one sections have a small scene beside them, and at 836 wide none of those showed: the rule left them out under 760. The illustration session noticed. They now stand there down to a section of 520,
smaller (28 percent, at least 168), and go along with the reading. The text beside it is about 355 wide.

**Kept.** What it taught: "leave it out when there's no room" is a decision about what the owner sees, too. Look at what a rule hides in the window that counts.

### 371. Small untidy things of the column (2026-12-29)

Eight pages side by side, looked at as a visitor. In the contents the last subject fell out of the column at 1160 wide; "For a head of department" had a loose "›"; the last three marks stood on a line of
their own. Now the hospitals stand two by two where there is room, in a low window the subjects too, and what still doesn't fit fades away at the foot; the story's marks have one line and the pages after it
the next, at any width.

**Kept.** What it taught: the checks look at each page by itself. Put a row of them side by side now and then.

### 370. What is offered beside a section (2026-12-29)

Expected: a few places offered far too often, some never. Listed for all 96 sections (`scripts/travelling-near.mjs full`), it was worse: 27 of the 84 places were never offered, the gloves by the sink and
"If you're the only one so far" among them, one was offered 18 times, and several sections in a row had the same three beside them. The choice went by shared threads and then by what is nearest.

- **What two sections have in common in words** counts first now (`near.js`; rare words most), then the threads they share, and what has been offered already gives way. For the whole site at once, so that
  a section always has the same beside it. "How much sedation is needed" now leads to what Leiden learned about comfort from Vienna; the budget to "With hardly any means".
- 2 places never offered now, none more than 7 times. The build fails when one in ten is never offered, or a section has nothing beside it: for the day a CMS fills this.

- **The page forgot where one was** at a quote or a drawing without a name, and then offered what belongs to the page as a whole; and a short section lost to the next one too soon. Now the nameless ones go
  with what is above them, a section is read when its top is in the upper third, and near the foot of a page that line goes down with it.

**Kept.** What it taught: read all of a list like this once from beginning to end. Section by section each choice had looked reasonable.

### 369. The threads on a phone (2026-12-29)

A phone has no column. It had the threads under a section, with what came before and after left and right of a name in the middle: restless on a narrow page. And the contents didn't have them at all.

- **In the contents**: "By hospital" and "By subject", as buttons under the lookup. One of them opens the whole of it right there, side by side, and brings it into sight.
- **Under a section**: at most two ways on, chosen as in the column (`elsewhere`), under each other, with the thread's name above them. The name opens all of it.
- The strip of a thread over a section, and the end of the page that goes on along it, were good as they were.

**Kept.** What it taught: what decides what one is offered (`elsewhere`) belongs in one place, and only its form differs per window. The first look showed the strip opening below the fold: a thing that opens has to be seen.

### 368. The end of a page goes on along what one follows (2026-12-29)

Expected: whoever follows Melbourne and scrolls to the end of a page wants Melbourne's next page, not the site's.

- **The two ways on at the end of a page** are the thread's as long as one follows it ("Next · Melbourne"), by scrolling on as well, and lead to that section. After its last page: the contents.
  Without a thread it is the order of the site, as it was. Tried by scrolling alone: ten pages of Melbourne, from "We already debrief" to "How long do you keep it?".
- A thread's lines are longer than a page's title: "Scroll on" lay over the last words. It has its own room now.
- **Twelve threads**: the session of the texts had put all sections in threads without seeing mine. We agreed on most; seven stops came from its list, and one thread, "Other departments".
- **A link can go to a section**, by its name: `/questions/two-units#Its name`. A sheet to take along starts on a page of its own on paper.

- **No empty last sheet on paper**: a page's own air at the foot made one on "What changed". All 22 pages printed with two margins: 281 sheets, none empty. (Print too soon after opening
  and the drawings aren't there yet: they come a moment after the text. Wait for them in a test.)

**Kept.** What it taught: a second list, made without seeing the first, is a quick way to find what is in the wrong place.

### 367. The column knows what one is reading (2026-12-28)

**The owner:** "The side bar is also up for grabs ... you have a clean slate to build the layout of your dreams"; "right now the side bar is an index of the page, but that valuable real estate can be used
for more pressing matters"; "Yes, dynamic context sensitive interfaces".

**Built:** one column on every page, the film at its top and under it the ways on that belong to the section one is reading (THREADS.md). Eleven threads: four hospitals, eight subjects.

**Learned:** the film lost nothing by it: in the strip it was held by its height, in the column by its width, and at the owner's windows that is about the same size. The nearest section is not the most related one:
what two sections have in common does better. And for the first seconds, or for much longer on a slow machine, there was an empty gap where the film was to come: the place's still stands there now.

**Gone:** the strip above the text on a wide window, the list that came loose, and the scene that made way for it.

### 366. A thread one can follow (2026-12-28)

**The owner:** "the slides are silo'd which is ironically the thing Neoflix seeks to solve ... the substance is okay but the mesh isn't."

**Counted first** (`THREADS.md`): Leiden on 20 of 21 pages, no way to read one hospital; the page that compares the four is linked from no other.

**Built:** two threads, Melbourne and Feeling safe. **Expected** that going sideways would feel like leaving a page. **Seen:** it doesn't, because the thread stays in its place in the window and only what is
under it changes. The film, which had these floors all along, goes with it.

**Kept, to be judged by the owner.** On the way: at 836 wide the names in the bar over a page lay over each other; the middle one goes away now where there is no room.

### 365. Content that didn't know the rules (2026-12-28)

**Expected:** three rounds of the wider session's own work (a twelfth study, a new part with a stopwatch, longer advice), made without `layout.css`, are the nearest thing there is to a CMS: if the
rules hold, nothing has to be done to it.

**Seen:** nothing over, cut off or squeezed in 462 looks, and the new part stood where it should. By eye two things the check can't know: a card with a drawing beside it stopped short of the
edge once that drawing had gone, and a heading ran on under its own icon. The first was in the rules and is right everywhere now; the second in one table.

**Kept.**

### 364. One set of rules for every section (2026-12-28)

**The owner:** "The layout problem exists all over the site so try to solve this hollistically, with the anticipation that a CMS will hydrate new sections one day."

**Seen:** every page whole at 836 by 975. Sections went by the window, or by the page, and not by the room they had themselves (in the narrow column two figures of a chart lay over each other). Text
ended at three or four different edges. Rows of cards left holes: four and one, three and one.

**Built:** a frame round every section, `layout.css` with four rules, `SECTIONS.md` with what a CMS would send. `travelling-layout.mjs` opens every page in seven widths, with its own texts, with two
words everywhere and with more than twice as much: 273 faults with the long ones at first, now none in 462 looks. Figures that fell to their phone form in the column have one in between.

**Kept.** Two things came out on the way. The site hid every scroll bar and the preview didn't (index.css isn't in it), so the owner looked at the browser's own; it is the same thin line in both now.
And a scrollytell measured all its stops before the page was painted: walking on to a page took 1.1 s in the profile, now 0.55; it measures the rest when there is nothing else to do.

### 363. A scrollytell is one still panel (2026-12-28)

**The owner:** "Different breakpoint. it's all terrible", with does-it-work at 1160 and at about 830 wide, and "design a more minimal scroll bar. this one is ugly".

**Why:** the stylesheet and the script each decided the layout, by different widths, and the text went by on its own beside a picture that stood still. My checks only looked where both were at rest.

**Built:** `lays()` in `Walk.jsx` alone decides: beside each other, or the picture above its words, or (phone) going by. Words and picture share one panel that stands still; scrolling changes what is in
it. A window dragged wider or narrower keeps the stop one is at (from 700 to 1440 it jumped to the next one). The panel is as high as the longest text needs, and the picture is framed to what there is to see. The bar is a line of four pixels without a track.

**Kept.**

### 362. Coming in, in one's own place (2026-12-28)

**Expected:** the new panels were looked at in rest only; the way from
one to the next may still be wrong.

**Tried:** the browser's own animations at a tenth of their speed, and
a picture every half second. Most of it is calm. But whoever joined used
to walk in from beside the picture, and there is no beside any more: in
"The session itself" six colleagues came out of one spot, through each
other. Now they fade in where they belong, one after the other, with one
step from the nearer side, and who leaves does so where they stood
(`useStands`, `wider/figures/people.jsx`; in all three kinds of room).

**Kept.** Whoever stays still walks to their next place, and may pass
somebody on the way there.

### 361. A scrollytell gets a camera (2026-12-28)

The owner, with a picture of "You do your work": "I don't understand
how you could think this is good." Rightly so. The words stood halfway
up the panel, and I had measured that and nothing else. What was in the
panel was three small figures low in a large empty one, a second
heading loose at the seam, blurred heads behind the last lines, and a
light cone cut off halfway over the table.

**Expected:** each stop is framed for what is to be seen there, so it
is large and level with the words beside it.

**Tried:** `wider/figures/frame.js`. Every stop is drawn once out of
sight, its edges are measured, and the picture's transform follows from
that. The panel is one white sheet whose floor runs on under the words;
nobody stands behind them any more, nor a window. Only the circles of
"What does the family have a say in?" go on there, under a veil. A
picture's own heading is only there when it says more than the text's
("before: 63 percent"). In a smaller window the words stand a little
closer, or the longest didn't fit. Where a small screen hung high above
one row of people, it is now larger and lower (`near`).

**Kept**, after all 92 stops at the size of the owner's window.
Measured at rest in 927, 1026, 1440 and 1890: words and picture both
within a pixel of the middle, and the panel wholly in sight.

**Learnt:** a number that comes out right says only that this number is
right. Look at each stop at its real size, not at a sheet of small ones.

### 360. On paper (2026-12-28)

The layout with words and picture beside each other had spoiled the
print: the words in a strip, no pictures, an empty sheet of paper.
**Kept:** the wide layout is for screens only, and on paper every stop
has its own picture beside it. `travelling-pages.mjs` checks that, on A4
and Letter.

### 359. Who is on film, checked (2026-12-28)

Your rule for the cast (mostly white, a few not, never the janitor) held because somebody had looked. Now `scripts/travelling-cast.mjs` looks, in build.sh: it makes everybody who walks the
corridor, as the film does, and fails when any of their colours stays pale (that was the children's ghoulish skin), when somebody has no skin, when nobody or more than one in five isn't white, and
when it is the janitor or whoever runs after the balloon. Now: 16 people, 2 not white (one of two who confer, and a visitor). Tried on three things broken on purpose; it found each.
Learned: the passers can be made without a browser, colours and all, so a check on what they are made of takes a second. Not covered: the crew at the table in `recorded` and `headcam`; those are by hand.

### 358. What if … (2026-12-28)

The owner on the calendar: "he should start negotiating with the Jira board as an idle. so he starts moving other people's schedules and they start objecting, shaking their head, various permutations that almost work but don't work out. Not that
it matters because he already set a date that worked". Three of them (`TALKS`, `plan.js`), and the first thing they do once the date is set:
- *negotiates*: two give way, and the third, for whom one has to jump, does not. Once more, with a hand on it. Then the other two take it back as well.
- *swaps*: one gives way, one does not, twice.
- *haggles*: before the session itself. All five at once.
What is refused springs back by itself, a little past its place. Whoever answers comes forward out of their row for it: their heads are small there, and it is the shake that has to be seen.

### 357. A child (2026-12-28)

The owner: "let's iterate on better baby models. this one isn't bad because it's very abstract and abstract lowers the stakes. But it feels like a weird sausage compared to the rest". It was a pill with a ball before it. Four others were made:
swaddled; swaddled with one hand out; a small one of them with its hands up; and unwrapped, with arms and legs. "I like the swaddled one". What made it one of them is mostly the head: as large as theirs are, with a hat that is worn and not painted on.
It has a face as they have: none. With a larger head it came into the chin of who has it in their lap, and into whoever stands at the head of the table (`travelling-heads.mjs` found both; no strip of pictures had shown it).

### 356. A paper sun, and the end of a page (2026-12-28)

The owner on the sun in `kept`: it "looks like a sea mine, too much outline stuff and 3D. Making it a yellow also helps separating it from the moon". It was a ball with nine pills round it. Now it is flat, without a line or a shade (it leaves no
depth behind, so nothing draws a line round it), and the one yellow thing in the film outside the footage, because the owner asked for it.
And: "Scrolling all the way down will first arm the 'next' pagination page and then one more tick moves the page to the next." `onward` in `Page.jsx`: at the end the way on turns from white to dark and says "Scroll on"; a new gesture takes it
(the tail of a trackpad doesn't, nor does it scroll the page that comes). Keys and a finger do the same.

### 355. The scrollytell, once more (2026-12-28)

(What the code calls `Walk` is the scrollytell in the text. In chat I called it "the walk", and the owner had to say that that is something else: call it scrollytell.)
The owner: "There's a hesitant first twitch before it moves in at delay and the text isn't vertically centered on the image"; "this is where you can switch images as well, the image will have to travel horizontally for the next text to move into
the new position first"; "The entire scrollytel section requiers a vertical positioning overhall".
- **The twitch** was my own order of things: the browser scrolled first, then 130 ms of waiting, then the real movement. Now a turn of the wheel is a question and not a distance (`beats.js`): one movement, at once. A finger still takes the text along,
  and it goes on from where it lets go.
- **Halfway:** a stop is as high as the picture, with its words in the middle; the picture itself hangs a little over the middle of the window. Measured in two windows, five stops each: 0 px off.
- **Sides:** at every stop the picture is on the other side. It sets off with the scroll (0.58 s), the old words are gone in 0.2 s, the new ones come up where it was. Whoever waits out of focus behind the text isn't to be seen meanwhile, or they
  would run right through the picture.

### 354. First they just stand there with it (2026-12-28)

The owner on 351: "Sign spinner animation starts too early after coming out of the corridor walk. Should easily require 15 seconds of normal idle". The first trick came after about a second. The calm things from before 351 are back for
that stretch (`CALM` in `onfilm.js`): a tired arm, a wave, turned to this side and to that. The first number begins 24 seconds after the screen has gone up, and between two of them there are now 2 to 4.5 seconds in place of about one.

### 353. The threshold of the operating room (2026-12-28)

The owner: "add a simple white threshold because the current floor seam is jittering … or solve the jitter, even better". Solved, so there is no threshold. The room's floor went on under the corridor's at the same height, and the two took turns;
the corridor lies 8 mm higher now, for as long as one goes in. The black sliver beside it: with a room drawn first behind an opening (349) the background was only laid inside that opening. The far end of the corridor was a black square for
a third of a second, too; it had been live since this afternoon. A brown hairline in the jamb was the door itself, which slid 1.20 m aside and is 1.24 wide. And "floor should also be colder hue": the operating room's went from mauve to blue-violet (`floorIn`).

### 352. The ring on the floor is paint (2026-12-28)

The owner, with three pictures of the step forward in `beside`: "See how the outline still intersects with assets? (white ring on the floor)". The ring lay 1.3 cm above the floor as a thing, so the line round whoever stood on it, which lies a little
behind them, was behind the ring as well. It is drawn first now, before everything, and hides nothing (`building.js`); so is the long line one follows, which was drawn last of all. Shadows fall over both, as over paint.
**For whatever is flat on the floor from now on:** `depthWrite: false` and a low `renderOrder`.

### 351. The sign spinner (2026-12-28)

The owner, of who holds the recording over their head (`onfilm`): "Idle move should be showing off his crazy moves like a roadside sign spinner." The waving, calling and peeping are gone.
Now there are four tricks (`TRICKS`): round on a fingertip, flat before us; round its upright; up and over, while they turn round themselves; along behind their back. Alone or three in a row,
with the rhythm in their knees, and every number ends in a pose that stays for a moment, with the recording the right way up. In between it still leans over, and still balances on their head.
Told to go on halfway, it takes the shortest way back. Looked at frame by frame (`film-strip.mjs`): it goes through nobody's head, except that a corner passes close by one in "behind the back".

### 350. Walks: from stop to stop, and a phone that showed no text (2026-12-28)

"The scrollytells should scroll snap": `wider/figures/beats.js`. The browser's own snapping sprang back at one tick of a wheel; this goes on in the direction one was going. Behind the text what is busy
is further out of focus (6 px for the window, 3 px for people: with 7 they were stains) and paler. **Found while measuring it on a phone:** the picture that lies behind the text was shown there too, empty, above the real one.
Together they filled the window and the text went by behind them, unseen. It was live for some rounds. `travelling-pages.mjs` now fails when a picture leaves no room for its text.

### 349. Footage: colours apart, faces, caps, and a door that is a door (2026-12-28)

- Browns **and** desaturated purples; mostly white staff, as in the Netherlands; never a black janitor (`FOOTAGE.md`, 6).
- "ghoulish" children: one face had no colour of its own, and in the shade every skin turned blue-grey. The shaded side of skin is warmer now (`cel.js`).
- "an odd layer inside the caps": the cap's own line came through the face, a finger's breadth from its edge; who passes by has it further back now, as the people in the scenes had (`passers.js`). And the check that keeps
  the second line away looked at a few distances only: dashes. It looks all the way now.
- The room behind the door showed in the corridor round the corner. It is drawn first, only as far as the opening goes, and the corridor over it (`userData.behind`, `corridors.through`). So it can be as large as it likes.
- The line is smooth: only along an edge the pixels round it are asked too. Measured on a machine without a graphics card: 377 ms a picture with, 375 without.

### 348. Pictures take turns, left and right (2026-12-28)

The owner: "vary where the image sits per section, they're all now to the right, but it offers more grounding if about half of them are to the left". The large ones that are read along with take turns through
the site, a small one stands across from the one before it: 17 left, 20 right (`LEFT`, Page.jsx). What stands under the text, and whoever waits there, is mirrored; the drawing isn't, there are words in it. The rings of
"Is the family all right with it?" stay where they are, since they were drawn to go on under the text on the left (`right` in where.js).
Seen on the way: the small ones hung halfway down their part, so that on the left a text began beside nothing. They begin where the text does now, and stay with whoever reads on.

### 307. The strip is an index (2026-12-28)

**The owner** (of the film beside the text, 304): "it's mainly cosmetic and a bookmark/index attribute". It said where one is; it did not say where that is in the whole, nor lead anywhere else.

**Built.** A mark for every place of the story (`MARKS`, `site.js`; `Marks`, `Page.jsx`): the story up to the wall of questions (a diamond), the eight questions, the three pages of one's own unit. The
ones behind one are filled, the one where one is stands up. Pointing at a mark says there, in the strip, what it is; a press rides the film to it and the text goes along. In a column they are two rows.
On a phone they are too small for a finger: there they only show where one is, and come once the way on has been found.

**Not taken:** a mark per page. Three places of the story have no page of their own, and walking past them the mark jumped ahead to the questions and back.

**Kept.** `travelling-pages.mjs` presses two of them. Next: the board gets a stroke; more than one gag for the rides.

### 306. The globe goes round, and people look what that was (2026-12-27)

**Expected:** a push that is the same for everything is a toy; a globe is there to be spun. And in a room with people in it, nobody looked up when something moved.

**Built.** `gives(globe, 'spins')`: once round in 2.4 s, a little too far, and where it was, so the scene knows nothing of it; the way round is the side one comes on from. And whatever is touched, the two
who stand nearest look at it a moment later, for as long as the pointer is on it (`notice.js`).

**Seen:** the lines between the units come by one after the other, which is what that globe is about. **Kept.** Next: the board gets a stroke; more than one gag for the rides.

### 305. Things give when they are touched (2026-12-27)

**Expected:** whoever is pointed at looks up (304), but a pointer on the monitor or on a note did nothing, and in half of the scenes a thing is the largest there is.

**Built.** `gives(o, how)` (`notice.js`), said once where a thing is made and so in every scene it stands in: notes flutter, a thought puffs up, the monitor, the lamp, the screens of the four units and
the ribboned recording rock, the plant sways, the coffee machine hums. One push as the pointer comes on, stiff, over in a second and a half; its foot stays where it is. Of what lies under
the pointer the smallest is meant, and a person goes first. Laid over what the scene does and taken off again before the next picture, so nothing in a scene had to change.

**Seen:** the push is there in the monitor, the thought, the lamp, the machine and the recording (measured against the same second without a pointer). The big screen and the great thought cloud don't take
part: their picture is drawn for one place in the window. **Kept.** Next: something of its own per scene (the globe turns, the board gets a stroke), and more than one gag for the rides.

### 304. A clean opening, one edge to a cap, and a film that is a bookmark (2026-12-27)

**The owner:** "intro slide still has grainy outlines … They improve after a few seconds but it's a jarring first impression"; "the side view of the characters has a
weird double line around their caps/face border"; "In the text sections the story has to be smaller and its strook (bar or column) has to take up less space, it's
mainly cosmetic and a bookmark/index attribute"; "I like the camera movements on hover but the angles need to be way more stiff, it only needs a faint respond (with a
bit of inertia and overshoot)".

- **The grains** were not in the video. In the owner's own picture they are black along the lower right of everybody and white along the upper left: the browser laid what
  is there of a point a pixel beside its colour. Our own browser doesn't, so no check saw it. The video now has the colours above and the mask below, and the page puts them together on
  a canvas (`lays`, `Opening.jsx`). With the performance session's sharper pictures (its round 21).
- **The double line** came with round 302: the lower side of every line comes out of the floor, and so did a cap's, through the face, beside its edge. What somebody wears stays where it is.
- **The film beside the text:** a strip of a fifth of the window (124 to 190 px; it was two fifths), a column of a fifth (190 to 290 px; it was 38%). It shows a little less to its sides.
  On a phone the strip also says where one is, left of the film.
- **Hovering:** 5% nearer (was 16%) and at most a tenth of a unit to the side (was half a unit), in a spring that goes an eighth too far and is still after a second (`LEAN`, `springs`, `stage.js`).
- **Whoever is pointed at notices** (`notice.js`): turns their head to the visitor, and a moment later those beside them look at them too. In the film as well as above a page. The three rooms
  and the wall of questions open above a page as they do in the film.

**Kept.** The opening's file is packed twice for now, and has the old line on the caps until it is baked again. Next: what a scene does of its own when one points at something in it.

### 303. The story stays in the window, and the text follows it (2026-12-27)

**The owner:** "I like this system. But the block … needs its own internal scroll (with that gradient fade to imply where text is left. That way the story
remains active … so you can simply hover into the story (scenes respond to hover (as well as a zoom in or out …)) … and when they scroll on that hover, the
story continues and the larger text body follows it (with a horizontal swipe) but on a delay so the user feels in control." And while it was being built:
"maybe some scenes need more vertical space and then the text block moves to the side", and "hyperlinks to other sections requires animated transitions in
the story … they only need to not be jarring. And of course if there's an opportunity for an occasional gag".

**Built.**
- The page is a frame that stands still: the film, and the text with its own scroll (`Page.jsx`, `Leaf`). Where there is more, it fades into the paper.
- Over the film (`Band`) the wheel, a swipe, and left and right on the keyboard walk on in the story. Its words change at once, the text 0.9 s after the last
  step (`FOLLOW`), with a swipe to that side. Three quick steps are three places and one text. The places that share a page change nothing below.
- (Since 308 other ones, and aimed by `AIM`.) Band or column: `COLUMN` in `captions.js` names the scenes that are higher than wide (the thought cloud, the round table, the globe, the many cameras, the
  lecture hall, the film on its pole); the others lie wide. The text stands left of a column. The film's canvas is all of the window now, so between the two only the
  frame of the picture glides, and the camera with it. A phone keeps the band; on its side it has the column always.
- Hovering leans in: the picture grows 16% about the pointer and the camera steps after it a little (`LEAN`, `stage.js`). In rather than out: in the band there is
  little room, and out made the figures smaller than they already are there.
- A link rides (`SKIP`, `stage.js`): one transition for every pair of places, 2.8 s through the corridor, on or back, past the doors of what one skips, and the scene is at
  its moment of arriving. It was the whole walk (up to twenty seconds of it) in 0.8 s, or at full length behind the page. Once in three rides two wheelchairs race along (3.7 s;
  `RACERS`, `building.js`).

**Seen:** the picture had an edge all round (the stage's margin): gone. **Kept.** Next: what each scene does when one points at somebody in it; more than one gag.

### 302. The line at somebody's feet (2026-12-27)

300 was seen in stills only, so: the same in motion (the corridor, the opening scene, the change from one scene to the next). Nothing passes through anybody
where they cross. **But** where somebody stands on the floor, or the baby lies on the table, the floor showed between the body and its line: a loose sliver
round the feet. The line is pushed outward, so its lower side was in the floor. **Built:** its lower side comes nearer by as much as the floor is before it
there (`LINE.lift`), more the flatter one looks. **First try, dropped:** for everything alike; it filled the hands, which are small and stand on nothing. So only
for what is large enough to stand (`LINE.stands`), or who lies there. **Kept.** The owner, on 300: "elsewhere it looks much better now than before", and "On page
load the silhouette is grainy": that is the baked opening, a compressed video; with the performance session.
**Not there yet** (ONE-SITE.md): substance on the other pages (asked of the wider site's session), one address for a page, the story's pictures in the page, the film resting while covered.

### 283 · Her head (the owner, 2026-12-27)

"Sometimes assets go missing, not consistently. The nurse who pushes the eager one away first slide often lacks her head, completely. On mobile." It was so everywhere, and it was ours: since 25 December (b1e23e1) a hand goes
round a head (`hold` in acting.js), in three directions; where she looks went through that same `hold`, with two. That gave no number, and where that is nothing is drawn: no head, no hands, from the moment she sees the
eager one until she is back, and that only in the piece they do now and then after half a minute. Where somebody looks has its own now (`gaze`).
New: `scripts/travelling-present.mjs` (`--phone`) plays 69 minutes of film and asks of everything in every picture whether it is somewhere, and of everybody whether their head is on them. It finds the old fault; now there is none.
**Learned:** what is nowhere gives no error, overlaps nothing and is in nobody's head: every check there was said "all good". Three times in a row now (281, 282) it was what is *not* there that nobody asked about.

Also: the sweep knows the preview's window (927x640) and says it of a label that is only half there; and the cards at the end ("The questions your unit will meet") are higher in a window that is not so wide, so question and answer both fit.

### 282 · Two names that were missing (2026-12-27)

The last four places looked at for a minute. "Melbourne" was as good as gone under the four units, and "Everyday care." altogether over the third room. A label fades before the frame cuts it off, and for that
the width of its *box* was taken, that of a label on two lines; with the larger letters of 278 the box grew past the edge and the short words went with it. A label is now as wide as its words
(`--most`, `--room` in travelling.css), and fades over the last 24 pixels, not 60. "Everyday care." was only half there at 1440 wide too, so that is older than 278.
**Learned:** the words check counts what overlaps and what is outside; what isn't there at all it does not miss. Measured now: how visible each label is, in five windows.

### 281 · Who stays a minute (2026-12-27)

Twelve places of the story for a minute, a picture every twenty seconds (not "On film", and "The four units" and the wall only their first): everybody keeps doing something of their own. One fault: in "Then others want to do it too" the way on lay over the front row. The picture stands
a little higher there now. Under the button at the other fourteen, in two windows: at most the ring or the edge of a rug, nobody.
**Learned:** the film's canvas read outside its own frame is empty, and says 0 everywhere. A measure that finds nothing anywhere is to be tried on something that is there.

### 280 · All 32 answers side by side (2026-12-27)

In the preview's window, after the larger letters. Two faults. Over Leiden's three ticks it said "Before recording.After it.Before a session.", one sentence: they do not overlap, so no check says so. A label
is now never wider than nine tenths of the way to its neighbour (`roomBetween` in captions.js) and goes on two lines. And in Leiden's "What changed" the heading took three lines for want of a pixel, which put the
line under it on the tap: a little wider, two lines.
**Learned:** the checks find what touches; what reads wrong because it nearly touches takes somebody looking.

### 279 · Two moments with the picture behind the words (2026-12-27)

Both left over from 278, caught frame by frame at a quarter of the speed. **Back from "On film":** the words went along with their room while the recording came to the front past them. They go at once now (`swift`),
as they always did upright. **Into "The first look" (Leiden and Melbourne):** whoever wheels the screen in goes off through the place where the words were just coming; they come a third of a second later.
What stirs behind them goes from 18 to 5 and from 33 to 4 (`travelling-words.mjs --only 17,19`).
Then all 48 steps at 800 by 640: Leiden's three labels under "Your team" ran into each other, by 278 (labels go by `--up-row` now, as whatever stands side by side), and Philadelphia's first answer had
its words there while the camera still went down into the lens past them (they wait for it).
**Learned:** larger letters are to be checked in the narrowest window as well, not only in the one they were made for.

### 278 · The small letters shrink less than the stage (2026-12-27)

The whole story looked at again at the width of the owner's preview, 927 by 640: the picture holds. The letters do not. The stage is one drawing made smaller, there at two thirds, and the small
letters went along: labels and sources 9 to 10 px, the units 8.2, the note in the bar 7.5. Now they shrink less (`LIFT` in Travelling.jsx, `--up`): at most 1.3 times larger, nothing on a stage at its own
size, and what stands in a row (units, note, the wall's questions; `--up-row`) only as far as the stage is wide. Measured: labels and sources about 12, units 10.7, the note 9.8, and nothing under 9.
What Leiden's "What changed" rests on stood in a narrow column over a speech bubble: wider now, and shorter.
**Learned:** the upright stage and the lying one each got letters of their own; the one in between, the one it is mostly looked at in, never did. And `travelling-words.mjs` takes long in a wide window: leave it
running, a time limit shows up as 40 faults that are none.

### 277 · Two fingers make it larger (2026-12-27)

The page forbade zooming on a phone (`touch-action: none`), and larger letters do not come through either (275): who cannot read the small ones had no way at all. Now two fingers enlarge it, one finger then
moves what is enlarged and does not walk on, and back at its own size a swipe is a step again. Tried with real touches, also with the second finger coming later. The letters stay sharp, the film goes soft.
The same for a trackpad: enlarged, it moves about instead of walking on (that part is not tried).
**Learned:** a diagonal pinch in the test ended in the corner; the same pinch on an empty page is how to tell the test from the page.
Not known: inside the Claude app the page is a window in another one, and that one decides about zooming.

### 276 · The first sentence before any code (2026-12-27)

Opened over a slow line (1.6 Mbit/s), and with parts that do not come. Without the opening's video the film builds itself, without the film there is the map with its cards: good. But
until all the code was there the window was white: more than four seconds. Now the ground is in the page itself, and on a phone held upright the first sentence too, exactly where the page puts it
(`first.js`; within half a pixel on four phones), to be read within two. Its own words take over from one picture to the next. A link to a place gets the ground only.
**Dead end:** letting the two lie over each other for a second while the real ones come up: the letters look bold. (No script in the page: the site allows none.)
In the preview too.

### 275 · Larger letters on the phone (2026-12-27)

Android can be set to larger letters. Imitated at 1.3 times (Chromium's own switch for it, and the style a browser would apply): five places, the same as ever, nothing runs out of its place.
`text-size-adjust: 100%` on the stage sees to that. The other side of it: who has their phone on larger letters does not get them here. Nothing changed.

### 274 · The film taken away, and the phone turned (2026-12-27)

A phone may take the graphics away while one is in another app, and it gets turned. Both tried on the way and at rest: the words stay, the film is back by itself, and lying down or
upright again everything finds its place, also when turned in the middle of a journey. One flaw: at the wall the tiles of 271 went when the film was *made*, up to a second before it could be
*seen*. Now they stay until then (`flight.open`), at a first visit too. **Learnt:** look a moment before as well: the "vanished" words of one picture had simply not come yet.

### 273 · Back goes out the way you came in (2026-12-27)

All 23 places looked at at a phone's own density: sharp. Then the one button nobody had tried: Back, on Android a swipe from the edge. It left the site from
anywhere, also from a room one had only just opened. Now (`backs.js`) from a question to the wall, from the wall to where one was in the story, and from there off
the site. At most two stops more in the history: walking on adds none, so nobody has to press twenty times. Tried: skip, Esc, forward, a reload, a source
read in between, in by a link. **Dead end avoided:** only adding a stop leaves the wall there twice after Esc, and then a Back that does nothing; going out is therefore really going back.

### 272 · The corridor sharp on a phone (2026-12-27)

Walked the story with motion switched off: the stills tell it too, and going on works at once everywhere. One was soft, the corridor, and it was so in
the moving film as well, on every upright window. Not the pixels of the screen: the lens. For its bend the middle of the picture is drawn out as
far as the furthest corner asks, and on a phone that corner is far down on bare floor under the words: 2.75 times, against 1.7 at 927 wide. So the
middle had a third of its pixels. Now the bend levels off past the viewfinder (`BENT`, headcam.js): 1.68 there too, the same view, not a pixel more to
draw, and a wide window is the same to the pixel. **Learnt:** a still shows what a moving picture hides; and look at a phone at its own density (`deviceScaleFactor`), at 1 it all seems soft.

### 271 · Something to choose from before there is a film (2026-12-27)

The other fourteen answers looked at at the owner's width: nothing touches anything. Then the first seconds on a slowed-down phone (3x), coming in by a link.
At an answer the words are there within a second and the picture follows: good. At the wall it said "What do you want to ask them? Start anywhere."
for some six seconds with nothing to choose. But the rooms stand where they stand, and the camera before them too: `seenAt` (film/wall.js) works out
where each will be without a film. Now each is a plain tile in its own colour at once, with its question, and can be pressed; the film comes up exactly
over it. The camera's place there and the rooms' colours have one home for both (`looksOn`, `TONES`). Pressed in the first second: straight to the answer.

### 270 · What an answer rests on, with the answer (2026-12-27)

Sixteen answers looked at at the owner's width. In three of them the words stand in the middle over the picture, and their sources stood alone in
the corner at the top left, across a pillar. Now they are under the words. In Vienna's "We took three things home." there is no room for that
(they came before the screens): there they stand on the free floor, level with the signposts. And no glow behind sources any more: nothing is behind them.

The sweep, on a busy machine, found two labels ("Sessions for nurses.") outside the window: a real fault and not haste. Until the film has drawn its
first picture it does not know where anything is (NaN), and the labels lay visibly in the top left corner meanwhile. Now they come when they have
their place. A fault that shows only when the machine is slow is one a phone sees: look at it before calling it the measurement.

### 269 · The first walks at the owner's width (2026-12-27)

`--fresh` at 927 wide, four walks on, at once and after a while: no words over a walk there either. In the corridor the floor under the words came
later than the words (0.7 s); now before you can read them (0.25). The logger now counts that floor, does not call it wrong that what was said
leaves the window with its room, and in a large window sends one visitor after the other: two at once were more than the machine could do.

### 268 · Nor a white patch in the corridor on a wide window (2026-12-27)

All fifteen looked at at the owner's width (927). One left: in the corridor the light under the words was the white patch that 262 took away on the
phone. Now the floor's colour there too, one rule for every window, and it reaches a little higher, so that a head going by does not come behind the small heading.

### 267 · An impatient thumb (2026-12-27)

Nothing built. Looked at what opens from the bar on a phone (more controls, "All four": in order, at 700 and at 560 high) and tried 260 with a
processor two and three times slower, pressing while the film is still being made: twice counts once; there and back is back within a second;
"Skip to the questions" goes as soon as the film can. Nothing hangs, and in none of them do words come before the walk.

### 266 · The end has room (2026-12-27)

The sixteen other answers and the end looked at on a phone. The answers are good. At the end the words stood on the button, and under it either
an empty strip or, once you had asked something, eight small cards with the questions again. What matters most there is how to begin. So in a
window that is higher than wide the cards are gone (the wall, one step back, has the ticks, and says how many there are to go), the picture and
the words have that height, and the button is where it is in the whole story. In a wide window the cards stay: there is room beside the picture.

### 265 · On a phone there is a way on again (2026-12-27)

All through the story a button takes you on; at the questions, on a phone, there was none: only the dots, and you had to know that you may
swipe. The signpost of a wide window had been taken away there, because it took the words' room. In the row of the dots it does not: they stand
closer together, and beside them, where the thumb already is, stands the story's button again: "Next ↑". It goes to the first question you have
not asked yet, and after the eighth it says "All eight" and goes back to the wall. Tapped through from the third to the wall.

### 264 · Every question its own place on the wall (2026-12-27)

On a phone 700 high the questions of the second row stood against the rooms above them: the letters are larger there than at 560, and the rows
were as far apart. Now the rows stand further apart the higher the window is (`apart` in wall.js, from `STAGE`), into the empty air above them.

### 263 · No patch of light under the story either (2026-12-27)

262 for the rest of the story: upright, the light under the words was a round white glow on the ground. The answers have had ground in the ground's
own colour under them since 257; now the story has the same, and the fork. All fifteen looked at on a phone: the words stand on the floor of the
picture, and you see no edge, also not with the contrast raised. And in "It isn't only about surgery" the words stand a little higher: the last
of them touched the button.

### 262 · The corridor's words stand on its floor (2026-12-27)

"The text and its mask cover the travel": the travel is free since 260, the mask itself still showed. In the corridor on a phone it was a white
patch on a blue floor. The floor is empty there, so the light under the words is now the floor's own colour, a shade lighter: you no longer see
it, and somebody who walks by still goes out of sight behind the words. On a wide window the words have walls behind them; there it stays as it was.

### 261 · The other doors (2026-12-26)

Performance 13 and 14 merged (whoever presses on before everybody is in waits a second and a half less). And 260 looked at from the other
doors: a link to a question, or to the eight, and pressed on at once. No words over a picture. But they waited there too, four seconds before
the old question, for a walk that never comes: by a link the film is not a walk, it is simply there once it is made. So waiting is only for who
came in at the opening.
(First built with `begins`, which stops being so in the very moment one goes on: 260 was back, and `--fresh` said so at once.)

### 260 · The first walk began before the film was there (2026-12-26)

The owner, after 255 to 259 had said it was all good: "No the text and its mask cover the travel right off the first walk." They were right.
Who comes in sees the opening as a video, while the film is made behind it. Pressed on before it is there (on a slow phone: always), the film
was asked how long the walk takes and said nothing, 0. So the page made a hop of a second, the new words came down with the light under them,
and only then did the film walk all of its way behind them. Now nobody leaves until the film can go: what was said stays, the arrow you pressed
breathes, and the way on is as long as the film says (`lasts` null, `waits`, `sets`: `useCamera` and `Film.jsx`).

Why it was not seen: every measurement began at the fork and went back from there, where the film has long been there. A check has to come in by
the door the visitor comes in by. `travelling-words.mjs --fresh` does: from the opening, pressing on at once, and after a while. It also calls
it wrong when words are there and the film has not moved yet.

### 259 · Beside him, not behind him (2026-12-26)

The story in the height the Claude app leaves on a phone (384 by 560), all fifteen stations twice: nothing cut off, nothing over anything. One
thing: at "Explain what you do." the bit of real footage went behind his head and behind the recording he holds up, three pictures in one heap.
It is a little smaller now and stands beside him (`onfilm.js`), in every window.

### 258 · What you press on a phone is as big as a finger wants (2026-12-26)

First 257 looked at from the other side: every answer on a phone for ten seconds (half of them; the rest by the sweep). The ground under the
words is seen nowhere. What did stand out: what an answer says is 15 px, but its sources were 12 px on lines 17 px high, with a quarter of the
screen empty under them. Measured in all 32 answers: they are now 14 px, and 28 to 34 px high to press, in most (the longest answer and the
shortest windows a little less). Two answers got too long by it, both Leiden's; "More on this" goes where an answer is in parts on a low screen, so
the sources are on one line, and beside three steps a quote keeps its small letters. (Only where there is a finger: in a narrow window with a mouse the sign to the next one stands there.)

### 257 · And while you read (2026-12-26)

The slow-motion check over every question, from each unit to the next, on a phone (24 more moves: 24 to 47 in `travelling-words.mjs`): all clean
but two, both out of "What do you record?". They had been put down as the last of the old words fading (255). They were not: in that room the
film goes in and out of lenses all the time, and upright, where the words stand under the picture, people and light cones came through the text
while you were reading. So there is ground under an answer there now, in the colour the floor has anyway: while all is still you do not see it.
Beside the chat (927 wide) the words have the wall to themselves; nothing changed.

Learned: "that is only the tail of it" was a guess, and twice the same place is not a tail. And walking through everything does not show
what happens to who stays.

### 256 · The same, in a window beside the chat (2026-12-26)

The slow-motion check of 255 was only done on a phone. Now at 927 px wide, as the owner has the preview. Expected: some of the same. Found:
- Labels that belong to a thing in the scene ("Before recording." "After it.") jumped to the top left when you left, and lay over each other there
  for a second: what goes is drawn anew, and did not know where they had stood. Now it does (`STOOD` in `Words.jsx`). In every window, since long.
- "Show what you see." came while a door swung by behind it: 1.2 s later now, everywhere (`rounds` in `captions.js`), not only upright.

Left as it is: in a wide window the old words go out with their room, so at the edge they are cut while they fade; that is them leaving. And the
corridor goes on behind the words of `rounds`; the light behind them is enough.

### 255 · Words on a phone, on the way (2026-12-26)

The owner: "phone copy text doesn't fit well especially during the travels", and "the travels are fast so you might miss them in storyboard".
So this was not looked at in strips but measured: `scripts/travelling-words.mjs` has the page go at a quarter of its speed and writes down in
every frame which words are cut off by the window, lie over each other, or have something of the film behind them. (`--prove` takes the main
repair out: then it has to find something, and does, up to 1.2 s a step.)

What was wrong, all of it upright only, where the words stand under the picture and the picture comes all over the window while you travel:
- The old words went with their room, sideways, so they were cut at the edge, and people stood in them. Now they are gone first, where they stand.
- The new ones came while the picture was still on its way. Now they wait till it is as good as in its place (`EARLY` in `captions.js`).
- The button already named the step after the one you were still making. On the way it is only its arrow (in every window).
- Who turned round quickly had the words of the place they went to all the way: the flight that was got one more frame, and that one was nearly
  there. The flight now says where to; and every visit counts by itself. (In every window.)
- At the fork the names of the rooms slid in with their wall. They come when it stands still, measured (`comes`).

Learned: a check that says "all good" has to be seen finding the fault first. And half of these measurements were of another build: an old
`vite preview` still had the port, and the server that should have been there gave up without a word.

Not seen here: whether the phone enlarges letters by itself (a setting of Android). `text-size-adjust: 100%` is there in case it does.

### 254 · It swells when it gets there (2026-12-26)

The whole story and two more questions through time, at the width of a phone. What could not be told at a glance: "Pack up what you learned." The packet goes to three places, and the largest of the three, the world, was a small ball in an empty wall.

When the packet lands in it, the world now swells to half as large again, over the packet, and stays that way (`SWELLS` in `packet.js`); it hangs by its top, so it grows down into what was empty. The lines from Leiden to everywhere can be seen on it now.

- The other group and the cabinet stay as they are: somebody walks right past both.
- The rest of the story, and "Who is in the room?" and "Does the team agree?" in all units: good, also small.

### 253 · Three things, one at a time (2026-12-26)

Leiden's "We do three things differently" has three small plays: the gloves go away from the sink, a word gets one meaning, everybody stops for a moment. All three at one size, a third of the width each: on a phone somebody's head was 30 px, and what they held could not be seen.

The one that is told now comes to the front and is nearly half as large again, the two others make room (`FORE` in `changed.js`), as the rooms of "It isn't only about surgery" do; with the line of text that lights up by it. At the end they stand there as equals again, all three done.

- Tried first: the others a step back. Then whoever comes by with the camera walks through a head; so nobody goes back, and the room is found sideways. The head logger said so, in no picture did I see it.
- And who comes to the front at the edge also comes in a little, or it falls out of the picture.

### 252 · Look, that is you (2026-12-26)

Six questions in all four units next to each other, with a fresh eye. "Can the family see it too?" in Vienna is the warmest answer of the four ("Yes, we watch it with them"), and for forty seconds nearly nothing happened there: two backs. The code did lift the child "to see", by a few centimetres, from before the
heads grew: it disappeared behind them.

Now it goes up for real (`UPS` in `shown.js`): in front of its parent first, then up between the two heads and over them, upright, with its face to the screen on which it lies itself; it wriggles, both parents look at it instead of at the screen, and it comes down again. The first time two seconds after they sit there,
then every eight to fifteen. Going to another unit halfway it simply comes down.

- The motion logger found what no picture showed: the hand jumped for one frame as it took hold. It started from numbers that were nearly where the hand was. What takes over a hand begins from the hand (`hold2`).
- Heads: still nothing in any of them, 24 minutes of this scene.
- False alarm: in a small picture the back of a head with short hair looks like a face, for there is a white rim under it.

### 251 · Back from a source, it goes on where you left (2026-12-26)

Off to a source, the film is put away: a phone has no memory to spare. Coming back it was made again, 3.5 to 4.6 s here, and until then the words stood on grey; and then the scene began at its arrival, as if you had just come in.

Now its last picture stays behind (one canvas of at most 1400 px; `kept` in `Film.jsx`), with the second it was at. Coming back, that picture is there within a quarter of a second, the film is made under it, comes up over it, and goes on from that very second (`leaves` and `resumes` in `stage.js`).
Because the film knows no chance, the two are the same picture, so there is nothing to see of it. Looked at next to each other for five questions, also after a step to another unit, on a phone and at 927 wide: the same, down to the page of the calendar.

- Only from where one has arrived, and only for who comes back by the card or the browser's Back; in a window of another shape the picture stays away and the film still goes on from there.
- Learned: in the story itself there is no link to a page of ours, only at the questions and at the end.

### 250 · A source was a one-way street on a phone (2026-12-26)

Tapping "The guideline" under an answer opens the paper, and on a desktop the card you left comes along to lead you back. Below 600 px that card was switched off ("the browser's Back does the same"), from before a phone got the film. It is there now: a low strip along the foot with the
answer's title, that stays where it is, for a finger cannot point at something sunk. Tried by tapping, there and back, to a paper and to a toolbox page. It lies on nothing one needs: both pages scroll on above it.

The sweep's phone part now taps to a source and back too. It had only ever done that with a mouse, on a wide window. That is the second thing in a row (249) that no picture shows and one finger finds: what a phone can do is only tested by doing it.

### 249 · "As published" can be read on a phone, and scrolled (2026-12-26)

First all the words of the story and the 32 answers once more, as a busy colleague would read them. They stay: two lines I doubted ("Nobody is waiting for it.", "The community.") are the owner's own remarks, and the picture says the same.

Then "As published". On a phone its letters were 8 px, for the list of all pages stood beside it. Now the pages this question takes come first, in letters as large as an answer's, and the whole list under them. And it could not be scrolled there at all: the film takes every swipe
(`touch-action: none`), and this page inherited that. So everything past the first screen was out of reach, on a phone on its side most of the list. A picture does not show that; a finger did (`Input.dispatchTouchEvent`, move by move). The sweep does it now too
(`travelling-sweep.mjs swipe` alone). `Input.synthesizeScrollGesture` does nothing here: it said the repair did not work, while it did.

- Dead end: `column-reverse` to get the page above the list. What sticks out of such a box at the bottom can never be scrolled to. `order` does it.

### Taken over: nothing in anybody's head any more (2026-12-26)

The session for the heads is done (`CLIPPING-LOG.md`): from 217 things in a head to none, in 67 minutes of film, by a logger that looks at the real shapes. Checked again after the merge: 0, the sweeps and the preview walk good, the opening need not be baked. Movement is ours again here.

### 248 · An answer without what was asked (2026-12-26)

"All four" shows all 32 answers, and by its rows stood 01 to 08: "On one locked computer", 06. The names stand there now, the same as on the route ("Keeping it"), in every window; on the phone it costs the rooms four pixels each. The question you are at is in full in the panel.

"As published" opened under a panel that stayed open over it: choosing it closes the panel now, and there is no pause button, for nothing moves. In a small window the way back lay over the units, and on a phone on its side it was nowhere; it stands in their place now (that page is about all of
them). Its last line spoke of the old map ("the same pieces, arriving around the one you are on"); now "Switch back, and each unit answers it for you."

The rooms being narrower, two answers have a shorter form there (`brief`): "Now they teach a course." and "We changed three things." At the place itself they are as they were.

### 247 · Three buttons nobody could have understood (2026-12-26)

Under the little arrow in the panel stood "Next door", "Further on" and "Underneath": how deep you want to go at a place, from when the place was a card on a map. With the film all that comes by staying is the sources, a moment from the film and two signposts,
within three seconds and by itself; on the phone not even the signposts. So where the film plays they are gone; the drawn map keeps them. What opens now has only what one may want there: the film or the toolbox as published, all 32 in small, and where the
answer comes from. At once, not only after the first step: whoever opens it asks for it. On the phone it takes a fifth less of the picture.

- Dead end: at 927 wide the wall of questions seemed cut off at the right. It had not arrived yet: at rest it fits, at every width from 760 to 1200. A picture taken nine seconds after a key is not a picture at rest here.

### 246 · A source says what it is (2026-12-26)

The same walk as in 245, now past the eight questions. Under every answer stood "**Paper 4** The guideline", "**Toolbox 10.1** Seven questions": our own numbering large and as the link, and what one gets to read small behind it. Turned round: what it is
is the link, the number small behind it. Names that only said something next to their number say it by themselves now: "Making it safe" (was "Safe"), "Keeping it simple", "Seven questions to ask", "Running a session", "What staff make of it" (Paper 2), "Ethical dilemmas"
(den Boer 2018; "No court case yet" was one line out of it).

- On the map without WebGL these are little cards, and the names stuck out: two lines now. No check sees that; `scrollWidth` does. At 700 high there is room for one line under a moment from the film, so "Two units" stayed short.
- For the Studio's branch: `under` has other names in `places.js`, and the stations have an `on` (245).

### 245 · The button says what you do (2026-12-26)

Walked through the story as a visitor, on the phone's size, a picture per station. On six of the fifteen the button said "On", two fingers away from a pause button: that is a switch, on or off, and not "go on".
It was never chosen, it was what was left where no word had been given. The others had it right: they say what you do next ("Take a door", "Show a colleague"), so the reader does the story. Now all of them do: "Find a way", "Put it on" (the answer to
"Would you wear this?"), "Look further", "Pass it on", "Meet four units", "Ask them".

- Merged: performance 12. On one core 5 dropped frames under the opening (24), and the film is there 2 s sooner.

### 244 · The fork gets ready a room at a time (2026-12-26)

- `fork` was made in one go while people look at "The four units": 0.3 s here, on a phone three or four times that. Now each of its nine rooms has a turn (`turns` and `makes` in fork.js, `steps` in stage.js), some 30 ms each. The picture is the same, bit by bit. (Tip of the performance session.) Any scene that is a lot to make can do this.
- Merged: performance 11. What comes next is prepared in turns everywhere, also under the opening: that was the 2 s standstill of 243.

### 243 · Nothing heavy while they come in (2026-12-26)

The owner: "The video loads a few frames before it finishes", and then, of 242: "Your new solution is better". What they saw of the first was not to be seen here with only the page slowed down: that leaves the decoder and the graphics alone. With the whole browser on one core there are two things that fit:

- **The film's code began half a second into their entrance**, just where a hitch shows most. Now that waits until everybody is in (`IN`, 2.2 s of the video). The second line of words has come up by then as well (it hung half blurred through that block, the performance session saw).
- **The video was over before the film was there**: ten seconds, and the film took over 2.5 s after that; so long they stood still. Now sixteen, 0.86 MB for a phone.
- It also begins only when it expects to play to its end, or after a second and a half.
- **Costs:** the film takes over about two seconds later than it did. Nobody sees that, unless they swipe in those seconds.
- Merged after it: performance 10 (making the first scene in four turns: the longest block there 1.7 to 0.6 s). What is left on one core: the picture stood still for 2 s once, just before the film takes over, where the next scene is prepared in one go (`prepare`).
- Merged: performance 9. Its own wait for the video (1.5 s at most) is not needed beside this one.

### 242 · In the right order (2026-12-26)

The owner, about 241 on their phone: "Not really. Let's try better methods". Right: I had measured the site, and they look at the preview. Filmed second by second, on a processor four times slower and half of 4G:

| | words | somebody there | the film takes over |
|---|---|---|---|
| the preview, 241 | 5.7 s (empty until then) | 9.0 | 13.9 |
| the preview, now | 1.1 | 1.6 | 8.2 |
| the site, 241 | 1.3 | 4.2 | 8.4 |
| the site, now | 1.2 | 1.6 | 8.3 |

- **The preview was one file of 3.3 MB**, and shows nothing until all of it is there. Now it is a folder, loaded as the site is: a small page, and the rest beside it.
- **The video waited for the page, and then for the film's code**, which holds everything up for two seconds. Now it is asked for before there is any code (`public/travelling-start.js`), and that code runs only once the video plays. It goes on through it: a video does not need the page for that.
- **Learnt:** measure what the owner opens, not what it was made from. And a thing that is to bridge a wait must not stand in the same queue.
- Merged: performance 8.
- **Next, if it still stutters on a real phone:** the film in a worker (`OffscreenCanvas`), so that the page never stands still for it. Words.jsx asks the film where things are in the middle of a frame; that has to be turned round first.

### 241 · The opening as a video, and the film takes over (2026-12-26)

The owner, on their A25: "The only thing that loads slow is the start. What if appearance animation was a baked transparent video, while the real thing loads under it (but of course skipping the appearance)".

- It need not even skip it. The film knows no chance: jumped to, a second looks exactly like the same second played up to (0.000% of the points different, at four moments). So it takes over **at the second the video is at**, in the middle of a movement if need be.
- `scripts/travelling-opening.mjs` bakes it out of the film itself: people and shadows, without the room. Ten seconds, 0.6 MB for a phone, 0.9 MB for a wide window. `film/Opening.jsx` plays it, one second after the ring began to draw itself.
- **Measured**, processor four times slower on half of 4G: somebody in the picture after 3.6 s, was 12.0. The film takes over at 12.
- The takeover, frozen at the same second on both sides: only a hair along the edges differs.
- Found on the way: a general rule narrowed the video by 4% on a phone; the first picture of the film had no shadows there (they are drawn every other time); and whoever scrolled on early saw everybody twice, as long as the one faded and the other walked.
- Whoever scrolls on during the video takes them along: the film has them exactly there, and goes on.
- Safari paints a ground under such a video. It looks at a corner first, and there it opens as it did.
- **Costs:** when somebody's looks change, or this scene, it has to be baked again.

### 240 · The answers against their sources, once more (2026-12-26)

239 found a wrong fact that 207 had missed. So every answer again, line by line beside the four units' own pages, and beside the paper itself where it is from one.

- **Leiden, what changed:** "We checked each on a later recording" said too much. The paper (3, table 1): of the gloves they saw it in later sessions; the commands did not come up again; the time-out was filmed and looked at before it was brought in. Now: "Later sessions showed us whether it held." That is their method, and it holds for all three.
- The other thirty hold.
- **Learnt:** our own notes on a paper are a summary, and a sentence that sums up three things has to be true of each of them. For those: the paper itself, not the notes.
- Merged: performance 7 (what is drawn beforehand goes in pieces: at the start the page no longer freezes for two seconds on a slow processor).

### 239 · The strings are drawn (2026-12-26)

The owner: "What if the capstrings are sprites. That may even look better as the 3d models look lame from the side anyway". Yes. Beside each other from all sides you saw it at once: from the side the two tubes were one behind the other, an insect's leg.

- Now a string is flat: a knot and two ribbon ends that widen downward. Where it hangs is in the room (so it still goes over the back of a seat); how wide it is, and how far apart the ends are, is as you see it. So there are always two, and a knot (`ties.js`).
- No loose sprites: they would each be a thing to draw. It is a few points in the cap itself, put in their place by the shader (`string` in `outline.js`, for every material at once). So it also works for who is melted into one mesh, in the crowds and in the shadows. No draw call more, no shader more, and a tenth of the triangles.
- **Learnt:** the first flat one was the same arch in ribbon, and still a leg. What makes it a tie is the knot, and ends that start at it and get wider.
- Also: Leiden's answer to "Who is in the room?" said "at the nurses' handover". That is an example in the toolbox (2.3); the paper on their own sessions (4) says an afternoon at which nurses and doctors could both come. Now it says that. The picture (some have to go, others come in) holds for that too. Found by the session of the wider site.
- The strings of the masks are still tubes: they go round the head, and there that is right.

### 238 · Somebody is coming (2026-12-26)

What does a slow phone show in the eight or nine seconds before the film is there? The words, and over them the ring, which had drawn itself in two seconds and then lay there. That looks like something that got stuck.

- Now, when the ring is done and nobody has come yet, a gleam runs round it (`.trv-gleam`), until they stand in it. Where the film is there within two and a half seconds you never see it. With less motion asked for: only the ring.
- It only turns, so it goes on while the page has its hands full. Measured: filmed on a processor four times slower, it went on evenly through a block of four seconds.
- **Learnt:** screenshots taken while a page is blocked are all from about the same moment. For whether something moves: film it (`Page.startScreencast`).
- Merged: performance 5 (on a phone one recording is drawn per frame, the large one twice as often; only `units` has more than two). Looked at frame by frame: every hospital its own hands, nothing jumps out.

### 237 · What there is to make before there is a picture (2026-12-26)

What must a phone fetch, and how long until the film is there? Fetching is fine: about 530 kB, and the first words are there after a second (a processor four times slower, half of 4G). The film came only after ten.

- Much of that was our own: every shape is worked out in JavaScript before the first picture. A third of that is gone (1.66 to 1.06 s here, without drawing). Not one pixel is another.
- The same thing was made over and over: two of each kind of passer in the building and a third in the corridor (`passers.js`, `once`), nine doors, four windows, the frames of the portraits. Now each is made once, and the others are the same shape.
- The glove took 200 ms: a million times `Math.hypot`, which is slow. Written out: half.
- The measuring panel (`perf.js`) was fetched by every visitor. Now only with `?perf`.
- **Dead end:** for the glove, skipping the empty air in blocks. Sorting out the blocks cost what it saved.
- **Learnt:** "the same" is not quickly the same. The canvas of a portrait takes its colour from who is on it, and for a moment all had the first one's. Compare point by point, not by eye.
- What is left of the wait is mostly the first drawing. In software here that is slow, on a real phone we do not know: `?perf` can say.
- Merged: performance 4 (a shadow is made soft only where there is one).

### 236 · The line, everywhere; and five recordings (2026-12-26)

- The line of 235 in the twenty-four pictures it had not been looked at in (every question at another unit, too): good in all, near, far, small and in a crowd. Nothing changed.
- **Dead end:** `units` is twice as heavy as any other slide, as five recordings run in it. Fewer? No: each hospital has its own hands in it, that is what the slide says. How often the small ones are drawn is the engine's: passed on.
- Merged: performance 3 (on a phone the recording on a screen is drawn every other frame, also while it is carried).

### 235 · A line as thick as they are (2026-12-26)

The owner: "The outlibe stroke doesnt scale in distance/depth". Right: 3.4 px round everybody, whether they stood before us or at the end of the corridor. Whoever is far off was drawn with a felt pen.

- Now it is a thickness in the room (`outline.js`, `THICK`): their 3.4 px at the distance it was chosen at (`LINE.at`), finer further off, and with the size of the person, so also in the little rooms of the fork.
- The first go was exact both ways, and up close that was wrong: a band round the head before the camera, and round the hands in a close-up it came loose of them. So nearer than that it grows, but slower (`LINE.near`).
- Never under 0.9 px, or it breaks up.

### 234 · Two lamps out, one shadow kept (2026-12-26)

The performance session found that three.js makes every material anew for another *number of lamps*, took one out itself, and asked about two in our scenes.

- **`shown`: gone.** With and without, side by side: a slightly softer shade at two people's feet, in two units, nothing in the others. The patch of light on the floor was drawn already, and stays.
- **`kept`: nearly thrown away as well.** At twelve moments it showed once. But those began at two seconds, and the day is over by then: from 0.6 on its shadow swings right across the floor, and that *is* the day.
  So the shadow stayed and the lamp went: `film/shade.js`, one plane on the floor that looks towards the light from every point and asks what is in the way (boards and balls). Compared at ten moments: the same sweep, a little softer at its far end.
- Shader programs over the whole film: 236, then 194 (theirs), now **109**; 49 made while something moves, now 15. In `kept` one shadow less to draw as well.

**Learnt:** before throwing something out, look at the moment it was made for.

### 233 · And who wanders about? (2026-12-26)

232 was measured forwards, in one unit. A visitor goes back, skips, and asks all four. `travelling-memory.mjs --wander`: the story, every question at every unit with the fork in between, the
story backwards, and all of that a second time (140 slides). **The second time round takes nothing more than the first**: 301 MB on the card at most, the page's own memory stands still at 276 MB.

- What is cleared off the card three slides later is back as it was: eight places gone back to, with and without clearing, not a pixel different.
- The page's own memory grows only while things are seen for the first time (90 to 275 MB). It is the next thing to look at, for the performance session.

### 232 · "It slows down with every subsequent slide, and crashes" (2026-12-26)

The owner, on a Galaxy A25: slow, slower with every slide, and "eventually crashes around five ish slides in … it also suggests poor memory management". It did.

**Measured** (`scripts/travelling-memory.mjs`, new: every picture and list that is asked of the graphics card, counted for as long as it is there). A phone's window, MB on the card:

| after slide | 1 | 3 | 4 (`rounds`) | 6 (`desk`) | all 24 |
| --- | --- | --- | --- | --- | --- |
| before | 113 | 111 | 1,817 | 3,001 | never got there |
| now | 100 | 99 | 144 | 194 | 249 at most |

- **The leak.** Everything is drawn on a sheet first, four samples to a pixel (`cel.js`), and there was one for every *size* there had ever been, for good. The picture through the doctor's eyes takes as many pixels as it covers; in a window higher than wide the film grows on the way and shrinks on arrival, so that was another size at every frame. In a wide window the size stands still: nobody saw it here. Now that picture always has the window's own size, and a sheet nobody draws on is thrown away.
- **Twice as heavy as needed.** The pictures had four samples as well (they only get a finished sheet laid into them), a depth they never used, and two bytes a colour. So did the canvas itself. One byte in the colours of a screen does it: old against new, 60 moments, no pixel visibly different.
- **Who is not on, is not there.** Every scene that had ever been built stayed in the world, hidden, and where all its things are was worked out at every frame. They are taken out now; and of who is three slides behind, nothing stays on the card.
- **A phone begins thrifty** (`pace.js`): the shadows every other frame from the start, not after it has faltered for two seconds.
- In the build now, over all 24.

**Not known:** how fast it is on the phone itself. The crash had a cause that is gone; the slowness partly. The rest is for a session of its own (the owner, the same day: "add a performance session … with a heartbeat … allowed to do anything, even rust, webassembly. We could virtualise characters that are passed by quickly and add concessions based on device strength").

**Learnt:** I had weighed what one frame costs (160, 199) and never what stays behind after it. And the leak was only there in the shape of window I look at least.

### 231 · The signpost asks too (2026-12-26)

After 229 and 230 one place was left that sent you on with a name: the signpost beside an answer ("Next: Keeping it"). It says the question now, "How long do you keep it?". So from the wall to the last answer it is always the question that invites, and the name that says where you are (the bar, the route).

- A question is twice as long as a name, and the width of a sign was counted per letter for names: half of it stood empty, and at 1440 "Ask Vienna" was pushed over somebody's feet. One smaller number for all letters cut off "What do you record?" (three wide letters). Now an i counts for less than a w (`wide` in `world.js`): all eight fit in four windows, and the feet are free.

**Learnt:** names say where you are, questions say where you could go.

### 230 · A wall of questions (2026-12-26)

"What do you want to ask them?", and then nine rooms called "Keeping it", "Your team" and "The room". What 229 did for the answers, for the wall: every room now says the question as one asks it. The ninth: "How do we start?".

- What the large blue line did when you pointed at a room (say the question) is not needed any more: it would be there twice. It stands still now, and the room that grows is all that moves.
- **On a phone** a question takes two lines: the rows stand further apart (`APART` in `film/wall.js`). On its side there is no room for that, two lines would lie over the faces: there the names stay.
- **A label does not wrap** while the rooms make way for the one you point at, and with its tick (asked) it still fits, also in a narrow window.
- The button under it says the question as well.

**Learnt:** a name is for whoever has been there. Before that it is the question that opens a door.

### 229 · The question stands over its answer (2026-12-26)

The reader the owner described for the wider site, as that session passed it on: colleagues, academic and medical, hesitant, no time. Our own words read as they would.

- **The line over each answer was a riddle.** "Somebody goes first. The people in it." It was made in 117 to lead from one question into the next, and since the fork nothing comes before it (193 already had to cut the "then" and the "but" out of them). The question itself stood small in the bar at the top. **Now** the question is that line: "Who sees it first? The people in it." "Can the family see it too? No, not here." The answers did not change by a letter, and now they are answers. `lead` is gone.
- **The bar** has the question's name while the words stand in the film, the same as on the wall and on the route; the question would be there twice. Stepped back, or without a film, it still is the question.
- **Buttons:** "Back to the wall" is "Back to the questions" (it read like a back against one), "Start yourself" is "How to start".
- Left alone: the story's sentences (the owner's outline), and every answer.

**Learnt:** a short answer is only short next to its question. With something clever in between it is a riddle.

### 228 · The story next to its words, and without motion (2026-12-26)

The test of 227 on the fifteen stops of the story. In motion they hold: from the ninth second to the thirty-fourth each says its sentence, nothing to change. So then the walk of somebody who has motion switched off, on the page, by the arrow key.

- **Two real clips stood there as a blur**, for good (`onfilm`, `peer`): the still was taken while the lens was still finding its focus. Now in the second in which they are sharp.
- **The corridor was empty**: the ghost hospital, in the one picture they get of it. Now with a nurse, the cleaner, somebody who reads, and the portraits.
- Looked into and right: from Leiden's first look the button asks Philadelphia, not Vienna, because Vienna's page has no answer to that.

**Learnt:** a still is a frame out of something that moves: whatever fades or focuses has to be looked at in that very second. A clip in a scene, so also look at it with motion off.

### 227 · Does the picture say what the words say? (2026-12-26)

226 found a joke that nobody could know was one. So all 32 answers next to their words, from 9 to 27 seconds: what is there to see for whoever has just finished reading? Thirty-one say it. One said something else.

- **Philadelphia, how long do you keep it.** The words say 28 and 45 days; the calendars showed that for three seconds, and then stood at "1" and "1" for two thirds of the time, because the round began again before it rested. **Now** it rests on the answer (`HELD`): 28, and the recording gone; 45, and still there, with the parents' yes over it. Only then do both leaf back. The round in which the large one is the one that goes rests shorter: it is the one that is brought on. Leaving in that very moment looked at in six directions.
- **The one still, for who wants no motion**: at *what do you record* it was taken in the middle of a dive into a camera, at three of the four; at *can the family see it* before the answer. `still` can now be a function of the unit, and it is the moment in which that unit's answer is on the picture.

**Learnt:** a round that is told again has to rest on its last picture, not on its first one.

### 226 · Hurrying sideways: never an empty screen (2026-12-26)

The impatient visitor of 224 and 225 again, now from unit to unit within a question: 32 walks through the collision logger, half a second to three seconds each. Nobody through anybody (one brush). But at *what is recorded* the large screen was empty, for up to four seconds, and the owner had said of that: "I don't understand why the screen mutes".

- **Melbourne's camera overheats, and now you see that.** The screen went white, "meant", said this log; only nobody could know. **Now** the picture stands still and pales, and a thermometer comes up on it: it rises, stays, sinks, and it goes on. It is their own sentence ("It does overheat"). In indigo: no warm colours, not even here.
- **Two units on in a hurry**: what was there before the one you skipped stays, out of focus (`remains`).
- **While you look through the first camera, or before that**: what it saw stays on the screen (`inside`), or the recording that he brought (`only`).

**Learnt:** "meant" is no answer to an empty screen; it has to say why. And a strip of pictures 0.3 s apart does not record like the site does: look with `--step 0.1`.

### 225 · Hurrying past the questions (2026-12-26)

The impatient visitor of 224, now from the fork through all eight questions and back, at 0.8 to 4.5 seconds each, in the four units: 72 walks through the collision logger, and a look at the slower ones.

- **Whoever pushes the recording walked through a bed, a child, a colleague.** They come from behind the fork, and go round the back of the screen, and there the corridor went by. In Vienna and Philadelphia also for who does not hurry. **Now** the corridors between the questions leave them that room (`PUSHED`, building.js): everybody there walks closer to the wall. As busy as it was.
- **Philadelphia's megaphone came gliding through the hall by itself**, a step ahead of the doctor. **Now** it stands in the room, with those who are about to hear it (`far`, staff.js).

**Dead end:** letting them go less far round the back. Then they walk through the crew of the first question.

Left: single brushes, a twelfth of a second, at 1.2 and 1.6 seconds per question.

### 224 · The impatient visitor (2026-12-26)

The whole story filmed for somebody who scrolls on every 1.6 seconds, and every 3: before a scene has got going. It holds, but for one place. Told to go on while they put their new camera to use (`rounds`), they were gone at once, the picture jumped, and for over a second there was an empty corridor; then the recording appeared somewhere beside it.

- **The picture they have before them is the one that opens.** `rounds` says where it hangs (`inner.carries`), the stage takes it from there to all there is to see (as it does with every screen), and they stay with it till then (`along`). From 0.5 s after the start to the last moment before we are in their eyes.
- **Whoever holds the camera goes on from where the picture is** (`by.leaves`). In the middle of a movement they were already on their way in thought, and halfway into someone's eyes they had been left behind: in both cases the next scene began with a jump. That goes for every scene that is left early.

Left: going back to `offer` in that same second, they are out of the picture for half a second. And from there straight to the desk (only by the route) the screen begins as an empty frame.

### 223 · Not from the place before (2026-12-26)

222 taught: begin where a visitor begins. **Looked at:** twelve stops of the story opened by their address, and jumped to over the route (from the opening, and nine other ways).

**Seen:**
- By address: good; the picture is there within a second.
- To the planning board from the opening, the time-out, the offer or the film: his **office stood right through the crew** at the table, as he always sets out from there. **Now** only if he was in it, or in the corridor, which
  is no place (`IN_OFFICE` in plan.js); else he takes the screen from where he stood, as at the round table.
- **A clip that began after you had left**: at *units* and at *offer*, for who goes on early, the real footage came up at the edge of the window while everything was on its way out. **Now** what has not begun by then does not
  begin any more (`gone`, broll.js). What was on goes on, and goes with its place. Coming back you still see it once.

**Learnt:** a scene that sets out in the room before it has to know that this was the room before it.

### 222 · "What do you record?" comes with its recording, and gives it on (2026-12-26)

**Looked at:** all 56 ways from question to question, eight moments each (Leiden). Nobody through anybody, nothing that jumps.

**Seen, twice the same place:**
- From there to another question the large screen went pale for a third of a second: its own pictures were gone before the next one was there. **Now** they stay until the next is up behind them (0.8 to 1.25 s; `goes`), and only
  the lines of the cameras, and a picture still on its way to the screen, go at once (`quits`). From inside a camera too.
- From the *fork*, so by the way that most people come, and by its address: he wheeled in an **empty** screen, for five seconds, and then the recording was on it from one picture to the next. **Now** it comes up in the first second,
  as at the other seven (looked at: they had it).

**Learnt:** `film.take()` says how much of the recording was gone where it came from: from a place without one that is all of it, and it stayed so. The strips of this question always began at the question before it, and there it was fine.
Begin where the visitor begins: at the fork.

### 221 · The calendars at "Kept for" (2026-12-26)

**Looked at:** from one unit to the next, all 24 (0.05 s). The last kind of way that had not been filmed finely.

**Seen:** at "Kept for", a calendar came in from the right and went behind the large screen to its place on the left; and from Philadelphia to Melbourne three calendars went past each other, to end up with one.
**Now** what stands left of the recording comes up out of the floor on its own spot, and goes down into it (`rises` in kept.js), as the hall does in *room*; the right one still rolls, on its own side. Melbourne's stands where the
second recording was: that is gone before it comes, and the other way round (`UP`).

**Learnt:** the floor hides nothing, it is only its shadows: what goes under it needs a plane that cuts it off (room.js, building.js). Without it the calendar hung there below the picture.

### 220 · Back up through the story (2026-12-26)

**Looked at:** the fourteen steps back in the story, eight moments each (0.05 s): nobody through anything, no empty screen, nothing that jumps. And in one go from the fork
to the peer: who and what you pass is another each time. **Nothing changed.**

**Dead end:** a large screen that floats next to its own pole, from the fork back to *units*. Only in a strip with steps of 0.1; at 0.05, in five different visits, it hangs where it should. What a strip
shows in a journey is not to be believed before it has been filmed finely.

### 219 · A screen that went blank as you left (2026-12-26)

**Looked at:** the ways back to the fork, from all nine places, as 218 did for the ways out. Nobody in or under a room, and the numbered doors only where they fit.

**Seen:** at "What do you record?" the large screen faded to nothing within half a second of leaving, and hung there empty for as long again. On to another question that is
right: the screen goes along, and the next picture comes up through this one. But to the fork nobody takes it along. **Now** all of it stays up there, as it was, until it is out of the window
(`EMPTY_HANDED` in recorded.js: the fork, and the closing place). The owner asked about this once, of another moment (138, "I don't understand why the screen mutes"): never an empty screen.
Leaving from inside a camera, before its picture had come up, it was empty as well: what that camera sees hangs there already then.

- Seen and left: whoever leaves Melbourne in the very seconds that we look through its camera, comes out through that camera's back, for one picture.

**Learnt:** `travelling-flow.mjs` had told of it ("recording is gone"), among eighty others, and was not believed. And twice in one round a name that was taken already
(`ALONE`, `to`): the second one built without a word, and broke only for Leiden.

### 218 · Out of the fork by the ninth room (2026-12-26)

**Seen**, by chance, on a photo of 217 taken too early: "0102030405060708" on the wall. On the way from the fork to the closing place the building hangs a door for
every question that is passed: eight, on a wall with room for two or three, all into each other. It was so since the fork came (186).
**Now** the numbered doors are there when all of them fit, and otherwise it is a wall like any other (`along` in building.js).

**And then** on the strip of it: the ninth room comes forward, and the doctor comes up through its floor, his head on their side of it and his body under it; the one with the
phone after him. They came in from the left, where that room is just then. **Now** he stands behind it, on the other side: it goes by, and leaves him there, already walking. The one with the
phone waits until the room is gone. (`leftThere`, `waits` in yours.js; only from the fork.)

The other eight ways out of the fork, on pictures: nobody in or under a room.

**Learnt:** `travelling-clips.mjs` said "nobody through anybody", and was right: it looks at people, on the floor. A room that flies is neither. Every new way out of a place wants its own strip, fine enough (0.05 s).

### 217 · The browser at 200%, once more (2026-12-26)

**Expected:** 172 (enlarged) and 173 (tab key, screen reader) are from before the fork. Does the fork hold?

**Seen:** the fork does, both ways: the nine rooms are nine buttons with their whole question as a name, in order, with a ring round the one you are on.
An **answer** did not, in a laptop's window at 200% (720 x 450). Since 204 a window that low gets the stage of a phone on its side (`.lying`), and that was
drawn for something twice as wide: the question ran on under the names of the units, and the sources under the route.

**Now** that stage takes the height there is (up to 640), and one less wide than 1100 is `.tight`: the question on two lines, the words a little wider, the rooms
of the cross-section and the cards at the end in smaller letters, the small ones on the signs in larger. A phone on its side is wider than that and stays as it was.

`travelling-sweep.mjs` has this window now (`at 200%`, with `beside` and `tale`), and tells of words under a stop of the route.

**Learnt:** a stage made for one thing (204, a phone) is used by whatever has the same height. Look who else comes in by that door.

### 216 · All the loggers over all of it (2026-12-26)

**Expected:** after 214 rounds of looking at one place at a time, something has got through. Hands, leaves, flow, and all 4 × 56 ways between the questions.

**Seen, and mended:** *family → staff* (back), Leiden: the doctor went right through one of the two who come for the session. That is 214's own: they wait beside
the room, 7 units off, for their turn, and on the way back the camera comes in from exactly that side. They wait further off now (`ACROSS` 8.4), and set out a
little sooner. On pictures: nobody stands there any more.

**Seen, and left:** Philadelphia, *shown → recorded* (back): the screen passes the nurse at 0.3 s; on pictures it goes behind her. What the flow log
still tells are grazes in half a second of travelling, the rooms of the fork among themselves, and changes of picture in the recording. Leaving any scene at any moment: 540 times, all good.

`travelling-hands.mjs` did not know the mother's form by its new number, nor Melbourne's hand behind the back: both were seen as they should be, and are in `MEANT`.

**Learnt:** who waits outside the picture has to wait outside every picture: the one of the way back too. After somebody new comes into a question: `travelling-hops.mjs`.

### 215 · The whole story read, in every window (2026-12-25)

**Expected:** what 214 did for the answers, for the story: is anybody hidden behind somebody? And does it all fit a phone of 700 high?

**Seen:** fifteen stations, three moments each: nobody is hidden who is meant to be seen. Backs are meant as backs, and in *wider* the open room covers the
others on purpose. Nothing changed there.

**But** `travelling-sweep.mjs tale` stopped at the seventh sentence: that was the whole story once. The seven after it (peer to units) had never been read by it, in
any window. It goes to the fork now, and knows that *wider* holds the first step: 112 places instead of 63, all good, a phone of 700 included.

**Learnt:** a check that counts itself goes on saying "all good" when the thing it checks has grown. Let it count from the list (`FORK`), not from a number.

### 214 · Who comes to the session is to be seen (2026-12-25)

**Expected:** 211 found faces behind things in the fork, since the heads grew. The hands logger looks for things before faces, not for people before
people. So all thirty-two answers beside each other, each at two moments.

**Seen:** almost everywhere every face is there, or a back that is meant to be one. Not at Leiden, *your team*: the two who come in for the session went to
stand behind the two who are asked, and one of them was not to be seen at all. Just where the third question is about them ("before a session").

**Now** they walk in before everybody and stand in front, before the screen, with their backs to us: who comes to a session is an audience. They look
round when it is asked. And when somebody would rather not after all, they look at each other, and leave.

**Learnt:** whoever stands with their back to us takes no face away, and says "we are watching this". In a full scene the front is free sooner than the back.

And the line of 212 was a line too long. The sweep looked at a phone 740 high; the owner's is about 700 as long as the browser's bar is there. It looks at 700 now, and found
one more: Leiden's *what changed*, with its sources against the route. In so low a window "More on this" goes, under a moment from the film, and they are one line.

### 213 · Each unit's eight answers side by side (2026-12-25)

**Expected:** 212 found two answers that contradicted each other, by accident. So all eight of each unit under one another, with the unit's own page.

**Seen:** Vienna, Philadelphia and Melbourne agree with themselves. Leiden's first answer did not, within two lines: "Hands, monitor, room and sound
in one picture" and then "With only our hands in view, nobody can be recognised". Those are two kinds of recording, and four of its later answers
(your team, the family, keeping it, the family sees it) rest on that difference.

**Now** the second line is the second kind: "Or hands only: then nobody can be recognised." That is what the picture did all along: the room goes out of
focus and away, the hands stay. And "hands only" is said here for the first time, so that it is known when it comes back.

**Learnt:** a word that later answers lean on has to be introduced by the first one that uses it.

### 212 · Two answers that said too much (2026-12-25)

The session of the wider site had a cold reader, who tripped over two of ours. Checked on the units' pages: both right.

- **Leiden, the staff:** the three opportunities to opt out are for recordings in which people can be recognised. Hands only is standard care there;
  staff know, and can still say no. Our own first answer ("Every birth, hands only") contradicted it. The heading is the owner's and stays; the line under it now says when it holds.
- **Philadelphia, the first look:** staff can watch the recordings by themselves, not only their own ones.

**Learnt:** 207 held every answer against its source, but not against the unit's other answers. Two that are each nearly right can still contradict each other.

### 211 · Two rooms in the fork that hid a face (2026-12-25)

**Expected:** 210 left three things of the loggers. With heads this large, what stood behind something in a little room is now hidden by it.

- **The family** (room 5): the other parent stood behind the cot, and the child lay before their face, for as long as anybody looked. Now one
  stands on either side of it, bent over it, and when they look up they look at each other. Two and a child between them: that needs no words.
- **The family sees it** (room 7): the doctor stood half behind the frame, and when the screen was turned round it was before their face.
  The screen is lower and further in: who turns it looks over it, at the ones it is for.
- The bed that passes between `fork` and `changed` grazes somebody for a fifth of a second. Grazes are fine (the owner): left as it is.

**Learnt:** a room that was laid out for small heads is not right because nothing goes through anything. Of every little picture: how many
faces do you see, and is that all of them?

### 210 · Feet on the floor, also on a slow machine (2026-12-25)

**Expected:** 209 found the slow mode's walls paler than they are, by accident. So all twenty-four places beside each other, ordinary and
barest (`--bare`: no shadows, no line; what `pace.js` ends with). The colours are the same now.

**Seen:** without shadows nobody touches the floor. They hang in a pale field, and somebody who jumps looks like somebody who stands
further back. That may well be what a phone shows.

**Now** everybody has a flat patch under them (`stands`, kit.js), a little to the side the light does not come from, and only when there
are no shadows. It stays on the floor when they jump, and under the stool when they sit. One more thing to draw per person, with no light
to reckon: next to nothing beside the shadows it stands in for.

- One material for all of them is one switch, but then nobody may do anything to it: the fork cut it off at a room's walls (and with that
  everybody's, everywhere), the hall put its haze on it, and `bake` melted it solid: dark discs in the operating room.
- `--thrift` in the strips is only the first step (every other frame). For what a slow machine ends with: `--bare`.
- Seen while checking, and there before this round too: in the fork the hands logger finds two people standing in something (rooms 4 and 6), and between
  `fork` and `changed` a passing bed grazes somebody for a fifth of a second. For the next round to look at.

### 209 · The press that did nothing (2026-12-25)

**Expected:** nothing in particular; the whole story walked through once more at the owner's window size, one press every seven seconds. Two
things came out of it.

**One press was swallowed.** At "It isn't only about surgery" it is meant to be: the owner's "one last chance" (2026-12-23), "where the
three 'nudge' but don't yet fully reveal and then it's the next slide". But the nudge was a hop of fourteen px, gone within a second, on a
press that otherwise does nothing. That reads as a button that is stuck. **Now** the open room steps back, whichever has not been seen comes
halfway forward, one after the other, with its name; and then it is as it was. Who has seen two of the three gets only the third.

**A yellow line at the edge of the window**, a pixel wide, and in its corners. Not a colour of ours: what stands in the haze is stored a
little less than solid, to tell the drawn line how far off it is (`TELLS`). Without that line (the slow machine's third step, 199) it went to the
page like that: brighter than it was there. Along the rounded edge that ran over, and blue fell out; everywhere else the walls were paler than
they are. Now nothing is told when nobody listens (`telling`, haze.js), and no pixel is brighter than it is solid (cel.js).

- What is held back has to show *why* it is held back.
- The pictures of the slow mode had never been laid beside the ordinary ones for colour, only for what was missing.

### 208 · A study gets forms (2026-12-25)

**Expected:** in 207 a scene turned out to act out a mistake of the words. So the thirty-two pictures (`told.js`) beside the units'
pages too, not only the sentences.

**One was wrong:** Melbourne, the family. Whoever came for a study asked the parents. Their page: for research "additional ethics
applications"; the parents are asked for a conference, a case or a publication.

**Now** the one for a hall comes first, and for that the parents are asked, as before. Then somebody comes for a study, the case
open already. Nobody asks the parents, who are with their child. The doctor turns round and off the clipboard come forms, one after the other,
over everybody's heads into the case, until the lid will not come down. That is how it leaves.

- What somebody gets *instead* says more than a no.
- A sheet in an arc went through the face of whoever held the case. Over first, and only then down.
- The doctor's hand gives from in front, not from beside: from beside, the sheet hung before his face.

The other thirty-one hold.

### 207 · The other three, held against their own pages (2026-12-25)

**Expected:** after Philadelphia (206) more of the kind. All 32 answers read beside
the four units' pages and papers 3 and 6. Four were not right:

- **Melbourne, the staff.** "First a word, then a signature." Their page: a spoken yes before,
  and "a more formal verbal (or email/text) consent" before the review. Nobody signs for that.
  The signature is on the session's list, which doubles as agreement to its rules. Now "First a
  word, then a firm yes."
- **Melbourne, the coaching.** "Ten so far, a study is under way" was true early in 2024. It now says when.
- **Melbourne, the family.** "For research or a conference, we do ask": parents are asked for a conference;
  for research there is another round of the ethics committee.
- **Leiden, the family sees it.** The hands-only recording is of the first minutes, not of the birth.

**The scene played the mistake too.** In Melbourne's round the blind went up on a signature. Now
he asks a second time, both say yes and mean it, the blind goes up, and only then the list comes round.
The joke that she had not finished writing stays, without him being too early at the blind: that said the name was what he waited for.

**Learned:** the pages have dates in them ("through Jan 2024") and the answers had none. Anything with "so far" or "now" needs its year.

**Looked at and left:** "We checked each on a later recording" (paper 3: "Later sessions showed
whether the action had worked"); Vienna's three things (paper 6, sessions 2 and 3).

### 206 · Philadelphia is two hospitals (2026-12-25)

**Seen by the wider site's session**, and checked here against the unit's own
page: five of Philadelphia's answers said "we" for two hospitals, while the page says it
of the University hospital only: staff are told and not asked, they may watch
their own, the fellows' six reviews a year, no videos to parents (four theirs), and
mobile and eye-tracking devices on the unit (the fifth, found while checking).

**Changed:** each now says whose it is. For the parents it also says that the page
doesn't tell what the Children's Hospital does. "Keeping it" already had both.

**Not done:** "our coordinator" at Leiden's first look stays as it is (For the
owner), and so do the names of the fields here: taking over the Studio's
belongs to bringing the branches together, and when is the owner's to say. The wider
site's session wrote a proposal for that: `website/wider/TOGETHER.md` on its branch.

**Learned:** a "we" for two is a claim about both.

### 205 · No, not here (2026-12-25)

**First tried:** turning the phone, now that both ways have a stage: standing
still, halfway a walk, at the wall, and a tablet as well. All of it holds;
nothing to do.

**Seen:** "The family sees it" in Philadelphia says "No, not here", and the
picture had the recording nearly facing the parents, playing, a step
away from them. On paper its back was to them (by 16 degrees); nobody sees 16 degrees.

**Built:** it now starts straight on, close by. The first time one of them asks,
whoever is with it shakes their head, walks to its near edge, takes it by the
edge and turns it away; then stays, turned to the parents. After that a shake of
the head is enough: done stays done. The hands first missed the edge, because
the screen hangs at the front of its box (`RIM`), not in the middle.
The first question came after nine seconds of nothing, which few would wait for:
now it comes at once (`SOON`).

**Kept.** Melbourne's says the same words with another picture (far off, turned
away from the start), so these two no longer look alike.

**Learned:** an answer that is a "no" needs somebody doing it, not a prop at an angle.

### 204 · A phone on its side (2026-12-25)

**Expected:** after the story at phone size, the 32 answers: at 384 wide the
heads have grown, so something will have fallen off the glass.

**Seen:** one of 32 did (Leiden's "Keeping it", the lead doctor cut in half
at the left; `SIDES` moves it). But held on its side nothing was cut off and
nothing could be read either: the desk's stage at half its size, labels
and links at 6 px, the body text at 9. No sweep looked at that window.

**Built:** a third stage beside the wide and the upright one, `lying`: 560
high instead of 730. The words go down the side they are on anyway, the picture
gets the rest, labels in the scene become lines under the text (as
upright), the bar is one line, the route its dots. "All four" uses the
rows layout, which fits it exactly: four units wide, eight lines high. The closing's cards lie beside
its words instead of under them.

**Kept.** At 832×360 the body text went from 9.4 to 12.9 px, the smallest
letter from 5.7 to 9.6.
`travelling-sweep` has the window (`lying`) in `phone` and in `tale`.
It also serves a browser zoomed far in, whose window is as low.

**Learned:** a screen nobody measures is a screen nobody has seen; "nothing
falls off" is not the same as "it can be read".

### 203 · Who is slow keeps the line (2026-12-25)

Walked the story on a phone's screen, and the last stretch (all eight, the wall, the end). Both hold. But on this slow machine the film had gone to its last
resort (`pace.js`), and there nobody had an outline any more: the one the owner picked. It went out with the shadows, by a switch from before there was one.

**Now** people keep theirs, always: it is drawn with them, and does not need the sheet the other line is made on. Without the shadows a frame is still half the
work (`travelling-weight.mjs --bare`: `units` 609k triangles instead of 1177k). And as that is so much, the shadows go before the last cut in pixels, the one that looks blurred.

- What a slow machine gives up is a design too: look at every step of it, not at the numbers only. `film-strip.mjs --bare` shows the last one.
- `packet` on a phone was as wide as any other: the other group fell off its left side. It has a line in `SIDES` now.

### 202 · Where it goes is to be seen (2026-12-25)

Walked the whole story as a visitor, a few seconds in every place. It reads. The one picture that was hard to parse was "Pack up what you learned": three
copies leave the table, and two of the three places they go to were behind the people at it. The other group had only half their heads above somebody's, and the
shelf was behind a cap. (It was made before the heads grew by 70%.)

**Now** the other group comes up out of the floor on a round step, as the hall does, and it is handed up to them; they hold it low, so that one sees three faces bent over
it. And in the cabinet it goes on the empty shelf above the books. Their labels moved up along with them.

- What is behind people has to be higher than people. Heads this large are a wall.
- `travelling-hands` said it at once: a gift held at chest height by somebody on a step hides their face.

### 201 · Who else can be asked this (2026-12-25)

Walked it as a visitor: from the wall into "The room", to the right along the units, on, and back to the wall. It holds together; but that four units answer
the *same* question, which is what this part is made of, was only to be seen from four small names in the panel. At the foot stood one way on: the next question.

**Now** there are two signposts: "Same question · Ask Vienna →" and "Next · Your team ↓". The arrows are the keys that do it. The first names
the nearest unit you have not heard about this one, and is gone when you have heard all four: then only the next question is left.

- "We do three things differently" lost its third label under the new one: that picture is a little smaller and higher now. Upright both stand 14 px lower.
- The sweep found two more: a low window (780), and one as narrow as a phone, where there is room for one sign only: the names of the units are above it there.
- And what no sweep sees: with that picture higher, the colleague who comes by with the camera on walked through the last line of the words. Those are a little higher now too.
- Not a list of the other three: the names are in the panel already. One invitation is enough.

### 200 · The ring draws itself while the film is on its way (2026-12-25)

First all thirty-two answers beside each other once more: every one has a picture of its own now. Nothing to do there.

**Then** what nobody had looked at: the first seconds on a phone with a slow line (1.6 Mbit/s). All of it is 667 kB, words and film; that is not
much. But the pieces were asked for one after the other, and until the film was built the larger half of the window was simply empty.

**Now**
- the HTML of `/travelling` names the page's chunk and the film's (`filmLinks` in `build-route-html.mjs`), the film's with low priority: they come
  beside each other, and nothing of it runs any earlier than before. The film is in half a second sooner, the words not a moment later (2.0 s).
- the ring on the floor is there at once and draws itself, in the page, without three.js (`film/ring.js`): the same ring, seen by the same camera. When
  the film opens, with its empty room, its own lies exactly over it (10,798 of its 10,951 white pixels at 1440 wide). Then they come and stand in it.

- What is on its way can be announced by the first thing of it, instead of by something that turns round.
- Most of the waiting here is building, not fetching; how long that takes on a real phone is not known (no graphics card here).
- Whoever goes on before there is a film: the ring goes, and the next place starts with its words, as it did.

### 199 · What a slow phone gives up (2026-12-25)

**Expected:** the fork is the heaviest place now (a million triangles in nine little rooms), and the owner looks at it on a Galaxy A25. What
happens there when it cannot keep up? **Seen:** it lost pixels, a quarter at a time, down to under half, *whether that helped or not*. A machine
that has trouble with the number of things and not with the filling in got a coarse picture that was as slow as before.

**Now** (`film/pace.js`, tried by `scripts/travelling-pace.mjs` on five machines that are not there, in the build):

1. First what nobody sees: the shadows every other frame, and a recording that is only on a screen as well. That is a fifth to a third of all
   the work (`moment` 356 draw calls to 261, `desk` 425 to 316).
2. Then pixels, two steps, and then it looks whether that helped. If not: they come back.
3. Then the shadows. And a steady thirty frames a second is good enough to stay sharp.

And everybody's body has 2,080 triangles instead of 4,608. Beside each other nobody can tell. The fork: 956,000 to 867,000 all in all.

- A picture on a screen may only skip a frame while it is where it was in the window: it is drawn for exactly that place.
- `travelling-weight.mjs --what 15` tells which shapes the triangles go to; `--thrift` weighs, and `film-strip.mjs --thrift` draws, as on a slow machine.
- A forgotten import goes through the whole build: only opening the page shows it. So open the page, also after a round that changes nothing one sees.
- **Not known:** how it runs on the A25 itself. There is no graphics card here. (For the owner.)

### 198 · Four units, and which four (2026-12-25)

The whole story laid out side by side, fifteen stations. It holds. One line had no picture of its own: "Four units already do this. Each in
its own way" stood over four *devices*, nobody's, with a note in the code that it was not said who they were. And right after it the
visitor is asked "What do you want to ask them?". Them?

Now they are there, with their names on the floor: Leiden in the hall together, Vienna with a mother at the tablet, Philadelphia alone
behind a desk, Melbourne one to one with a coach. All four from their own page or a paper, and the same as what they say further on.
The devices stay as the owner asked for them; what stands on what is ours.

- Nearly everything was there already: a mother instead of a nurse, and a coach beside the one with the phone.
- With heads this size nothing can be held *before* two people who have their backs to us. Turn them round, and it lies between them.
- `hair()` is enlarged by its own scale; whoever sets its matrix has to take that along, or it disappears inside the head.
- A label in the scene went out at 100 from the edge, whatever its width. By its own width now: a name may stand nearer to it than a sentence.

### 197 · Whoever takes it out of the house brings a suitcase (2026-12-25)

The last of the eight that looked alike: Melbourne's family, "To teach, we don't have to ask". There was no teaching in the picture, only
two visitors who got a copy or did not. And the line in the answer is not between two kinds of visitor, it is between in the house (waiver:
teaching, quality) and out of it (research, a conference).

Now two juniors come to learn at the screen, he points things out, and the parents are with their child; nobody asks anybody anything.
Then somebody comes with a suitcase (`film/scenes/suitcase.js`), open before anyone has said yes. For that they *are* asked. The
recording goes over their head into the case, and shut; or the case goes home empty.

- The half of the sentence that says "not" has to be in the picture too: here, people who learn while nothing is asked.
- What stands off to the side before it comes in still swings through the room on the way there: a junior went through him. Who comes on
  foot starts beyond the window (`-AWAY`), not five units from their place.
- The block of eight is done with: megaphone, full hands, suitcase, three plates, cot and calendar. The next look at all of it: the thirty-two again.

### 196 · Telling is loud, asking is not (2026-12-25)

The next of the eight that looked alike: Philadelphia's team. Its page has two different things in one line: providers "are informed
of video use, and no consent is required"; for external education it is. The picture had the same two nods for both.

Now he tells them with a megaphone (`film/scenes/megaphone.js`), from a head's length away. They lean back, hands over their ears,
and nod. He stands it on the floor on its mouth, where such things stand. When somebody from elsewhere wants the recording to teach
with, a hand goes up, and then he *asks*: bent forward, empty-handed. From the second time on they cover their ears as soon as he reaches for it.

- Two things that differ in a word (informed, asked) differ in the picture by how they are done, not by another sign in the balloon.
- White on white it was a flask from a lab. Colour on the cone, white on the rim, and a loop to carry it by.
- What a scene has in one unit only needs a rest state in the others (`NO_HORN`, `NO_LOAD`): arriving from another unit crashed on it.
  A strip from the fork does not show that; one that goes from unit to unit does.

### 195 · Out loud, because their hands are full (2026-12-25)

All thirty-two answers side by side, each at two moments. Most are a picture of their own by now. The weak spot is a block: "Your
team" and "The family" are eight times a screen, him with his clipboard, and two who nod. The plainest was Vienna's: "The staff
involved give us their consent out loud", and nothing in it that made it *out loud*.

So now they have their hands full (`film/scenes/full.js`): the one a tower of towels, the other a tray with bottles. They cannot sign
and cannot wave; all they can do is say it. A nod, and there goes the topmost towel; he catches it, asks the other one with it in his
hand like a waiter, and lays it back. The bottles rattle at the other one's yes.

- What a sentence says should be the *reason* the picture is as it is. A tick over a head says "yes"; full hands say "out loud".
- What somebody carries hangs on their own upper body, so it goes along when they lean or walk off; `full: 1` keeps their hands still.
- Held before him, the towel was behind the pile. Beside his shoulder it is seen.
- **Next in this block**: Philadelphia's team ("We let them know", done in 196) and Melbourne's family ("To teach, we don't have to
  ask") are the two that still look most like the others.

### 194 · Vienna had half an answer (2026-12-25)

After Melbourne (187) and Philadelphia (189): the two places where Vienna said nothing held against its own page and against
paper 6. "How long do you keep it?" is really not there. But *where* is: "deidentified on password coded study team computer that
is only accessible for study members", and not in the medical record. Since 193 the line above it is "It has to live somewhere."
So now it says: On one locked computer. And that their page does not say how long.

The scene (`kept-locked.js`; the empty calendar and its feather duster are gone): the blind comes down over the recording, and
there falls a lock. Somebody who would like to see it looks for a gap, tries four numbers; it shakes its head. Somebody of the team
comes and types, they politely turn round, hands before their face, and so they miss it. That is told once; then they wait, ask,
look for that gap, and now and then it goes open again behind their back.

- The rule in it is that not everybody may see it, and the joke is that somebody keeps to that. No sign, no shield.
- "Who sees it first?" is the only place left without an answer (Vienna). Neither its page nor the paper has anything on it.
- **For the owner:** paper 6 has parents and staff give consent for what was used there; Vienna's page says parents are not
  asked. Both stay as they are, as noted before.

### 193 · Each question can be the first (2026-12-25)

Went through every way the fork made possible (after a question the first one not asked yet: 13 new pairs, in two units) with
the collision logger. It found a dozen, and all of them were its own: the first place it is given comes from nowhere, and in its
first seconds everybody comes up at once. It leaves those out now. Begun at the fork: nobody through anybody, but for one
picture here and there (a twelfth of a second). That is also what "leaving `shown`, the recording brushes somebody" was (187).

What was broken was not in the film but in the words. Read in order, the line that leads into a question went on from the one
before it: "And then everybody does.", "But you're not the only one in it.", "And then there's the family." Whoever comes from
the fork has not read that one. So none of them leans on another now, and in order they still are a small story: It starts
with a picture. Somebody goes first. Who gets a chair? You're not the only one in it. It's somebody's child. It has to live
somewhere. There's one more audience. Was it worth it?

- A change in how one walks is a change in what every sentence may assume. Reading the text aloud, in another order, finds it.
- **For the owner:** these lines are ours, like the ones before them.

### 192 · The questions your unit will meet are questions now (2026-12-25)

Under that heading, at the closing station, stood eight answers: "They can say no.", "We ask, they say so.", and from Vienna
twice "Their answer isn't here yet". On a phone without even saying to what. Now each tile has the question, large, and under it
in small what the unit you read said ("Vienna: They can say no."); where that unit has none yet, another one's. In a narrow
window and on a phone only the questions: that is what the heading promises, and what a unit takes home.

- Looked into, and left: in photos made here a few pixels at the window's rounded edge are yellow. The film is see-through, and
  its light adds to the page behind it; without a graphics card the browser lets such a pixel run over (255 + 1 = 0). A graphics
  card stops at white. Holding the light in for that would dull it for everybody.

### 191 · On a phone the names stand between the rooms (2026-12-25)

The names at the fork lay over what the little rooms show, on a phone: over the box, the calendar, the screen. Upright there
is room above and below the wall, and none in it. So there its rows stand apart (`APART` in `film/wall.js`; the scene is told
`high`), on the same floor, and each name stands above its own room, without a label round it. The one that is open keeps
its dark label. In a wide window nothing changed.

### 190 · The fork: a box that is just too high (2026-12-25)

Looked again at the wall of nine, at rest and pointed at. Two of them were not right.

- **What changed** still had the plant that is watered: from when there were units without an answer to it. Now every unit
  has one, and the wall says so: somebody reaches for a box of gloves on a shelf, a hand short of it, tries again, hops.
  Look at them, and a nurse comes, takes it down and puts it where the hands are. It is Leiden's answer (the gloves moved),
  as small as it can be told; and it says what the word means: not that something grows, but that something is put right.
- **Keeping it**: a leaf that was torn off hung in the air for seconds, until the next one went. The calendar counted a
  leaf's fall from how many had gone after it. It can now be told when each of them was torn off (`since`), and whatever is
  begun is torn off.
- The glove was a white ball in a white ball first. At that size a thing needs its own outline: five fingers and a cuff.
- On a phone the names lie over what the little rooms show, and a lower shelf did not solve it: 191.

### 189 · Philadelphia had an answer too, and what "Rests on" meant (2026-12-25)

All 32 answers held against the units' own pages. What they say is right. What stood under them was not: "Rests on Paper 4"
stood under every unit's answer, and it is reading about the *question*; what an answer comes from is at the top
("Paraphrased from …"). So it says "More on this" now, and the exception made for Melbourne in 187 is gone again.

And Philadelphia's page has an answer to "What changed because of it?", under its pros: the sessions are extremely well
attended and "are facilitating conversation across professions". The scene (`professions` in `changed.js`): two groups of
three, each talking among themselves, backs to each other, blue at the left and green at the right. One points at the
recording and asks across. The others turn, two step up, two change sides, and they end in one half circle, every other one
from the other group. After that nobody is told what to say, but every word goes to somebody of the other colour.

- With this nobody is missing from the last question. Open now: Vienna at `firstlook` and at `kept`.
- Colour carried it: with everybody in their own tint it was a crowd; with two families of tints it is a story.
- **For the owner:** is "conversation across professions" an answer to "what changed", in Veerle's eyes? It is on their page as a
  benefit, not as a change.

### 188 · Where the second layer comes in (2026-12-25)

The session of the wider site has its first page, `/questions/what-changed`, and asked for a way there and a way back.
There: "The whole story", under the answer, only when that page exists on this branch (it looks in `routeMeta`), so nothing
leads nowhere while the branches are apart. Tried with the page put in by hand: it fits beside the film line in Leiden and at
927 px. Back: `/travelling?at=questions` opens on the wall, with what was asked still ticked. A reload stays there too.

- **Next:** when the branches meet, the packed preview has to know that page: its links go to the live site, where it is not.

### 187 · Melbourne did have an answer (2026-12-25)

"What changed because of it?" said of Melbourne that their answer was not here yet, and it was on their own toolbox page all
along: highlights of their recordings became a 45-minute film in the advanced newborn resuscitation training, seen on 16
training days by an estimated 380 people. (Found by the session of the wider site.) So the plant goes, and there is a course
(`course` in `changed.js`): a queue. One looks at the recording, one is at the table with the practice doll: the mask goes on
askew, nothing happens, a look back at the recording, the mask sits right, and the chest rises. Whoever is next leans over to
see. Then round behind the recording and out, and everybody moves up. Now and then one has it at once. It does not end:
that is what 380 people look like.

- What a queue says cannot be said with a number: that there is always a next one.
- A hand that works at something has to let go when its owner walks off (`there`), and what slides out has to go as fast as
  who stands behind it (`onFoot` is no straight line): else a hand floats, and the table goes through the teacher.
- Under the answer stood "Rests on Paper 3, Paper 6", which it does not. An answer can now say what it rests on itself
  (`under`, null: only their own page).
- **Next:** the same question for the other answers: `under` belongs to the question, not to the unit. Go through all 32.
  (Leaving `shown`, the logger saw the recording brush somebody: that was the logger, 193.)

### 186 · The fork (2026-12-25)

The owner: "The eight questions could be a fork." So after "Ask them how" there is a wall of nine little rooms
(`film/scenes/fork.js`, `fork-acts.js`, `film/wall.js`), like a page of a comic: every question once, as small as it can
be told, and a ninth for whoever wants to begin (it leads to `yours`, and from there to the Quick-start). In every row
another room is the wide one, so it is no strict grid.

- **Each has two things it does**: hardly anything when nobody looks, and its own small piece when somebody points at it.
  By turns one does its piece by itself: under a finger there is nothing to point with.
- **Pointed at** it comes forward and grows over the others, which get smaller and go back and aside. The masking is
  the one of `wider`, now in `film/niche.js`. At the left the question itself is asked in full.
- **Chosen** it comes all the way to the front, and the question's own scene follows. From there on the ones that were not
  asked yet, round and round, and then back to the wall, where what was asked has a tick. A step back is the way you came.
  Escape, and the small wall at the beginning of the route, go back to it from anywhere.
- On is always to the right now, also from the last question to the first (`building.go`, `on`): nobody walks backwards.
- Found on the way: what opens (`tells.opens`) never reached the page (Film.jsx did not pass it on), so in `wider` the
  places to point at stayed where they were while the rooms grew. Mended for both.
- A pair of round hands over a child on a small screen was a frog's face; a hand up before a face is a nose. Both gone.

Checked: the whole visit in the preview (story, eight questions, wall, `yours`), sweeps `beside` and `tale`, clips from the
wall to each of the nine. Left: on the way to `firstlook`, `room` and `changed` the one who brings the recording grazes a bed
in the corridor for a tenth of a second; `travelling-hands` names two hands before a face in the rooms, both read well.
Also, from the session of the wider site, checked in paper 6: Vienna *updated* its draping checklist, it was not a new one.
Mended. **Next:** look at its other two finds (Melbourne may have an answer to "what changed": a 45-minute film of
highlights in the resuscitation training; the hours a chair needs are in paper 4), and leave room at `what-changed` for
the way on to the second layer.

**For the owner:** does the ninth go to the toolbox itself, or to `yours` first, as it does now? And: Vienna's own page says
parents are not asked but can opt out, paper 6 says consent was obtained beforehand. Which one holds?

### 185 · What the film does behind the words

Expected: only the grains at `kept` Leiden, left from 184. A logger found more.

- **New logger, `scripts/travelling-behind.mjs`**: takes every line's place from the
  built page (927 x 800, or `--size`), draws the film without the site and measures at
  every moment how hard the letters are to read there (`dark`) and how much edge there
  is (`busy`). `--show out.png` keeps each place's worst moment with the lines over it.
  It also judges the top bar with "All four" there, which the sweep never saw. Tested
  on the old grains: it sees them. About seven minutes for all 32, so give it places.
- **`changed` Melbourne**: whoever waters the plant left to the right, straight
  through the links. They go back the way they came now (`WATERS`, 20 s).
- **`shown` Leiden**: the parent sat against "Rests on"; the picture is a little to
  the left. **`room` Leiden**: the hall touched the film quote; a little smaller.
- **`kept` Leiden**: the deleted recording runs off like sand instead of rising
  through its label (`falls` in `letGo`).
- Left as it is: at `recorded` the big screen passes under the words for about half
  a second when we come out of a lens. Keeping the words' side pale for longer made no
  difference (it is the room's own screen by then, not the lens's picture); undone.
- Not seen by it: the arrival, and the story (it has no addresses).

### 184 · The words at the owner's window size, from one step to the next

Expected: the doctor, who stands a little further left since 183, gets in the
way of the words that come on that side. Looked at the real page at 927 x 800,
stepping from place to place (opened by address the doctor isn't there).

- The doctor is not in the way: at the three places looked at (first look,
  kept, what changed) the words come once they have gone. Nothing changed there.
- **The top bar did collide**: with "All four" there, "Paraphrased from Toolbox
  10" lay over it. The note was allowed 158 wide where about 135 is free; now 130,
  so it breaks. Measured for all 32 answers at 927, 1024 and 1440 wide: smallest
  gap 6 px. At 760 wide the bar is laid out otherwise; nothing found there.
- **`recorded`**: the frame of a lens we are in ran through the last word of the
  text. `FILLS` 0.84 -> 0.75.
- **`kept` Philadelphia**: the leaves of the calendar flew over the first label;
  it stands on a longer stalk now.
- Left: at `kept` Leiden the grains of the deleted recording drift through the
  small label for a moment. The hall's stair at `room` Leiden comes close to the quote.

### 183. Hands that go round a head
182 found one hand that went through its own head, by chance. So `travelling-hands.mjs` looks for it now: *flips* (a hand is on another side of its owner's head a fortieth of a second later) and *into* (it is in its owner's body).
It was not one hand. **83 times** in the whole film, 32 of them by more than 90 degrees, and in every question as the recording is brought in. Three causes, all from the day everybody got a large head (147):
- **The doctor turned away with a hand still on the recording**, and took hold of it while still turning. Now: let go, then turn; turn, then take hold (`brings.js`).
- **They stood so close to it that its edge was in their face.** 0.72 off it now, was 0.5.
- **The straight way from down here to up there is across one's own face.** A hand takes a bow now, by the front and by its own side, and only where the straight way goes through the head (`past` in `acting.js`; `hold` does it by itself, so nearly every reach in the film has it).
Left: 33 above 45 degrees, 3 above 90, all of them leaps, claps and a spin in a chair. Looked at, and written down in `MEANT`.
- **Dead end:** pushing the hand out of the head from another point than its middle (`beside` in `kit.js`), in five variants: it changes nothing. The way there was wrong, not the pushing.
- **Ten pictures a second cannot tell quick from through**: the first count was mostly people who turned round. At forty it can.
**Kept.**

### 182. The hand goes round
The second minute (141) once more, now that everybody has another build: all 47 places, 90 seconds each through the clip logger, and 28 to 88 seconds through the motion logger. Nobody through anybody. One hand on the list that was not a footstep.
At "What does your team say?" and "What does the family say?" the blind hangs behind the doctor, and the hand took the straight way there: through their own head, in a fifth of a second. **Now** it goes up on its own side and round the back (`around` in `asks.js`, so for both questions and all units), and has a quarter of a second more for it, there and back.
- Neither logger looks for a hand through its *own* head: the clip logger compares people with each other. It was found because it was fast.
- What is left on the list are footsteps, and the one in the corridor who is put elsewhere round the corner.
**Kept.**

### 181. The cleaner walks off too
The kind of step not yet looked at this way: the same question, from one unit to the next. All eight, all four units round, at normal pace (256 pictures).
One stood out: at "How long is it kept?", leaving Vienna, the one with the feather duster shrank to nothing where they stood, duster and all, while everybody else in this film goes off on foot. **Now** they stop what they are at, take the duster upright and go off to the right, along the front, before the calendars or the cabinet roll in (`leaves` in `kept.js`). Tried from three moments of their visit (dusting the calendar, just in, dusting the recording's edge): nobody through anybody.
- To Melbourne they go a little sooner (1.3 s instead of 1.75): `travelling-flow units` saw them bump into the guard, who comes in by the same way.
The other seven questions: nobody shrinks, nobody is there twice.
**Kept.**

### 180. On to the last place, on his feet
After 179: every step between the questions at normal pace, all four units, looking for anybody who is there twice, or comes out of nothing. Nobody is there twice any more.
From the last question on he grew out of the floor, in between two who were talking: `yours` had his way begin in the middle of that room, and he had long walked out of it. **Now** he comes running in from the left, past the front, just ahead of the one with the phone (`comes` in `yours.js`). Only if he is still there (somebody in a hurry) he goes from where he is.
- He has to be back out of the lane at 1.5 s, or the phone runs him over: the clip logger saw that at once, and nothing in all four units after it.
- What looked wrong and was not: the collage that lets go of its frame. A strip with large steps shows it hanging in the air; at a tenth of a second it is gone in a quarter.
**Kept.**

### 179. In a hurry, the other way; and through the questions
As 178, but back, and in Philadelphia and Melbourne. One mistake of the stage, one that only shows here, and one that everybody could see.
- Going back past the meeting the globe, the bookcase and the case are cleared away; one more step, and they were back at full size. Whether something is cleared or stays behind with its room was decided anew every moment. **Now** what is being cleared stays so (`old.clears` in `stage.js`).
- On to the last place before the one before it was reached: the recording went blank at once, with its own pole through it. **Now** it stays where it was left, with its picture, until it is out of the window (`last.holds`).
- Philadelphia, from the first look to the room, at any pace: the one who sits there alone was there twice. The second one unfolded next to the first, as thin as a leaf, and slid all the way through the corridor on their chair, with an empty one beside it. It was made when there were no corridors yet, and the room filled up round them. **Now** they walk in like the others, and the empty seats come up with the rest (`arrive` in `room.js`).
- What is taken over from one scene to the next has to be looked at again whenever the way between the two changes. The clip logger saw nothing: they stood neatly beside each other.
**Kept.**

### 178. Somebody in a hurry
A step every 1.6 seconds, all the way: nobody had looked at that, and a visitor who only wants to see how long it is does exactly this. Three things came out of it.
- The green light of the camera on his brow stayed on for five scenes, through the office and the meeting. `rounds` hangs it on his head, and was out of sight at once, so it had no moment to put it away. **Now** `who.wears(o)` in `thinker.js`: whoever puts him down puts it away, and only the scene it belongs to shows it again.
- A thought hung in the corridor with nobody under it (`offer`): they came along with their room, and it did not.
- The recording hung in the corridor by itself, on its way to the desk (`notes`, and `peer` the same): the desk came along with the room, and it did not.
All three are the same mistake: something that is where it should be only because everybody has long arrived. What stands in a room gets `+ there`.
**Kept.** Left as it is: at that pace the corridor is empty now and then, for he is ahead of us.

### 177. Back, over the table
The whole story backwards, half a second at a time: a step every visitor takes, and that is hardly ever looked at. Two things were wrong.
From the meeting back to the calendar he went in a straight line from his stool to his place there, through the table and through a colleague.
**Now** he goes over them in one leap (`LEAP` in `plan.js`). Round it was not possible: they sit close, and there is half a second.
From the four units back to the whiteboard a note lay in the middle of the way, and came along: until he is there nobody says where the notes are. **Now** they are not there until he is (`teach.js`).
- `travelling-clips` does not know tables either. Together with seated crowds (176) that is what it misses.
- A leap that is a real curve while somebody is being taken over: what is added has to be `4 * height * (1 - k)`, for the taking over makes `k` of it.
**Kept.**

### 176. Before them, not through them
This time the way in, not the place: all questions, changing unit, and far jumps along the route, forwards and back, half a second at a time.
From "Who sees it first?" straight to "Can the family see it too?" the screen went right through the group that sits at the back (Philadelphia, Melbourne), and so did he: that place asks for a
deep way in (-2.5), behind whoever stands there, and there they sit. The one step that everybody takes, to the next question, was right already.
**Now** whoever leaves the first look goes before those groups (`OUT_OF.firstlook` in `brings.js`).
- `travelling-clips` does not see this: a seated crowd is drawn in one go and is not in its count. Look, for those.
- A strip that begins with `recorded` shows the screen going through two people. On the site nobody arrives there out of nothing: begin with the place before it.
- Left as it is: in Melbourne, from the last question back to the first look, two graze in the corridor at the far back, in the haze, for less than half a second.
**Kept.**

### 175. Not a spoon
First what was overdue since round 168: the sweeps at desk and phone size, 64 places each, all good. Then all 32 answers again, now forty-four seconds in.
One sign could not be read. In Melbourne ("Is the family all right with it?") somebody wants the recording for a hall, and in their balloon was a microphone, which looked like a spoon.
**Now** it is two people, from the back, before a screen (`hallOf` in `asks.js`).
- First tried: a screen with three heads under it. That was a pager with three buttons. Heads need shoulders, and have to be in front of the screen, partly over it.
**Kept.**

### 174. The twenty-eight stays in sight
All 32 answers looked at next to each other, seventeen seconds in. One thing wrong: in Philadelphia ("Is the family all right with it?") the parents say yes just as the calendar
stands at 28, and their two balloons came up right over the number, which is the answer.
**Now** that calendar stands on a taller pole (`y: 3.15`), above the balloons.
- Melbourne's screen in "What do you record?" goes empty for a few seconds. That is meant: the camera is warm, it steams, and they wait. (No longer: see 226.)
**Kept.**

### 173. For whoever cannot see the film
The whole story looked at again, later in every scene than usual: nothing wrong (the doctor who hangs over a stool in `wider` is jumping onto it; it is too high, and that is the joke).
Then with a screen reader's eyes. The words are all there, in order, and the tab key goes where it should. But the film, which is the real slide, was not there at all.
**Now** `told.js` has one or two sentences for each picture, 15 for the story and 32 for the answers: what happens, not what it means. They are read out after the words, and only when
there is a film. `travelling-check` wants one for every place. Nothing changes for whoever looks.
- They are descriptions, ours; the words of the story and the answers are as they were.
- A mistake on the way: the tab key seemed to stop at something invisible. That was the page itself, after the last button.
**Kept.**

### 172. With the browser at 200%
Never looked at: somebody who has the page enlarged. An ordinary laptop then leaves a window of 960 x 600 (150%) or 720 x 450 (200%).
At 150% all was well. At 200% the stage stood still at a height of 520 and stuck out below: half of "Next", all of the route and "Scroll to walk on" were out of the window, and the page
does not scroll. The words themselves held.
**Now** the stage always fits the window, and in one lower than 520 it gets lower than it does elsewhere (730, `least` in world.js), so that the letters lose less.
- What it does not solve: the stage is one piece, so at 200% the letters are only about a fifth larger than at 100%. Really large letters are there in an upright window (`.pocket`),
  not in a low one; a low one would need its own arrangement, with less in it.
**Kept.**

### 171. Can one read it?
Never measured: how the words stand out from the moving picture behind them. Measured now at every place (the letters made invisible for one picture, and compared with what is really there).
**The picture is not the trouble.** The large sentences pass everywhere. The small letters did not: the tags stood at 3.5 to 1, the route's labels and "Rests on" at 2.2, where 4.5 is
comfortable. That was two colours, not the film.
**Now** `--ink-mute` and `--teal` are deeper (and `--ink-soft` with them, so that there is still a difference). One place was apart: in the corridor the film is all round the words, and the patch of
light behind them, an oval, left its corners out: "A camera on" stood on a dark wall. There (`within`, captions.js) it reaches the corners.
- Dead end: not drawing between two measurements makes it quick, but from the very start it also leaves out the light of the surroundings, and every picture comes out far too dark.
**Kept.**

### 170. The great doctors of the house
The owner: "Corridor should have porttraits on the wall occasionally with famous doctors that look identical"; "Names are too kuch detail"; "They all either wear caps, masks.
Or both"; "Varying the ysual colours buth muted".
**Now** (`film/portrait.js`) the endless corridor has framed portraits in every other stretch, across from whoever stands there: three, three others, then one. It is one and the same
figure each time; a cap, a mask or both, and a muted everyday colour, are all the difference. Whoever wears the camera gives them a glance in passing.
- Hung by the dice first: then the first ones came after nearly a minute. Now the first row is there some ten seconds in.
- A shallow relief at first. The owner: "Theres too much 3d so posterize it but tastefully cell shading" (taken as: the portraits, not the whole film). Now they are paintings: pressed flat, the
  roundness painted in three clean tones, one shadow over head, cap and mask together, on a darker canvas. The hall lights them as the flat things they are.
- Each wall is one piece, so it costs at most three calls.
**Kept.** Not in the corridor between the places (building.js): there the wall is for the words.

### 169. The same quiet string on every cap
After 168 the hall was right, and the rest still had the bow with loops, one mould for all: most plainly the four in a row in "units", seen from behind. The owner had
said it of the hall ("i like none or the boes", "too long", "its more about showing its not just a reused asset"); it goes for all of them.
**Now** every cap in the film has the short strings of `ties.js`; the old bow is gone from `kit.js`. Who wears one colour always ties it one way (`tieOf`), so the one
we follow has the same in every scene and the regular roles differ; in a row no two neighbours have the same.
- By the way: at his desk the ends no longer hang into the back of his chair.
**Kept.**

### 168. Everybody ties their own (the owner)
"The cap strings shouldnt clip through the theater seats but it would be funny if they all were wearing caps, varied boe ties", and
"The strings should have outlines, or thjnner strokes, across all the story".
**The seats.** A string went from the neck straight down, through the seat's back. Now (`ties.js`) the knot is above the back, and the ends go out over
its edge and hang behind it. A seat is round, so that also holds with the head turned. Behind it there were 8 cm to the front of the next desk: the
ends lie close, and that front stands a little further back under its top (`EDGE` in `room.js`).
**The ties.** First that was read as bows: six, up to a gala bow, a hare and one curled along the scissors, over the whole hall. The owner: "I dont like the
spiral boe either, in fact i like none or the boes i just lacked the word to expiress the different ties". Then plain strings, each a type of its own (one end far too long, pulled apart, cut
off): "Its subtle you made it iconic and it distracts and confuses, its more about showing its not just a reused asset. And they're too long". Now half as long, and only small differences in
length, direction and knot. No two alike next to each other (`TIED` in `room.js`).
**The line.** Round a string the line was as thick as the string: a blot. Now it is a third as wide there (`string` and `LINE.fine` in `outline.js`), on every cap and
round the bands of every mask, in the whole story. It is said on the geometry, per point, so it also goes along when a person is baked.
- Learned: variation in the background is there to not be noticed. It only takes away that they are copies; whoever makes a joke of it takes the eye off the slide.
**Kept.**

### 167. The light went out
Not from the list: what had never been looked at. A machine may take the graphics back from a page; a phone does it to a tab
that has been away for a while. Tried it (`WEBGL_lose_context`): the picture came back by itself, but gloomy, everybody grey, and stayed so.
The light in the room is made on the card once (`scene.environment`), and is gone with it.
**Now** the film is put up anew where you were (`onLost` in `Film.jsx`, `REELS` in `Travelling.jsx`): the words stay, the
picture is there again after a few seconds, as when a link opens. Away while it happens: only once you are back. Walking on
meanwhile is fine. A machine that does it over and over (five times, each within 20 seconds of film) gets the map.
- `travelling-preview-walk` does it once at the end, and it has to come back.
- Fits, for later: what else has never been looked at. The words' contrast over a moving picture (done, 171); the page at 200% letters (done, 172).
- Seen and left: what is still in `travelling-flow units` are grazes, in half a second of travelling.
**Kept.**

### 166. Not out of their head
`travelling-flow units` told of somebody at "What do you record?" in Melbourne: from another unit to there, half a second through something. It was the camera they hang on the arm: it set off behind them and went through their head to come out, a route for a head two thirds as large (147).
**Now** (`LIFTS` in `recorded.js`) it comes out from under their head, goes up before their face at arm's length with a hand under it, along the arm, and clicks on. They turn to the arm for it; they turned away before.
- It takes as long as before, but now somebody does it.
**Kept.**

### 165. The last ring
The other 25 answers watched for a minute too (after Vienna's, 164): somebody is alive in all of them.
**What stood out instead:** the small screens at the back of "Who sees it first?" (Philadelphia's group, Melbourne's other nine talks) showed a loose blue ring, from when the recording itself was an abstract loop, and they hung in the air. People sat round it as round a film.
**Now each has a recording on it** (`copies` in `seat.js`): those of the other units, which are there already and take turns being recorded; and a foot under it. In Melbourne it reads at once as ten talks about ten recordings.
- They come up out of the floor as a whole; at first a tiny screen grew on top of a full-length pole, like a match.
- Old signs survive in what is small. The strips of a whole minute show them because nothing else asks for attention by then.
**Kept.**

### 164. Whose chair is this?
The other half of 163: `offer`, `onfilm`, `packet`, `units`, `yours` and one unit of each question, a minute each. Nothing left on anybody's face.
**But one place stood dead still:** Vienna at "Who sees it first?", an empty seat before a paused film, a minute long. The header of the scene said somebody comes, stands there too long and goes; they were rings on the floor, and went when the screen stopped going dark. Everywhere else where an answer is not here yet, somebody looks after the place.
**Now somebody comes by** and it is not for them. They look at the film, at the seat, round for whoever it is for (at us, too), set the seat straight, and go. The next one thinks it was not straight.
Nobody sits down in it: that would be an answer.
- From as low as the camera was a seat is a lump, and nobody sees it turn. The camera is higher, and the seat really crooked to begin with.
- In a strip with large steps somebody slides into a film that is on pause. With small ones they do not: `film-strip` draws only the moments you ask for, and what takes its time in the recording needs the ones between.
**Kept.**

### 163. Spots
Six story scenes watched for a minute each, long after the words have come (`beside`, `desk`, `notes`, `peer`, `plan`, `teach`), looking for what 162 warned of: things made for a smaller head. Expected: one or two.
One: the steam of the coffee. A cup in the hand is now right before the face, and three white puffs with a line round them were spots on it, all the way from the machine to the chair.
**It steams where it stands.** `inHand` in `idle.js` says how much the hand is still at the table (`near`), so the puffs go as the cup is taken and come back as it is put down.
- The note on the forehead in `notes` is meant (where the camera was), and still reads.
- `travelling-clips` without `@seconds` put all scenes at second 0, and found people walking through each other who never meet; without scenes it passed. Now 14 s a place, and it wants scenes. The whole story, in order: nobody through anybody.
- Not looked at for a whole minute yet: `offer`, `onfilm`, `packet`, `units`, and the answers.
**Kept.**

### 162. Who speaks, and a phone
All 47 places upright, as on the owner's phone, for the first time since the heads (147) and the line (157). Expected: heads over the edge. Two: Leiden's first look and "your turn" now have a wider frame (`SIDES` in `captions.js`).
**And seen there, but true of every screen:** who spoke had rings round the mouth. The head had grown through them: round the table they were a target on somebody's face, and at the bedside, seen from the side, a teal stick.
First moved clear of the face: hoops still (of three rings the owner once said "these large gyroscope things read poorly"). So they are gone, `voice` with them: like everybody else who talks they have a white balloon.
Round the table the thought becomes the question (cloud goes, "?" comes, in its place), which is what the words say there: "They ask." At the bedside the patient starts to say something to a doctor who is reading.
- What was placed against a head before 147 is worth one more look wherever it is only there for a moment: the loggers judge hands, not this.
**Kept.**

### 161. Whoever skips a question
Left over from 160. Expected: one bad hop or two. **Seen**, with all 56 ways from a question to another walked as the site does it (`scripts/travelling-hops.mjs`, ten seconds a unit): up to 19 had a clash, nearly all of them out of
the first question. He who brings the recording popped up behind the crew there and shot through the back row; the recording went through them too. The way was a matter of the room they come *into*, and only the first look had thought of who stands in the one that is *left*.
**Now** the room that is left says how (`OUT_OF` in `brings.js`; a scene gets `came`): out of the first question he goes round the front of the crew and it over their heads, wherever he goes; out of the staff's and the family's room he takes a wider bend behind them; and going back out of the last two it goes over their heads.
None left in any unit, but for a graze of a twelfth of a second here and there.
- Who passes by in the haze may still brush past somebody, now and then: when they meet depends on the clock.
- Testing the first time I had every hop go forward, and got 26: a test has to go the way the site goes.
**Kept.**

### 160. What a frame weighs, now that everybody has a line
The line draws everybody once more. Expected: a tenth more. **Seen**, with a logger that counts all passes of a frame at every place (`scripts/travelling-weight.mjs`):
the line is a tenth to a fifth, but the frame itself was far heavier than this log said (340,000 was one pass of it): some 800,000 triangles in an ordinary place, 1,450,000 in the four units.
Where they were: every rounded corner had 18 steps and every ball as many as a head, a button and a hand too.
**Now** the size decides how many (`fine` in `kit.js`): about 30% fewer in the story, a quarter in the answers. Nine pictures before and after: at most 5 pixels in 100,000 differ to the eye, and enlarged there is nothing to find.
- Still the most: `units` (1,090,000, two of its four recordings at every frame) and the full hall. Draw calls are what they were, 200 to 450.
- A logger that steps coarsely counts wrong here: four recordings take turns, and only do so in frames that follow each other closely.
**Kept.**

### 159. The story once more, as a visitor sees it
All fourteen stops at 927 wide (the owner's window), after the heads and the outline. Expected: a crowded place or two. One small thing: in "It isn't only about surgery" the name of the second room ran into the frame of the first. It stood in the middle of what is left to see of its room, but the words are wider than that. Now such a name moves over to the side where nothing is before it (`tells.at` in `wider.js` says how much there is and which side is free, `Words.jsx` does it).
- The rest holds: nobody is before the words, no line is lost, the footage has room.
- A story stop has no address of its own, so a photograph of the twelfth means walking there: two and a half minutes for two windows here. Look at a scene with `film-strip.mjs` first.
**Kept.**

### 158. The child has a line too
After 157: everybody had an outline but the child it is all about, a white shape on a white table. Expected: in the colour of its cap it is somebody, also small. So it is: on the table, in the cot, on an arm, in the recording.
- His own hands in the recording have none, on purpose: those are the eyes of whoever is looking, not somebody they look at.
- Looked at on the way from one place to the next (six ways, sixteen pictures): nobody's line stays behind or comes too early, and who passes by in the haze has a hazy one.
**Kept.**

### 157. The outline is on
The owner, 2026-12-24: "3.4 px but i want to asjust brightness, slightly brighter", and of the four rows: "2 for brightness". So `LINE` in `film/outline.js` is 3.4 px, saturation 0.42, lightness x0.82 of what they wear.
- Seen when it was on everywhere: the full halls had none. Those people are many in one mesh; now each of them has a line in their own colour (`crowded`), reckoned in the shader.
- A line shows what a shape is made of: heads of eighteen sides were polygons, and strings ended in arrows before a chair. The crowds are rounder now, and what lies on a head has its line at two depths: a cap hardly behind itself, a mask more.
**Kept.**

### 156. The outline, ready but not on
The width is the owner's to pick (155), so nothing is to be seen of it yet. Expected: that everything but the number can be done. `film/outline.js`: `LINE.wide`, 0 for now; put the picked width there and the whole film has it.
- Not a skin on every body, as in the stills, but laid round who is to be seen for as long as the drawing takes (`cel.js`). So the shadows, what fades and the loggers never meet it, and whoever a scene adds has it by themselves: also in the recording, through his own eyes, in the three rooms and in the corridor (there in the same haze as they are).
- Mask and head camera have a line of their own colour. What did not work at first: along the strings of the mask it came in patches. What lies on a head now has its line only where there is nothing behind it.
- Looked at at 2.4 in twenty-odd places. Time to draw: the same with and without, as far as can be measured here (without a graphics card).
**Kept**, off.

### 155. The outline in five widths (stills only)
The owner, 2026-12-24: "2, now stroke with comparison". Colour 2 (saturation 0.42, lightness x0.66) round every part, at 1, 1.6, 2.4, 3.4 and 4.8 px on a picture 620 high; up close and in three scenes.
- 1 is hardly more than the film's own thin line; 2.4 is the first that is a line at the size of a scene and still leaves the hands and the strings alone. From 3.4 the small parts (hands, strings) become mostly line, and there are gaps at the feet.

### 154. The outline colours, thick enough to compare (stills only)
The owner, 2026-12-24, of the sheets of round 151: "Outline colours are hard to compare atnsuch a thin stroke." Colour and thickness are two choices, so now one at a time: four characters, large, each side by side in four colours, the line 9 px instead of 1.6, the colour itself in a strip under it. A fourth step was added (greyer still, 0.13).
- Only visible like this: "calmer" (0.42) is still plainly blue round the doctor and the guide, and greyer still (0.13) turns muddy round the teal one. Claude's pick stays nearly grey (0.26).
- A thickness is only to be chosen once there is a colour.

### 153. What changed, large enough to see
Twelve pages looked at as a visitor sees them, after the heads. One fell short: in "What changed", Leiden, the three little scenes *are* the answer, and they were the smallest thing on the page. Expected: with smaller bodies there is room for a good deal more.
- The picture from 0.72 to 0.88 of the window (`captions.js`); same camera, same scene. (0.95 was refused by `travelling-check`: its top fell outside the window. The rule stays.) The faucet, the box of gloves and the time-out can be told apart now.
- What did not work at first: in a narrow window the picture gets smaller round its middle, so the groups went up into the words. A fourth number in `film` keeps what stands on its floor where it was.
- The line of the floor ran through the middle label; the three stand below it now.
**Kept.** Looked at in 1920, 1440, 1100 and 927 wide; the phone has its own framing and is as it was.

### 152. A logger for what they carry
Three things were found by chance that still hung where hands used to be (148, 150). Expected: that there were more, and that a logger finds them all at once. `scripts/travelling-hands.mjs`: what goes along with a hand without touching it (`floats`), and what is before a face that is turned to us (`covers`). There were four more:
- **"The family sees it", Leiden:** the tablet was before his chin for nineteen seconds. In his lap now, his hands on its sides.
- **"What changed", Leiden:** the box of gloves went to the very spot behind which the face was. Smaller, further to the dry side, and they stand beside it.
- **"Your team", Melbourne:** the form was still held out at the old height. Low enough to write on now.
- **"On the calendar":** the session floated beside his head while his hand was at his hip; also where he catches it.
- What did not work at first: it looked through the cameras of "What do you record?" as well, and took a place that slides in for something carried. Three things and more that go the same way are the place itself.
- What is meant stands in the file with its reason (`MEANT`): bent over the child, a screen one cannot see past, one room before the next.
**Kept.** Run it after anything that changes how people are built, or what they hold.

### 151. Outlines with less colour in them (stills only)
The owner, 2026-12-24, of the sheets of round 149: "The outlines are too saturated." They were: the colour was pushed up (x1.15, at least 0.42) on top of being darkened. Now one fixed saturation for everybody, the hue their own: calmer (0.42, lightness x0.66 to 0.70) and nearly grey (0.26, x0.68 to 0.72), for A (1.6 px, every part) and D (now 3.0 px, only round the outside). Claude's pick: A, nearly grey; it sits with the shadows of the film and still belongs to who it is round.
**Waits for the owner's pick.**

### 150. The clipboard hangs on his hand
Seen on the outline stills: at "Your team" and "The family" the clipboard was before the doctor's face nearly all the time. The same as in 148: his hand came down with the new build (`onBody`), the thing in it was still reckoned from the old height. So was the camera he offers, which floated over his hand. Expected: hung on the hand itself, both come right at once.
- They do. The clipboard is a little smaller, at his side, his hand on the sheet; when he ticks something off it lies flat before him, under his chin. In Vienna it stands lower with the mother too.
- **Round 148 searched for this and found nothing**, because it searched for `from_`; here it is written out with a sine and a cosine. Search for what is done, not for how it is called: everything that reads `.l` or `.r` of a pose and puts a thing there.
**Kept.**

### 149. The outlines once more, on the new build (stills only)
The owner, 2026-12-24: "show me stills with the fine outline on the new characters in plain view and in scenes", and then: all options. Nothing in the film has changed. Three sheets: the cast in a row (front, and turned round), three whole scenes, the same up close; each as it is now and A to E.
- On a small body the bold ones weigh more: the loose hands become rings at once, and E makes stickers of them. A still separates the pale ones from the wall.
- **Not covered by the experiment, to be made when one is picked:** the passers-by in the corridor (another way of drawing them: some get a line and some do not), the mask and the head camera (no line of their own), and with D and E gaps in the line at the feet.
- Seen on these stills: at "The family" the clipboard is before his face. Round 150.

### 148. What was still held at the old height
After round 147: all fourteen stops of the story on the page, at 927 and 1440 wide. Expected: a head against the words here and there. There was none; what there was:
- **A hand goes along with the new build, a thing in it does not**, when the scene puts that thing somewhere in the room and the hand follows (`from_` in recorded.js). So the tray and the log were carried before a face. Lower now, and a little further off. The other scenes were searched for the same: nothing found.
- **"Four units":** the one with the phone fell off the right-hand edge. Nearer, and the camera a little further back.
- To photograph a stop far along the story quickly: do not draw on the way there (the four `draw…` calls of WebGL2 do nothing till then). The colours are not to be trusted on such a photograph, what stands where is.

### 147. Heads 70% larger, on small bodies: for real
The owner, 2026-12-24, on the stills of round 145: "yeah 70% looks best. The reason it works is that you go all the way with it, anything less looks like you fumbled real proportions." And: "these new creatures will need their own proportioned furniture, but culturally they're the same thing so no need to reinvent everything."
- **One place says how they are built** (`BUILD`, kit.js): head × 1.7, body × 0.68, all of them × 0.82, so that they keep their places and paths. Caps, masks, strings and the camera on the brow go along.
- **The gestures did not have to be made again.** Where a hand goes is still written as on the old body; `onBody` puts it on this one (and never in a head), `asDrawn` is the way back for a hand that holds something in the room. Whoever squashes or stretches does so in the body: a head this large that goes along is an egg.
- **The furniture is the same, at their size:** tables, desks, stools, the bed, the cot, the counter and the trolley come to under a chin (a chin is at 0.48 now). The coffee machine stayed as large as it was.
- **Those drawn on the whiteboard** (marker.js) have the same build; so has the table they sit round.
- **The corridor** (first person): heads as large as these need more floor, and `travelling-corridors.mjs` stopped the build over three passers-by. The one with the walking frame, the janitor and the children keep closer together now; doors, ceiling and handrail are lower. The height of the eyes is as it was: the hands are placed for it.
- **The flow logger measured people as they used to be**, and found little. With the new outline (`PERSON`) it found 32 things over the three longest ways; what was plainly more than a graze has been moved: apart at the table and between the bars, off the wall in the corridor, further round the table with a copy.
- Still in its list: a few short ones of 0.1 to 0.3, not to be seen on the photographs, or gone in a tenth of a second.
- Looked at: every scene in stills, the questions on the page at 927 wide, the opening at 1440, 927 and 384.

### 146. "What changed": Philadelphia and Melbourne are at it
The last question, and in two of the four units the room stood empty for seconds at a time: the one with the sheet or the watering can comes, and goes. Expected: with somebody there all the time "not here yet" reads as "busy with it" instead of "nobody home".
- **Two before the recording** (`watchers`, changed.js): they ask, point, tell, nod; when the sheet is hung or the plant watered they look that way. From Philadelphia to Melbourne they are the same two, and stay. The words have not changed.
- **Found on the way, there before:** whoever left in the middle of it left the can or the sheet hanging in the air (`takes`); both walked out backwards; and the one with the can went through the table. They leave to the right now, with the table.
- **The pat on the screen** (`brings.js`, so at nearly every question): the hand dropped, shot up and dropped within a third of a second. It stays on it now, one pat, and down.
- **Learnt:** the log says *that* something meets, not that somebody walks backwards. What they hold gives it away in a photo: it trails behind.

### 145. Bigger heads (stills only)
The owner, 2026-12-24: "I want to experiment with bigger heads as Veerle herself drew a few webcomics for her Phd like 'Work Chronicles) but that may require retooling a lot of animations later on so first in screenshots". Nothing in the film has changed. Sent: 1 head +20%; 2 +40%; 3 +40% with a body of 0.8, so as tall as now; 4 +70% with a body of 0.68; 5 is 3 with outline A of round 144.
- **+20%** already reads as a comic and hardly anything has to move: pairs who stand close (the parents, the crew at the table) a hand's width apart, balloons and thought bubbles a little higher.
- **+40%**: at the table the heads touch and hide who is behind them. Everybody would have to stand further apart, so also the tables, the seats and the frames.
- **A shorter body** costs most: hands and all that is held (the clipboard goes into his chin), table, chairs and cot are at the height of now.
- **+70%**: hands disappear under the head, at the table there is nothing left to see of the work. Would be another film.
- **How:** in `person` (kit.js) scale the head, not `HEAD.r` (the strings of the cap are at fixed places); what sits on it (headset, mask, hair) comes along. Seats, the lecture hall and the passers have heads of their own: `seat.js`, `units.js`, `passers.js`, `wider-acts.js`, `plan.js`.
**Waits for the owner's pick,** together with 144.

### 144. An outline in their own colour (stills only)
The owner, 2026-12-24: "Giving the charcters a slightly stronger outline in their own themed colour would be an interesting experiment, you don't have to build it into the animation yet just show me a few screens of various outlines." So nothing in the film has changed. Six rows sent: as it is; A fine (1.6 px); B firm (2.8); C firm and lighter; D firm, only round the outside (3.4); E bold, the same (4.6). Pixels at a picture 620 high.
- Most is gained by who is pale: the parents and the fourth of the crew come off the wall. Whoever is blue or teal had an edge already.
- With a line round every part the loose hands become rings; round the outside only, a hand before a body stays quiet.
- **How:** every mesh of a `person` once more, inside out (`BackSide`), pushed outward along its normal in pixels, drawn after the rest without writing depth; its colour is the tone, deeper (lightness x0.62; C x0.86). Only round the outside: the same, pushed 0.75 back in depth. Near the floor it has to come forward instead, or the floor takes it; from B on there is still a small gap at the feet. The strings of a cap get thick: thinner there.
**Waits for the owner's pick.**

### 143. The child is there
All 46 pictures side by side: "The family" was "Your team" once more with other hair. Four people standing about a form, four times. And the one it is about was not there. Expected: that a cot gives the place a face of its own, and the parents something else to do than to be asked.
- **A cot on wheels stands before them** (`film/cot.js`), the child in it as on the recording beside it. They are with their child, bent over, a hand on it, and look up when something is asked of them; then back. In Philadelphia the twenty-eight days go by like that.
- It breathes, wriggles, and now and then a fist comes out.
- The calendar stood exactly on the way the recording takes when it goes on: found because this time I also left in the middle of the counting. Before that way the loose sheets fall through him; behind it nothing is in the way.
- **A thing at the edge of a scene moves the words.** In the strips all was well; on the page the text ran over his head and the cot. So a smaller picture, further to the left (`COT` in `captions.js`), and on a phone a frame per unit. A strip is not the page: look at both.
**Kept.**

### 142. What they put together goes along
At "What do you record?" Leiden adds the monitor to the picture; one step on it was bare hands again. Expected: that it reads as the same recording, and that the line is too small to see on a carried screen.
- **From there on it is in Leiden's recording**: a strip along its foot, written as it comes, at all seven questions after it. The room sees it, it goes into the drawer with it, and it is on the family's tablet. When it is on pause, the line stands still too.
- Thicker than on the large screen, and then it reads at a tenth of the window. It is the same drawing (`film/trace.js`), used by both.
- Only Leiden: it is their answer. To another unit it slides down out of the picture, and back up.
**Kept.**

### 141. The second minute
140 showed that the motion logger had only been run on Leiden, and it stops after half a minute. So: all 47 (each scene, each unit), and each from 28 to 88 seconds as well. Expected: footsteps, and perhaps one thing.
- **Three real leaps**, all after most visitors have gone on, and all in plain sight for who stays. *What changed, Leiden*: at thirty seconds the clock of the three little scenes went back six seconds, and a hand was suddenly half a person further. (Their own time simply goes on now.)
  *The whiteboard*: where the cartoon begins again another one of the class was suddenly the one who writes, pad and all. Now it is always the same one; the other two take turns asking. *The opening*: the eager one's hands came down from a jump in a single picture. Now a little after them.
- What is left on the list are footsteps (a hundredth high), and somebody in the corridors who is put elsewhere round the corner, out of sight.
- **How to run it on all of them**: `echo moment:0 … changed:3 | tr ' ' '\n' | xargs -P 4 -I{} node scripts/travelling-motion.mjs {} --from 28 --for 60`, about four minutes. After touching anything that goes on by itself, the second minute too.
**Kept.**

### 140. Never an empty screen
"What do you record?" from one unit to the next, which I had only photographed going in. Expected: fine, as nothing in it had been touched. It wasn't.
- **The big screen stood blank for two to four seconds** between two units. The old picture now stays up and slides out of focus, as the lens of the real footage does, and goes when we are inside the first camera of the next unit.
- **The monitor's line is drawn in all four**, not only at Leiden: it was a blurred enlargement of a little screen. In a narrow picture it is no higher or quicker than in a wide one.
- **A neighbour jumped** when the monitor's picture came (Philadelphia, Melbourne): the taking of turns began a second before the last one had its place. It was there for days; `travelling-motion.mjs` had only ever been run on `recorded:0`. Run it on all four units.
**Kept.**

### 139. The picture is put together
The owner on Leiden's "Every birth, hands only.": it "should be about assembling footage to enrich it, like by adding monitor data", and "that same scene to convey the point from Leiden in regards to privacy". Expected: less to say, more to see.
- **"We add the monitor."** Hands in the picture; under them the monitor's line, written as it comes, and it rises at the very moment the hand squeezes. That is the whole point, and it is seen. Then the room beside it, with a voice. It is what
  Leiden's own paper shows (Paper 1, figure 2).
- **Privacy in the same picture**: the room, where one can be recognised, goes out of focus and then goes; hands and monitor stay.
- The hands fell off the top of the wide strip at first: what is cut off is now cut off below.
- **The afterthought** ("in case people say 'wait a minute you're asking me to become a film director'") comes when both parts have been told, in place of the clip from the film, and says it is not Leiden's. It first ran into the route in a small window: a third shorter.
**Kept.**

### 138. Three opportunities, and one afterwards
The owner: "'Three opportunities to opt out' is probably better than 'we ask them three times'. But also … people have the right to opt out in hindsight as well." And: "the blue lead doctor should carry a clipboard".
- The words say so, and the scene too: after the third yes, while they are all watching, one takes it back. A nod, and it is gone.
- The clipboard was only there when something had to be signed. Now always, in his left hand, at "Your team" and "The family", in all units; the camera, the blind and pushing are for his right.
- In his window the header was too tight: "All four" lay over "Paraphrased from". Now at 927 wide too it is clear.
**Kept.**

### 137. Six remarks
- **The tube went through the table and the baby**, and my logger had not seen it. Rightly distrusted: it only measured whether somebody *walks* through something and whether the recording does; a thing that simply stands in another it never asked about, and the cable is
  bent in its shader, where it can't be measured at all. The tube now has a course of its own (`cable.js`): out of the monitor, an arc above everybody, down to the mask. And the logger has a kind `into`. What it found was looked at: walls that run on into walls behind
  the haze, a duster over a calendar, and grazes. (A thing bent in a shader it still can't see: draw those from points.)
- **The real footage "like when I mess up in Premiere"**: three things on top of each other, a fade in the clip itself, one in the page, and a blurred still of another moment under it. Now one: the lens, live, once in and once out, and the cut falls while it is sharp.
- **In the frame ahead of them are the corridors they really walk**, no longer somebody else's desk.
- **Once a visit** was once for ever: coming back it plays again.
- **"I don't understand why the screen mutes"**: neither did anyone. No veil, no rings; a pause sign, only when it stands still.
- **The lecture theatre builds itself out of the floor** ("like a Red Alert building"), and people walk in when it stands.
**Kept.**

### 136. Each into their own room
Philadelphia and Melbourne on one sheet, like Leiden and Vienna the round before. It showed something the loggers can't see, since nothing goes through anything: at "Who is in the room?" *every* unit first
filled Leiden's lecture theatre; and when all sat, the theatre sank into the floor and they moved house. (From when all units still sat on the same flat floor.)
- **They now walk into their own room at once** (`arrive` in `room.js` takes the unit's own places; who sits furthest in goes first). Vienna fills from both sides, all forty-one. In Philadelphia the three who lead it come last,
  one behind the other, up onto what they stand on. In Melbourne doctors come from the left and nurses from the right, and the second screen slides out from behind the first.
- It is calm two seconds sooner, too.
- Going from one unit to another it is as it was: there the change is the point.
**Kept.**

### 135. A real ward
The whole second half on one sheet: every real glimpse is in the story, the questions have none. Expected: one or two in Leiden's answers (the footage is Leiden's, so nowhere else).
- **Not in the questions.** Beside Leiden's answers there already is a real face from the session film, with what they said, word for word. A second one in the hall says the same twice, and that hall is full. Dropped before it was built.
- **At "Four units already do this"**, though (`ward`): a corridor with the word on its wall and one of them walking by, over the desk, once he has hung up the recording. The first real place, after faces and tables.
- First it hung at the very top, half behind the edge: a picture belongs near what it is about.
- Of the film's stills p109 (somebody making a point at the table) is the best one not used.
**Kept.**

### 134. Opened by its link
A link to an answer has to be as good as walking there. Expected: several faults, one of them known ("The family sees it", Leiden).
- **The known one was the logger's own.** The page opens a link as if they had just arrived; the logger let them set out from nowhere. `film-strip.mjs` and `travelling-flow.mjs` can now open it as the page does (`shown:0=`),
  and the logger has a fifth part, `here`: all 32 answers and the closing station, opened by their address.
- **One real fault in 66**: at the closing station he and his thought were not there for a second, and then all at once. He waited for a scene to let go of him, and there was none. (That station has no address yet, so nobody has seen this: `?q=yours` opens the beginning.)
  And whoever is there "at once" now is so in the very first picture, not in the second (`thinker.js`).
- The rest was meant: a dissolve, and the duster along the edge of the screen.
- `--all` was taken for the name of a scene.
**Kept.**

### 133. What the glasses really see
Going on with "start integrating these glimpses of real footage". Expected: two seconds in which the frame before his brow, that was empty, says "this is what it looks like, for real".
- **The real view through the real glasses** (`sees`), out of the toolbox's own clip of putting them on: up from the table, the room, and round to a colleague. It fills the frame that goes ahead of
  him, and drops out of focus as we go in through the lens; behind it are the drawn corridors. No patient is in view: the incubator is under its cover.
- Brighter than it was filmed: it was dark in there, and beside this film it read as a black hole. The one place where the colours are not as they were.
- Lines of the floor ran through it: a shot that is `solid` hides what is behind it.
- On a phone its right-hand side falls outside the picture for part of the hop, as the frame did.
- All cuts now come out of one script, `scripts/broll-cut.py`.
**Kept.**

### 132. More of the real thing, through a lens that finds its focus
The owner: "lets start integrating these glimpses of real footage into it"; on the one there was: it "is fading out too slowly, like we're remembering someone who has passed away"; "just shots of
slice of life impressions that serve as evidence that this isn't theoretical".
- **Four more**, each while the same is acted out: the camera runs, a selfie in the room itself (`onfilm`, p003); two before a screen, chin on the hand (`peer`, p034); writing the next session on the
  wall (`plan`, p013: "The woman drawing on the white board is scheduling a meeting"; it stood at `notes` first); round the table (`together`, p126). Two or three seconds each, once.
- **Tried: a print**, white edge, a little crooked, flicked in and out. Quick, but still a postcard. **Dropped** for the owner's own: "a fade + blur (baked) … a camera sliding in and out of focus rather
  than a fading postcard of better days". In 0.75 s from blur to sharp, with one small hunt as autofocus does; out in 0.5. The blur is baked (`scripts/broll-soft.sh`), 10 to 20 KB a shot.
- **The glasses are recut** (`scripts/broll-cut.py`): "slightly too awkward for the slick animation … though the awkward fumbling is also excellent bleed material for blurs and fades". From 7.6 to 2.7 s:
  they are picked up; the fumbling goes by in half a second, run together and out of focus; they are on, and the eyes come up, as the drawn camera goes on.
- Found on the way: a clip that ran ahead of the film on a slow machine jumped back; it waits now. And a photograph that is told "over" while the stage makes the scenes ready never shows.
- `film-strip.mjs` waits for photographs now. Not in a strip: a clip that moves.
- For the owner: the desk and the notes have none (there is no picture of someone alone at it).
**Kept.**

### 131. A logger that follows the whole visit
The owner: "How about you use animation loggers that check the flows so you don't just have to rely on storyboards and keyframes. Such loggers could track intersections."
- **`scripts/travelling-flow.mjs`** plays every way there is, forwards, back, and from unit to unit: 57,700 pictures, 68 minutes of film, on a desk and on a phone. It reports who or what goes through
  something solid, what is there or gone at once, and a recording that does not fill its screen. Proven first: with round 130's repair taken out, it found the owner's letterboxes by itself, on the phone and the tablet only.
- **Its first run named 161 things.** False alarms and things that are meant, and these, which are repaired:
  - Lifting the screen (`onfilm`): **the camera on his brow came out through the picture.** It goes round the front of his face now.
  - He walked through the office chair on his way to the plan, through the cabinet, through a calendar, and through the plant's table; the guard through the cake. They all go round.
  - Kept, Leiden: the recording left the cabinet through its back. It **stays in its drawer**; the one brought to the next place is another copy.
  - Going back: he vanished between the family and the staff (he walks along), the whole packet room vanished, the collage of cameras cut in, the operating table slid through the pale one, the cable was suddenly there.
  - The lecture hall's steps were gone at once; a calendar was, while still in the window; two screens passed at the same depth.
- **The rest is looked at and listed**, each with its reason and how large it was: larger than that, and it is reported again. Some of it is real but hard to see (an edge that brushes past somebody deep in the room, a few centimetres).
- **Learned.** Nearly all of it is on the way between two places, half of it on the way back: where no photograph was ever taken. And the logger found one I had made myself while repairing another.
- It cannot see: what goes behind something (it counts that as gone), how far a thread or a dissolve has come, and people in the hall's crowd.

### 130. The recording fills its screen
The owner: "The video screen has vertical letterboxes while its being carried around". On a phone and a tablet, an empty strip down the side of it.
- The first recording is filmed exactly as large as the window, for when we look through his eyes. Once it is a screen, a window that is
  higher than it is wide, or whose picture sits off its middle while the frame moves on, did not reach that screen's edge. It is filmed at least as large as the screen now (`aim` in `headcam.js`).
- **Learned.** The strips of the film are always photographed lying down; only the page on a phone stands up, and there I looked at the places, not at the way between them.

### 129. Somebody keeps it
All eight questions side by side, at rest. The emptiest by far: "How long do you keep it?", Leiden. After ten seconds there was a small cabinet, a label that pointed
at nothing, and a recording that had flown into its drawer by itself.
- One of the three who watch stays. They see the one with a face in it go, lift the other off its stand, carry it over and put it away. They turn to us, the drawer
  comes open against the back of their head, and so they lean on it. That is the picture that stays, and it says what the answer says: it is kept.
- What was deleted leaves an **empty screen** on its stand. That label now points at something: nothing on it.
- The cabinet is a sixth larger, so that its drawer is as high as the back of a head.
- It is **not told again** any more: before, all of it came back out of the drawer to be shown once more. Now it creeps open and is leant shut, or they step away
  to see whether it will stay by itself.
- **Learned.** A scene is judged by what is left of it. This one was made for its ten seconds of happening, and most of the reading is done after that.

### 128. The last four
The grazes in the story that 127 left. Each was somebody setting off a moment too early or in too straight a line.
- `desk`: he stepped forward while the screen was still before his face. Now a step back, he ducks, and up it goes, the way he heaves it at `together`.
- `rounds`: first out of the row, then along it. (**Dead end:** earlier still, and he runs into the other one: there is one line between the two.)
- `together`: the screen comes up round the back of his head. `units`: half a step further from the wall, for a wheelchair.
- Then the same check on the way back, which nobody had run since it knows the screen: through people again, in all four units. Nobody brings it
  there, so the stage has the rule now (`RETURNS`): it stays behind them until it has arrived. Looks good too: the rooms go by in front of it.
- Every step of the visit, there and back, is clean in `travelling-clips` now, but for one picture between `packet` and `together`, going back.
- **Learned.** "There and back" was in this log before it was checked. It was not true yet.

### 127. The recording goes through nobody
The check for people through people did not know the screen. Now it does (as far as it hangs lower than their heads), and it found the same thing at
six of the eight questions: half a second after you leave, the screen goes straight through whoever sits or stands on the right.
- One rule, one place: out of a room it goes round the back of them for a moment, and forward again (`clears`, `brings.js`). From the operating
  table it stays over their heads until it is past. Better than only correct: who was cut in half is now the one you see, before the screen.
- Coming to the first question it is pushed round the back of the crew, and up from there.
- "Can the family see it too?": from the one unit to the other the colleague walked through the turning screen, in half of the switches. Which way
  round and how fast was found by trying them all with the check (`ROUND`, `shown.js`), not by eye.
- **Learned.** What a check leaves out in a comment ("who carries it is under it") is where to look next.

### 126. Nobody walks backwards
Three walks through somebody were left (125), for who opens a link in the middle and goes back from there. The strips showed why: every journey is
made for going on, to the right. Made to the left the doctor walks backwards, with the screen after him, through whoever sits there.
- Going back is always the short way now, also to what was not seen yet (`comesBack`, Travelling.jsx). Looked at all eight and the story: after the
  short way the answer is still told from its beginning. The exception is the story's own beginning: whoever has not seen it gets it whole.
- "Can the family see it too?", Leiden: who hands them the copy was twice as far away as they were whenever the room came by, and the copy hung over
  them with two loose hands on it. It was measured in the world and put in the room, so what the room had moved was added twice. Measured in the room now.
- **Learned.** A clip was a sign of something larger: ask which way somebody faces before moving them aside.

### 125. The walk back
Nobody had looked at the eight questions from the last to the first. Going back, things of the corridor stood behind the words: a door and
two people through "We let them know". And whoever brought the recording walked off through the sources of "A month, or a little longer".
- The wall was kept bare (122) only to the left of where you arrive. Now it is bare on the side where the words stand, at either end of a
  corridor (`sideOf` in captions.js, `WORDS` in building.js).
- Two places that are near each other going there (the chapter on privacy) were a whole corridor apart going back. As near both ways now.
- Going back the words came with the arrival, all at once, for who "has heard it". But who opens a link in the middle and goes back from there
  has not, and there somebody still brings the recording. Now the words go by what the film goes by: has it been told here?
- Where words stand at both ends there was no room left for anybody in between, a deserted corridor. It is 3 longer (`MORE`). **Dead end:** 8 and 5
  longer; the screen then sets off so fast that people go through each other. Who brings it now walks deeper (`lane`), behind who still sits there.
- Still there, and older: going back from a link in the middle, whoever brings it walks through somebody in `family`, `staff` and `recorded` (for
  a tenth of a second). `travelling-clips` was only ever run forwards.
- **Learned.** A rule about the corridor has two ends and two directions. Check a new one backwards too.

### 124. As narrow as a phone, with a mouse
The same look at 384 wide. A phone was fine (letters of 10 to 26 px, nothing over anything). But a window just as narrow *without* a finger, a
preview in a sidebar for one, got the small letters: 6 px, and in "Who is in the room?" the source ran over "All four".
- Under 480 px wide it now has the phone's letters and edges (`.pocket`), and keeps the sign to the next one, larger: with a mouse there is no swipe (`.touch`).
- "Swipe up to walk on ↑", and after that every button on the phone pointed down. Under a finger they all point up now.
- In a browser without 3D "an open place" lay over the unit's name: it said what the headline under it says. Gone; the headline is a little smaller.
- **Learned.** Photographs of "the phone" were made with a mouse, so they showed something else than a phone. The sweep now has both (`narrow`), in the
  answers and the story. And the parts `beside` and `walk` had not been run for some rounds: that is how the last one stayed, and `walk` still
  wanted a double swipe to be two steps, while with the film the same step again lands at once. All five parts, every round that touches the page.

### 123. The words come where the one who brought it went off
The same look as 122, now for Vienna, Philadelphia and Melbourne: 24 answers on the page itself. The walls are clear. But on the left-hand
answers whoever had pushed the screen into place walked off right through the headline that had just come up, two seconds long at `kept` and `shown`.
- They let go sooner and walk off briskly (`LETS`, `GOES` in brings.js), and the words wait until they are nearly out (`after` in captions.js).
  To the right, and on a phone, nothing is in the way, so nothing waits.
- Philadelphia's label at the 28 days stood where the calendar's leaves come flying: moved aside.
- **Learned.** Going off to the right, or behind the screen, crosses everybody who is just coming in. Timing was the lighter hand.

### 122. The wall is for the words, and a slow machine sees the whole recording
Looked at every station on the page itself, with its words and buttons, because a strip shows neither the words nor what is beside the frame.
- **Something standing behind the words.** At `beside` and `offer` a bed, a window and two passers; at the desk, the first look and the room a
  sliver of a door or a window. Now nothing hangs or walks there where you arrive (`WORDS` in building.js), and at `beside` the passers are
  behind the four instead. The corridor before it is as busy as it was.
- **And a real fault: recordings that were partly black**, on five of the eight questions, a third of the screen and more. A machine that
  cannot keep up lets go of its shadows and lines (Film.jsx); from then on `cel.js` went on cutting the recording to where the film stood
  *before*, and what lay outside that was never drawn. So it was there for whoever has a slow computer or phone, after a minute or so.
- **Learned.** Every check was over before a page gets that far. `scripts/travelling-slow.mjs` waits until it does, and then walks the
  questions looking for black.

### 121. The last picture turns to you
Expected: at `yours` everything had happened after 12 seconds, and then four people stood there with a thought. The words ask
"What else is still only in there?", and nobody in the picture was asking.
- The pale one, who once gave the doctor the camera (`offer`), comes up to the front, gets a camera from behind their back and holds it out
  to whoever is watching. The others look round at you too. They hold it out once more, and again; nobody takes it, so they go back with it, and
  try again some other time (improvised, about once a minute).
- And behind the headline there stood a corridor window, in a wide window even a bed (`last` in building.js): seen only on the page itself, not in a strip.
- **Learned.** With the lens before the chin it was somebody taking your picture. Low, far out, lying on two hands: then it is given.

### 120. Vienna's empty calendar is dusted
Expected: whoever looked at a calendar with nothing on it only told you that something is missing. Somebody who looks after it all
the same says "Now look after it", and is funnier.
- They come with a long feather duster and do its top, twice. The dust gets into their nose, and up goes the leaf: nothing under it either.
  Another time they lift it, and dust there too. Then they pat it flat, look round at us, do the recording's edge, and go.
- Kept. The duster first hung before the very leaf that blew up; now they hold it away, low, to the right.
- **Learned.** White on white does not lift: what is under a leaf needs its shade (`calendar.js`).

### 119. A mask, and lines that come first
Two remarks of the owner, on 118.
- *"You solved the problem by spacing them far enough apart that they wouldn't intersect. That's lame … masking magic. If
  anything increase the hover scale."* The one at the front is 1.7 times as large as the others now (it was 1.15) and lies over half
  of its neighbour. The film is drawn in one pass with one depth, so a mask is cheap: before a room is drawn, a solid
  of its size says "nothing here yet". The one that was open shrinks first, so nobody jumps before anybody.
- *The funnel drags behind the screen.* The picture took the screen in 1.2 s, and only then did its camera light up; and
  between two turns none was lit at all. Now the camera lights up 0.3 s ahead, and stays lit as long as its picture is the largest.
- **Learned.** "They intersect" was a remark about what hides what, not about how close they stand. Taking
  the closeness away took the fun away too. And cause goes before effect: first the camera, then what it sees.

### 118. Stations, and a hall as you find it
Four remarks of the owner, on 117.
- *"Still clipping and intersecting"* (the three rooms). Two causes. The rooms slid apart when one opened, and so into
  each other; and the walls of 116 had square corners in a round frame. Each is one shell now, and only comes
  forward. They got dark at once: with these shadows whatever receives one also gives one.
- *"The overview camera earns its role better if the assistants are walking around … the bridge of a navy vessel."* They
  stood in a ring round the bed, so there was nothing to oversee. Everybody has a post now, and one errand
  at a time goes on. The camera hangs higher and more to the front, and we stay in it twice as long: long enough to see somebody go.
- *"More realistic if the filled seats are scattered."* Thirty seats, seventeen people.
- *"'We ask them three times' rather than the proverbial you … as paraphrased quotes."* All answers. That undoes "spoken to
  you" of 117: the lines that lead in still are, the answers are the unit talking. The panel says "Paraphrased from".
- **Found on the way.** Whoever pushes the screen to the first look came in at the depth where the crew now has its posts, and
  went through two of them. They come round the front (`lane` in `brings.js`).
- **Learned.** An overview only says something when what it looks at is spread out.

### 117. The second half gets a plot
The owner: the privacy part is "a lot of slides and … narratively hard to follow", "it's one chapter …
they should feel all nearby", and the whole second half "slows to a crawl with lots of
formalities. Like Lawrence of Arabia … Find the narrative, the plot in it."
- **What was wrong.** Eight questions in a row are a form, not a story: each began anew, each a corridor away, each
  answered in a stub ("Waived."). And round the answers stood bookkeeping: "Both rest on Paper 4", "Nobody has said".
- **The plot.** You are not the only one in it. Your team, the family, looking after it, and
  then the parents see their own child's birth. Order: staff, family, kept, shown (was family, staff, shown, kept). It ends on people.
- **One line leads into each** (`lead`). Read by themselves the eight tell it.
- **Whole sentences, spoken to you.** The facts are the pages' as before; each was held against its source again.
- **One hall** instead of three corridors; the same two parents in it; on the route the four stand together on a strip.
- **"Like a riddle or an accusation":** "Nobody has said" is gone everywhere, with the cross-references beside "Next". Without an
  answer it now says "Their answer isn't here yet", who has told theirs, and somebody waters a plant.
- **The ending** answers the first sentence: "Now it's in more heads than yours. What else is still only in there?" The
  picture already showed that (one thought, over four heads); only the words did not know.
- **Learned.** Fewer steps was not needed; less distance was. And where a caption is hard to follow, look first at
  whether anything leads into it.

### 116. One thing at a time
Eight remarks of the owner, in one afternoon; most of them say the same.
- *"He clips through the jira board on his way to the meeting."* He now walks in
  front of it. The clip check only knew people; boards and the recording over
  somebody's head are walls in it now, and it found a second one at once: the
  teaching board rolled in through the three stages. It comes later.
- *"The packing up takes too long … it's like they're stowing it … fun as an idle
  animation."* Screen down, ribbon, done, in 3.4 s. The case that will not shut
  is something they do later, with a copy.
- *"The three stages … should mask each other."* They have walls and ceilings.
- *"… two entirely different questions", "the multiple screens don't convey any
  message at all … use different devices."* One thought ("Four units already do
  this. Each in its own way."), and a tablet, a desk, a hall and a phone.
- *"The collage shot is the right idea but too convoluted."* Hanging screen, nearly
  twice as large, its top behind the bar; one funnel at a time; no arms or posts;
  the monitor in it; and then a split screen that goes on. What did it: a window
  that moves over a wall of pictures. Swapping them by hand had them cross.
- *"Doctors and nurses together should be in a lecture theatre."* First seen from
  behind it was a white podium; from the side the corridor came into view. What
  works is that the steps go on past us: we sit in it.
- Found on the way: re-posing the room for a late picture made the cameras
  visible again, and three pictures were the inside of a lens.
- For the owner: Leiden's and Vienna's answers do not name the monitor; it is in
  their collage now because you asked for it, the words are as they were.

### 115. Doing it first, the formalities after; and a crew that looks up
The owner, twice. **"Privacy before recording techniques is a bit awkward in the narrative
order."** The story ended on "Who may see it? How long is it kept?" and only then came "What do
you record?", with four questions about permission and keeping straight after it. Now: what you
record, who sees it first, who is in the room; then family, staff, seeing it, keeping it; then
what changed. `units` leads into it with "Where does the camera go? Who sees it first?". Nothing
in the answers themselves changed, and the addresses are the same.
- Three passages are new (recorded → firstlook, room → family, kept → changed). They needed nothing: whatever is at the next place already stands there.
- **"Eerie when they're all standing facing away. Like the blair witch project, and there's too many."**
  Eight became five: two towards him, two sideways at a machine, one with their back to him. And they look up when he comes in
  (`greets`), one after another, and go on. A back that turns round for a moment is a colleague.
- Found on the way: `wider` had never been built ahead. It writes down where its three stand (`tells`), and `prepare` gave it
  nothing to write on: an error nobody saw, and a hitch when you got there. `travelling-leaves` now builds every scene ahead as well.

### 114. A button that stops it
The film goes on by itself beside something to read, so it has to be stoppable (WCAG
2.2.2), and there was no way to. Expected: a switch between "film" and the one
picture per scene there already was for who asks their device for less motion. But then
the picture jumps the moment you stop it, and that is not what stopping is.
- Now: what you look at stays exactly as it is (`arrived` in `stage.js`). Stopped on
  the way: you are there. Where you go meanwhile is one picture, words at once.
  And it goes on from the picture that is there: `still` gives the second it is of, and
  the film's clock is put there.
- Top right, on the story and in the panel alike. Who has asked their device for
  less motion starts still, and can now let it move.
- `lib/stillness.js` is the Studio branch's own file, not a letter changed, so the two come
  together without a fight. Not there for a device that spares data or has little memory: that has pictures anyway.

### 113. On the whiteboard: in front of the table, whole
The owner, of the drawn audience: "You solved the intersecting table problem by cutting
off their lower haves, but my point is that the table should be in front of them, so
they simply obscure the table". Right: they look at the screen, so they are on our
side of the table. Whole now, a little nearer, and the table goes on behind them. As
one draws that: first the people, then the table, which leaves out where they
are. Nothing is clipped any more (`behind` is gone), and the question marks are clear of the screen.
The lesson: a line through somebody was a question of who is in front, not of what to cut off.

### 112. What do you record? In through every lens, and out of the screen
The owner, of 110: "This slide is also very abstract. I don't understand it";
"show the FoV lines like you did with the first person transition, only now the
FOV's from multiple points merge together into a single collage"; "Feel free to build an
entirely new scene". So a new one: one room, real cameras, and what they
see is really what they see (`record` puts the film's own camera there and looks, one small picture
a frame).
First try: the pictures let go of their lines and flew up to the screen while we stood and
watched. Clear at last, but the owner: "Not quite yet, the sight line funnels should
move in and out of it like the first person transition … it should use more first person
transitions and not just as a secondary screen". So now we go in: along the lines,
through the lens, the window is what it sees; and drawing back that was a picture on the
screen. The screen is where you come out, not where you look.
- What made it work: the picture we are in is recorded as large as the window and hangs, on the
  way out, at its own place on the screen, at first far past its edges. So nothing has to
  jump: `whole` in `recorded.js`.
- Dead ends. Straight through the back of the camera: a blue disc and four bars
  before our eyes; it makes way now, and we come from just over it. The glasses on somebody who only
  watches: a neighbour's cap. On who does the work: your own hand. White hands on a white child
  were blobs: they have gloves on. Melbourne's post stood before everybody else's lens: it is pushed in
  until it is needed.
- Who goes on in the middle of it comes out of it first, then the cameras move.
- On a phone (upright) it is one picture as large as the window, plus the room only while we are in it: about
  what the corridors cost.
- The owner, while it was being made: "Vary the distance for some of the cameras. A few of the
  cameras are meant to be wide-angled room shots purely to show coordination of the
  entire crew". So a room camera high in the corner, with everybody in it (Leiden, Vienna,
  Philadelphia), and Leiden's two fixed ones much closer: "hands only" is now
  what you see. A recording leaves out the other cameras and their arms: one hung right through the wide one.
- And of the glasses in Vienna: "These large gyroscope things read poorly, especially because they
  don't seem to appear in the scene". It was a line, rolled up: three rings, held up
  right before the glasses, and so as large as the window. Now a thing goes to
  the child instead of to the eyes, as large as on the trolley, turned to who holds it and to
  the room; and what you know at once comes first (a drip bag, a syringe).
- Found by leaving halfway: in Vienna the film stopped with an error (a picture came out before
  its turn and had no place on the screen). Its place is counted now. Left at seven
  moments in each unit: it holds.
- The motion logger no longer looks at the room while a recording is all there is to see.

### 111. Somebody says yes, and somebody says no (2026-12-23)

**Why:** in `shown`, Leiden, a green line came out of a parent's mouth and wound round the screen. In the other three a screen turned towards the parents or away from
them, by itself. **Expected:** one person standing with the recording can do all four answers.
**Built:** one of the unit's staff. Leiden: hands the copy over his head into his lap, walks round to the screen, listens, writes it down, and sticks the note on the
edge (four of them in the first minute, and they stay). Vienna: tells, a hand on the screen's edge. Philadelphia and Melbourne: a parent asks, they shake their head.
**Kept.** **Learned:** a "no" without anybody who says it is a riddle. That was so with the gates too (103).

### 110. The hands belong to somebody (2026-12-23)

**Why:** `recorded` is the first question one comes to, and over the bed hung two loose forearms and a loop in the air; from above there were six more. In Leiden the
words said "hands only" while the frames showed two faces. **Expected:** the people who stand there can do the work, with their own hands, and then the frame says it by itself.
**Built:** one gives breaths with a mask and its balloon (in time with the child's own breath), one holds the child; from above four do. Leiden's two frames are hung
for where we stand, so hands and child are in them and faces are not, until they open wide. Voices are balloons (109). When the camera gives up in Melbourne they all
look at it, and go on giving breaths.
**Kept.** **Learned:** look at the oldest scenes with the newest eyes: this one was made when the hands were still the hero. And read the answer next to the picture.

### 109. A year is a year, and who speaks has a balloon (2026-12-23)

**Why:** the last symbols among the eight questions (103, 105, 106). At `room`, Philadelphia's "six times a year" was six dots under the screen and six rings
through the room; who said something, there and at `firstlook`, threw a line at somebody else. **Expected:** the calendar (105) and a balloon (103) already say both.
**Built:** twelve leaves, every other one marked, and on those the room nods along. One balloon with three dots for anybody who says something (`chat`); the
line (`word` in `seat.js`) is gone.
**Kept.** **Learned:** with the line one looked at the line. With the balloon one looks for who it belongs to, and then at who looks up.
(The `desk` sweep gave three faults at `recorded`, Leiden, in the low window while two other browser runs were going, and none in a full run by itself. Not
looked into further: if it comes back, the words there stand close to the panel.)

### 108. Behind the table, on the whiteboard (2026-12-23)

**The owner:** "The background line intersects the drawn audience on the whiteboard." It was the table: drawn last, straight through five bodies.
**Built:** as far as its edge is drawn, nothing of who sits there goes on below it (`behind` in `marker.js`). And the last one puts up the other hand: this one went off the board.

### 107. Haze behind (2026-12-23)

**The owner:** "Background elements (except the window) should have some fog/haze to make them compete less. Doesn't need in the first person corridor."
**Built:** `haze.js`, on what belongs to the building only (walls, doors, numbers, who passes by, their shadows), more of it the further back. Not over the whole
picture: whoever a scene is about walks to the back too (the coffee machine, the window), and has to stay clear. No haze on the windows, nor through his own eyes.
**Learned:** the colour was only half of it. The drawn line round a passer-by was as sharp as ever, and that is what the eye goes to; now the line fades along
with whatever it belongs to (what is solid says so by being a hair less than solid, `TELLS`).

### 106. What changed is what they do (2026-12-23)

**Why:** the last of "very cerebral" (103, 105): a thread out of the recording, shapes over heads that became one, boxes closing round things, five arcs
between two screens, and a thread lying on the floor for "not said". **Expected:** each of the six changes in the answers is something somebody does; then show that.
**Built:** `changed.js` anew. Leiden: the box of gloves is carried away from the water; a word is said, two hold up two things, and the next time the same one; one says
stop and all hands halt; somebody with the camera on has a look at each. Vienna: three things from Leiden's trolley, tried on the table, to their own. Not said: a board
with pins and no notes, and somebody looks behind it; a box, held upside down and shaken.
**Kept.** **Learned:** "it stays changed" was impossible with the old picture (it had to be told again and again); with people it is only natural, and what is left to do is
living with it. The hand that still pats where the gloves were came along from the old one.

### 105. Time is a calendar (2026-12-23)

**Why:** "These gates are very cerebral" (103) holds elsewhere too. All units of `kept`, `firstlook`, `room` and `changed` on one sheet: `kept` was the worst, with
an empty dial, two rings of 28 and 45 beads, and seven rings on the floor. Nobody counts beads. **Expected:** that one thing everybody knows says all three.
**Built:** `calendar.js`: a leaf is torn off, comes down, and lies there. Philadelphia has two, to 28 and to 45, and a yes from the parents begins one again.
Vienna's is empty, and so is what is under the leaf. Melbourne's counts years; whoever stands guard gets a candle more on the cake every year.
`family` uses the same one for its twenty-eight days.
**Kept.** It reads in one look, without the words. **Left as it was:** `changed` (Leiden's three shapes over three heads for a word, Vienna's threads between two
recordings) is the next one like it.

### 104. Somebody pushes it (2026-12-23)

**Expected:** that a screen on wheels needs somebody, in every question and not only where he goes to ask something. **Built:** `brings.js`. In `shown`, `kept`,
`firstlook`, `room` and `changed` the doctor pushes it from the left, his weight in it. If he was at it already he walks round the back of it, else he
comes running after it. Then one pat, and he goes: the place is for whoever came to see it.
**Found on the way,** and it was mine, from 103: when you left `family` or `staff` the blind and the three plates stayed hanging in the air while the
screen rolled out from under them. They belong to the screen now, as its foot does (`blind.js`), go along and are rolled away.
**Kept.**

### 103. No more gates; and a crew that cannot see it (2026-12-23)

The owner, with a picture of `staff`: "These gates are very cerebral btw. I don't like it." Right: a gate stands for a rule, and nobody ever saw one.
**Now it is people who ask, and people who answer** (`scenes/asks.js`, used by `family` and `staff`; `gate.js` is gone). The doctor walks ahead
of the rolling recording to who stands there. A question mark; a tick or a cross; a blind over the screen, with his hand on it; a sheet that
is read, or signed. Each unit is its own little scene (DIRECTION.md, "family and staff").
- Philadelphia's twenty-eight days are a tear-off calendar. Melbourne's two others who want it come and ask, and a yes is a small copy to take along.
- The three times of Leiden's staff stay in the picture as three plates over the screen, under their labels.

**And the operating room** (the owner, the same day: "all his assistants are facing him, but part of the point is that the assistants are standing
behind him or facing away from him […] I just need more crew that couldn't possibly see what he's doing in that room"). It was five people looking on:
exactly what the story says there is not. Now eight: one across the table still faces us, one who is here to learn tries to look past that back, and
six have their backs to him, at a monitor, the breathing machine and three benches. (headcam.js, `CREW`; so in every recording.)
Checked: build, tale 40, phone 32, questions 64, left halfway 516 times, both ways: nobody through anybody.
**What it taught:** a prop nobody has at work has to be explained. If people can do it, let them do it.

### 102. The recording has a foot (2026-12-23)

In the questions the screen floated (nothing floats alone, 101). It stands on a pole with five wheels now, in all eight (`stand.js`), and rolls along.
The shaking of 101 in `units` was the logger: it mixed four recordings that take turns in being drawn. It tells them apart now; nothing shakes.

### 101. The last slides, made properly (2026-12-23)

The owner: "The final parts are messy, and I mean buggy, incomplete, shoddy, narratively they're fine." Looked at frame by frame, and it was so:
whoever was left shrank to a doll in full view; a box and a screen flew down the corridor by themselves; rooms popped out of a box and slid
over one another; a screen came up out of the floor through the class; a table and three people grew out of the floor.

- **Everywhere:** a room that is left stays as it is until it is out of the window (`inSight`, stage.js). It was one line, for all of them.
  And a scene can come without the hero (`alone`): then that stays in the room it was in.
- `packet`: the world comes down, the cabinet rolls in, the other group walks in. The stools have a leg you can see.
- `wider`: they toss the box, he catches it over his head, carries it, puts it down and goes to fetch the whiteboard. The three rooms stand there
  when he comes, side by side on a low step, and none hides another.
- `units`: he goes behind the whiteboard, comes out with the recording over his head, and hangs it on the one foot that is still bare. All four stand on
  a foot, and people are as large as everywhere else.
- `yours`: he walks on, and the pale one runs past him with the phone. The table and the others stand there.
- Going back, whoever is in both rooms no longer dashes from the one to the other (`MEETS`, thinker.js).

**The three rooms can be looked into** (the owner: "gives the user no way to browse the other roles … maybe the initial scroll should give 'one last
chance' where the three 'nudge' but don't yet fully reveal and then it's the next slide"). Point at one, tap it or tab to it: it opens, and its piece runs
while you look. The first step on makes the three nudge, once in a visit, and the next one walks on; not if you have seen all three. The
button "On" always goes on.
Checked: build, tale 40, phone 32, questions 64, left halfway 516 times, back: nobody through anybody. On the way there two brushes are left, one sample
each: the two in the third room of `wider` as it goes out of the window, and a cleaner behind the one with the screen in `units` (.15, at the back wall).
The motion logger says the picture in the recording shakes 29/s in `units`; it said so before this round too. Not found out whether that is the logger
(four recordings take turns in being drawn) or real.
**What it taught:** I had looked at these scenes one by one, on their place, and there they were fine. What was wrong was all in between. So: strips begin a second before leaving.

### 100. Back to the table, all four (2026-12-23)

**Expected:** a crew that is gone a moment too early when you turn back. **Found:** since 96 he and the whole team were gone for two seconds
on every way back from the time-out, and then stood at the table at once: the table went on believing that they were still elsewhere.
**Now** they turn round and walk back, as they came: he in the middle, two behind, the pale one ahead, who cannot wait. The masks go on
on the way, and what they had over their heads goes. It is the table's own team from the first step (`leaves` in company.js gives how they stood).
**What it taught:** a handover has two directions. I had looked at going back when I opened the film on the second page, and there
it is right; it only goes wrong for who came from the first, which is everybody. Strips of going back begin at the place before.

### 99. Turning back halfway (2026-12-23)

**Expected:** a few scenes that leap when they are left on their way. **Found:** worse. Turning back while they walk to the time-out
(96) stopped the film, in the preview as well; and a screen in `units` that had not been recorded yet came up black.
**Now** a scene that is being left gets all that it gets while it is on (stage.js), and what was never recorded is not shown.
`scripts/travelling-leaves.mjs` enters every scene from both sides and leaves it both ways, at six moments: 516 times, in forty seconds.
On the code of 98 it finds the fault seven times.
**What it taught:** the same mistake twice in one day is a missing check, not bad luck. And: scrolling on during a journey
never cuts it short on the page (it only goes faster), so only turning back does; the leap of 98 was rarer than it looked.

### 98. The board has wheels (2026-12-23)

**Seen:** on the way to the whiteboard everything came up out of the floor, the one who teaches inside the room that was just leaving
(the one frame of 96). And the board stood waiting, on four wheels.
**Now** they push it there. They cannot see past it, and look round the side; the pale one walks before it, backwards. It stops later than they do,
and the pale one gets it. The class hurries after them and sits down. The journey went from 2.6 to 5 seconds, for there is something to see.
**What it taught:** what has to be there on arrival can as well come along. That is a journey, and it is gone as a problem.
And who scrolls on while they are still on their way saw the board leap to where it was going: a scene that is left on its way now knows
how far it still had to go (`short` in stage.js), and stays behind there. Only `teach` uses it yet.

### 97. All hands in (2026-12-23)

**Expected:** the time-out is over in two seconds, and then the page goes on for as long as somebody reads. A team
comes together more than once; and after telling it has failed, it is what he would do.
**Now** it is one of the things they do afterwards (`huddles` in beside.js), and it comes second: a shrug, and then he calls
them. Hands in, one, two, and up. What each has over their head is gone as long as they stand together, and back once they are apart.
**What it taught:** a hand here is a white ball, so where it is decides what it is. In a pile before his face it was a tongue, in a
pile on his chest the buttons of a coat. Against each other, each from their own side, they are four hands. And hands that go up
or down go round the face, not across it.

### 96. A time-out (2026-12-23, the owner)

**The owner**, of the second page: it "should feel like a time out. The operation succeeded but not as smooth as he
hoped so he's more like a team coach taking a T break and huddle. Which means his current journey is too far […]
But then we do miss that he's passing other hospital shenanigans which is fun. Also his crew should be right behind
him (but they have inertia, he leads)".
**What was there:** thirty metres on his own in three seconds, and three others who came up out of the floor.
**Now** half as far, and at walking pace. The mask off, the air out of him, a wave; they look at each other, set off
one after another, trail, hurry, and close in. Heads together, his hands on two shoulders, and the last one, for
whom there is no room, jumps to see over it. One step back, and the piece that was there begins.
**How:** the three at the table are the three of the company from now on (`lends` in company.js), so nobody
appears or disappears. The third is grey-blue for that, as at the table; that leaves one in his blue. Behind him means later, not
further: each is where he was so many tenths of a second ago (`trails`), and that gives the bunching up when he stops for nothing.
**The shenanigans** came closer instead of going: on a short stretch they are at both ends of the wall as well, and somebody
shuffles by behind the huddle (`near` in building.js). Not a bed there, and not a doctor in his blue: both were tried by accident, and both were in the way.
**And a mistake of 95, found here:** leaving `wider` with motion on stopped the film (a scene that is being left got no
`tells` to write to). It was in the preview for a few hours. No check had seen it: the sweeps open every place
fresh, and the preview walk had motion off. Now a scene that is left gets them too, and the walk really travels (it finds the fault in the old file).
**Small, and still there:** from `wider` to `teach`, one frame in which who comes up stands in the room that is going (gone, 98); and
from `shown` to `staff` two people pass through each other, far off in the corner.
**Next (done, 97):** the huddle once more as one of the things they do afterwards, with all hands in.

### 95. Who shows something comes to the front (2026-12-23)

**Expected:** with a camera that stands still, what is small stays small; and in `wider` the three rooms that
carry the most (it isn't only about surgery) were. Larger all three does not fit: together they are as wide as the picture.
**Now** the one that is on comes to the front, a good third larger, and goes back before the next one comes;
afterwards too, whenever something happens in one. Its words go along (`tells.at`), and of the three the one that is on stands out.
**What it taught:** in front means before the others, not only larger: the middle one went right through its neighbours'
frames. And a room has to stay until its joke is over: at the old changeovers the stool sank and the ball
rolled off on the way back. So the next begins at 14 and 26 s, and not at 10 and 21.
**Found on the way:** the preview broke at the round table, since the pictures of real sessions came into the
story (2026-12-22): only the questions' were packed. Now all are, and `scripts/travelling-preview-walk.mjs` walks the whole
story in the packed file. The site itself never had it.

### 94. Already framed when you walk in (2026-12-23)

**Expected:** four question rooms (`firstlook`, `changed`, `room`, `shown`) still went to their picture after the door, in
`room` by some seven units; and that they could do without, as the walk there is a movement already.
**Now** they have their own picture from the door on, and `recorded` steps out of those eyes straight to where
it stays, not by way of a wide one. Measured: 0 movements in the four, and one step back in `recorded`
(besides the cut into the eyes, which is hidden).
**What it taught:** the glide into a picture was made when every scene still opened on the same empty one
(`CAMERA_HOME`). With a building to walk through it was a second arrival. Of the 22 scenes only `onfilm`,
`recorded` (out of someone's eyes) and `plan` (out of the office) now move the camera in a room.

### 93. In a room, it stands still (2026-12-23, the owner)

**The owner:** "The camera should also remain fixed during the scheduler frame. There's multiple moments
where it's appropriate to fix the camera, like when they're in a room". And: "on site load the characters
already are into their appearance animation. It's better to delay that until the page has comfortably loaded".
**What was there:** it stood still once a scene was told, and until then went along. Telling it to hold
while inside was not enough: still 102 movements in the first 45 seconds of 22 scenes, 16 in `changed` alone.
**Now** one picture per room (`ROOMS`). Of the 22, 15 do not move at all; the other seven go to their picture in one
movement, `recorded` in three (it begins in someone's eyes). Desk, notes and peer are one picture, and so are the round table and
the parcel. The hop to a next slide in the same room is gone too: only a next room gets one.
**The surprise:** nothing had to be made bigger for it. What the camera went to look at could be seen all along.
**The opening** was heavy as well as early: everything was made at the moment it appeared. Now the words, then
the empty room, then all that is heavy while nothing moves, then they come. A first try waited for
even pictures and was fooled: the page only counts what it has asked for, so now it asks the graphics card itself.
**Not seen:** how long it is on a real graphics card. Without one, here, about 7 seconds after the empty room.

### 92. Given, not read (2026-12-23, the owner)

**The owner**, of "If only they could read your mind. They can't. Not yet.": "It conveys the point but it
also has a creepy interpretation". It did: something is taken from you, and "not yet" is a threat.
**Now** "If only you could just hand it over. Put into words, it blurs." The wish is the same, but it is
the doctor's to give; and it says what the picture shows since 2026-12-22, a thought thrown over that
loses focus on the way. "The next best thing is simple" still answers it.
**Not taken:** "You try to explain it. It was so much clearer in your head.": funnier, but two stations on
the answer is "Explain what you do".

### 91. Nobody through anybody (2026-12-23)

**Expected:** one spot, the doctor setting off in `rounds`; and that is why it was measured first.
**What was there:** some seventy, in nearly every corridor: a bed through grandmother, a wheelchair
through a visitor, up to a metre deep, for half a second each. The strips had never told: you look at
the one with the screen. The doctor's own spot turned out to be fine.
**Made:** `scripts/travelling-clips.mjs`: the floor that everybody takes (a bed is long, a person is
round), and who shares it with whom. Between two places there are 12.8 m, with seven people each going to
and fro over 6 m: that could not go well. Now each gets a piece of floor that no one else reaches, the
largest first (`along` in `building.js`, `takes` in `passers.js`); who stands about stands by the wall.
**Also seen:** a bed turned right round every four seconds, at the end of its stretch. What is long
now goes one way, and has arrived.
**And three of the doctor's own:** past the one at the table (`together`), and on the way back to
`moment` through the pale one, twice. They go round.
It is still busy, and easier to read: people instead of a knot.

### 90. Coffee for two (2026-12-23, the owner)

**The owner**, of `peer`: "the newcomer also craves a cup of coffee and blue being a great host makes
it for the newcomer so they can both enjoy the coffee. The coffee then, once made, doesn't loop out
or disappear"; and "the newcomer asks about one of the post its, host hands it over to the newcomer,
newcomer inspects it, points at the screen and host nods, then newcomer nods, and hands the post it
back and host places it in its original place."
**Made:** the coffee is a piece that happens once (`scenes/coffee.js`, 35 s): the drawing in the
thought makes way for a mug, the host asks, takes their own cup along, two streams, two cups, a
toast, a sip. From then on there are two cups on the desk, also when you come back; from there on
they drink from them now and then. The post-it is the first thing after it (`asks`, 14.6 s).
The old act where the colleague went and helped themselves is out: it is the opposite of this one.
**Found by looking:** a white cup against a white desk is not there (now lavender); a note at its own
size in a hand can't be read (it grows by three quarters on its way to the hand, and shrinks back);
seen from the side it was a line (its written side now stays half ours).
**Found by measuring:** the host's head jumped as the coffee ended, for their glances came back all at
once. They come back in 0.8 s.
**Leaving halfway:** to `plan` they first put down what they hold and sit down (1 to 5 s, and the
journey takes that much longer). Back to `notes` they glide to their chair: left as it is.

### 89. Somebody with a weight (2026-12-23, the owner)

**The owner**, of the camera: "bound to the protagonist rather than being its own agent. It should
track the protagonist but at the camera man's discretion, which also means it has inertia and slight
overshoots"; and "a mild vertical hop curve to each place". Of the left hand: "needs to do less and
his fingers shouldn't curl outward. Maybe simply carefully holding the loop he's drawing is enough."
**What was wrong:** he never went anywhere. He stood in the middle and the building came by.
**Now** (`follower` in operator.js) whoever holds the camera has their own place in that building, a
spring with a weight: he sets off and is ahead of them, they come after him, the look before the
feet, up and over, a little past the place, and back. First too much (a sixth of the picture past
it): slight is less. In the same room a hop to the next slide too; in the lift they come a floor
late. He himself speeds up and slows down less than he did: that was there because the camera
couldn't.
**Found with it:** since the camera hops (75) it never got into his head in `rounds`: from a wide
shot straight to plain blue. A cut, for weeks, on the main road; the logger said "leaps" and that
was taken for what was meant. Now it goes in with him (`cam.dives`). And who skipped from `offer` to
`onfilm` saw a black screen for half a second.
**The left hand** holds the loop. That is all it does.
**Rule from it:** a leap that is "meant" has to be looked at at 24 pictures a second, once.

### 88. Like a wardrobe (2026-12-23, the owner)

**The owner**, of stepping in front (85): "needs to be more expressive and faster pace. Also it
looks like they're kissing."
**It did:** the assistant came up to their shoulder, the pale one turned round, and there were
two masks nose to nose, for a second and a half. And everyone waited for everyone: 21 seconds.
**Now 12.4**, and it is a farce: three hops and there they are, arms up, all of it! The assistant
looks at them, at us, at them, jumps; over the cable; no, no, no, both arms, from a good way off
("oh, you too? come and look!"); THEM, a finger at us, twice. Round they turn. Oh. Then out,
pushed from behind, head down, like a wardrobe: the first shove doesn't help. The last one
does, all the way home. Hands dusted off; and who is standing in front of it now? Off, ducking.
And when the pale one sets one foot out again: a finger. I saw that.
**Rules from it:** two without faces who stand close and face each other are kissing. They argue
from a distance, or one has the other's back. And who hurries here hops: faster steps tremble.
(A track in `poses` without its own row just before a change fades in from the last one, however
long ago: the "no" was invisible under a pointing hand that had been on its way for three seconds.)

### 87. From the shoulder down (2026-12-23, the owner)

**The owner:** "The arms and hands are still terrible. That's not how you hold fine utensils and
that's not how elbows work, the elbows don't need to be on screen. But they determine the
position and movement of the arms, so they're needed off screen to ground the motion properly."
**What was wrong, measured:** the forearm was 0.7 long with a hand of 1.1 on it (anyone's is a
hand and a quarter), so the elbow could only be in the picture, and nothing could swing from it.
The arms were hung on the hands: first the fingertips, then an arm to fit. And the instrument
hung on the line between thumb and forefinger, from a hand that drooped over it.
**Now the other way round.** Shoulders on either side of the eyes, a real upper arm and forearm,
the elbow hanging below the picture; from there the forearm, the wrist within what a wrist can do,
and the fingers' own small movement where the way turns. The grip is that of a pen, and it was
not posed by eye but solved: the angles of three fingers for which all of them touch the shaft,
from three sides, and it lies in the web of the thumb. The thread now comes from the point.
The going round of the instrument between the fingers is gone; so is the raised little finger.
**Learned:** from the eye alone one keeps repairing what one sees. `scripts/hands-bench.mjs`
shows hands and arms from the side, from above and close by: there the fault was plain in one look.
(82's elbow from below is superseded by this.)

### 86. What an endoscope shows (2026-12-23)

**Expected:** the screen in `moment`, which they all look at, is recognised for what it is.
**Now:** a round picture on a deeper ground, soft folds one behind the other to where it bends
out of sight, and the tip of the instrument coming in from the edge. It goes further in and back
with the hand. A little larger too. **Dead ends:** a fork at the end (what one sees in an airway):
two dark holes side by side are a snout. And bending far: then the end slips off the picture.
Whatever is round here, with two things in it, becomes a face.

### 85. You are in front of it (2026-12-23, the owner)

**The owner:** "the eager guy should also try to move to the middle but then the assistants
points to the audience explaining that he obscures their view and gently escortes him to his
default position, as one of the rando idles."
**Made:** `fronts`, one of the pale one's tries in `moment` (21 seconds, the longest). On tiptoe
round to the front of the table: all of it! And we see a back. The one across the table looks
at them, at us, steps over the cable, taps (not now), taps, and points at all of us with a
finger. Oh. A bow; and both go back ducked, as before the screen in a cinema, with a hand in
the back. On the way home the assistant looks round just in time: the pale one was already
under way again. It works because the camera holds still while idling: we are somewhere.
It comes as the third try, about 32 seconds in, and once in every round of nine after that.
**Found on the way:** a ball for a hand can't point at us, so there is a finger for as long as
it points. Four steps a second is trembling, two is walking. And a head that follows someone
while its body turns away flips over at half a turn: the eyes let go first, then the body turns.
And whoever scrolls on halfway sent the doctor right through the two of them: they now hop aside.

### 84. A virus over the table (2026-12-23)

**Looked at:** with the owner's words about the coffee machine ("hard to parse") at all the
fourteen, small: what is this thing? Most of it is clear. In `packet` the box is thrown to
the world, and that was a blue ball with knobs on it: in a hospital, a virus. **Now**
(`film/globe.js`) it has land on it, is a third larger, and the knobs are places, sunk into it:
the four units in indigo and five others, and the lines go from the one to the other. It turns
so that we are in front when the box comes down.
**Next to look at by the same measure (done, 86):** the endoscope's screen in `moment`, the first thing
anyone sees: circles in a rectangle, which could as well be a washing machine.
**Beware:** a second worktree with a link to `node_modules` in it empties the real one as soon
as `build.sh` runs there (`npm ci`). Let it install its own.

### 83. It holds still (2026-12-23, the owner)

**The owner:** "The diagonal ramp walk doesn't add value." "The idle animation needs to
hold the camera completely still rather than try to track the character through his idling."
"He should gaze at the window on the other side to the left or it's too similar to the coffee
machine." "Coffee machine should be larger or it's hard to parse."

**Now**
- The slope of 64 is gone. On the way a phone still shows the picture over its whole height.
- In a room the camera holds its picture (round 93, operator.js), in every
  scene of the story: measured, it moves 0.00. While it is being told it hops from beat to
  beat, as before; so do the answers to the eight questions, where the telling goes on.
- The window they gaze out of is left of the screen, and the way there is behind the desk. The
  sill where they forget their cup is there too, and that has become better by it: it stands
  there by itself, for all to see, while they look for it on the right.
- The coffee machine is twice the size, with beans on top, an opening with light in it, and
  two spouts. They stand beside it.

**Learnt:** a camera that follows says "look here", and with somebody who has nothing to do there
is nothing to look at. Left alone they are funnier: they leave the picture, and come back.

### 82. From below (2026-12-23)

**Looked at:** the right hand, now that what is behind it is quiet. It hung from an arm that
came in from above, bent at the wrist, like a claw, and what it held was hidden under it.
**Now** the elbow is low and the hand is lifted from the wrist (`FROM_BELOW` in
handiwork.js): you look at the back of a hand that holds something between thumb and forefinger,
the other fingers out of the way, and the elbow is in the picture. The four of them can be told apart by it.
Putting the gloves on is as it was, and goes over into it. **Dropped:** tipping it further
down (more claw), and lifting it twice as far (it stood in front of the child).
**Learnt:** the hand was good; the arm it was on was not.

### 81. Eyes on the work (2026-12-23)

**Looked at:** the hands again, large, every half second (the owner: keep being
sceptical). The gloves going on is good. The work was not to be read: an aqua hand right in front of a
teal colleague, and on a small screen nothing was left of it. **Now** the recording has
a depth to it (`HAZE` in headcam.js): what is behind the table grows paler while their eyes are on
the work; when they look up at somebody, everybody is clear again. In every scene with a
recording at once. **Dropped:** all the way, the people at the back were only lines then,
ghosts; so it has a ceiling (`fog_fragment` in cel.js). **Learnt:** hands that were remodelled
three times were not the trouble this time, what was behind them was.

### 80. The phone, looked at (2026-12-23)

**Looked at:** every stop of the story and all 32 answers in a window of 384 by 700, the
owner's A25. The sweep calls this good, because words and buttons fit; what is cut off of the
picture it does not see. **Seen:** at the colleague's the thought was half outside, at
the four units the two outer screens, in Philadelphia the group further on (which is half
the answer), in Leiden the father. All in `SIDES` now (captions.js). "Everyday care." stood beside the button: the
story's short parts now stand side by side on a phone, so there is a line less.
**Learnt:** a scene that is wider than 7.6 has to be in `SIDES`; the ones
looked at here are.

### 79. And not at what changed either (2026-12-23)

**The rest of 78 measured:** the last answers, and the whole story. **Seen:** at "What
changed?" the two who come to look at the loose end came in through the words: Philadelphia
from the left, Melbourne from the right. **Now** both from the free side. **And:** Melbourne's
doctor walked straight through the thread where it hangs out of the picture, on the way out
always had. Now round it, and over it where it lies. The story is good: in the corridor
people do pass behind the words, but there those have their own light behind them.
**Learnt:** keys pressed quickly one after another are not all heard while a room is still
coming; a check that walks has to wait for `data-words`, or it measures the wrong place.

### 78. Nobody walks behind the words (2026-12-23)

**Looked for:** words that point at something not there yet; at the staff's gates that
turned out all right by now. **Seen instead:** at "How long is it kept?" somebody came in
on the side of the words, and stood behind what the answer rests on. **Measured** at nearly
every answer, every three seconds: the words away, and how much dark there is where
they stood. Only this question had it: Leiden, and Vienna. **Now** everyone there comes from the
free side, and goes back there. In Leiden the drawer is pushed shut from the left, where the floor
has just become empty: that is the better picture too. **Learnt:** a strip has no words in
it, so it cannot show this; who comes in from outside has to know which side is free (`words`
in captions.js).

### 77. Tapping on, and the first look (2026-12-23)

**Looked at:** a step every second through the whole walk, and jumps along the route from
one end to the other. **Seen:** nothing breaks and nothing leaps; left alone. **Then** the
last scene in which people sank into the floor between units (75): the first look. All of
them walk now, those further on come from the right and sit down, and where somebody
gets up the chair stays behind and goes down by itself. **Seen on the way:** a nurse who
turned blue and was the doctor. Two people in the same place in a list are not the same
person; only the two who really stay (Leiden and Melbourne) still go over into each other.

### 76. Stepping back (2026-12-23)

**Looked at:** the whole walk backwards, and into every place as the first thing one does
there; until now almost only forwards. **Seen, 1:** a black cloud, large, on the way back
from the rounds to the offer: what the others hold at `beside` hung where it was made,
without a picture, for whoever had opened the site further on. Hidden now until it is
shown. **Seen, 2:** in the questions people came up out of the floor, in the middle of
the window, while their room was still on its way. **Now** they come along with their room, as
they had always left with it: `rides` on a scene (`stage.js`), and its own growing in is
left out. Not at what is recorded: there the arms belong to the recording, which stays.
**Learnt:** what scenes share has to be right before the first scene that uses it, not
after. And at `units` the logger says 29 shakes a second: that is four recordings taking
turns, no shake.

### 75. Who does not belong to the next answer walks off (2026-12-23)

**Looked at:** every step from one unit to another, in a row; until now only the steps
between places had been. **Seen:** at the staff's say and at how long it is kept, people
sank to thimbles where they stood, and others came up out of the floor: what 68 had put
right for arriving, but not here. **Now** they walk off along the corridor, or in from it
(`offstage`, `onFoot` in `life.js`), and the round waits until they stand there. On the way
to the staff's say the thread runs out to both sides, and its owners come to meet it.
**Learnt:** two who go together have to go equally far, not to the same point: on the way
to one point they walk into each other.

### 74. A day and a night (2026-12-23)

**Seen first:** on the way to "How long is it kept?" two days passed: a small white ball
went over twice, and its shadow across the floor. Whoever made it took that for a
mistake (73). **Now** a sun with rays goes over, and then a moon; evening falls over the
whole building, blue, and the only thing with its light still on is the recording. And it
is morning. **Why it works:** it no longer shows time, it shows something that is still
there while time goes by: the question itself.
**How:** one pane over the window, drawn before the recording is and after all else.

### 73. Every handover in a row (2026-12-23)

**Seen first:** 71 and 72 were found *between* two places, so now all of them were
looked at in a row, six pictures each. **One flaw, a clear one:** where the recording
fills the window (into the first question, and into Vienna's answer there) the outlines
of the room behind it were drawn right across the hands, for over a second. The line is
drawn afterwards, from depth, and a picture held before everything has none.
**Now** the line gives way as the picture takes the window (`covers` in headcam.js,
`much` in cel.js) and comes back with the room.
**For whoever looks:** strips at 0.5, 1.3, 2.1, 2.9, 3.9 and 5.2 s after every step
show this at once; pictures of places that have arrived never will.

### 72. The recording is the phone (2026-12-23)

**Seen first:** looking at 71: between the last question and the end the recording
turned into an empty white box, hung there for the whole corridor, and became a phone
only then. **Now** it stays on, comes forward, grows small, and stands on the floor
as the phone, stretching a little as it lands. That was the last place where the
picture was let go of; from the first time it is recorded it goes on to the end.
**Useful:** two pictures of the headcam in one scene (the screen, the thought) go
through one lens with its own `need`.

### 71. Who sets it up (2026-12-23)

**Expected:** the toolbox's clip of a doctor setting up the GoPro belongs behind one
of the questions. **Better:** on the phone, at the very end (`yours`). There someone
sets a camera upright, and the clip is that same act seen from the camera: both hands
on it, a look whether it is all in the picture, and they let go in the same second as
the one in the scene. It plays once, until the light comes on; then the phone shows
what it showed before. The story now has someone of flesh and blood at its beginning
(putting one on) and at its end. The camera comes a little nearer for it.
**Dead ends:** the whole width of the clip: a room with somebody in it, at this size
nobody; and coming much nearer: it cut the thought off and pushed the nurse into the
words. **For whoever looks:** `film-strip.mjs` does not wait for footage; look in the page.

### 70. The last porcelain box (2026-12-23)

**Expected:** the family's and the staff's say can have the recording too, so that
from the first question to the last it is one picture that goes on. **Now** it is.
Three things were made for a box one can put things in: the parent's face (now the
mother herself comes into the picture, without cap or mask, and only then the gate
rises: that is the answer, in one image), the thread from the child's breath (from
the child in the picture), and the thread round the hands (round the arms where
they come into the picture; half of every coil goes behind the screen).
**Found by the logger, and older:** with hands and child alone in it the recording
jumped each time the doctor would have looked up at somebody (`shown`, `kept` too).
**Dead ends:** a grey-haired parent at the right: a white ball behind an arm.

### 69. The words know what the film is showing (2026-12-23)

**Expected:** Vienna's three changes come one by one in the same spot, and which of
the three sentences goes with it you have to find out yourself. **Now** a scene can
say which part it is showing (`tells.now`), and that part of the answer stands out:
a line is drawn over it and it goes to full ink; the others only step back a little.
Also at Leiden's three gates, where the recording is. **Left as it is** where all
the things are there at once with their words at them.

### 68. Nobody grows out of the floor (2026-12-23)

**Expected:** at "What changed" in Philadelphia and Melbourne (not said) somebody
grew from nothing in the middle of the room, and shrank away again. Everywhere else
people come from somewhere. **Now** they walk in from the side, pick up the thread,
follow it to its open end, look at us, and walk on, out at the other side; sometimes
they pick it up half way. **Learnt:** walking that is right in stills can tremble:
at 5 rad a metre and 3 metres a second they shook 6 times a second, and at the end
of the walk the body turned in one picture. Only the logger showed either.

### 67. Who sees it first: the ones in it (2026-12-23)

**Expected:** the last question with the porcelain box in it can have the recording
too, if in Leiden the people on the screen are the ones who step out of it. **Now**
the colleagues walk out at the edge of the picture and come round from behind the
screen, with the one who wore the camera; by the time they look, they are in it
again. A screen that nobody has looked at is asleep (that was the lid, half down).
`room` takes the picture over as it is, where the box used to turn into a screen.
**Learnt:** walking out *through* the glass needs explaining, round the edge does not.

### 66. What the film costs (2026-12-23)

**Expected:** a modest chip (the owner's Galaxy A25) has trouble somewhere, so look
where the work goes instead of making everything coarser. **Seen:** the corridor
through the glasses took 1,100,000 triangles a frame, five times any other scene:
144 doors and their windows with 3,500 each in their rounded edges. And the
recording on the desk was drawn as large as the window, of which the screen shows a part.
**Now** 175,000 there (`many` in `slab`), and of a recording that is only a screen
just that part is drawn (`part` in `headcam.js`). It looks the same.
Still the most: `together` and `packet`, 260 draw calls, half a million triangles.

### 65. Nothing half off a phone (2026-12-23)

**Expected:** a window higher than wide shows 7.6 units of the 8.7 the scenes are
made for, so somewhere somebody is cut off. **Seen**, all 47 places side by side: the
whiteboard hung half outside just where the drawing is what it is about; one of the
four at the first question, the plan board's screen, the last of Leiden's changes.
**Now** those places have a frame of their own there (`SIDES` in `captions.js`).
`film-strip.mjs --upright` now frames every place as the page does.

### 64. The way climbs (2026-12-23, the owner; the slope went again in 83)

**The owner**, looking at it on a phone: "What if the route was slightly diagonal
sloped upward. More screen."

**Now** in a window higher than wide the corridor goes up while one walks (`CLIMB`
in `film/stage.js`): the picture is slanted, the people stay upright, and where one
arrives it is level, a landing. There are no words on the way, so the picture takes
their half of the screen as well: it comes down to the middle and grows by a third.
Through the glasses there is no slope (`level` on a scene), but the same room.
**Dead end:** half as steep again made skittles of the people.
**Not done:** on a desktop it is level as it was; there the width is what there is.

### 63. On a phone (2026-12-23, the owner)

**The owner:** "The mobile breakpoint doesn't allow yet", and: "I got an a25"
(a Galaxy A25: 384 px wide, three device pixels to each, a modest chip).

**It was** still a list on every touch screen under 932 px, without film or story.

**Now** a phone gets the upright stage from edge to edge (`.pocket`). Swipe up is
on, down is back, to the left is the next unit; one swipe is one step. Letters are
about a third larger, the panel is made for a thumb, the route is only its dots and
the "next" signs are gone (that is the swipe). The film draws two device pixels to
a pixel at most and has a shadow map of a quarter of the size.
The list is left for a small touch screen that has no 3D.
**Checked** by `travelling-sweep.mjs phone` (every answer, stepped back, and
swiping). Not on a real phone by us. On its side it works, but the letters are small.

### 62. Almost, but not quite (2026-12-22, the owner)

His first drawing is wrong at one end: the line goes up and round where it should
cross itself. He is happy with it. His colleague has that same wrong loop in
their head, and it does not fit the film. So it isn't the colleague; it's the
drawing. Off with a sleeve, and all of it again. Now `peer` is no longer "they
missed a bit" but the reason why one shows it to one person first.
Dead end: with only one bend the wrong way nobody saw that it was wrong (the owner:
"too subtly wrong. First ideas are more convoluted"). Now there is a loop in it that
serves nothing. So the second drawing is not only right but also simpler.
Dead end: the real way of the hand has so narrow a loop there that, drawn thick,
it is a blob. On the board that end is opened up; one has to see it cross.

### 61. And then he has to teach it (2026-12-22, the owner)

**A whiteboard, near the end.** The whole story once more, drawn with a marker,
and it moves. Expected: a little film in a frame, with him beside it. What makes
it work is that it is one drawing going on (the thread from their head is in it
from beginning to end), and that it ends with him, drawn, at a whiteboard on
which it begins again. That is three deep, and one gets it without a word.
First the class stood in front of him: the one it is about was not to be seen.
Now they sit, low and to the right.
**The desk in two steps.** First he has no idea: watches, is bored, spins, stands
at the window, finds his coffee cold, fetches a fresh one. The cup is wherever he
left it, and only a cold one is replaced. The notes come one scroll later, from
wherever he is by then. The first five things come in a set order, so that
whoever stays a minute has seen them all; after that chance decides.
The colleague steals a sip of that same mug now, from under his nose.
**Everybody goes on now, and nobody repeats themselves** (three sessions beside
this one, one per part of the story): beside, onfilm, desk, peer, plan,
together, packet, the questions, and the people in the corridors.
**Found on the way:** a whole class without hands. They were nowhere (NaN), and
the motion logger did not miss them; it does now. Hands under a screen swapped
sides in one picture when somebody turned round (`grips` in `carry.js`).

### 60. How does it look, and excuse me (2026-12-22, the owner)

**Offer, after the camera is on.** Nobody knows what to say about it: glances
at each other, a nod that goes on too long, one who claps alone. Never the
same order. First the glances were heads only, and small: nobody would have
seen them. With the shoulders coming along it reads at once, and the two on
the right have each other while the pale one only has us.
**The real clip** is in colour, plays once, and leaves for good. Found on the
way: on a slow machine it was a black slab (a video before its first picture
is black); now the still stands there until there is one.
**The corridors.** He walked straight through a man with a rollator. Measured
now, over twenty minutes: he makes room for everyone, in time, and never
faster than a stroll. Half of it was his steering; the other half was theirs,
people who met beside each other so that nobody could have passed.
Grandmother's helper walks on her open side now, never in the wall; nobody
else sticks into one either (measured in the same go).
**A wide little lens** on the forehead, in the corridors: doorposts bend a
little at the edges. At the table it has straightened out, there your own
hands should look like your own.


### 59. Hands, an operator, and nobody gives up (2026-12-22, the owner)

**The hands** were "a jittery mess that you probably aren't catching from the
screenshots alone". True. The motion logger the owner asked for
(`scripts/travelling-motion.mjs`) showed it at once: fingertips trembling
eleven times a second, a minute in. The cause was one line, a tempo that
changed while the clock ran on. Written anew, with one tempo each.
**Also found by it, and by nobody before:** every quick move in the whole film
began at full speed within one picture (`ease.out`); every footstep in the
recording was a jolt; the forehead camera had a tremor put in on purpose.
**The gloves** are surgical now, and are put on: bunched up in the palm, two
tugs, one far too long, snap. The room jumps. That one second does more for
"this is a person with a routine" than all their skill after it.
**Elbows** (the owner: "his arms need elbows to make the first point of view
work"): a real upper arm and forearm, sturdy, with the folds on the inside.
It reads as your own arms now; a hose never did.
**The camera** hops from beat to beat, held still in between (about four
fifths of the time). Travelling goes in strides too.
**The pale one** never gives up: eight things they try, always in another
order, and a back that is always in the way. The stool is the best of them.
**Dropped:** cartoon-white gloves with creases.

### 58. The opening, acted; all four sessions are in (2026-12-22)

**Moment:** the pale one tries to see past that back, over the shoulder,
under the elbow, with a jump. **Beside:** the words are thrown and caught, and
nobody can make anything of them; the doctor cannot reach their own thought.
**Offer:** the idea is plucked out of the thought and handed over.
**Taught:** the story can now be followed without its words, and that began
with people who want something and fail at it first. Every scene has one
moment in which someone looks at us: that carries more than a caption.
**Fixed:** for who wants no motion the doctor was missing in two pictures; the
stage now draws a still twice, so whoever is taken over has time to be there.
**Four in parallel:** one file per session, shared files only through whoever
merges: not one conflict.
**Still:** what this weighs on a real graphics card (up to 940,000 triangles in
one frame of `offer`, all passes; that was so before).

### 57. The table and the packet, acted (2026-12-22)

From the third session. **Together:** four who wait each in their own way; one
who cannot stay on the stool; and one who does not agree, takes their thought
out of the air and puts it on the table, where two of them turn it until it
fits. **Packet:** the screen turned over is a case; it springs open twice;
whoever had to be convinced sits on it and ties the bow. Then it is carried,
thrown and put away. **Seen:** aligning is not everyone nodding, it is one
person who turns theirs a little: that is now what one sees.
Whoever goes on before the box is tied sees the parcel come up out of the
open case (`packed()`), instead of it being there at once. The sweeps `desk`
(64 places) and, by the sessions themselves, `tale` (32) are good.

### 56. The colleague and the calendar, acted (2026-12-22)

From the second of the four sessions. **Peer:** a head round the corner; the
doctor watches the colleague instead of the film; their head tilts further and
further, they tap the glass and shrug; off to the board on the chair, the
missing piece, back in time; the colleague follows it with a hand in the air
and the gap closes with it; they clap hands and the chair spins home.
**Plan:** the first heave fails; "here it is!" to four empty stools; the
session is a small tile that is carried along the days, on the head when two
hands are needed, and pushed up through everyone's row into a jump.
**Left:** a frame there costs up to 687,000 triangles over all passes; what
that does on a real graphics card is still to be seen.

### 55. Not only surgery, acted (2026-12-22)

The owner: "You're allowed to be an orchestrator that spins up multiple
sessions". Four sessions act out the other scenes; this is the first one in.
**Now** three small pieces in `wider` (`wider-acts.js`): a doctor who reads
while the patient tries to speak, puts the papers down, and sinks to eye
level; someone who learns to walk and only then notices they have let go; a
parent who is shown how, with empty arms first. And nine ways of walking in
`passers.js`: hands that hold, a mop that leaves it wet, a child that skips.
**Seen:** in the corridors people came so close that they filled the picture:
they now keep further to the side. Grey hair was as white as a face.

### 54. Hands that are somebody's (2026-12-22)

**Asked** (the owner): "let's improve his recorded hands, make it
cartoonishly skillful, that doesn't mean rapid, but … eccentric and distinct
… new hand models or better articulated ones, and better arms". **Before:**
two mittens on tubes. **Now** (`hands.js`) one skin over thirteen bones: a
sum of soft rods turned into a surface once. What they do (`handiwork.js`): the right one leads the thread
with an instrument between two fingers, the little one up; where the way turns
it lingers and lets the instrument go round between its fingers. The left one
feels the child breathe, drums, walks over the blanket on two fingers, counts
the breaths, and gives a thumb up to whoever stands across.

**Three tries.** Slender gloves with four fingers on long sleeves with an
elbow: "weird and creepy like Tim Burton". Arms as thick as they are round:
"rather binary. How about making them like Mickey Mouse". So the oldest
answer there is: a big white glove with a rolled cuff, three fingers and a
thumb, three stitches on its back, an arm like a hose in one bend. What makes
a hand creepy is length and joints; what makes it dear is the glove. White on
a white blanket nobody saw the fingers: in the recording the blanket is blue. Both hands wanted to be at the head
at once: the left one now makes room. **Each of the four units has habits of
its own**, so "the same work, by other hands" is now something you can see.

### 53. Someone who really acts (2026-12-22)

**Asked** (the owner): "He should physically draw his practice curve on the
white board, and physically pick the notes and place them from the whiteboard
on the screen. Let's not be mean and meagre about the animations". **Now**
the desk is a piece of twenty seconds: that's it! / off from the desk, once
round on the chair, hop / the curve drawn with all of them, on their toes and
down again / the pen spins back to its ledge / three notes slapped on where
the questions are, and written / one in the one hand, one in the other, and
the third on the forehead, where the camera was / a look at us / a jump for
the highest / and into the chair they pull up. `acting.js` is for whoever does
this next: gather, stretch, squash, settle; hands that really hold it.

**Seen:** the board ran out of the window; the camera now goes along to it.

### 52. Masks, strings, hair, and a full team (2026-12-22)

**Asked** (the owner): masks at the table; little strings at the back of every
cap, in its colour; no cap for patients and who is not medical; more than one
assistant where the head camera goes; the camera just sits on the forehead.
**Now** all of that: `mask`, the bow in `capGeometry`, and `hair` in `kit.js`;
`CREW` in `headcam.js`, with a tray, and a monitor that keeps going. A newborn
keeps its little hat.

### 51. Not a ghost hospital (2026-12-22)

**Asked** (the owner): "The hospital corridors should have more NPCs …
It shouldn't be a deserted ghost hospital." **Now** nine kinds of people
(`passers.js`): a doctor reading, two nurses talking, someone in bed being
rolled, a wheelchair, someone out with their drip, someone behind a rollator
with a helper beside them, a janitor mopping (cart, wet floor sign),
grandchildren with a balloon and flowers for grandmother, a visitor. Through
the camera on the head (`corridors.js`) every corridor has one who comes
toward us, one we catch up with, and one who crosses at its end, timed so
that they are met. In the long building seven are about between any two
places, each on a stretch of their own; they look up as the recording comes
by. How they walk comes from how far they went: nothing slips.
**First** everyone had half a corridor and they stood in one bunch: the
stretches fixed that. **Cost**: a figure is four meshes, what they push one;
the bed went from 32,000 triangles to 8,500.
**Also**: the sweep of the words now waits for them; it called sentences
"never said" that were only late on a slow machine.

### 50. "Would you wear this?" (2026-12-22)

**Asked** (the owner): a beat in which the camera is put on, "the most
important step"; not found but offered, by "the character that can't see the
operation at the start". And snippets of the researcher's film "as
impressionistic additions … to prove that humans are already doing it".
**Now** a step of its own between the wish and the corridors (`offer`; the
story has twelve). The pale one gets a thought of their own, small and sharp:
a camera. It drops into their hands, they bring it, the other puts it on,
and the great thought goes in behind it. Same people as in `beside`, simply
going on (`company.js`). They come back at the end: it is the pale one who
sets the phone upright (`yours`). And behind them the doctor from the
toolbox's own clip puts on the glasses, in the same second, large, without an
edge, in the film's four inks (`broll.js`). **Kept**, all of it: in those
inks someone of flesh and blood and the figures are in one world.
The camera is deep blue now; white on white nobody saw it.
**Footage there is**: three clips of the toolbox (GoPro on, glasses on,
glasses seen from inside), eighteen stills of the film. The film itself
cannot be fetched from here (its host refuses, 401), and the montage of its
beginning is here only blurred.

### 49. Half a cartoon (2026-12-22)

**Asked** (the owner): "cell shade everything so it feels more stylised."
**First** in three tones all over, with a line round things. **Dropped** by
the owner: "the stepped gradient doesn't work on the round shapes. Best to
find a hybrid: a cell shaded shadow for the cast shadow, and a gradient to
imply soft roundedness."
**Now** (`film/cel.js`) round things have their gradient, a shaded side is
bluer, a cast shadow has a cut edge, and there is a thin line in a thing's
own deeper colour where it is in front of something else. The line comes
from the depth of the finished picture, so no scene had to be changed; a
machine that cannot keep up goes without. **Kept.** Side catch: the
recordings' panes were there to the depth where nothing was to be seen.

### 48. It ends with those it began with (2026-12-22)

**Expected:** since 47 the film opens on a whole team, and the closing
station still had its own three, one of them in the colour of the one it is
about. And the phone showed an icon of the work (a thread, a small child)
where the whole story says: it is the same picture.

**Now** the same three as at the beginning stand there, and the phone films
what is over their head (`filmed` in `thinker.js`: the picture of the thought,
square, with its corners and light; nothing extra is recorded for it).
**Kept.** A phone on a stand would see it from the front, not through their
eyes; the likeness says more here than being right.

### 47. The whole story, on the owner's outline (2026-12-22)

**Expected:** laid beside the researcher's film, our story jumped from one
person at a desk to a crowd that was waiting for them. The owner gave the
outline: alone, one colleague, then a meeting that has to be planned, then
round a table, then a packet for others, "and of course all the data and
consent questions that arise". And: "this isn't about surgery alone".

**Now** eleven steps instead of seven. New: `peer`, `plan`, `packet`,
`wider`. Rebuilt: `moment` (a team that sees hands, a back, or an endoscope's
picture without context), `desk` (day, an empty board they draw on, notes
they stick on themselves), `together` (a round table; the threads over their
heads turn until they are alike), `units` (each with the question over it).

First, going back, everything in a room stood in the middle while the
corridor was still passing behind it. What belongs to a place now arrives
with it (`away`); who sits there rides along on their chair. Two scenes in
one room share its people, so only the one that has the room moves them.

**Kept.** Consequence: the first of the eight questions is four steps further
off. "Skip to the questions" is there from the start.

### 46. How long the footage is kept (2026-12-22)

**Expected:** the hard one, because here recordings fall apart, go into a
drawer and run out. It should mean more when it is the footage that goes.

**Now** all of it is the recording, playing: the one with somebody in it
crumbles from the top while it plays on, the hands-only one goes into the
drawer and plays there, in Philadelphia each runs out in its own ring of days,
in Melbourne it plays in the middle of seven years. **Kept.** Leiden's two
kinds now differ in what they are about: one has a face in it, one has not.

**Learnt:** who is in the picture cannot be a matter of the scene. The nurse
was back in it for a second at every step from the one question to the other.
The camera itself now lets them come and go (`alone` in `headcam.js`), so it
is right from any question to any other. "The recording comes on in the box"
is in one place now (`plays` in `carry.js`), and the porcelain copy of the box
is gone from the code.

### 45. The family sees the recording itself (2026-12-22)

**Expected:** "Can the family see it?" showed the porcelain box: hands without
arms. What the parents are given should be the footage, and the small copy in
their hands most of all.

**Now** the picture comes on as it sets off, the box becomes a screen, and it
goes past the parents playing. In Leiden the copy that lands in their lap is
playing the same moment as the large one. What they say winds round the edge
of the screen; it used to go round the thread inside the box. In Melbourne we
see a plain back. **Kept.**

Leiden's parents get the hands-only recording, without sound. So nobody else
is in this picture and there is no voice in it (`show({ alone, says: 0 })`).
Who comes from a question where the nurse is in the picture sees them step out
of it.

**Learnt:** a strip of the film by film seconds shows what one still
does not. It found an empty frame: on a slow machine the film took fewer
pixels just after it had drawn, and that empties the canvas. Two flashes in a
minute here; none since it is done before drawing.

### 44. Each part said at its own thing (2026-12-22)

**Expected:** an answer in parts should not need a list, when the parts are
standing there. "28 days, or 45." was a sentence over two rings, and which was
which was left to the reader.

**Now** four more answers do what Leiden's gates did: each hospital's days
stand on its own ring, "deleted after use" hangs over the recording that
falls apart and "stay in the medical record" over the cabinet it goes into,
the two yeses over Melbourne's two gates, doctors and nurses over their own
screens. When the camera follows a recording into the drawer, the words of
what it leaves behind go before they are cut off. **Kept.**

**Not:** Leiden's "hands only" (its second part is about cameras that are not
there at the same time) and Vienna's three changes (one spot, one after
another).

**Learnt:** the picture sits elsewhere since 43, so the window sees further to
one side, and people who came "from outside" were growing out of nothing in
view. A script that follows everyone in the film for half a minute found it at
two places; they come from further now. Whoever moves a picture in
`captions.js` moves its edges too.

### 43. No more cards (2026-12-22, the owner)

"The cards are becoming redundant. The captions can be wherever the
animations need them to be."

**Now** the words stand in the picture, and each place has its own
arrangement (`captions.js`): the picture moves aside for them. "Nobody else
can see it." is beside the one who cannot see it; "Not asked." beside the
parents who are not; the three moments of consent hang over the three gates.
They also have their own time: "Explain what you do." is said while you see it
being done, "Now it's out of your head." when it is up there. The pile is gone
with the cards; what you leave stays in its room. **Kept.**

**Learnt:** a card was dark so that it could be read over anything; on a pale
wall ink is enough, with a breath of the wall's light behind it. The number on
the wall lay under the words, so it fades as you arrive. The leaving words were
invisible from the first moment (a transition does not start on something that
was just made); only measuring it at real speed showed that. The sweep now also
goes through the story, and through a browser without 3D, where the cards still
are.

### 42. The thread comes out of the picture (2026-12-22)

**Expected:** from the room to "What changed because of it?" the recording
turned back into the porcelain box at once. If the screen simply goes on, the
thread that comes out of it comes out of what they were all watching.

**Now** what they said winds into the picture, it lights up, and the thread
comes out of the glass and goes into the world. In Vienna the two recordings
that see each other are two recordings, by other hands. Leiden's three small
boxes stay boxes: there a thing is being recorded, not watched. **Kept.**

Seen on the way: in a window of 1000 wide the panel cut this question off
("What changed because of i…"). Smaller there now, and the sweep looks for it.

**Learnt:** nothing about the thread had to change. It began inside the box;
now the picture hangs before that, so it is first seen where it goes through
the glass. A second screen is one line now (`screenOf` in `carry.js`; the
four units, the room and this use it).

### 41. The room watches the recording (2026-12-22)

**Expected:** the story teaches what the footage looks like: from someone's
eyes, with sleeves and four corners. In "Who is in the room?" some twenty
people sat watching a porcelain box with loose hands in it. If that is a
screen with the recording itself, it is one piece of footage from the first
sentence to here.

**Now** on the way in the hands let go, the picture comes on, and behind it
the box becomes as thin as the screen that was carried. In Melbourne the two
groups watch two recordings, by other hands. Voice, corners and glances go on
as they do in the story. **Kept.** It costs about the same: the box is empty,
the recording is drawn on its own (which the strip's count leaves out).

**Learnt:** the picture has to come after the hands, not with them: they reach
out of the box, through anything hung on its front.

### 40. To Vienna through the glasses (2026-12-22)

**Expected:** at "What do you record?" the units differ in who carries the
camera, but going from one to another only rearranged the room. Vienna films
with glasses, so the way there can be through them.

**Now**, from any unit: the frame opens until everything has its colours, we
come up to the table and are behind someone's eyes, with their hands at work.
Meanwhile the room changes. The glasses come off, the whole row of Vienna
stands there, and the frame closes in on one of them. It takes 5.4 s (it was
2.4), and the card waits for it. **Kept.**

Leaving halfway, the picture now dissolves at once and hangs before the real
camera (`lens.hang(box, cam)`); it used to stay behind as a loose pane, also
on the way in from the story.

**Learnt:** the best place to change a room is behind the visitor's own eyes:
nothing has to walk off. And the way out of the recording (round 37) played
backwards is the way in. A passage may now have its own length:
`turn: (from, to) => seconds`. Only Vienna has this one: four times the same
trick would be a trick.

### 39. All sixteen stops, upright (2026-12-22)

**Expected:** the film was composed for a wide window, so beside a
conversation some of the pictures would be covered.

**Seen**, going past every stop at 560x880: "Nobody has said" lay over the
people in the film at every question; the panel hung over the film's top (the
screen in "Who is in the room?" was cut off); the pile reached the feet; and
the recording that fills the window (round 37) stopped halfway down, with
sleeves that ended in the air.

**Now** the note stands beside the caption, where nobody stands. Among the
questions the film sits lower, clear of the panel, and it glides there with
the journey (`GLIDE` in `Film.jsx`, `filmFrame(story)`). The recording fills
the whole window: up close it is no longer cut by the floor, and the sleeves
run on past the elbow. **Kept.**

**Learnt:** a picture that "fills the window" was only ever tried in a wide
one. `film-strip.mjs --upright` draws a scene as the narrow pane shows it; use
it for anything that goes past its frame.

### 38. No breakpoint (2026-12-22, the owner)

**The owner:** "The site has an awkward breakpoint that requires me to move
the preview in the sidebar every time we want to check."

**It was** at 932 px: under it the page was a list, without film or story. That
was meant for phones, but beside a conversation every window is that narrow.

**Now** the list is only for small touch screens. With a pointer the stage is
there at any width: first it gets less wide, and higher than wide it stands
upright, the film above and its caption at the foot, which is what a caption
is. Stepped back, the questions are the floors there. What gave way: the pile
shows only names, the route only the stop you are at, and a third signpost.
**Kept.** The sweep now measures both (`travelling-sweep.mjs beside`).

### 37. Into the first question through the picture (2026-12-22)

**Seen first:** the owner wants the footage carried on, "footage within
footage". At the first question it was dropped: the thin screen swelled
into the deep porcelain box, the picture in it shrank and faded, and an
empty crate came at us past the other three.

**Expected:** if we go in *through* the recording, "What do you record?" is
asked by the film itself: you were in the picture, now you see all that was
round it.

**Now** the screen comes at us, still running, until it is the window; then it
lets go, at the same table, and we draw back. The room begins in full
colour and pales as the frame comes in from outside the window. Before,
colour was something the frame gave; now one sees what is lost by framing,
which is the question. It takes 2.5 s more.

**Seen:** a dissolve between two pictures asks for one thing that stays put.
The child does; the hands could not (up close their sleeves are sawn off), so
ours go with the picture. Behind a full window the camera may jump anywhere,
the screen only has to hang right before it.
**Kept.**

### 36. The footage is a thing you carry (2026-12-22, the owner's idea)

**The owner:** "after the recording it's about handling and transporting the
footage. It'd be cool if the doctor phsycially carries a large screen, and
that screen still shows the recording as the screen moves […] And after the
recording there's a stage where the doctor who 'owns' his own recording is
free to first evaluate it himself. Before sharing." And, while it was being
built: no black in the animations; and the thought "is sharp but when he
tries to vocalize it's blurred".

**Expected:** the screen over their head hangs exactly where the thought hung
that nobody else could see. Then the argument needs no words.

**Now** two stations more (`desk`, `together`), so the way in has seven. The
sentence "Now they see it too" moved to where it is true; on film it says
"Now it's out of your head". Leiden's answer to "Who sees it first?" bears
the desk out (the people in it, before anyone else does), and its moment is
the evidence there.

**Seen:** the three pictures of one thing now stand in a row: sharp in one
head, out of focus once it is said, sharp again on something you can hand
over. The black thought was only a stand-in for that. A place used to be
gone 1.7 s after you left it; the office must stay until they are out of
the door, so it is shared like the person is. The floor is transparent: the
city stood under it. And getting a scene ready beforehand took the person
out of the one that was on, for a blink here, for seconds on a slow
machine (`left: true` in `prepare`).
**Kept.**

### 35. The corridors, and any door (2026-12-22, the owner's idea)

**The owner:** "scrolling back and forth loses the fun corridor walk, which
is the best part, I can't retrieve it anymore after that. So we need better
journey projection and keep the agency for the viewer. […] the doctor can
roam the corridors at random in a loop until the user scrolls forwards,
then the doctor finds the closest door where miraculously the operating
floor is and he can start."

**Expected:** what one likes best must be a place, not a passage. Then it
can be stayed in, and come back to.

**Now** the walk is a station of its own (`rounds`), and the one after it
starts from wherever they happen to be. The sentence fell into two by
itself: show what you see (the corridors), explain what you do (the room).
And going on makes every journey again, also the second time; only going
back is short.

**Seen:** the trick is that not the doctor but the building moves: once a
door is chosen the corridors are laid against the operating room, which
stays put. The light has to turn with them, and turns back on the
threshold; it reads as lamps going on when you come in. Edges of blocks
that meet shine through as hairlines: leave out the faces between them. The
black out between screen and corridor was violet and flashed; pale it is a
blink.
**Kept.**

### 34. The last picture answers the first (2026-12-22)

**Expected:** the closing station still told the old story: great loose
hands, and a thread that wound its way past three people. If it is the
first picture again, with a phone in it, the story closes by itself.

**Now** it is the same table, the same person, the same thought. The great
recording shrinks to a phone, falls over, is set upright by one of the
others (no longer by a hand from nowhere). It goes on, the thread stays,
and the great thought becomes four small ones, the very same picture over
every head.

**Seen:** first tried in mind only: clouds round the old threads. It would
have been a fourth thing in a picture that already had three. Taking away
did more. `work.js` is the table for both ends.
**Kept.**

### 33. In their head (2026-12-22, the owner's story)

**The owner:** the leading professional keeps it all to themselves, not out
of selfishness but for lack of the means; it happens in their head. They
wish for telepathy. "Telepathy doesn't exist (yet) but the next best thing
is rather simple. Show what you see and explain what you do."

**Expected:** the black box was a riddle to be explained; a thought bubble
explains itself. And if what is in the bubble is the very picture that is on
the screen later, the argument needs no words.

**Now** one person goes through the first three sentences. They work with
the full picture over their head; to the others it goes black; they try to
send it and three question marks come back; the thought goes into the head
and a camera is where it went. On the screen the picture has a voice, and in
the thoughts of those who watch hangs the same thread. New sentences for the
three (places.js), close to the owner's own. The black box is gone from the
story; the black thought does its work.

**Seen:** two scenes that share a person fought over them for half a second
(both still "on"); a scene is now told when it is being left (`left`).
**Kept.**

### 32. Four head cameras (2026-12-22)

**Expected:** after round 31 the next sentence fell back: "Four neonatal
units film their care", and on the four screens was the doll's house. With
their own footage on them it says what it says.

**Now** each screen runs what that unit's head camera sees: the same work
with other sleeves, another colleague, another path for the hand. The first
is the picture from "On film", which just goes on while we step back; there
is no longer a change of picture between the two. One recorder makes all
four in turn, two a frame, so they run at half the film's speed.

**Seen:** the four small pictures tell more apart by sleeve and colleague
than by how the hand goes. And black screens give the white rooms the one
dark thing they needed.
**Kept.**

### 31. A camera of its own (2026-12-22)

**The owner**, about round 30: "No this is a mess. And I think it's part
because you feel you're not allowed to decouple the viewport from the rails
to simulate the first person handheld feel."

**What was wrong:** there was one camera, and everything had to stay right
for it. So "first person" was the crane, parked at a forehead, and the box,
the head, the frame and the walls were moved about to suit it.

**Now** there are two. The one on the forehead records a film of its own,
in its own room (`film/headcam.js`), and sits on a head that walks, glances
and overshoots (`film/handheld.js`). The other one follows somebody, goes in
at the back of their head, and at the end steps back and stands still while
the recording goes on shaking on its screen. The flying box, the walls that
closed round the work and the three strands in the recording are gone.

**Seen:** first person needs something to look *at*: a colleague who looks
back and nods does more than any amount of shaking. Arms have to come from
your own shoulders. And letting the recording turn into the old doll's house
while people watched was a mess again: it now keeps running.
**Kept.**

### 30. Through the camera on their forehead (2026-12-22)

**The owner:** "The surgeons are wearing go pros on their heads, or special
recording glasses ... showing the sightlines of the go pro, then the camera
joins the sightlines and you watch the character act in first person and
then that first person becomes a screen that's reviewed by others."

**Before:** the black box opened by itself, by magic. Nobody filmed. The
story said "so we record it" and the picture skipped the recording.

**Now** the way to "On film": the box shrinks onto a forehead, its sight
opens over the hands, we go in, look through their eyes, and what we see
gets a frame and turns out to be what the others are looking at. It takes
nine seconds (was five and a half).

**Seen:** the frame of light has to be exactly the edge of the first-person
view, or it is two pictures instead of one. So one line of sight sets both
(`AIM`, `FRAME`), and the way back follows it too. The true material agrees:
Vienna and Leiden film with glasses, and the session film opens with a head
camera being switched on.
**Replaced** by round 31: right idea, wrong camera.

### 29. Stepping back out of the building (2026-12-22)

**Expected:** "All four" took you out of a building into a network of lines:
two worlds. If the journey goes through a building, stepping back should
show that building.

**Now** a cross-section: the eight questions side by side, the four units as
floors, Leiden on the ground floor as in the film. The question you are at
stands open with its four answers large; the other rooms say theirs small,
so all 32 are in one window. The picture comes out of the room you are in
and goes back into it. Every room is a way there.

**Seen:** what the long corridor was for. Two and a half windows of walking
turn out to be the room next door ("magical distances that travel further
than they seem in retrospect"). And one sees at once who did not say what.
**The price:** the drawn map is no longer in sight (For the owner).
**Kept.**

### 28. A link opens where it arrives (2026-12-22)

**Looked at:** nine places at rest and the jump from 01 to 07, all in the new
building. The number, the wall and the ring sit well everywhere; the jump
passes doors 02 to 06 and stops at 07.

**Seen:** someone who opens a link to an answer has the card at once, while
the film was still asking the question, with nobody on the stage.
**Now** the film opens there at the moment of arriving (`'here'` in
`stage.js`), and its people come up straight away. The story still begins at
its beginning.

**What it taught:** the walk is only to be trusted when nothing runs beside
it: six faults with another test next to it, none alone.
**Kept.**

### 27. The panel is one line (2026-12-22)

**Expected:** with a real place behind it, the panel was the busiest thing
in the window: two rows, fifteen controls. Most of them are not needed to
walk on.

**Now** one line: the question, the units, "All four", and where the answer
was shortened from (that always stays in sight). The view, the depths, the
whole in small and "a design study" are under one button and open over the
picture, without moving it. In "As published" the way back is on the line.

**Seen:** 44 px more picture, and the number on the wall is whole at last.
**Lost:** the names of the depths no longer appear while you stay; what they
name still does.
**What it taught:** the walk reported 192 faults that were its own: it
clicked in a panel that was still opening.
**Kept.**

### 26. The building (2026-12-22)

**The owner:** "Right but now it's just following a sine wave without
arriving anywhere in between the steps. I'm probably micro-managing you,
feel free to take stock and come up with a whole, not necessarily new, but
something where you got full creative license."

**Taking stock:** the road was decoration beside the film. You passed
nothing and got nowhere. What had been there all along: every scene has the
same hero, one recording, and the questions are in the order in which a
hospital meets it. So the whole is the journey of that recording, and it
travels through a hospital.

**Now:** the travelling is in the film (`film/building.js`). A corridor goes
by, with doors, windows and a handrail, and people who look up as the
recording passes. Then its number is on the wall, the wall opens, the line
on the floor runs into a ring, and you are there. The question's picture
takes shape in that place, and the card is put down as the last thing.
- The people of the last place stay behind there. In the story, those round
  the box walk along with it (`along`).
- Another unit is another floor: the building moves up or down past you,
  and each floor has its own cold tone.
- A long jump passes the doors of the questions in between, numbered.
- Going back is the same corridor the other way, in 2.4 s. The card always
  lands on the free side now; going back it used to come from outside.
- The corridor is laid out as you set off. The distance is what the journey
  needs, and the map ("All four") still shows it was round the corner.

**Dropped:** the road (round 25).

**What it taught:** distance is not length, it is what you pass and where it
stops. A place needs an edge to arrive through.
**Kept.** Not measured: a real graphics card (20 ms a frame in software here,
the road took 30).

### 25. A distance that isn't on the map (2026-12-22)

**The owner:** "hmm messy, cramped", and then: "There's just not enough
distance to cover, but you're working in code, you can also create magical
distances that travel further than they seem in retrospect."

**Seen** at full size (the sheets of small pictures had looked tidy): the
flight went over the real map, where everything lies close together. So you
hardly covered any ground, and crossed every line there is while doing it.
Too short and too full had one cause.

**Now:** the journey has a space of its own. ONE road (`ROAD` in
`world.js`), 3600 px to the next question, two and a half windows, whatever
the map says; the film goes along beside it. Another unit is the next road,
below or above. A jump of six questions is two stretches with a place going
by. Each stretch is drawn the same, so the road has no end. The map, with
all its lines, is only there when you step back, and there it all turns out
to lie round the corner.

Going fast (back, or in a hurry) the dashes run into one line instead of
flickering. The new card stands at the end of the stretch and comes along
with it.

**Dropped:** the height that followed from the distance, the names that went
from high up, the map as ground during a flight (rounds 23 and 24).

**What it taught:** the map is for overview, the road for travelling; one
picture could not be both. And: look at full size before calling it calm.
**Kept.**

### 24. The long jumps (2026-12-22)

**Expected:** trouble when someone goes from question 1 to 7 at once: at
one ground speed that flight goes very high.

**Seen:** it holds. From high up the whole network lies there, small, and
the dot on the route runs past six stops; skipping the story flies along it.
Two things were off. From that height the questions' names were specks of
dust: below `FLIGHT.names` they go. And in "What do you record?" the
viewfinder that comes in from outside the window stood half inside it, a
thin line behind the caption (the film had moved to the right since): it
starts wider.

**The tool:** `travelling-hop.mjs` can click (a jump) and shows a single
moment full size. It can draw a landed card half transparent; followed in
the real page it is solid. Check there before mending anything it shows.

**Kept.**

### 23. A ground to travel over (2026-12-22)

**The owner:** "That's cheating, there's no travelling happening, the routes
disappear during the journey and then reappear on destination."

**So it was:** round 20 put the map away during a step because it shot past
in a second and a half. Since round 21 a flight takes five; the reason was
gone and the rule had stayed. What was left was a card waiting by a film.

**First try:** the routes back, the veil open. Travelling, but the map lay
over the film: lines ran across the black box.

**Now:** the map is in two layers under one camera. THE GROUND (`.trv-ground`:
tracks, question nodes, a spot for every place) lies under the film, the
cards over it. The road leaves from under your card, goes behind the film
and comes out on the other side; nothing goes away and nothing comes back.
At rest it is only quieter behind the film. A flight keeps a steady pace,
and how high it goes follows from the distance (`FLIGHT.pace`), so the
ground passes about as fast one sentence on as seven questions on.

**What it taught:** a rule made for a speed has to go when the speed does.
And a mask on something that moves is worked out anew every frame (41 ms a
frame against 24 without the ground, drawn in software); the fade is now two
still layers over it (34 ms). The first version also swallowed the clicks
on the nodes in "All four": found by clicking, no check looks at that.
**Kept.**

### 22. Sitting through the flights (2026-12-22)

**Expected:** films made as an opening to a place might give the answer
away, or be too thin, now that they are watched with nothing beside them.

**Seen**, the five flights not looked at in round 21 (kept, first look,
room, changed, yours; from Leiden): all ask first and answer last. The
thinnest, "How long is it kept?" (a sun going round a waiting picture for
four seconds), is one of the best.

**Mended:** at the closing station "How to start" stood there from
take-off; it now comes with the landing. In "Who is in the room?" the
signposts lay over the front row; the camera stands further back, at all
four units.

**Left:** for about a second the landing card lies over the left of the
film's last picture (in "What changed" over the washbasin). It goes by
itself, and landing beside the old card is the owner's.

### 21. In-flight entertainment (2026-12-22)

**The owner:** "It should be more like in-flight entertainment during the
journey, which means the distances or at least the speed with which they
cross it should accomodate for the animation length."

**Was:** the card landed after a second and a half, the film's journey took
four to six. The answer was on the table before its story had been told.

**Now:** the hop takes as long as the film's journey (the scene says how
long). The question is asked at take-off, the film plays, the card comes in
for the last 0.85 s and lands as the film arrives. The dot on the route is
under way just as long: the little map on the seat in front of you.

- The same step again, Space, or a click on the film lands you within
  0.8 s: film, map and dot go faster together. The other way turns you
  round. Between two units a second step still goes one further.
- What has been told is not told again: back at a place you saw, the hop is
  short. A place you jumped past is told when you do come there.

**What it taught:** the text became the punchline. "Can the family see it?"
... they walk up, they sit down ... "Yes." The box closes in front of the
bystanders, and then: "Not how." The films were made for this order; the
card had been giving them away. **Kept.**

**Watch:** eight questions at about five seconds is forty seconds of film
for who never skips. The held card still says the last answer meanwhile.

### 20. On the way, only one card moves (2026-12-22)

**Expected:** with the film as the thing to look at, a step would be calm.
Every picture so far was of a station at rest, so nobody had seen the step
itself.

**Seen**, on a sheet of one step in twelve moments: the film was calm, the
left was not. In a second and a half five or six white cards, two hubs and
a web of lines shot past behind the caption, and the new card came out
from under the veil with one half missing.

**Tried:** while you are on the way the rest of the map is gone, and comes
back once the new card lies in its place. The one that comes is whole, and
appears only when it is past the film's picture. First it took the card in
your hand along (it too is `.here`), which no picture at rest would have
shown.

**What it taught:** look at the way, not only at the places. For that there
is now `scripts/travelling-hop.mjs`: it takes over the page's clock and
paints a step at exact moments, which a software-drawn film otherwise
never allows.

**Kept.** The hop over the map is still what moves the camera; one just
doesn't see the crowd any more. Stepping back ("All four") still shows it.

### 19. A film, and the card is its caption (2026-12-22)

**The owner:** "Maybe the problem is that the block of text is the only
thing we're giving the user to focus on. But it should be the role of a
caption to the real slide. And the real slide would be some spectacular
animated abstract cartoon that tells the story. […] These animated
stories appear in the void during the journey or at the destinations […]
That gives the user something stable and coherent to focus on and it
makes the site feel more calmer. It also means you're going to have to
use the grey void more."

**Why this is the answer to rounds 15 to 18:** those kept tuning how one
card gives way to the next. As long as the card is the only thing to look
at, every hop takes away what the eye holds on to. With one picture that
stays, the cards may change.

**Tried:** first the story, as one line and not thirteen drawings: what
you do well is a thread your hands draw; it is lost, shut in a black box,
the box turns out to have a window, and every question is something that
happens to that recording (`film/DIRECTION.md`). Then a pilot of the first
two scenes, to see if real 3D (three.js, matte porcelain, no background)
could carry it. It could, better than drawings on a card would: things
come from behind the caption and go out past the window's edge. Then six
animators, two scenes each, on the same cast and the same hero.

**What had to give way:** the station went from the middle of the window
to one fixed spot at the left; the camera no longer leans to the hub or
makes room; the map is veiled where the film plays; the people beside the
second station and the clip "skills" in the third card are gone, because
the film tells both; the signposts and where it stops moved onto the
glass; the cards laid out at the end went to the foot of the stage.

**The owner, halfway:** a colleague loves the comic Work Chronicles; lean
towards it "without stealing the actual style", and no faces: that is
"probably better for a sterile corporate medical environment". Looking at
the comic showed what it runs on: large heads, an empty background, a
picture that holds still while one thing changes, and a silent panel just
before the reaction. And it showed what was wrong with ours: a smooth ball
turns without anyone seeing it. **A theatre cap** solved it. It leaves the
front of the head free, so one sees who looks where; it belongs to the
place; and it is not a face. Every scene then got at most one dry beat per
unit: three who nod at a closed box and turn out not to know either, one
who comes in late, a camera that gives up while everybody waits. Never at
the child, the parents, or whoever says no.

**What it taught:**
- *One story first, then the scenes.* Because every scene begins and ends
  with the same recording in the same spot, scenes made apart joined up at
  the first try.
- *A scene has to know three clocks*: how long it has been on, how long
  this unit has, and how long ago the visitor came in. Until it did, jokes
  began halfway and people stood there all at once on the way back.
- *Judge the frame in the page.* The strips the scenes were made on are
  wider than the room beside the caption at 1440: a colleague fell half
  out of the window. The film now has 8.1 units of width there.

**Not measured:** how smoothly it runs on a real graphics card. Here it is
drawn in software. When frames come slowly the film lowers its own
resolution first and then drops its shadows.

**Kept.**


### 18. The card you read holds still (2026-12-22)

**The owner:** "It's very uncomfortable to be looking at the active card,
tracking it with your eyes and then seeing it go negative with the next
card appearing dark behind it while your familiar card shifts behind it."

**Seen,** frame by frame: three things at once where the eyes are. The
card turned from dark to white, it slid away while being looked at, and
its white copy on the map came out from behind it.

**Tried, kept:** the reverse. The card holds its spot and its colour; the
new one turns dark while it is still small, lands beside it and comes
over it. The place it came from is empty while you hold it.
**Learned:** three rounds on this hand-over were judged by what moves
where on the map. What counts is what happens at the one spot the eyes
are on.

### 17. A second flick counts (2026-12-22)

**Expected:** the whole thing is moved through by scrolling, and that had
only been tried with single neat ticks. A trackpad sends a long tail
after each flick, so some flicks would be lost or count double.

**Seen:** worse than that. The rule was "nothing more until it has been
quiet for 160 ms", and on recordings of real trackpads (from the tests of
wheel-gestures, MIT) one flick goes on for 1.2 to 2 seconds. A recorded
double swipe counted as one step. Three flicks half a second to a second
apart, put together from the recordings, were three steps in 3 of 2000
tries, and mostly one: whoever scrolled at a normal pace stood still.

**Tried:** a tail only fades. If what had faded picks up again, or goes
another way, that is a new flick (`gesture.js`).

**Kept.** Three flicks are three steps in 1994 of 2000 tries; no single
recorded flick counts double, and mouse wheels do what they did. The recordings
are in the build's checks now. The sweep replays the double swipe on the
page: the second flick turns the hop in mid-air, the card stays in the
hand, and the unit in between, never landed on, leaves no card.
**Learned:** the most used gesture was the least tested, and it was on
the list as "never felt on a trackpad" for sixteen rounds. What cannot be
felt here can still be replayed.

### 16. The stage takes the window's shape (2026-12-22)

**Expected:** a laptop's browser window is low and wide, and the stage
was one fixed shape in it, small, with bare strips left and right. If it
may get lower and wider before it gets smaller, the letters grow and the
map fills the window.

**Tried:** the stage is now anything from 1440 by 900 to 1800 by 800
(`SHAPE`, `shapeStage`). The panel and the route keep their size; the map
between them gives. The camera, the signposts and the laid-out cards
already worked from the stage's size, so they followed. 780 was too low:
the last answers no longer laid out, and some sentences of the way in
made the camera pull out. At 800 everything fits.

**Kept.** At 1440 by 780 the smallest letters go from 8.8 to 10.9 px,
at 1280 by 640 from 7.2 to 8.9, and there are no bare sides. Resizing in
the middle of a walk puts everything straight at once. The price: the
question seen whole, stepped back, is about 5% smaller there than before.
The build now checks the map in five shapes, the sweep walks two.
**Learned:** in a wider view more of the map shows, also what was wrong
with it: the tracks ran across the words of the empty stations, which
were see-through. They are solid now.

### 15. Letters you can read on a laptop (2026-12-22)

**Seen:** every round so far was looked at in a window of 1440 by 900,
enlarged. Measured on the glass, the smallest letters there were 7.8 px,
and in the window a laptop's browser really leaves (1440 by 780) 6.7.

**Tried:** a floor. Everything small is larger now: the labels over the
cards, the sources, the parts, the white cards' text, the signposts, the
route. The sources got wider for it; in the fullest cards the headline
gives way before the parts do.

**Kept.** At rest nothing on the map is under 10 px at the design size,
and the sweep fails when something is. That is still a floor, not a
comfortable size: at 1440 by 780 it comes to a good 8.5 px, for a few
labels only. More needs a stage that uses the window better (see Next).
**Learned:** a picture you can zoom into says nothing about legibility.

### 14. "As published" can be opened (2026-12-22)

**Seen:** the view said "a reader opens 10 pages and puts the pieces
together", over ten names that were only text. It made its point by
assertion.

**Tried:** the names are links, in the list and in the toolbox's own
menu beside it. Whoever doubts the ten pages can go and open them; the
card comes along and leads back to this same view. The depths and "All
four" are gone while it is open: there is no map to go deeper into, and
buttons that do nothing look broken.

**Kept.** **Learned:** checking the names against the pages' titles
turned up one of my own from round 11: 2.3 is "Resources"; its address
says tips and tricks.

### 13. All eight questions at the end (2026-12-22)

**Expected:** the end laid out what you had read. After a short walk that
was two or three cards, as if there were no more. Saying which you had
skipped seemed a reproach, so it was left out (round 3).

**Tried:** it depends on whose list it is. As "What you read" the gaps
are the visitor's; as "The questions your unit will meet" they are the
unit's, and that is what the closing station is about. All eight are
there now: read ones come out of the pile as cards, the others are flat
and light, in their own place, with the question itself on them, and
lead to it along the thread of the unit you were following.

**Kept.** **Learned:** what felt like a wrong thing to show was a wrong
heading. A first version, "What your unit will have to answer", was too
stern for somebody who has only just been won over.

### 12. The hub is there whole, or not at all (2026-12-22)

**Seen:** at the first questions the black hub with the question's
number was sliced by the panel once you had stayed a while. Counted over
every place, depth and side you can come from, that was 148 of 384
resting points. The camera leaned toward the hub, but nothing asked
whether it then fitted.

**Tried:** the hub counts among what has to be in the window, as long as
the camera need not pull back more than a tenth for it. Otherwise the
camera moves just far enough that it is out of sight altogether. Pulling
back a fifth would have kept it nearly everywhere, but makes the answer
smaller for the sake of a number the panel already shows.

**Kept,** and the build now fails on a hub that is cut. **Learned:**
"leaning toward" is no layout rule; a thing has to be in or out. The
neighbouring answers are still cut by the window's edge. That one is
meant: they say that there is more that way.

### 11. Every answer says where it was shortened from (2026-12-22)

**Expected:** three lines of small print said that answers are shortened
"from each unit's own page". True or not, nobody could check it from
there.

**Tried:** the line is now about the one answer you are at, and is the
way to its source: "This answer is shortened from Leiden's own page".
Where a unit says nothing, "Not mentioned on Vienna's own page" leads to
the page that is silent. "A design study" went up beside the name: that
is about the whole, not about an answer.

**Kept.** **Learned:** reading the answers beside the pages showed that
the old line was not true for four of them. Leiden's preview, its
changes, the handover its sessions are held at, and what Vienna changed
come from the toolbox and papers 3 and 6. They say so now (`from` in
`places.js`). A blanket statement hides its exceptions; a link per answer
has to be right. And the sweep had never looked at the panel: it passed
a version with words over words up there. It measures the panel too now.

### 10. The card comes along to the source (2026-12-22)

**Expected:** after round 9 a reader on a paper's page had left the walk
without a sign of it. On the map the card you leave travels with you; it
should not stop doing that at the edge of the map.

**Tried:** the card stands at the bottom right of the source's page and
leads back to the same station, depth and pile. At first it stayed there
whole, and lay over a third of the text. Now it does what cards do here:
it lands, and then sinks until only its top is left. Under the pointer
it comes up again; × puts it away. It stays while you go from source to
source, and is gone on the site's other pages.

**Kept.** **Learned:** tidying up for this, I broke the pile, and both
the build and the sweep called it good, because the sweep only ever
opened places, never walked between them. It now walks three steps, opens
a source and comes back.

### 9. Under a station is the source itself (2026-12-22)

**Expected:** "Rests on Paper 4" names the evidence and stops there,
while the paper has its own page on this same site. A depth called
"Underneath" ought to have something underneath.

**Tried:** each slip is a way down: it slides out a little under the
pointer and opens the paper or the toolbox page. The two den Boer papers
are not ours; they open at the publisher (their DOIs looked up, not
remembered) in a tab of their own, with another arrow.

Going to read a source must not cost the walk. The walk is kept in
memory while you are away, and Back finds the station as you left it:
depth, pile, trail. The same now holds for the Quick-start at the end.

**Kept.** The build fails when a source has no page.

### 8. The one sentence about film is on film (2026-12-22)

**Expected:** the site is about filming your work, and nothing on it
moved. One film, at the one sentence that is about it, would say more
than the sentence.

**Tried:** the owner's own clip "skills" turned out to *be* the sentence.
It opens on a hand at work and draws back until you see that the hand is
on a screen and someone is watching it: "On film, they see how. So do
you." It plays once, dissolved into the card with the words under it,
and stops at three seconds, before its thought bubbles come in. Then the
session's quote comes up beside it, as the evidence.

Once, not in a loop: a loop beside a sentence keeps asking to be looked
at. And only here: film at every station would be wallpaper.

**Found on the way:** the quote cards showed the middle of their still,
and at two of the four the speaker was not in it. "Ruben" stood by a
colleague's face. Each still now says where its speaker is.

**Kept.**

### 7. Stepping back: all four answers at once (2026-12-22)

**Expected:** four units, the same questions; that is what the site is
made of, and nowhere did you see four answers to one question together.
The hub you stand at (the question itself) was also the only thing on
the map that did nothing when pressed.

**Tried:** pressing it steps the camera back until the four are in the
window; so does "All four" beside the units. Pressing an answer goes in
to it, your own (or Esc, or the hub) back to where you were. It is not a
step: the trail and the pile do not change, and the clock of staying
waits.

From there a card is some 180 px wide, too small for its text. Each has
a second face for it, the unit and the headline, large, faded in over
the first. Growing the type itself would have rewrapped every line on
the way out.

Side by side the headlines turn out to be the comparison: "28 days, or
45." / "Until the session." / "Seven years." / "Not said."

**Found on the way:** round 6 split the rule that hides the big unit
name on the white cards, so since then each showed its name twice. The
sweep had been told to ignore exactly that name. It looks for it now.

**Kept.**

### 6. The words measured, not the cards (2026-12-22)

**Expected:** the checks know where every card is, so what is still
wrong must be inside them. Walking the path again there was: a headline
broken as "An opt- / out.", "from the unit's own page" running into the
unit's name, a link's reason lying across a question's name.

**Tried:** measuring the words in a real browser at all 32 places, after
staying to the bottom (`scripts/travelling-sweep.mjs`, by hand, half a
minute). It found those three, and one nobody had seen: the slips
underneath let their last line hang out at three questions.

Most of the repair was taking away. The line on every card repeated what
the panel says for all of them; the reasons on the map repeat the
signposts, so they are there on a hop only, when there are none.

The first version of the measurement cried wolf 35 times (the unit's
name, huge behind the card, is *meant* to be cut off). A check is worth
something once it is silent on what is right.

**Kept.** Run it after anything that changes type, cards or words.

### 5. The panel arrives in parts (2026-12-22)

**Expected:** after four sentences, one at a time, the panel drops some
twenty things on the reader at once. Its own rule is that a control
arrives with what it controls; applied to its parts, most can wait.

**Tried:** at the first answer there is the question, the four units and
the first depth. A depth you have not stayed long enough for is a dot,
and opens into its name when you reach it; pointing at the row opens
them all. The view switch and the whole in small come after the first
step, when there is a way walked to show in them. The arrows are gone:
the wheel, the keys, the route and the signposts all do that.

The dots say more than the names did: staying visibly *does* something,
because a word comes out of it.

**Found on the way:** under 900 px the page was unusable, and had been
before this round: the map kept its desk size, so the cards were 19,863
px wide and the panel lay far below them. Every earlier check had looked
at the desk only. Repaired (stacked, panel first), not designed.

**Kept.**

### 4. The tracks you can take from here (2026-12-22)

**Expected:** the white tracks are faint on the light stage, so they
want more contrast. Looking again, the trouble was rather that all of
them were *equally* faint: spokes, threads of other units and the spine
crossed behind the card, and nothing told which ones start here.

**Tried:** while you stand somewhere, the tracks a step can take (the
spokes of this hub, this unit's thread back and on, this question's
cross-links; on the story the track in and on) are drawn again on top;
all others fall back to under half. On a hop everything is back, because
then the whole network is the point.

A darker outline round each dash made a string of beads of them. A
shadow just below, as the cards have, keeps them white marks on a
board.

**Kept.** The tracks stay white.

### 3. The pile is laid out at the end (2026-12-22)

**Expected:** the pile keeps the last card in reach, but by the eighth
question it holds everything you read and shows one line of it. At the
closing station no next card will cover it, so it can come apart.

**Tried:** staying there deals the cards out to the left of the station:
one per question (the last answer you read to it), in the questions'
order, each going back to its answer. Under it the station still says
"Film something you do well". The answers now read as a list of
decisions a unit has to take, made of the four units' choices: the
visitor's own mix. Nobody planned that; it comes from walking.

Dealt in a straight line the cards slid over the station's headline
while it was being read. They now leave past its corner. Unread
questions were first going to be dashed slots, but dashed already means
"this unit has not answered".

**Kept.**

### 2. "Further on" is a signpost (2026-12-22)

**Expected:** the second depth lit its pill and showed nothing, because
what is two steps on is a window away. And the cross-links (two
questions on the same source) were drawn, but nothing followed them. One
answer to both: at that depth, say at the window's edge where the tracks
go that leave it.

**Tried:** a small frosted sign per way on, with its reason ("Next",
"Both rest on Paper 4") and an arrow. Two or three per place. Pressing
it, or a tick of the wheel over it, goes there, and the way walked is
drawn over the cross-link itself, not as a flight.

First the sign moved along when the camera made room for the next
depth; one of them crossed the whole window that way. A signpost that
walks is not a signpost: each now has one spot that is clear at every
depth, and stays there.

**Kept.** Easing the camera out instead was not built: the station
would shrink while someone is reading it.

### 1. The path ends somewhere (2026-12-22)

**Expected:** the story opens the path but nothing closes it. After the
eighth question a step down did nothing, so a reader who walked all of
it ended against a wall, in the middle of Leiden's answer.

**Tried:** one station past the last question, "Film something you do
well. Watch it with those beside you." It answers the first sentence of
the path ("What you do well, you do without thinking") with something to
do, and goes on to the Quick-start. First without anyone round it: that
hung in an empty stage and read as an error page. Then the three people
of the second station came back. There their line of sight stops at the
card's wall; here it goes in under the card.

**Kept**, with the three people. The route, the panel and the matrix
don't show this station: they are about the questions.

### 512. Nothing under the logo (2027-01-02)

"remove the caption text. Just let the logo be". The three lines under the name at the first place (461) are gone, in every window. "Record, reflect, refine" is still the title of the contents and stands behind the story (`film/giants.js`).

Also: the giant words stood on the floor, whose far end cut off the foot of the round letters; they stand just over it now. And on the way into the corridor there are none ("it's distracting and people don't get time to read it anyway"). The frame the browser drew round the logo after a visit to the contents is only there for who comes to it with the Tab key.

### 513. Live, and every link tried (2027-01-02)

Released to neoflix.care, all but the chapter about a mistake (`framer/LOG.md`, 21). Then every link on it was tried. None leads to the old site, GitBook or Vimeo. The links to parts and sheets on the full pages only worked with a click, and not in a new tab; now they do. A link to the film opens our own player at that second, with an address of its own (`filmAt`).

### 514. The dot is the middle of the corner (2027-01-02)

"make the dot of the logo the centroid of the rounded corner". The stage's corner has its middle on the dot now (`--corner`, 44px, in `travelling.css`), so the rings run parallel to it, and the panel at the questions has the same middle (14 in, 30 round: it ends in a half circle). The round button opposite stands in the middle of its own corner. Another size of corner takes both along. A phone has no corner there, and keeps its place.

"Give the logo a bit more head space": on a page the logo and "On this page" both have 16px over them (it was 4 and 8), and stand on one line.

### 515. No clipped tails (2027-01-02)

The owner on a heading such as "The story, beat by beat": people have become allergic to it, it says AI marketing. It was all over the site: a thing, a comma, and a tail without a verb ("Recording, step by step", "The cameras, compared", "One command, two meanings"). Sixteen headings and some seventy links and labels now say it in one go ("What to do when you record", "How the cameras compare", "When one command had two meanings"). A heading that is new says it that way too: `scripts/travelling-check.mjs` stops the build at one with a comma or a colon in it. "Three more questions, and why" is the owner's own and stays; so do real lists, and a comma between two facts in a table. An address with an old name in it still arrives (`ONCE`, `travelling/site.js`).

### 516. By itself, and run back (2027-01-02)

"give the story an autoplay button and a rewind button (same button just click it multiple times) that way they can play it at stands and conferences. The story … loops back after the 2D whiteboard slide with a rewind animation (its own, one that condenses the rewind in a way that doesn't overload the DOM by omitting details)".

One button at the top (`autoplay.js`): **Play the story**; while it plays it is **Rewind**, back to the first place, where it waits for the next press. Every place stays as long as there is something to see (`STAYS`, by the film's own clock), and after the whiteboard it is run back and begins again.

The rewind (`Rewind.jsx`) is the drawing on that whiteboard, which already tells the whole story: the board comes up until it fills the stage, and the drawing runs backwards, Refine, Reflect, Record, until the board is empty. One canvas; the 3D film rests meanwhile. From another place the same board comes before it, at the part of the drawing that goes with that place. Then the first place begins as on opening the site (`'anew'` in `film/stage.js`).

Not asked for, and there for a stand: who scrolls or opens a page has it in hand, and after a minute and a half without anybody (four on a page) it goes on by itself; without a moving pointer the buttons and the pointer go; the screen is asked not to go dark. Space stops it where it is. Without motion, or without WebGL, it goes round without the rewind.

`scripts/travelling-autoplay.mjs` (needs `dist/` served) goes through all of that. Seen only in the test browser: not on a real screen at a stand, nor for hours on end.

### 517. The rewind in 3D, and three buttons instead of one (2027-01-02)

The owner, of 516: "The rewind must be a 3D animation … an animation that looks like it rewinds the entire story, but it's its own self contained animation that also skips loading all that comes with the story." "The rewind button is redundant, that's already the neoflix logo … What I want is an autoplay button, which should be different from the pause play button". "'Skip to questions' is also a poorly chosen button because the questions aren't that important, it should be 'skip to the end' and that's the 'other hospitals are already doing it'. Which is also the point where auto play would wind back."

**The rewind** is a film of its own (`film/rewind.js`): the corridor once more, with all fourteen places as very simple rooms. One steps back from it, so nothing flashes past; he runs backwards in the middle, where the eye can stay, and looks over his shoulder now and then. In every room the one thing that happened there is undone as he comes by: the line goes back into the pen, the cards come off the board, the coffee goes back into the pot, the recording into the camera and the camera to who offered it. The clocks on the walls go the wrong way. At the table everybody goes, and on the ring that is left the film begins. From the end 8.4 s, from the second place 3.1. Half of what a scene draws or less: 98 draws and 0.19 million triangles (the four units: 372 and 0.87). Nothing of the story is loaded for it. The whiteboard that ran back in 516 is gone.

**The buttons**: Autoplay (on or off, filled while it is on), Skip to the end (the four units; gone from there on), Pause. The logo runs the story back from wherever one is, also from a question; pressed again one is there; at the beginning it opens the contents, as it did.

**At the fork** (the owner's picture): what comes down from the ceiling is cut off at the frame as well (`cut` in `fork.js`), and the rods reach the ceiling. In the same picture three questions hung out of their white label: a label is as wide as its words now, and the letters get smaller before it is wider than its room.

Seen only in the test browser, at a few pictures a second: how fast it feels is for a real machine.

### 518. Paused on the way (2027-01-02)

**The owner**, with two pictures: "if I pause and play during the auto play the starting surgery scene appears on top of everything else … And they persist throughout the rewind". Two things lay over each other.
**The opening's video** (`film/Opening.jsx`) was put there anew after every pause, on a visit that began at the beginning: it was away only while everything stood still. Once the film itself plays it never comes back (`Film.jsx`). It was so since there is a video; the four units and the rewind made it plain to see.
**The doctor of the place before**: a pause on the way sets the film's clock back, and whoever one scene takes over from another then never got to the end of that (`ago` in `film/kit.js`, for the four who do so). He stood among the four units with the first thought over his head.
Paused on the way from nine places: clean. `scripts/travelling-autoplay.mjs --only pause` is there for the first of the two.
