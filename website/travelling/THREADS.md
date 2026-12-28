# Threads: the mesh between the pages (a proposal, 2026-12-28)

**The owner:** "the slides are silo'd which is ironically the thing Neoflix seeks to solve ... the layout itself doesn't provide enough means to give the visitor a sense of the rest of the site, while at the
same time our information is poorly categorised. So the substance is okay but the mesh isn't."

## What is there now

21 pages, 109 sections (`scripts/travelling-threads.mjs` draws it).

- A hospital has no place of its own. Leiden is named on 20 of the 21 pages, Melbourne on 12, Vienna and Philadelphia on 11 each, and nobody can read one of them from beginning to end.
- "How the four compare" is linked from the text of no other page. Eight pages lead to "How long do you keep it?" and it leads to none; "Can two units watch together?" leads to none either.
- The groups in the contents and above the titles ("On film", "On the calendar", "An idea") are scenes of the film. They say where a page hangs in the story and not what it is about.
- In the film the mesh is there: a question is a place in the building and another hospital is another floor. The pages lost the floors.

## The proposal

1. **A section is the unit, not the page.** It carries which hospitals it is about and which subjects (a draft of seven: asking first, who can see it, feeling safe, parents, doctors and nurses, time and
   money, does it help). A page is then one way through the sections, a thread another. In a CMS those are two fields.
2. **Down is the question, sideways is the thread.** The neighbours on the thread stand at both sides of a section, half in sight; sideways goes there, with the film along to that floor.
3. **The marks over the page show the whole site.** Those the thread runs through are lit, so one sees how much more there is and where.
4. **A thread can be read from beginning to end**: Melbourne's whole account, or everything about parents.

Leiden is nearly everywhere, so as a thread it says little: it is the ground the others stand out against. The other three and the subjects tell more.

## What there is to try (2026-12-28)

`threads.js` (Melbourne, eleven stops; Feeling safe, nine; they cross twice) and `Thread.jsx`. Under a section on a thread stands its name, with what comes before and after it. Pressed, the whole thread
lies over the section from edge to edge. Going on along it, the page changes under it and the thread stays where it is; the marks over the page light up where it comes; and the film goes to that hospital's floor.
The line at a stop is out of that section and nowhere else.

Different from the sketch: the neighbours are cards in a strip and don't stand at both sides of the section. For that a section would have to get narrower the moment one follows a thread, and at the
owner's window there is no room for it.

Open, for the owner: whether this is how it should feel; the names and the number of the subjects; whether Leiden is a thread at all; whether the contents should be entered by thread as well.
