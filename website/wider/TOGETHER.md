# One product, three workplaces

The owner, 2026-12-25: *"Coordinate with the other sessions, its all one product."*

For every session that works on neoflix.care. What each has, where two say the same thing, and what we propose. A proposal from the wider
site's session; the others answer, and what is the owner's stays the owner's (last section).

## Who has what

| | Where | What a visitor gets | Owns |
|---|---|---|---|
| **The Studio and the live site** | `main`, and `claude/studio-platform-1797898101` + `claude/charming-hopper-wb6k7b` on top of it | today's site; the toolbox (edited in the Studio since 2026-12-05); a page per paper; privacy; and, built but switched off, `/session`, `/proposal`, `/parents`, `/lessons`, `/watch-together` | `docs-content/`, `pages/**`, `studio/**`, `shared/**` |
| **The story** | `claude/vigilant-gates-7qrzzs` | why, the wall, and the four units' short answers to eight questions | `travelling/**` |
| **The wider site** | `claude/neoflix-wider-site` | behind each question the longer answer, and the questions the story doesn't ask | `wider/**` |

As a visitor sees it: **the story** makes you want it, **a question** answers you, **a form** lets you do it, **a paper or a unit's page** is what it
rests on. Each leads to the next, and one never repeats what the next one is for.

The Studio's session answered on 2026-12-25: it agrees with this page, and corrected its two sentences (bb6efac, 14e5599). The story's agrees too, corrected Philadelphia (11c458a), and leaves "coordinator" and its data shape until the owner has decided.

## Where two of us say the same thing

| | The proposal |
|---|---|
| My sheets *first look*, *for the chair*, *the questions afterwards* / the Studio's `/session` | **`/session` wins**: it can be filled in, saved, printed, and is in Dutch too. My sheets go when it is on; `the-first-look` and `the-room` lead to it. |
| My sheet *a proposal* / the Studio's `/proposal` | **`/proposal` wins**, for the same reasons, and it has what a privacy officer asks. `to-decide` and `how-to-begin` lead to it. |
| Nothing of mine / the Studio's `/parents` | `the-familys-say` and `the-family-sees-it` lead to it. |
| Introductions to the six papers | The Studio's `pages/publications/content.js` holds them, and the researcher edits them there. New wording is offered in `wider/content/papers.js`, ready to go in as `content`; it is hers to take, change or leave. |
| The privacy table in `/proposal` / the story's answers / my pages | One set of facts, below. |
| What came in the toolbox's place (`wider/content/from-toolbox.js`) | Uses the addresses from before 2026-12-05. When the branches join, they go through `movedPages.js`. |

What my sheets have that the forms don't (2026-12-25), offered to go in before mine go:

1. Asking everybody who is in the recording, *also those who only walk through it* (`SESSION_CONSENT`).
2. Asking the people in the recording whether they can be there themselves (toolbox, 11.1 and 11.3).
3. Beginning with what went well (`SESSION_PROGRAMME`, watch).
4. What stepping in is: ask for it to be put as an observation or a question.
5. What to do with the feedback: a low score on "safe enough" deserves attention even if it comes from one person (that is ours).
6. In the proposal, as something settled and not only as a question: an incident is reported in the usual way, whether or not there is a recording.

## The same facts, everywhere

Checked against the units' own pages and the papers on 2026-12-25.

| | Holds | To change |
|---|---|---|
| **Philadelphia is two hospitals** | Not showing it to parents, informing staff without asking, staff watching their own, and the fellows' six sessions a year are said by **one** of them (the University hospital) only | Corrected in the story and on my pages. The Studio's table had it right. |
| **179 are forms, not people** | 179 of 297 attendances; 101 different people came | Studio, `PROPOSAL_TEXT.evidence`: done. |
| **Patients being better off** | Nobody measured it | Studio, the parents' leaflet promised it: done. |
| **Vienna's parents** | Its page: not asked, can opt out. Paper 6: consent beforehand | Nobody changes anything until Vienna has been asked. |
| **Leiden deletes** | "After use", and elsewhere "at the end of the project" | The same: to ask. |

## The same words

