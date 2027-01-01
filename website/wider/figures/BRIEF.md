# Illustration for the pages: the brief

The owner, 2026-12-28: "Can you spin up another heartbeat session that starts thinking about illustration either fun or functional or diagram/charts/sankey/micro
infographic to make the texts less of a slog? And make sure it knows its open ended and doesn't idle waiting for check ins".

## Since 2026-12-28, 08:42: together, not instead

The owner, passed on by the story's session, word for word: "The illustrations shouldn't cannibalise the text but enrich the text though the text can be rewritten to use the illustrations where appropriate.
We're going to handhold the user through everything and the tex and illustrations can overlap and dance and riff and interact".

**This goes before what is said below about taking the place of reading.** A figure stands with its text and the two do something together. No more `instead` with the words folded away. The story's session makes the
first page like this (Who is in the room?) and sends the pattern. What each figure took away, and what the two could do: `LOG.md`, "Together".

## What it is for

The pages at `/questions/<slug>` (21 of them, and the contents) are good and honest, and they are a lot of reading: at this moment 28 tables, 14 pieces of prose, 18 lists and 15 sets
of steps, against a handful of small drawings. Somebody who has ten minutes between two shifts should be able to look at a page and already know half of it.

**So a figure takes the place of reading; it does not come on top of it.** Where one carries a table or a paragraph, that text gets shorter, folds away or goes (ask the wider site's
session, see below). A page that is longer after you than before is a page that got worse. A decoration that says nothing is allowed too, if it is funny or lovely and small.

## Open ended

This has no end point and nobody checks in on it. The owner gives a steer now and then; without one you choose.

- **Don't wait.** Not for an answer, not for a merge, not for a go-ahead. Never end on a question. A decision that is really the owner's goes in `LOG.md` under "For the owner", with
  what you assumed in the meantime, and you go on with that.
- **One turn is as many rounds as you can do well**, not one. The two heartbeats are a safety net for when you stopped, not the pace. When a round is done and pushed, take the next.
- **"Nothing worth doing" is not a result here.** When a list is empty, look again: photograph every page and take the longest stretch without anything to look at; take a figure you
  made ten rounds ago and make it better or throw it out; try a kind you haven't tried yet; make three of one and keep the best.
- Dead ends are fine and are logged. Risk something now and then.

## Ways to go (a start, not a list to tick off)

- **Charts of what is counted.** Leiden before and after (63 to 77 percent, 39 to 65), Norway (196 to 144 seconds), what the 64 sessions in Melbourne were, how long each keeps a
  recording (after use, 28 days, 45 days, seven years) on one line of time.
- **Flows and sankeys, where something really divides.** 95 programmes asked, 52 answered, 8 use it, 9 would like to and can't. 139 mothers on Pemba: 126 comfortable, 1 not, 12 did not
  answer. From a recording to a session: who can still say no, and where it leaves the path.
- **Diagrams of how it works.** The path of one recording. Who sees it, in what order, in each of the four units, side by side. A session of half an hour as a strip of time. Where a camera
  can hang, and what it sees from there. Who sits where.
- **Micro infographics in a line of text or a cell of a table**: a small bar beside a percentage, seventeen little heads for "about seventeen of us", a dot for every session.
- **Fun.** The characters doing in the margin what the text says, or just not managing it. A gag that comes once.
- The three pages with the longest walls of text first; which those are, measure yourself.

## What holds (the owner's words and decisions, and what we learned)

- **The look is the film's**: pale blue-grey ground, indigo and teal, soft outlines in a figure's own colour, white cards. **No warm colours except on footage (`film` on `Person`, `Head`, `Child`, `Bed`; `Recorded`; `real()` from `travelling/film/palette.js`), no black.** And that footage is washed until one points at it, except where it is the subject (the owner, 2026-12-29: "a spot colour that only works if it's the focus of the story"; `.nfg-film`). The characters have big round heads
  (cap, mask), **no faces**, small bodies, loose round hands. Leaning towards Work Chronicles without taking its style. Nothing cute for its own sake: "corporate whimsy", tasteful.
- **For medical colleagues** with little time and some hesitation ("They're Roby or Dana from the pitt"). No startup bravado, no exclamation, no icons-in-circles slide deck. No brains, light
  bulbs, gears or other "cerebral" symbols. A caption is one plain line; the humour is in the picture, never in the caption.
