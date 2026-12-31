# The lawyer (slide 3)

"The lawyer gag still needs work, make it its own session" (the owner, 2026-12-31). This is what that session starts from, and where it keeps its log.

## What it is

Slide 3 says "So, a gopro (not affiliated) to your forehead. And off you go!" Point at "(not affiliated)", tap it, or open it with the keyboard, and a lawyer interrupts the story with a disclaimer. It is the only text on the site that may be absurd. It may be missed: nobody needs it, and nothing in the story depends on it.

- `film/lawyer.js`: him, his timing, what he does. `film/spectacles.js`: his glasses. `film/disclaimer.js`: the text, its pace, where he stands per window (`spotIn`). `film/headcam.js`: the camera on the lead's forehead.
- `film/scenes/offer.js`: the scene he walks into. `Words.jsx`, `Disclaimer`: the letters. `travelling.css`, `.trv-disclaimer`.
- `node scripts/travelling-lawyer.mjs <out.png>`: the act as pictures on one sheet, with their seconds (needs `dist/` served at :4179; `--by hover|tap|keys|still`, `--leave`, `--back`). **Look at it in movement too**: a sheet doesn't show timing, and this is a joke.

## What the owner said, in order

About the first version (he walked in among the crew, as small as they are):
- "The lawyer's animation is quite stale": he himself is meant to be stale, his entry isn't. "He's a gag. He should be out in front in the face of the camera, his disclaimer should be continuously typed animation but also paced per word burst."
- "The lawyer must be up and close to the screen, showing he's clearly not part of the play." "And while hovering he must already peek around the edge of the screen."
- "It actually justifies the gopro namedrop because now it's a parody." "Give him annoying glasses."

About the glasses: "wrong rendering style"; "those look like swimming goggles"; "browline, but simplify it, no temples and no under rim of the glass"; "his current ones make him look evil"; "the blue rims help"; "should be thin, you picked a wrong set, these look like lab glasses".

About the text:
- "'Your refers to you' isn't correct, it refers to the proverbial you", with what they put in films. "'So' is intended as a preamble or interjection and not a conjunction or adverb from which causality can be inferred." "If you have better wording that follows the spirit more then use that."
- "Let's remove the references to 'dead' and 'hairline' as these are things that make people self conscious."
- "The neofl... interruption is fun though, it's layered due to the obvious spin on Netflix." It stays as it is.
- "Also the disclaimer text itself is ugly and small. It's a disclaimer, not a fine print." "I do like it if the text piles up (so each paragraph sinks down as a new one gets stacked on top)."

About how it behaves:
- On a phone: "The joke doesn't land because the header text disappears and people forgot why there's a lawyer in their face."
- "'Not affiliated' should colour warm (visible) yellow on hover so it looks out of place but distinct."
- "Un-hovering shouldn't reset the lawyer, the lawyer should continue where he's left off. Resetting the slide does reset the lawyer, and staying away more than 7 seconds also resets the lawyer." And on a reset "he just should do it faster".
- "I don't like his brown outline, outlines should fit his fill colour."

