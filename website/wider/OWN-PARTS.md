# Our own parts

The owner, 2026-12-29: "Another session should check all the points that refer to the neoflix.care website and start buildding its own parts for it, so it becomes
a coherent whole. It doesn't have to copy the parts of Neoflix.care because those are often worse. But it should adopt the utility."

First the census, then the log. `node scripts/own-parts.mjs --list` counts it again; in `build.sh` it fails when the words of a page send somebody to the old site.

## For the owner

- **The addresses of the four units** stand on our own page now, exactly as on the old one, and it says that nobody has checked them. Question 13 in `QUESTIONS.md` asks.
- Still open from `OLD-TOOLBOX.md`: the PowerPoint, joining the network, the legal lines of the sample protocol. Until then nothing here depends on them.

- **The Word files** can be changed by anybody who takes one, the agreement and the proposal included. Assumed meanwhile that this is all right: they are meant to be adapted, and the last line says where they came from.

## The census (2026-12-29)

At the start: 97 sources under parts, 18 of the 109 parts on nothing else, and 7 links in the words of the pages themselves. For each: what somebody goes there for.

### Links in the words

| Where | What for | Now |
|---|---|---|
| How the four compare: four names, and "on its page" | To read how one unit does it, and whom to write to. **The most missed:** some 25 parts have these pages as their source as well | Own part: a sheet for each unit (round 1) |
| What else can you use it for: "The study" (`/publications/driving-research`) | To read the paper | Stays: it's the paper itself |
| The proposal's note: "The toolbox has a longer example" | A protocol to adapt | Gone: the proposal is a Word file now, and says what it was after (round 4) |

### What is worth having, and isn't here yet

| Old page | What somebody does with it | Here now | To do |
|---|---|---|---|
| 2.3 sample protocol | Takes the text and changes it for the own hospital | The proposal and the agreement, on paper only: "the text is there to be adapted", but it couldn't be | Done, round 4 |
| 2.2 and its PowerPoint | Tells the team about it | How to go about it, but nothing to send or read out | Done, round 3. The PowerPoint is the owner's |
| 13 the four kinds of point | Writes down what came out and who does what | Described, in steps | Done, round 5 |
| 9.2 simple video editing | Wants to cut or blur a recording. The film sends people there as well | One line | Done, round 6 |
| 5.2 case selection | Chooses which recording to show | Half: how long, and what about | Done, round 7: paper 3 has them |
| 14 education | Holds a session with trainees only | A row in a table | Here already: Melbourne's sessions and coaching |
| 16 introducing something new | Uses it for a new device or protocol | A row in a table | Done, round 8: paper 3 has an example |

### The sources (done in round 2; this is how it was judged)

What a source is for: to check who says it. A reader who follows "Toolbox: making it safe" finds a page of advice that doesn't say either. So each becomes what it is.

| Source | Under | What it really is | What happens to it |
|---|---|---|---|
| `units` | 25 | Each unit's own account | Done: the unit by name, to its sheet, which says whose account it is (round 1) |
| FAQ, Quick-start, 3.1, 3.2, 2.1, 2.2, 2.3 | 48 | Advice by the makers in Leiden, partly after their guideline | The guideline (paper 4) or the interviews (paper 2) where those say it, else plainly their advice |
| 5.1, 5.3, 10, 11.3, 13 and its four examples | 21 | Largely the guideline and paper 3 retold | The papers, line by line |
| 6, 7.2, 8.x, 9, 3.3 | 17 | General advice about cameras and files | Their advice, and said so; prices and settings have no other source |
| 1.x, 14 to 18 | 18 | Studies retold, and advice | The studies themselves |

### Can go

What `OLD-TOOLBOX.md` left behind on purpose stays behind. Links from the film (`travelling/places.js`: `SOURCES`, `UNITS[].page`, "How to start, step by step", the aside about
blurring) belong to the story's session: asked in the log.

## Where it stands (2026-12-29, after round 9)

Everything in the census that is worth having has its place. No words on the pages lead to the old site. 57 sources still do, all of them called advice, answers or studies "in the old toolbox"; 4 of the 114 parts rest on nothing else, and say whose advice or count it is.
The heartbeats are off. What is left isn't this session's to do:

- **The story's session** has done what was asked (the Word file beside "Print this", mail addresses as links, the film's links, the columns). It isn't on GitHub yet, so not seen from here.
- **The owner and Veerle:** the PowerPoint, joining the network, the legal lines, whether the four addresses hold, and how long the old toolbox stays beside the new pages. If it goes, the 57 sources need another home first.

