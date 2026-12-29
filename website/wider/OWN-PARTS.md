# Our own parts

The owner, 2026-12-29: "Another session should check all the points that refer to the neoflix.care website and start buildding its own parts for it, so it becomes
a coherent whole. It doesn't have to copy the parts of Neoflix.care because those are often worse. But it should adopt the utility."

First the census, then the log. `node scripts/own-parts.mjs --list` counts it again; in `build.sh` it fails when the words of a page send somebody to the old site.

## For the owner

- **The addresses of the four units** stand on our own page now, exactly as on the old one, and it says that nobody has checked them. Question 13 in `QUESTIONS.md` asks.
- Still open from `OLD-TOOLBOX.md`: the PowerPoint, joining the network, the legal lines of the sample protocol. Until then nothing here depends on them.

## The census (2026-12-29)

At the start: 97 sources under parts, 18 of the 109 parts on nothing else, and 7 links in the words of the pages themselves. For each: what somebody goes there for.

### Links in the words

| Where | What for | Now |
|---|---|---|
| How the four compare: four names, and "on its page" | To read how one unit does it, and whom to write to. **The most missed:** some 25 parts have these pages as their source as well | Own part: a sheet for each unit (round 1) |
| What else can you use it for: "The study" (`/publications/driving-research`) | To read the paper | Stays: it's the paper itself |
| The proposal's note: "The toolbox has a longer example" | A protocol to adapt | Own part, see below |

### What is worth having, and isn't here yet

| Old page | What somebody does with it | Here now | To do |
|---|---|---|---|
| 2.3 sample protocol | Takes the text and changes it for the own hospital | The proposal and the agreement, on paper only: "the text is there to be adapted", but it can't be | A file to write in |
| 2.2 and its PowerPoint | Tells the team about it | How to go about it, but nothing to send or read out | A message to the team, one sheet. The PowerPoint is the owner's |
| 13 the four kinds of point | Writes down what came out and who does what | Described, in steps | A sheet to fill in, with "when we look again" |
| 9.2 simple video editing | Wants to cut or blur a recording. The film sends people there as well | One line | A small part of its own |
| 5.2 case selection | Chooses which recording to show | Half: how long, and what about | A few lines, if the papers have them |
| 14 education | Holds a session with trainees only | A row in a table | Look at what Melbourne does, in Weimar |
| 16 introducing something new | Uses it for a new device or protocol | A row in a table | Probably enough |

### The sources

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

## Log

Newest first.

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
