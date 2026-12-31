# Two pages with Framer's own tools, and one slide from parts

The owner (2026-12-31): "do you think it's possible to 'unpack' the entire site into Framer's own no-code structure as far as we can? It's an asinine and superfluous job but it might impress the judges".
This is the sample: the third slide and the page "Does it work?", in a project of their own, https://framer.com/projects/5A7kBxJVHcNKujM1T6Ms. The live project "Neoflix" isn't touched by it. Published since 2026-12-31 with the owner's yes at https://make-teams-742068.framer.app, kept out of search engines (`noIndex`).

**In these two: no code file, no override, no embed.** (The slide from parts, below, has two.) Colours and letters are styles in the project (`/Neoflix/…`, the names of `travelling/look.js`), everything else is frames, text, vectors, components and effects.

| On the site | Here |
| --- | --- |
| The film, drawn live | Framer's own Video, plays once and rests. Drawn beforehand by `film.mjs` (16.6 s, 1920 wide, 3 MB) |
| Words that come out of a blur | Text Effect, by word |
| "not affiliated" and the lawyer | One component with 39 states: at rest, paused, eleven for the lawyer (a paragraph each, one leads to the next after a delay), and the same for a tablet and a phone. He is a picture; his paper and his hand are frames |
| The scrollytell | One component with seven states and a sticky place; seven invisible sections set the state (Scroll Variant). The two people are layers that go from one spot to the next |
| The chart of the studies | Frames: every dot, line and number |
| The two drawings | Vectors in a component each; point at one and whoever is in it moves |
| Four widths | Breakpoints of the page: 1440, 1200, 810, 390; of the slide: 1400, 810, 390 (between 1200 and 1400 the lawyer stood over his own disclaimer). Under 1200 the seven stops stand under one another |

**What got flatter.** The people don't look at the pointer, the film doesn't go on into the next slide, its colours don't go pale by themselves (a veil lies over it). Unhover and the lawyer begins again; on the site he goes on where he was. In the scrollytell dots fade, they don't rearrange themselves, and pointing at a word doesn't light up what it is about.
**Seen moving, on the published page:** the film plays once and rests, pause and play, the lawyer up to his sixth paragraph and away again, the seven stops down and back up, both drawings when pointed at, a phone's tap; 384, 810, 900, 1200, 1440 and 1920 wide, no errors. Not seen: Safari, a real phone, his last five paragraphs.
**Framer's own:** on the free plan "Made in Framer" stands in the corner, on a phone over a piece of the disclaimer, and a round pencil at the right edge.

`film.mjs` makes the film and the cut-out of the lawyer. `page.js` is the program that made the page (parts 1 to 3; between them the ids Framer gave were filled in by hand). The words come out of `wider/content/more.js` and `framer/out/content.json`, the drawings from the live page with their styles written in.

## The slide a third time, from parts

The owner, about the 39 states: "I was wondering if there aren't smarter, more impressive ways to do things, nesting stuff, or maybe creating framer code modules in which you add the tools"; then "Rebuild the lawyer slide". At https://make-teams-742068.framer.app/from-parts; the copy without code stays beside it.

| Part | What it is |
| --- | --- |
| **Living scene** (`code/LivingScene.tsx`) | The real film as one layer: which of ten places, room for the words or in the middle, plays or not, notices you or not, whether the lawyer is there, everybody's colours. It says at which second of his reading the lawyer is, under a name of one's own: the cue |
| **Typist** (`code/Typist.tsx`) | Types paragraphs, the newest on top. On a cue it goes along with whoever reads, without one it has a clock of its own. It remembers for some seconds where it was. A word has its place before it is typed, so nothing moves while one reads |
| Bar, label, card, disclaimer | Components of Framer's own, each with its own states |
| The slide | Those five and the words. Nine states instead of 39: at rest, paused, lawyer, on three widths |

So he goes on where he was, the people look at the pointer, and the film goes pale by itself. It still doesn't go on into the next slide.
On Framer's canvas the film is a picture that belongs to the state one is looking at (in "So, a gopro"; the other places have the picture the site has of them).

`node framer/build.mjs && node framer/native/kit.mjs` packs the two with what they need of the engine (35 files, 1.8 MB) into `framer/out/kit/kit.json`; `--try` makes a trial page of it. The program that writes them into a project is the one in `framer/send.mjs`.
**Looked at, published:** 384x700, 820x1180, 900x705, 1185x800, 1440x900, 1890x880; he comes, goes, and goes on where he was; pause and play; less movement (then the film stands still, he doesn't come, and the paragraphs are there as a whole on a quiet ground). By keyboard alone: Enter calls him, and again sends him away. Not seen: Safari, a real phone, a real screen reader.
