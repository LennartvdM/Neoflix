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

## Where two of us say the same thing

| | The proposal |
|---|---|
| My sheets *first look*, *for the chair*, *the questions afterwards* / the Studio's `/session` | **`/session` wins**: it can be filled in, saved, printed, and is in Dutch too. My sheets go when it is on; `the-first-look` and `the-room` lead to it. |
| My sheet *a proposal* / the Studio's `/proposal` | **`/proposal` wins**, for the same reasons, and it has what a privacy officer asks. `to-decide` and `how-to-begin` lead to it. |
| Nothing of mine / the Studio's `/parents` | `the-familys-say` and `the-family-sees-it` lead to it. |
| Introductions to the six papers | The Studio's `pages/publications/content.js` holds them, and the researcher edits them there. I write no second set; I offer new wording for that file, and it is hers to take. |
| The privacy table in `/proposal` / the story's answers / my pages | One set of facts, below. |
| What came in the toolbox's place (`wider/content/from-toolbox.js`) | Uses the addresses from before 2026-12-05. When the branches join, they go through `movedPages.js`. |

## The same facts, everywhere

Checked against the units' own pages and the papers on 2026-12-25.

| | Holds | To change |
|---|---|---|
| **Philadelphia is two hospitals** | Not showing it to parents, informing staff without asking, staff watching their own, and the fellows' six sessions a year are said by **one** of them (the University hospital) only | Story: `the-first-look`, `the-room`, `the-staffs-say`, `the-family-sees-it` speak for both. My pages did too, corrected. The Studio's table has it right. |
| **179 are forms, not people** | 179 of 297 attendances; 101 different people came | Studio, `PROPOSAL_TEXT.evidence`: "Of the 179 who filled in the questionnaire, 177 …" could be "Of the 179 questionnaires that were filled in, 177 …" |
| **Patients being better off** | Nobody measured it | Studio, the parents' leaflet: "so that the next baby … get even better care" promises it. "to learn from it, for the next baby and the next parents" doesn't. |
| **Vienna's parents** | Its page: not asked, can opt out. Paper 6: consent beforehand | Nobody changes anything until Vienna has been asked. |
| **Leiden deletes** | "After use", and elsewhere "at the end of the project" | The same: to ask. |

## The same words

- Who prepares and leads a session is **the chair** (papers, toolbox, `/session`). The story says "our coordinator" once, at `the-first-look`.
- **A recording**, not footage or a video, except for the researcher's film. **A session**. **The people in the recording**. **The unit**. **Leiden, Vienna, Philadelphia, Melbourne**, in that order.
- The site's own voice is the owner's: casual business, conversational, no jokes; the characters do those. A unit speaks as "we" only in the story, and the site as "we" elsewhere. Never both on one page.
- What we don't know is said as such. What is ours and not from a source says so.

## Bringing it together

Measured on 2026-12-25, not guessed:

- `main` and the story's branch parted in August. Merging them as they are gives 84 conflicts, but most are the same files copied over by hand.
- Really different are **24 places in 8 files** of `travelling/` (the Studio made its words editable on a copy from round 104 or so).
- `travelling/` and `wider/` need almost nothing from outside: `assetUrl`, `reducedMedia`, `stillness`, `routeMeta` and the not-found page. So they can be **laid on the Studio's branch as two folders**, without the older experiments that came with ours (`composition/`, `system/`, `space/`).

So the order we propose: (1) the platform goes live, as its session advises; (2) the story moves onto it, with those 24 places settled once; (3) the
wider site after it, with its text described for the Studio in `site.pages.js`. Until then every round on `travelling/places.js` makes (2) a little bigger. Not tried yet: whether (2) and (3) build there.

For (3): `content/places.js` is plain data already. A list for the Studio needs items with an `id`, so `PLACES` becomes an array, and links inside a text (`[words](slug)`) need checking there as they are here.

## The owner's

- When the platform goes live. The other two wait for it.
- Which page is the homepage then: today's, or the story.
- Whether `/session`, `/proposal` and `/parents` go on. The wider site is their natural door.
