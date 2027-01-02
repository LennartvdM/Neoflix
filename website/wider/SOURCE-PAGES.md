# The pages the sources lead to

The owner, 2027-01-01: "a lot of links point towards the old site … this needs to be completely integrated site so all that content needs its own page on the current site. So new links, and new content, on here."

Counted that day, in what goes to Framer: 222 links to 32 old pages, nearly all of them sources ("Where this is from", "From:"). Three quarters go to the six papers.

## What somebody wants who follows one

They have read something and want to know who says so. So a page for a source answers that first: what it is, whose it is, where the real thing can be read. Then what it found or advises, and how far that goes. It is not
a copy of the old page, and not a second telling of what the site says already: it leads back to that.

## The shape

**A page for each paper.** Its address is that of the old page with another beginning: `/publications/practical-guidance` is `/questions/practical-guidance`. Always in this order:

| Part | What it is | From |
| --- | --- | --- |
| The answer | What was done, what came out, what wasn't studied | `content/papers.js`, as it was written for Veerle |
| The paper itself | Title, authors, journal, licence, the DOI, and the PDF where the licence allows us to hand it out (four of the six) | `pages/publications/records.js`, never retyped |
| In numbers | The figures the rest of the site rests on | The paper |
| What it says | What fits that paper: for the guideline what made it work, each with the way to where the site goes into it. Between them a few passages, word for word | The paper. Passages only from the four with an open licence |
| What to bear in mind | Its limits | The paper's own |
| Where we've used it | Every part of the site that names it | Counted at each build |

The whole text is not set here again. Who wants to read all of it wants the tables, the figures and the references too, and those are in the PDF.

**One page for the toolbox's advice**, "Advice from the team in Leiden" (`/questions/advice-from-leiden`, sixteen parts; `ADVISED` says which old page is which part), and not twenty-five. A source such as "making it safe" is a part of it, with an address of its own, so one lands on
what they say about that. Most of the old pages come down to a few lines once what the site says already, and what has no source, is taken off. It says plainly that it is advice from experience and not a study. Under each part stands where we've
used it.

**They are ordinary pages.** So they have a peek, a column, print, a phone version, a place in the search and two kinds of rows in Framer's CMS without anything new being made for it: no new kind of part, no new field and no layout
of their own. On the contents they are a group of chapters, "What it rests on", and in the order of the site they come after everything else. They are on no thread and are no place in the story; they borrow a picture from it.

## Only what is in the sources

No considerations of our own on these pages, and none of the owner's: to Veerle it would be strange to find them here without a source in her work. What isn't in her work or in the material that is on the site already, is told to the owner in
the session. It doesn't go on a page, and not on the list of questions for Veerle either (the owner, 2027-01-01, through the story's session).

## Where it is

