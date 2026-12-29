# The wider site: brief (2026-12-25)

The story at `/travelling` works. The rest of the site (the explanations, the
toolbox, the papers) does not follow from it yet. This directory is where that
rest is thought out again and built.

## The owner's words, as written

> I think we have a more coherent story than the original site in its right now.
> That's something Veerle never could get right because she's so deep in the
> material that she doesn't see what an outsider might baffle

> The eight questions could be a fork. Eight paths that show a simplified version
> in their fork and the continue in the elaborate you already have and then at the
> end it cycles through the rest and then back to the fork.
>
> The fork paths need their idel animation but also a hover animation (and a scale
> that grows the path while shrinking/pushing the rest backward)
>
> The fork shouldn't imply that these are mutually exlusive choicss so a 4x2 grid
> rather than a stack of 8 would be useful or a 9x9 and the last one leading to the
> toolbox or a ungriddef cluster of paths if the choices dont arrange neatly. Or
> scale size to relevance.
>
> My point though is, the rest of the site. That is wider explanations and the
> toolbox are going to need to be rehauled based on this better story and we keep
> using animations and the characters.
>
> The secondary layer is more text but not the inane slop we have now, we can use
> the old illustration videos still but the characters could parody them, but only
> where it works. I want to move away from the rigid 2x3 six beat format of the old
> site thought the cycling caroussels were a good idea back then.
>
> For me this is also an opportunity to convey what a site can be, information
> dense but provided pleasantly and generously (lots of visual handhholding) even
> where there's more text. And consitent threads and breadcrumbs.
>
> But for that we first must look at our remaining material with what we found in
> our current story project which is starting to become very satisfying.

Later, 2026-12-25, after the first page:

> Oh no dont get bogged down in animations. Crude storyboards are enough well delegate that to other sessions focus on the content at the highest level. And for the copy try a casual business yet conversational tone for prose. No quirks or forced comedy. You're not trying to entertain (any opportunities are acted out by the characters), You're the dry but warm grounding that provide the stable foundations to the well meaning, competent but naive characters

So here: content and text. Drawings are rough storyboards in words (`content/notes.js`, `board`); other sessions make them.
This goes before anything below or in `SHAPE.md` that says otherwise (short, punchy, comic captions).

## Who does what

Two sessions, each with its own branch and preview.

| | The story | The wider site |
|---|---|---|
| Branch | `claude/vigilant-gates-7qrzzs` | its own, started from that one |
| Has | `website/travelling/**`, with the fork after the story and the eight questions | `website/wider/**`, and what it adds to `system/content/` |
| Leaves alone | `website/wider/**` | `website/travelling/**`: it may import from it (characters, scenes, `makeStage`), not change it |

What the wider site needs changed in the characters or the engine it asks for
by message, or writes down below. It merges the story's branch in now and then.
They meet at one spot: a question in the fork leads on to its second layer,
and the ninth place, if there is one, to the toolbox.

## First: look at the material, before building anything

1. Read the story as a visitor has it: `travelling/places.js`, `story` in the
   same directory, `travelling/README.md`, `travelling/film/DIRECTION.md`, the
   newest twenty rounds of `EXPLORATION.md`. Look at it too (film strips,
   photographs), do not only read.
2. Then what is left: `INVENTORY.md`, the 74 toolbox pages, the six papers and
   their readings, the session film, the six old clips, the prose the site wrote
   about itself, `system/content/ontology.js`, "The toolbox as twenty-four
   questions" in `travelling/README.md`.
3. Write `website/wider/MATERIAL.md`: for every piece, what somebody who has just
   been through the story would want it for, at which moment, and what becomes of
   it (stays, is rewritten, goes into another, is dropped, is missing). Say where
   the material contradicts itself or the story. Read it as the outsider: what
   would baffle? That is the point of a fresh session.
4. From that: what the second layer is. Its few kinds of page, its threads and
   breadcrumbs, how one gets in from a question and back. Two or three really
   different shapes, pictured, one chosen with reasons. Not six beats, not 2x3,
   no carousels.
5. Then one page, all the way: one question's second layer, with the characters,
   real text and its sources. Judge that before making a second.

## What holds

- `CLAUDE.md` throughout. `docs-content/` is a mirror: never edit it. A new wording
  of a toolbox page is a new text, beside it, that says which page it is from.
- Facts, numbers and answers stay as in the sources; every one can be traced. What
  is not in the material is not made up; a gap is named as a gap.
- The passages of the papers and the film's subtitles are never rewritten. The two
  papers under a publisher's licence only in our own words.
- Advice sounds like "we ask them three times", not like "you must". What Claude
  paraphrased says that it is a paraphrase.
- The texts: short, concrete, from somebody who does the work. No slogans, no
  rows of three, no sentence that would fit any project. If a paragraph can go
  and nobody misses it, it goes.
- The look: abstract figures without faces, big heads, coloured outline; calm;
  no warm colours except the real footage; no black in the drawings; no cerebral
  symbols; nothing loops for its own sake; words stand where the picture is bare.
- "Veerle is a huge fan of the 'Work Chronicles' web comic": lean that way, do
  not copy it. "Exuberant yet tasteful", "corporate whimsy".
- Real clips are glimpses that show it is not theory. The six old clips are the
  owner's to use; a parody by the characters is of the clip, never of a patient
  or of a person who can be recognised.
- Desktop first; a phone (the owner's is about 384 px wide) must be able to read it.
  The owner's own window is about 927 px wide.
- No cookies, no analytics, no fonts from elsewhere.

## The log

Rounds go in `website/wider/LOG.md`, newest first: what was expected, what was
made, what it looked like, kept or dropped. Decisions that are the owner's go
there under "For the owner". Things asked of the story's session under "Asked".

## The owner, 2026-12-26

> The prose is quite jarring and inhumane. But i did give it unusual instructions.

> The thing is, you're talking to medical professionals who have some hesitant interest. You're not offering them a SAS

> They're peers. They're academic and medical colleagues. They're Roby or Dana from the pitt. They have no time for tech startup bravado

An attending and a charge nurse with two minutes. The answer first, in their terms, with the doubt in it; then stop. How: the top of `content/places.js`.

## The owner, 2026-12-27 (to the story's session)

> Now i want the entire site to seamlessly floe out of this story not as this journey. That's not functional, but the same story, which the other session started on but was quite meagre about, substance wise, finally it merges seamlessly into the toolbox but we may need a new toolbox a well for an integral site that does everything

So: substance under each answer (`content/more.js`), one page fully at a time. The frame is the story's session's; it wires in `pages/Plain.jsx`, `Around.jsx`, `Wider.jsx` and `wider.css`, so leave those alone for now.

## Names of parts are addresses (2026-12-28)

The `name` of a part in `content/more.js` is where `figures/where.js`, `content/tools.js`, `find.js` (`PART_ABOUT`) and soon the film itself lead to: the owner asked for things in the film that one can click, and that lead to the part of
the text about them (branch `claude/neoflix-clicks`, brief `travelling/film/CLICKS.md`). So don't rename a part without need, and if one is renamed, tell that session and the story's. The film leads to two parts at each of the eight questions as well (`parts` in `travelling/places.js`), and links in the texts go to a part by its name: the build says which are wrong.