Then, after all of that was in: **"The lawyer gag still needs work."** Not what about it. The slide as the owner first wrote it: `travelling/SIXTEEN-SLIDES.md`, "Slide 3" (don't edit that file).

## What the story session sees (its own opinion, not the owner's)

From the act on a sheet, desktop and phone:
1. **It has a beginning and an end, and hardly a middle.** The entrance is 1.5 s and good. Then he stands in nearly one pose, head over case, for about 40 s, with small nods and gestures. The joke doesn't escalate.
2. **It is long, and the best lines are late.** "The floor is decorative" is at 34 s, "Neofl" at 43 s. Somebody who hovers for ten seconds gets the trademark line and the forehead.
3. **He and his text are two things.** He is at the bottom, it is typed at the top, and one can't watch both.
4. **He stands before the lead and the camera on his forehead**, which is what the disclaimer is about; the crew behind him are pale and still, where they could react.
5. His paper is a prop he does nothing with. The "Scroll to walk on" button lies over his case and his hand.
6. The real footage comes into the picture at the very moment he does.

None of these has to be right, and nothing here has to stay because it was built. What the owner said above does.

## Rules that hold

`CLAUDE.md`, `travelling/README.md` and `film/DIRECTION.md`. Those that matter most here:
- Soft clay, rounded, the film's own style. No faces. No black; no warm colour but the yellow of "(not affiliated)" and footage. Outlines go with the fill.
- The joke is on him, never on who reads it, and never about death, bodies, looks or age. The medical people stay competent.
- The facts in the first clause are right and stay: not affiliated with, sponsored by or endorsed by GoPro, Inc.; GoPro is a trademark of GoPro, Inc.
- Nothing loops, nobody walks backwards, nothing clips, hands get a sceptical look.
- It works with a mouse, a finger (the owner has a Galaxy A25: 384 wide, 560 to 700 high), the keyboard, and with movement turned off; and a screen reader is told what happens.
- The sentence that set it off stays in sight, always.

## Log

(newest first)

### 9. Damage and injury (2026-12-31)

The owner: "the disclaimer disclaims any damage or personal injury that comes from correct or incorrect application of the gopro camera to the forehead." It stands after the definitions, as the fifth. He takes about three seconds longer, and puts a page away once more.

Later that day: "The injury disclaimer should also add 'or any camera, digital or analog'". So it is "a GoPro camera, or any camera, digital or analog, to the forehead": three more commas, which he takes as he takes the others.
And "the background figures have to match, their actions, lengthwise": all they do goes by the length of his text, their reading too. Each has three lines and is through them exactly when it is time to act, the one at about 3 s a line, the other at about 3.7. (It was a fixed time, and they read the last line over and over.) Change the text, and they follow.

### 8. A lighter paper (2026-12-31)

The owner, with a picture of a page going up behind the words: "The dark border of the paper and the white paper itself feel weird and interfere with the text. Probably better to reduce the border of the paper to very light." The border, the white and the lines are all close to the wall behind them now.

### 7. A stack of A4's (2026-12-31)

The owner: "The paper shouldn't move along with his head. It can move but at different pace, independently. And he should occasionally flip to a new page on his stack of printed A4's."

- The paper has a pose of its own (`own`, `drift`): nothing of the bobbing or of his coming nearer is in it, and it drifts slowly. The hands go with the paper.
- Three sheets, not quite straight on each other. Three times (`FLIPS`) the front page goes up and down again behind the rest, for a moment right before his glasses, and he goes on talking. (First it was flipped over the top: "it shouldn't be a flip over, you browse it like a deck of card. Front page goes up, and keeps facing the same way while being shoved behind the rest". Then from our side: "he shuffles a back card to the front, front should shuffle to the back". The front is his: the page before his eyes goes up and comes down on our side.) The times are nobody's paragraphs.
- "The floor is decorative" is back where the owner wrote it, seventh: it "should be later mentioned", "because of how contrived it is". (I had moved it to third, for an early short one.)

### 6. The words stay where they are (2026-12-31)

The owner: "his text can definitely not re-adjust, that's a great way to give anyone trying to read it a headache"; and of how the paragraphs pile up and sink: "the paragraphs are fine". A line could break at the cursor, in the middle of a word. Now where the lines end is measured once, before he begins (`breaks` in `Words.jsx`), and letters are only uncovered. `node scripts/travelling-lawyer-words.mjs` counts letters that ever stand somewhere else in their paragraph than they end: it has to be 0.

### 5. Slower, and plainer (2026-12-31)

The owner, to the story session: "The background characters shouldn't shake their heads (they already know what's up) and they should read at their own pace, each their own pace, slowly. They're the ones reading carefully rather than droning up absurd boiler plate. The lawyers head moves too fast so make him bob with every two words rather than one." And: "His paper still looks overwrought."

- He bobs once in two words (`PAIRS`).
- The two are there sooner, and read for twice as long: along the line and a line down, 2.1 s to a line for the one and 2.9 s for the other (`PAGES`), by nobody's clock but theirs. No shaking, no looks at each other. The one puts it down and looks at him; the other reads on until they have to grab him.
- One white sheet, three thick lines, one bend. No heading, no curl, no ripple, no shadows on it. Theirs are the same.

### 4. Glasses over a paper (2026-12-31)

The owner, of 3: "just let him hold the paper in front of his face with his glasses poking out above". So: facing us, his paper before his face in both hands (`PAPER`), his glasses above it, bobbing with the words and going along the lines; after a full stop they come up, at you. No gestures, no turning.
Then: "slightly higher up and the paper currently looks like a newspaper". So one upright sheet with a heading, higher; it doesn't get longer any more, for a document doesn't.
What was found on the way and stays: nothing goes by paragraphs; the case is put away; the two come up in one go.

### 3. He reads (2026-12-31)

The owner, of 2: "better but still sloppy. He's not reading the paper and the character approach in increments per paragraph but the paragraphs themselves aren't any interactive increments and therefore a category error".

- He held his script out to us and looked past it. Now he is turned to it, his head bowed to it, and his eyes go along its lines with the words and back to the beginning of the next (`along`). After a full stop he turns to you for a moment (`up`), and goes on reading. (Tried beside it: from the front, the script under his chin.)
- **A paragraph is a matter of layout, and nothing in the room knows about it.** So nothing goes by `STARTS` any more: the two come in one go, in their own time; the script gets longer all the while; his looks up and his hands go by full stops and commas, for those are in what he says.

### 2. The orator (2026-12-31)

The owner, of 1: "It's a mess. Garbage really. The 'shakespeare play' isn't about acting a shakespear play, it's about pompous orating with a script in front of you. Also he loses his head movements synced to the text." And on the way: "his suitcase is in the way, he's reading a paper".

So the poses are gone (`PLAYS`), and so are the pile and everything that flew. He stands like a statue, chin up, his script held up before him: one long sheet that turns out to be longer at one paragraph after the other. His head goes with every word: down on it, deeper on a long one, a little to the
one side and the other between the weighty ones, his chin down over the sentence, and at its end up from his script, at you (`speaks`; it goes by the same seconds as the letters). One hand makes a point per paragraph and beats along (`POINTS`). What is behind him pales more.
The case still comes down with a slam, and is put away before he begins; at the end the hand has to feel for it below the edge. On a phone he is cut off where the sentence begins (`ends`), for there was nothing left to hide that.
What the owner asked for in 1 stands: at the right edge, the text in the middle and fast, the two who come and check a page each and drag him off.

### 1. The recital (2026-12-31)

Shown first: three directions as strips (behind his back; what he says, happens; the small print grows). Then the owner wrote, and that leads:
- "The small print grows and he should be more expressive in his animations like a shakespeare play." "If he goes further into the right side then the screen has more space for the text. More space for text means the text can flow faster, with fewer interruptions, because part of the gag is the speed."
- "The characters at the back might start to notice the attention isn't on them, they start to approach the lawyer from his back, they're taking a few leafs of paper to verify and then finally decide to drag him off before neofl..."
- "Too much paper and too detailed, it's still just classic southpark fidelity." "It shouldn't be tablets. They can bend and such, like actual paper."

What it is now. **He**: at the right edge, half out of the picture (`spotIn`); every paragraph has a great gesture (`PLAYS` in `lawyer.js`). **The text**: twice as fast, about 19 s instead of 40, a little faster all the time (`PACE.hurries`); it has the middle, and the pile stays there after he has gone for as long as one points at it.
"The floor is decorative" is now third, for an early short one; the words are the same. **The paper** (`smallprint.js`): one sheet that becomes three in one bending strip, and five on the pile. That is all there is. **The two** (`moves`): one waves at us, nobody looks; they tiptoe up, take a page, read,
look at each other, shake their heads, and one goes round to his other arm. When he goes his papers fly after him. Somebody points elsewhere: he sinks as he did, and the two walk home.
Tried and dropped: silences in which he looks round and they freeze (it broke the speed).

Outside his own files: `Words.jsx` (`SAYS` and the room in `Disclaimer`), `travelling.css` (the walk-on button is out of sight while a mouse points at the words), `offer.js` (the footage goes when his head comes round the edge), `told.js` (what a screen reader is told).
`scripts/travelling-lawyer.mjs` stopped halfway on `--leave` with a mouse: what the page called off went on. Mended.

**Merged into the story on 2026-12-31** (EXPLORATION.md, 482). "Not affiliated" is a sticker on the corner of the name since then (483), no longer in the sentence.