## Log

Newest first.

### 10 · The researcher's own strip

The owner, 2026-12-30: "I believe veerle has a webcomic like illustration in one of her papers. That's where the whole large head style is coming from it would be cool to recreate her comic in the current animated style".
**Found:** two. Figure 1 of paper 6 (with Vienna; CC BY) is a strip in four panels, Leiden in blue and Vienna in green; figure 2 of paper 2 (the interviews) is a longer roadmap with the same people. Very large heads without a face, a coat, the body small: indeed.
**Made:** the first, acted out by the story's people, `film/comic.js`, on "Can two units watch together?" as "In four pictures". What is in her panels is in ours: the two camera frames with the same procedure, one list with three ticks and room for comments, the
calendar, the two moderators in directors' chairs with their clapperboards. What they do in between is ours: they see each other from frame to frame; each so kindly takes the other's day; the handshake lasts. Her red is not here (no warm colours).
In hers colour is the hospital, in ours the profession; the note under it says which it is here. **Kept.**

- **For later:** the roadmap of paper 2. Its drawing is under a publisher's licence, so acting it out panel by panel asks Veerle and BMJ first; its advice is on the pages already.
- **Changed outside my own files:** one line in `travelling/Page.jsx` (`DRAWINGS`, so that a page can have these acts), and `--from` in `scripts/wider-stills.mjs`.

### 9 · The other papers

**Expected:** little, since four of them are here word for word. **Read:** papers 1, 4 and 6 again, asking what somebody could use and isn't here. Paper 5's one study is on the pages. **Made:** one short text, from paper 1: what you can't tell from the
picture, and why the monitor belongs beside it. The rest was here, or is about research. **Kept.**

### 8 · What our notes had left out

**Expected:** after round 7, more of the same: papers 2 and 3 are here only as our notes, so what we didn't note was gone for the pages. **Read** both PDFs from beginning to end. Paper 2 holds nothing new of use. **Paper 3, table 1:** two more points that came
back (a light that hardly fitted its sterile bag, the pulse oximeter), and a new ventilator that was introduced through the sessions. **Made:** "When once wasn't enough" on "What changed because of it?", four points with what was tried first, what next, and what
became of it; and "Introducing something new" on "What else can you use it for?", which takes over the old page 16. Both in our own words. **Kept.**

- What it is good for: a point that comes back isn't always a matter of saying it again. That is our reading, and marked.
- **Not made:** a session with trainees only (old page 14). Melbourne's sessions and the coaching are on the pages already.

### 7 · Which recording to show