| | |
| --- | --- |
| The pages, and what is worked out for them | `content/sources.js` |
| Where a name leads | `LINKS` and `NAMES` in `content/places.js`; `SOURCES` in `travelling/places.js` (the film's) |
| The check | `scripts/own-parts.mjs`, in `build.sh`: a link to the old site fails the build, and so do words about "the old toolbox" (`WAITING`, for what had no page yet, is empty) |

**To make the next paper:** its parts in `PARTS`, its place in `SOURCE_PLACES` (`as`: its name in `from`) and `SOURCE_HOMES`, something to stand beside it in `BESIDE` (`travelling/threads.js`), and `SOURCES`/`LINKS` to the new address.

## In Framer

- The pages and parts are rows like the others. Their Chapter is "Where it comes from", which the contents page there has no list for yet: a fourth one, filtered on that.
- The four PDFs have to go up once (`framer/send.mjs` names them under "by themselves"). Until they are in `on-framer.json` "as a PDF" leads to the journal there.
- `moved.html` sends every old address to its page here: the 74 pages of the toolbox, the papers and their PDFs. It is made by `framer/moved.mjs`; Framer's own copy has to be replaced by it at a release.

## Still to do

Nothing that is known. Veerle hasn't seen the introductions to her papers yet (question 12 in `QUESTIONS.md`).

## Log

- **2027-01-02, doodles** (the owner, about the scenes in cards: "like giant buttons which clogs up the structure, and they're interactive but not functional", "poured into the concrete without fighting with the text, but also avoiding overlap, just freed from any layout schemes", "It should feel like doodles [...] the whimsical ways they're positioned").
  The thirty scenes and the round are gone. The chapters are a name and a sentence, close together in one column. In the margin stand drawings without frames and with nothing to point at (`wider/figures/doodles.jsx`), along one dotted line from the camera at the top to the pencil that draws it at the end; a few have strayed, to a heading or the rule.
  They have a strip of their own, so they can't come over the text however long it gets; in a narrow window they are smaller, on a phone and on paper they aren't there. Each group has its words in `alt.js`.
- **2027-01-02, one page to come back to** (the owner: "Merge with contents"). Neoflix in short is no page of its own any more: the contents (`/questions`) begins with it. The round and the three steps, looking something up, every chapter with its scene and its answer
  (`Chapters`, `travelling/Page.jsx`), then the story in pictures (without the answers, which stand above it now, so in two columns) and what there is to use. The list of sources at the end went: they are a group of chapters. The words over a page's name lead to its group there (`/questions#reflect`),
  and the logo does what it did. Who comes from a page sees "You were here", and "Back to …" in the bar. What is said below of `/questions/in-short` holds for that.
- **2027-01-02, Neoflix in short, drawn** (the owner: "it could use lots of micro illustrations to liven it up and pre-empt the need to read"). Thirty scenes, one for each page of the site, and the three steps as a round at the top (`wider/figures/shortly.jsx`, its words in `alt.js`).
  Each shows what its sentence says, not only what it is about, and is made of the glances' own parts. What can be counted in one is a number of its page: 11 hours, 28 people, 120 points with 84 tips, 19 differences of which 7 led to something, 20 infants. A new page needs its scene (`figures-check`).
  The line about a mistake says only what stands in both wordings of that chapter, since the new one waits for Veerle.
- **2027-01-02, Neoflix in short** (the owner: "the page swipe is too much for flicking between record, reflect refine", and "a compendium that simplifies the structure that the site itself refers back to whenever people feel lost"). `/questions/in-short`, its words in `content/in-short.js`:
  every page of the site once, in the order of the steps, with its answer in a sentence. Every page leads up to its own group there: by the words over its name (`Up`, `travelling/Page.jsx`; they no longer lead from chapter to chapter) and by "In short" in the bar.
  Going there and back is a short fade, the film stays where it is, the page says "You were here", and back is as far down as one was. It is left out of the search, and the build fails when a page isn't on it.
- **2027-01-02, a trial on three chapters** (the owner: "keep thinking about whether the full text chapters are coherent", "record reflect refine threaded and laced", "Try three chapters"). `what-is-recorded`, `the-first-look` and `what-changed`:
  over the name stands which step it is, with the way to the other two (`Step`, `travelling/Page.jsx`, from `PHASES`), and each ends by handing over to the next ("And then …"), the third back to the first. Ruben's recording from the film goes through all three.
  The parts are in the order one needs them, and what was told twice is told once. Nothing new is claimed: the handovers rest on the film and papers 3 and 4. The other chapters wait for what the owner makes of these.
- **2027-01-02, on a phone.** A table with one column of text said its heading again on every card ("Nine months in Leiden", eight times). It stands over them once now, on every page (`page.css`).
- **2027-01-02, read beside the papers.** By somebody who hadn't written it, some 310 statements against the PDFs and the old pages. Every number and every quote was right. One thing was wrong (the commands during an intubation never came back: that was the light that didn't fit its bag), and
  some twenty said a little more than the source, or left out who it was about: an example of a trial without the family, "no time to ask" without "the patient". Put right, here and in `papers.js`. Old addresses go to their page here now (`framer/moved.mjs`, checked in the build), and
  "Where we've used it" stays off paper.
- **2027-01-02, the rest of the advice.** Thirteen more parts on the advice page, each from one to three old pages. Nothing leads to the old site any more, and no page speaks of "the old toolbox": a reader knows of one site, and the advice is from the team in Leiden. Where the thing itself
  could be named, it is: Peltier (1969) for the history, Brooks (2021) for a study, the paper with Vienna for watching together. Sources nobody named any more went (8.1, 13 with its examples, 14, 16, 18, 2.2): what they say is in record-reflect-refine or on the pages already. In the search a source comes
  after the page that answers the question (`find.js`).
- **2027-01-02, all six papers.** The review, the interviews, record-reflect-refine, the vocal cords, and Leiden and Vienna. Nothing leads to `/publications` any more; 135 links to the old site became 39, all of them to the toolbox. From the two papers under a publisher's licence
  nothing is quoted, and their pages rest on our own notes (`system/content/readings/`). What the papers say differently from each other (47 or 48 procedures, who took over whose face masks) isn't decided here: it's on the list for Veerle already.
- **2027-01-01, the shape and two pages.** The guideline (59 links) and the advice page with its first three parts (25 links: 3.1, quick start, the FAQ). 222 links to the old site became 138. Every page's list "In the old toolbox" went from under its sources: on neoflix.care that
  led to the old site as well, and what was worth having there is on the page itself.
  Also: the first column of a table gets at least 188 px (`layout.css`), because long names were squeezed in a narrow frame as soon as a table with two columns had no figure in its place. The checks are green; `travelling-pages` has one fault
  ("pointing": without the film "We already debrief" loses its column) that the version before this has too. Its ten parts are too much for this machine at once: one by one (`travelling-pages.mjs <part>`) they are fine.