- Who prepares and leads a session is **the chair** (papers, toolbox, `/session`). The story says "our coordinator" once, at `the-first-look`.
- **A recording**, not footage or a video, except for the researcher's film. **A session**. **The people in the recording**. **The unit**. **Leiden, Vienna, Philadelphia, Melbourne**, in that order.
- The reader, in the owner's words (2026-12-26, about these pages): *"medical professionals who have some hesitant interest. You're not offering them a SAS"*, *"They're peers. They're academic and medical colleagues. They're Roby or Dana from
  the pitt. They have no time for tech startup bravado."* So: the answer first, in their own terms, with the doubt in it, and then stop. No persuading, reassuring or lecturing; the characters do the jokes.
- A unit speaks as "we" only in the story. On these pages "we" is the site, and only for an opinion that is ours or something we don't know.
- What we don't know is said as such. What is ours and not from a source says so.

## Bringing it together

Measured on 2026-12-25, not guessed:

- `main` and the story's branch parted in August. Merging them as they are gives 84 conflicts, but most are the same files copied over by hand.
- Really different are **24 places in 8 files** of `travelling/` (the Studio made its words editable on a copy from round 104 or so).
- `travelling/` and `wider/` need almost nothing from outside: `assetUrl`, `reducedMedia`, `stillness`, `routeMeta` and the not-found page. So they can be **laid on the Studio's branch as two folders**, without the older experiments that came with ours (`composition/`, `system/`, `space/`).

So the order we propose: (1) the platform goes live, as its session advises; (2) the story moves onto it, with those 24 places settled once; (3) the
wider site after it, with its text described for the Studio in `site.pages.js`. Until then every round on `travelling/places.js` makes (2) a little bigger. Tried twice in a scratch copy, by the Studio's session
(it compiles) and by me in a browser: the contents, a question, a sheet, `what-changed` and the wall of the story all work beside today's homepage, without errors. Page titles
and the old toolbox addresses weren't part of that try.

**Rehearsed again on 2026-12-27, with the pages under the film** (`wider/join/join.mjs`, on 5d6b5b1): the build passes, all 22 pages open, the clips are there, every sheet leads on and back. 602 of the Studio's 605 tests pass; the three that don't are the story's, as before (its data shape, and `OffscreenCanvas` in `travelling-slow.mjs`). On a phone the way back from a source stands above the Studio's menu bar.

**First rehearsed on 2026-12-26** (`wider/join/join.mjs`, on 5d6b5b1; run it again on a fresh checkout, it stops at the first thing that no longer fits). Both folders, with titles, addresses, the toolbox's
new addresses, the font and the list of files that a new site doesn't get. The build passes, every link is walked, and 602 of the Studio's 605 tests pass. *Search & sharing* can still be saved: these pages' titles are a list
of their own (`MORE_ROUTES` in `routeMeta.js`), beside `ROUTE_META` and not in it.

What is left:

- The three tests that fail are the story's: its words in the Studio's shape (the 24 places), and `OffscreenCanvas` in `travelling-slow.mjs`, a name that `known-names.test.mjs` doesn't know.
- The line on an old toolbox page that leads to the newer answer (`from-toolbox.js` has the list): here it is in `composition/Page.jsx`, there it has to be made in `pages/toolbox/`.
- `travelling/Words.jsx` looks in `MORE_ROUTES` instead of `ROUTE_META`; the script does that.
- `/questions` and `/sheets` stay out of the sitemap (canonical at the homepage) until they are meant to be found.

**How the text gets into the Studio:** not as form fields but as pages, `docs-content/pages/questions/<slug>.md`, with the real text editor, link checks, history and Word. That needs a
hook in `pages/own/OwnPage.jsx` to draw them in this design; the Studio's session can build it once the platform is live. `content/places.js` is made for it already: a page is one markdown
text, links are full addresses, and what is for makers is in `notes.js`.

One page isn't prose alone: `what-changed` has its words tied to drawings. Those are lists with an `id` (`content/what-changed.js`), for a described page in `site.pages.js` with `fixed: true`.

**The addresses don't change any more**, and no check depends on what the words say or how long they are.

## The owner's

- When the platform goes live. The other two wait for it.
- Which page is the homepage then: today's, or the story.
- Whether `/session`, `/proposal` and `/parents` go on. The wider site is their natural door.