**Expected:** little; the old page on case selection is general advice, and the wider site's session asked to leave it unless a paper says something. **Found:** paper 3 says how Leiden chose, in its results, and no page of ours nor the old one had
it. It isn't in our notes on that paper either (`readings/recordreflectrefine.json`), so it only turns up in the paper itself. **Made:** five lines on "Who sees it first?", in our own words (publisher's licence). Beginning with one that mostly went well is
ours. **Kept.** Weimar could not be opened from here (the publisher's site gave an error), so whether Melbourne says something on it is not known.

- **Lesson:** look in the PDF, not only in the reading. The two papers we only have notes on may hold more like this.

### 6 · Cutting and blurring

**Expected:** that somebody with a first recording asks whether it has to be edited. The old page says that it can be done, not when. **Made:** a table on "Who sees it first?": showing a part, cutting, words, a face, what else
gives somebody away, and where one does it. The first row is that mostly nothing needs editing: write down the times. That blurring is for outside one's own team follows from how Leiden does it, with people recognisable in its own sessions,
and from paper 6. The rest is ours and says so. No programs by name: which one is allowed is for IT, and names go out of date. **Kept.**

- Merged: the wider site's four corrections to the unit sheets (its round 120). **Lesson:** "everything in its account" was not quite everything; somebody else has to lay it beside the source.
- **Seen:** with the marks and a line more, Melbourne's sheet took two sides of paper: one part had become too long to break over the columns. What everybody signs stands under "What staff are asked" now. A sheet that is changed has to be printed again.
- **Asked, the story's session** (`page.css`): a sheet with three parts in two columns read down as well, as from four parts on. Between 837 and some 1000 px wide, the owner's window included, a short first part leaves a hole beside a long one (`points`, `team`).
- **Asked, the story's session:** the film's aside about blurring to lead to this part.

### 5 · What came out of a session

**Expected:** that a point is lost between the session and the week after. How Leiden follows points up was described well, but there was nothing to write on. **Made:** a sheet, "What came out of a session", on "What changed because of it?", and as a
Word file: the session, one point (to copy for each of the others), and where each of the four kinds goes. The last two lines are "When we look again" and "Had it changed by then?", because that's how Leiden found out about the gloves.
The four kinds are paper 3's; the form is ours and says so. No names with what was seen, as in the agreement. **Kept.**

- The illustration session drew nine marks for the unit sheets. They, and those of the older sheets, show on `/sheets/<id>` as well now (`pages/Plain.jsx`).

### 4 · Word files, to write in

**Expected:** "The text is there to be adapted", the proposal says, and it could only be printed. In the old toolbox one could at least copy it. **Made:** seven sheets as a Word file (`WORD` in
`content/own-sheets.js`, `scripts/build-sheets-word.mjs`), made at each build from the same text, so they can't drift: room beside everything that has to be filled in, a mark on what stands between
brackets, boxes to tick for the chair. **Looked at** in LibreOffice, not in Word itself. **Kept.** The link stands on `/sheets/<id>`; the button beside "Print this" on the page is the story's session's (asked).

- The proposal's note no longer sends people to the old site for a longer example. It says where it comes from, and why consent is left open.

### 3 · Telling the team

**Expected:** that somebody who has read "Tell everybody" wants to send something the same day. The old toolbox has a PowerPoint for this, and advice about transparency. **Made:** a sheet, "What you can tell the team"
(`content/own-sheets.js`): a message to send round, two sentences for the handover, and four questions to have an answer to first. On "Is your team all right with it?", and linked from the steps. The words are ours and it says so;
what the team should know beforehand is Leiden's guideline (paper 4, figure 2). The PowerPoint stays the owner's.

### 2 · The sources

**Expected:** that much of "Toolbox x" is the guideline or paper 3 told again. **Found:** more than half. Each line was laid beside the papers, among them figure 2 of the guideline, which is a picture and so not in the readings. From 104
sources that lead to the old site to 48, and from 13 parts that rest on nothing else to 4: the clips, the camera settings, what to agree on before parents watch, and the 58 sessions. Those have no other source, and say whose advice or count it is.

- **New ground:** the rules on privacy for what a family will want to know (GDPR, article 13, looked up), and the white paper by Hollnagel and others for the two ways of looking. It says that the two go together, which the old
  toolbox leaves out, so the note does say it.
- **The name:** what still leads to the old site is now called "Advice in the old toolbox", so that nobody takes it for a study.
- **Read again** by the wider site's session against the full papers: in six places one sentence had lost its only source (assessment, what to agree on after an incident, cutting off the beginning). Put back, so with the sources of later parts it
  is 57 now. Its rule is better than mine: ask of every *sentence* who says it. (That an incident is reported in the usual way is in paper 4 as well, under its lessons.)
- **Lesson:** a source per part hides which line it is for. "Step by step" quoted an American survey without naming it (Hill 2026, added).

### 1 · How each of the four does it

**Expected:** that people miss the units' pages most, because every comparison here is short "so without the exceptions", and the exceptions and the address were elsewhere.
**Made:** a sheet for each unit (`content/units.js`), everything in its account, the same nine headings in the same order, so that two can be laid side by side, for instance in front of a
privacy officer. As a sheet it has an address, prints on one side of A4 and can be looked up, without a line of new code. Where a unit doesn't mention something it says so.
The source `units` became the unit itself by name under each part. The old four pages now lead on to ours, and are listed there as the old text.
**Looked at:** 1185, 384, and on paper. The first version had a hole in its left column, since the part about families was too long to break; "Can parents see them?" is a part of its own now, and that is also
what people ask. **Kept.**

- **Seen:** Vienna's account (parents aren't asked, and can opt out) and paper 6 (consent before recording) are both on its sheet, unresolved: question 7.
- **Not taken over:** the drawings and Melbourne's three pictures (question 9), and the word lists "Pros" and "Cons" as such.
- **Lesson:** a page of ours in between is only honest if it says whose account it is; otherwise 25 parts end at ourselves (the wider site's session).
- **Not said:** when three of the four were written. The sheet says that too.
- **Asked, the story's session:** an address on a sheet as a link that opens the mail; and `UNITS[].page` to `/sheets/<unit>`, where the film leads to a unit.