- **Numbers are sacred.** Every number in a figure is in `wider/content/` already, with its source, and stands there with the same source under it. Nothing estimated, smoothed or
  added up that the source doesn't add up. Axes start at zero or say plainly that they don't. Small numbers look small (nineteen recordings are nineteen dots, not a bar of a hundred
  percent). What a study cannot show, the figure doesn't suggest: no arrow from review to survival. Units are not ranked against each other. Read the `dataviz` skill before a chart.
- **Verbatim passages, film subtitles and the units' answers are not rewritten.** Text from papers with a publisher's licence is not copied.
- **Movement**: once, when it comes into view, or under the pointer; nothing loops, nothing turns by itself. With `prefers-reduced-motion` and on paper it stands finished. Every figure has
  its content in words too (a text alternative, or the table folded under it).
- **Words that are marked** get one marker everywhere: a crisp stroke in the turquoise of the nurse (`--highlighter`, `travelling/page.css`; the owner, 2026-12-29: "the text highlighter should carry the turquoise of this
  nurse. The grey smudge doesn't work"). In a walk that goes by itself (`.nfg-marker`); elsewhere `.nfg-stroke`, with `.on`. No blur, no other colour.
- **Light**: SVG, HTML and CSS, drawn from data. No chart library, no second WebGL canvas (the film is already running beside the page), no images from outside, no fonts from outside, no
  cookies. In its own lazy chunk.
- It has to be good at **1026 by 712** (the owner's window) first, then at 1440 by 900, and it may not break on a phone 384 wide or in print.

## Where things are, and whose

| | whose |
|---|---|
| `wider/figures/**`: the figures, their css, where each one stands, this brief and `LOG.md` | **yours** |
| `wider/content/**`: the words, tables, numbers and sources of the pages; `wider/film/`, `wider/Act.jsx`: the small living drawings | the wider site's session, `session_0192rgp9LxNJaextEKREDtKt`, branch `claude/neoflix-wider-site` |
| `travelling/**`: the story, the film, the frame of a page (`Page.jsx`, `page.css`), the preview | the story's session, `session_0192rgp7SgqkAmqySQeC3vFf`, branch `claude/vigilant-gates-7qrzzs` |
| the film's engine | the performance session |

You do need one door into the page. **Make it yourself, small**: in `travelling/Page.jsx`, only where the parts of a page are drawn (`Part`, and the row of parts around it), so that a figure
from `wider/figures/` can stand before, after or in place of a part, by the part's name. Where a figure goes is said in your own file (`wider/figures/where.js`, or a better name), not in
`more.js`. Everything else in `travelling/` stays as it is; if you need more, say so in a message and go on with something else meanwhile.

When a figure makes words superfluous, send the wider site's session one short message with which words, and go on; it decides. Read `travelling/README.md`, `ONE-SITE.md`,
`wider/SHAPE.md` and `wider/DRAWINGS.md` once before the first round.

## A round

1. Merge `claude/vigilant-gates-7qrzzs` into your branch (`claude/neoflix-illustration`).
2. Pick one idea. Say in the log what you expect of it.
3. Build it, and **look at it yourself** on the page, in place, at 1026 by 712, with what stands above and below it. At the start, half way and the end if it moves.
4. Ask of it: would a doctor who only looks at this get it right? Is the page shorter or lighter for it? Is it beautiful? Keep it or drop it.
5. `bash build.sh` from the root, then `node scripts/travelling-pages.mjs` with `dist/` served. Both have to pass before a push.
6. Log it in `wider/figures/LOG.md`: what, why, kept or dropped, what it taught. Commit and push to `claude/neoflix-illustration` only. No force-push, no pull request.
7. When there is something finished and green, one short message to the story's session with the commit, which merges it and updates the preview the owner looks at. Don't wait for that.
8. Have one artifact of your own (never a second one, never the story's, never change its sharing) with all figures so far on one sheet, so that the owner can see them side by side.

## When every page has a walk

There are twelve now, and the owner wanted to get away from a fixed format ("the rigid 2x3 six beat format of the old site"). So a second walk on a page has to be worth it, and it shouldn't be the same room again: another
place, another scale, one thing large, or a page that is quiet (`watched.jsx`). What people look something up in stays a table. A page that reads well without one doesn't need one.

## People

> The 2D figures lack the charm of the film, it's good that they're minimal but the proportions should somewhat match for the sake of recognisability and production value. It's not that they look bad, but when humans
> see two different character ontologies there's a small dissonance that they don't even realise exist and must bridge (the owner, 2026-12-28, 12:12)

There is one cast. `shape.js` has the measurements of the film's own model (`person`, `capGeometry` and `hair` in `travelling/film/kit.js`) and projects them flat, so the cap lies as it lies in the film however the
head is turned: high on the forehead, down behind the cheek, tied at the back. The body is the same dome, the hands float where they float there, and the light comes from the left above. If the build in the film changes,
the numbers at the top of `shape.js` follow, and nothing else.

- Always take `Head`, `Person`, `Dot` or `Body` from `people.jsx`; never draw one by hand, and don't put a cap on a circle.
- The child is `Child`, and what is on a screen is `Recorded` (`child.jsx`): the gloves from the corners, the colleague across, the line of the monitor. Without `who` it is only the child and the hands, as Leiden records them and as parents see it.
- Hands at rest are left out (`hands` has the film's own place); give them only when they do something.
- Nobody looks straight ahead: a ball with a cap is then only a ball. A quarter turn is best.
- Who doesn't work on the ward has hair, no cap, and is in white (`parent`, `partner`). In the hair there is a small round notch where the ear is, so that it can't be taken for a cap (the owner, 12:53); it is on the side that is turned to us, so who has hair always looks a little aside.
- The earlier remark still holds: "The figures are starting to look like they're wearing hijabs or niqabs rather than medical caps". There was colour all the way round the face; here the chin and the cheek towards us are always free. No mask under it either.

## Text and picture together (the owner, 2026-12-28; this goes before what stands above)

> The illustrations shouldn't cannibalise the text but enrich the text though the text can be rewritten to use the illustrations where appropriate. We're going to handhold the user through everything and the tex and illustrations can overlap and dance and riff and interact

> We have no quantity constraints. We're building a gentle and pleasant story. Medical professionals are overwhelmed as it is, they're also practically inclined. Slow and steady

> make sure the text has plenty of white space padding for a calm vibe (2026-12-28, 11:30)

> That's too blurred, you can still use the original element but it should sit slightly out of focus so it's not obtrusive. The whole site is about handling medical footage so camera effects are appropriate, only subtly (2026-12-28, 12:05)

> assets are allowed to slightly protrude from the white squares. If tasteful, slight playfulness and such. But don't overdo it (2026-12-28, 12:41)

What follows from it:

- **Nothing goes from the text because a picture shows it.** The text says everything; the picture shows it while one reads. A page may get longer. "The page is 400 px shorter" is no longer a result.
- **White round the text**, always more than seems needed: beside the page (`--edge` in `travelling/page.css`, everything in line with the text takes it), between two parts, between paragraphs, and inside a card (28 px or more). When something doesn't fit, it gets another place or fewer words, not less white.
- **What isn't meant is slightly out of focus**, as with a camera: behind words (`Soft.jsx`), and whoever the text isn't pointing at. One to two pixels, never so much that one can't see what it is.
- **Something may stick out of its card, a little**: one thing per picture at most, not in every picture, and where it says something (who isn't in it yet, who hides, who looks in). To the right it has to stay inside the window (`travelling-pages.mjs` measures it).
- **One thing at a time.** One short paragraph in view with one picture; the next comes when one scrolls. Nothing moves twice, nothing hurries.
- **They answer each other.** A sentence points at somebody, and that one waves; point at somebody, and the sentence lights up. Whoever comes into a picture comes from where the text is, and stays the same person from one stop to the next.
- **It ends with the reader's own ward**: something one can do, that takes little, with where it comes from.
- What isn't known is grey, or fades towards the edge, and the text says so.
- For who only looks something up: the table stays, folded under it, and "On this page" leads there.

**No small figures low in an empty panel, and nobody blurred behind the words**: the owner disliked both in the scrollytells (2026-12-28, passed on by the story's session, which rebuilt them: one white sheet, and what is there is framed large, level with the text). So what belongs together stands close together, and white is round a picture, not in it. Slightly out of focus is still good for what comes later or can wait, where it says that. **A figure goes by the width of its own section**, never by the window's (an unnamed `@container`); look at it at about 578 and 752 px as well as on a phone (the owner wants one set of rules, with a CMS in mind; the story's session: `travelling/SECTIONS.md`, `layout.css`, `scripts/travelling-layout.mjs`, there once its branch is pushed). Towards the owner a `Walk` is called a **scrollytell**; "the walk" is the story. Since 2026-12-28 (passed on by the story's session): the owner wants pictures to **take turns, left and right** of the text (`LEFT` in Page.jsx), so a new one has to work both ways, or gets `right: true` in `where.js`. On footage
the people are **a cast as in Leiden**: mostly white, a few not, and never the one who is made fun of (`real('colleagueSkin')` is the one black colleague). **Parts keep their names**: the film will lead to them. The blur
behind the words of a walk is judged per picture, the busier the more; that and the scroll-snap are the story's session's.

The pattern is `Walk.jsx`; the first is **Who comes, and how often** on Who is in the room? (`comes.jsx`, its words are `tells` in `wider/content/more.js`). Not everything has to be a walk: a scene that riffs on one sentence is as good. A page
gets one or two walks, for what matters most on it.

## For whoever can't see it, or not well (the owner, 2026-12-29)

"… make sure it starts adding alt text and accesibility features." So, for every figure:

- **It has a name or it is hidden, on purpose.** Since 2027-01-01 everybody reads those names: point at a picture and they come beside it (`travelling/tells/`), so they are written to be read too. A figure of several drawings has one each, a scrollytell one per stop (`alt.js` says how). A scene beside a text gets one sentence in `alt.js`: what is in the picture, plainly, and no more than is in it. A chart says its numbers, as a list, a table or an
  `aria-label`. What only repeats the words right beside it is `aria-hidden`. `scripts/figures-check.mjs` fails on a drawing with neither, and on a scene without its sentence.
- **When a drawing changes, its sentence does too.** They stand under each other on the sheet (`figures-sheet.mjs`, "Read aloud").
- **Never by colour alone**: a word or a shape says it as well. Text at least 4.5 to 1.
- **What can be pressed says what it does out of context** ("One person more"), works with the keyboard, and what comes of it is said once.
- **In high contrast** (forced colours) backgrounds go: draw a mark as `<i>` or in an `<svg>`, those keep their colour (the block at the end of `figures.css`).
- **A number in a figure is counted in the source**, not taken from a word in the text. "Half", "most" and "a third" are roundings there: draw them as roughly as they are said, or look the number up (or ask the wider
  site's session, who counts it in the paper).
- **A page can be read without a single drawing** (`Plain.jsx`; `node scripts/figures-without.mjs <address>`): their file may not come, and somebody may print before it has.
- **A colour by its name** (`var(--c-doctor)`; the list is `travelling/look.js`, for the board on which the owner tunes the look): a hex only for a real one-off. Text beside a drawing is × `var(--letters)`, text
  inside one isn't, since it has to fit there. `scripts/travelling-look.mjs --check` is in the build.
- **A frame's width is said in letters**: `@container (max-width: 37.65em)` is 640 px (divide by 17), so with larger letters a figure folds sooner. The build refuses a px there. To try a figure at the ends of the
  owner's board: `node scripts/travelling-layout.mjs --only <page> --look letters=1.25,measure=480,air=0.3,corners=2`.
- **No letter in a drawing is smaller than 12 pixels**, on a phone neither (there a unit of a walk is 0.6 pixel). `BASE=<address> node scripts/figures-letters.mjs [page]` measures them at every stop, and finds the ones
  that run out of the drawing or into each other; `WIDTH=836` for the owner's window.
- **A rule for one figure can reach another.** Keep the sheet of the round before; `node scripts/figures-changed.mjs <before.html> <after.html> <folder>` says what looks different now, and lays both pictures in the folder.
- **A chart says by itself what it counts, and which way is good.** Give it, with only its heading, to somebody who hasn't read the text, and ask what the numbers are numbers of. A filled mark is read as "has it".
- **See a walk as a strip**: all its stops beside each other, with their words (they stand on the sheet of `figures-sheet.mjs`). What changes from one stop to the next says something too, also when it was only meant as calm. Around a child that
  has died nothing changes at all.
- **Some fifty things may move at once on a phone, not three hundred.** What stands in a crowd is one shape there (`Crowd` in `forms.jsx`).
- **Two without a face who stand close and turn to each other are kissing** (the owner, of the film). So room between their heads for more than half a head, or both look ahead, or down at what lies between them.
  `node scripts/figures-sheet.mjs <file>`, and then `node scripts/figures-pairs.mjs <file>` finds them, also in every stop of a walk; it takes a page's address as well.
- **When the text names a part ("a third", "half of them"), the whole stands there**: one block, its rows as long as it takes for the part to be seen. Rows of their own compare with each other, not with all of it.
- **Colour never says it alone.** What counts is filled against open, or dark against light, and has its number beside it. A doctor is darker than a nurse, so that holds for whoever can't tell indigo from teal;
  keep it that way when a tone changes (`TONES` in `people.jsx`).
- **Photograph it that way too**: read the page with `ariaSnapshot()`, and with `forcedColors: 'active'`.
