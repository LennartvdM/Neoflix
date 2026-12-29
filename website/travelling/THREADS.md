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

## How it works now (2026-12-28)

The owner, after the first two threads: "you have a clean slate to build the layout of your dreams"; "right now the side bar is an index of the page, but that valuable real estate can be used for more
pressing matters"; "dynamic context sensitive interfaces".

- **One column beside the text, on every page** (`Column.jsx`, `captions.js` `besidePage`). The film at its top; under it "More about this": two to four sections on other pages about what one is reading
  now. It goes along with the text. Before there were two layouts (a strip above, or a column) and a list of the page's own parts that came loose; both are gone.
- **What comes first** (`near.js`, 370): the sections that have most in common with this one in words, then in threads, and not what has been offered all the time already (`node scripts/travelling-near.mjs full` lists it all). By the nearest alone, "Who comes, and how often" led to Vienna's
  password. Where the hospitals are compared, the rows are about the subject and the hospitals are names under them.
- **A page says what it is about**, over its text: "Contents › Does it help?" (`ABOUT` in `threads.js`, one subject at the most, by hand). Pressed, all there is on it opens in the column. Five pages have none: "What does a session look like?", "Can two units watch together?", "What else can you use it for?", "How the four compare" and "What do you record?".
- **A thread's name opens all of it**, down the column, with where one is. Go along it and the page changes, the column stays, and the film goes to that hospital's floor. The marks light up where it comes.
- **The end of a page** leads on along the thread one follows, by scrolling on as well; without one, in the order of the site (`On` in `Page.jsx`).
- **The contents have all twelve there**: by hospital, or by subject.
- **What is on the page** is one line in the bar: the section one is in, with the others under it.
- On a phone there is no column: there one chooses a hospital or a subject in the contents, and under a section stand two ways on, chosen as in the column (`Thread.jsx`).

For a CMS: a section has its hospitals and its subjects as fields, and per thread a line of its own if its name doesn't say it. All else follows from that; nobody makes a link by hand.
`scripts/travelling-check.mjs` fails when a stop is a section that isn't there.

Open, for the owner: the names and the number of the subjects (eight, a draft, laid beside a second list that the session of the texts made without seeing it: they agreed on most; "On your own ward" was a heading on five pages already); whether the threads should have a colour or a drawing of their own.
