# website/travelling/ — units and questions as places you move between

`/travelling`. Four units' answers to the same eight questions, laid out
as a map of stations. The reader looks at one station at a time and
hops between them. Ported 2026-11 from the owner's single-file prototype
(`neoflix-travelling.html`, the demonstrator hand-off); the interface
logic is the owner's and is the part to keep.

**Somebody new who is to think along about the story** reads `STORY-BRIEFING.md` first (2026-12-30): who it has to reach, what each place is there to
do, what was tried and why it went, what is fixed and what is open.

**Stations and a camera that hops** (the owner, 2026-12: "the camera,
the viewport, hops between the stations: zoom out, and zoom in"). This
replaced the first version's rule that there is no camera and the
world exists only around you; that version is in the history before
this change.

1. **The map is a network, not a grid** (the owner, 2026-12: "a
   stereotypical graph network, not a compact grid"). Each question is a
   hub with its four answers clustered around it on spokes; the hubs
   follow the story along a spine; threads tie each unit's answers from
   one question to the next; and questions that rest on the same source
   are cross-linked, the reason written on the link. The steps are the
   network's own: **round the hub** (← →, clockwise and back, and after
   the last unit comes the first) or **along the unit's thread** to the
   next or the last question (↓ ↑). "Right" is not literally right; it
   is the next answer round the hub.
2. **Moving is a hop.** The camera pulls out until the station you leave
   and the one you go to are both in view, crosses over, and comes down
   on the new one. A step next door pulls out to about three stations
   across; a jump down the route pulls out to the whole map.
3. **Staying goes deeper.** While you stay, the place comes up around
   its station: what it rests on, where it stops.
4. **One gesture is one step** (`gesture.js`). Pagination: the tail a
   trackpad sends after a flick is swallowed, the next flick is not, even
   in the middle of that tail (`scripts/travelling-gestures.mjs`, in the
   build, runs it on recorded trackpads and mice). **The
   hover decides where it goes** (the owner, 2026-12): with the pointer
   over a station, a stop on the route, a dot in the matrix or a unit,
   a scroll tick hops there, whichever way the wheel turned (anything
   with `data-goto="q:u"`). Over empty map, it takes one step along the
   axis the wheel turned on. The place under the pointer only counts
   once the pointer has been moved since the last tick, and on purpose
   (`WHEEL.aim` px): a hop slides the map under a still pointer, and the
   next tick should not go wherever that left it. (The cue on a station
   shows only then, too.) The place you are already on is not somewhere
   to go: over its own dot or unit a tick is a plain step.
5. **A neighbour's reason is always legible.** Two kinds of step, one
   meaning each: the same question in another unit (round the hub, every
   answer one step from every other), the same unit on another question
   (along its thread). `stepsBetween` counts them that way.
6. **Dark is what you are reading or have just read.** Never two flips,
   never a flip where the eyes are.
7. **The card you leave stays with you** (the owner, 2026-12). It holds
   its place through the hop; the new one lands beside it and comes over
   it: see "The pile".
8. **The slide is the film; the words are in it** (the owner,
   2026-12-22), wherever the picture needs them: see "The film". Rules 6 and
   7 are about cards, and there are only cards without a film.

## The pieces

| | |
|---|---|
| `places.js` | The words: the way in (the story), units, questions, each unit's answer, what a question rests on, which are one chapter (`CHAPTER`). Node-safe. Read its header on whose words these are. |
| `look.js`, `look.css`, `Board.jsx` | **What it is made of**: every colour, letter and measure one can choose, with a name and what it is for (`look.css` is written from it by `scripts/travelling-look.mjs`), and the sheet that shows it all with a control for each, at `/travelling/?look`. Say a colour by its name (`var(--c-doctor)`), never as a number. The film's people listen through `film/tints.js`. |
| `captions.js`, `Words.jsx` | Where the words are in the picture, place by place, and when; and the words. |
| `told.js` | What is to be seen at each place, in a sentence or two, for a screen reader. |
| `world.js` | The rules, no drawing: where stations stand, the way in, the camera and its hop, the tracks, what comes up when you stay, depths and their timings, the wheel thresholds, addresses. Node-safe. **Tune the feel here.** |
| `Travelling.jsx` | Draws it and listens: the way in, the camera, the pile, the stations, keys, wheel, the console, the matrix, the route, the "As published" control. |
| `into.js`, `into.css` | From the film into a page and back: who moves when, on one clock. Read `INTO-THE-TEXT.md`. |
| `travelling.css` | The look. Every class is prefixed `trv-`. |
| `film/` | The film: `DIRECTION.md` (story, look, storyboards, what a scene is), the cast, the stage, one file per scene. |

It has its own chrome, so `App.jsx` renders it outside the navbar and
the page slide, like the composition. Its address is in
`shared/routeMeta.js` (canonical points at `/`, so it stays out of the
sitemap).

## The film, and the words in it

The owner, 2026-12-22: "Maybe the problem is that the block of text is
the only thing we're giving the user to focus on. But it should be the
role of a caption to the real slide. And the real slide would be some
spectacular animated abstract cartoon that tells the story. And you can
do that for each transition (not just the destination but the transition
itself has a story)." And: "That gives the user something stable and
coherent to focus on and it makes the site feel more calmer."

- **One film, in one spot, that never cuts.** `film/Film.jsx` is one
  canvas over the whole stage, behind everything. Every step begins a
  scene (`SCENES`, `sceneOf` in `world.js`): first its journey, which
  turns the last thing into this one, then its place, which goes on
  quietly. What you do well (two hands, a child, the thread they draw) is
  the same object from the first second to the last. **Read
  `film/DIRECTION.md` before touching a scene.**
- **A unit is a change within the scene**, not another scene: round the
  hub the film stays where it is and becomes that unit's answer.
- **Going back**, a scene is there at its place, without its journey (`comesBack`), also
  one that was not seen yet: the journeys are made for going on. Only the story's beginning is always told whole. **Going on, the journey is
  always made again**, also the second time (the owner, 2026-12-22:
  "scrolling back and forth loses the fun corridor walk, which is the best
  part, I can't retrieve it anymore"); who is in a hurry scrolls again and
  lands.
- **There is no card: the words are in the picture** (the owner,
  2026-12-22: "The cards are becoming redundant. The captions can be wherever
  the animations need them to be"). `captions.js` has one arrangement per
  place for both: where the picture sits, where the words stand, when they
  come (also before you have arrived), and, for an answer in parts, at which
  things in the scene the parts are said (`on`: Leiden's three ticks, its
  three changes). `Words.jsx` draws them. Upright they are always under the
  picture. **To move a caption, change its line there**, and look: words go on
  wall or floor, not over people; `travelling-sweep.mjs` finds words over
  words, behind buttons and outside the window, not words over a figure.
- **Words belong to their room.** Walk on and they go out of sight with it
  (`away`, from the film's building); to another unit, where the room stays,
  they make way at once. Nothing is carried, nothing is stacked.
- "All four" takes the film away and shows the building in cross-section; "As
  published" takes it away too. A click on the picture lands you
  (`.trv-shield`).
- **The buttons are on the glass** (`.trv-glass`): the signposts along the
  foot, the questions laid out at the end.
- **It opens in this order** (`OPENS` in `film/Film.jsx`): the page and its
  words; an empty room; everything heavy, while nothing moves, each until the
  graphics card says it is done (`done` in `stage.js`); and only then does the clock run and do they
  appear. `data-plays` on the canvas says it does.
- **The first sixteen seconds are a video, until the film is there** (`film/Opening.jsx`): the people of the first scene, baked out of the film
  itself with everything round them left transparent. The film takes over at the second it is at. **Whoever changes how anybody looks, or what
  happens in `moment`, bakes it again** (`node scripts/travelling-opening.mjs`, a quarter of an hour; `--check` says whether it has to be). Without
  transparent video (Safari) it opens as it did. **It goes before everything:** `public/travelling-start.js` asks for it before the page has code, and the
  film's code runs only once everybody has come in (`IN` in `film/opening.js`).
- **Until it is there** the ring on its floor draws itself in the page (`film/ring.js`, no three.js), exactly where the film's own will be.
- **It is loaded after the page** (three.js is in its own chunk), runs only
  while it can be seen, and on a machine that cannot keep up it gives something
  up (`film/pace.js`): first what nobody sees, then pixels, but only if that helps, then the shadows (people keep their outline, always). Reduced motion, Save-Data and little memory
  get one still picture per scene (`still`, a second, or a function of the unit: the moment its answer is in the picture). Without WebGL there is no
  film and no veil: the page as it was.
- Look at it without the site: `node scripts/film-strip.mjs`. And measure how
  it moves: `node scripts/travelling-motion.mjs` (who trembles, leaps, loops).
  Whether anybody walks through anybody: `node scripts/travelling-clips.mjs onfilm desk notes …` (in the order they are visited).
  The same for who skips a question, all 56 ways: `node scripts/travelling-hops.mjs [unit]`.
  Whether what they carry is in their hand and out of their face: `node scripts/travelling-hands.mjs`.
  Whether every page under the story opens, fits and shuts (Page.jsx, site.js; `website/ONE-SITE.md`): `node scripts/travelling-pages.mjs`, with dist/ served.
  It also opens each page as paper, presses "On this page", looks something up on the contents and follows it, and comes in by the film's door "Contents".
  The story's places as pictures, for the contents of the one site (`public/travelling/places/`): `node scripts/travelling-stills.mjs`; again when a scene changes.
  Whether everything is there at all (a number that goes wrong is drawn nowhere, and gives no error): `node scripts/travelling-present.mjs`, and `--phone`; a minute each.
  Whether anything is in anybody's head (what they hold, a board, another head): `node scripts/travelling-heads.mjs`, and `--phone`; a minute and a half each. It ranks by what is to be
  seen, fails on what is new, and names the second; `travelling-heads-look.mjs` draws it, `travelling-heads-passers.mjs` does whoever goes by (two seconds). `CLIPPING-LOG.md` says what it taught. Everything somebody
  holds goes through `onBody` (kit.js), as their hands do; what is flat and faces us goes by a head with `before` (troupe.js).
  What passes behind the words while the film plays: `node scripts/travelling-behind.mjs changed:3 --show out.png`.
  What a frame costs, in triangles and draw calls, everywhere: `node scripts/travelling-weight.mjs` (`--what 15`: and which shapes that goes to).
  And the whole visit, every way there and back and every unit: `node scripts/travelling-flow.mjs`
  (`story`, `ask`, `back`, `units` or `here` for a part, about a minute each): who or what goes **through** anything
  solid, which thing stands **in** another, what is there or gone at **once**, and whether the recording fills its screen in every window.
  With `--shots <dir>` it photographs what it finds. What is meant is listed in it (`MEANT`), with the reason.
  The same pass by pass, in a phone's window, and how long our own part takes: `node scripts/travelling-passes.mjs` (`--profile`: which functions).
  Which shader programs are made, and whether while something moves: `node scripts/travelling-shaders.mjs --why`.
  And what it really costs on a machine: `/travelling?perf` (`film/perf.js`), on the page itself, sent nowhere; the log is `PERFORMANCE-LOG.md`.
  Hands and arms alone, from five sides: `node scripts/hands-bench.mjs`.

## The way in: the story is the first stretch of the path

The owner, 2026-12: "We have an interface but no direction yet over how
the visitor is taken along, because we have no real story yet. It has to
start extremely simple." And: a story told from "we want to share" is
arguing past the sale. The visitor is the one who is good at the work.
He has to see that what he does stays out of sight of the people who
learn from him, that it is in his black box, and that he gains from
opening it.

A version with the story as its own screens before the map (three
sentences, then a call to action) was built and dropped the same week.
The owner: "The intro is a cop-out. It has to begin with walking a path
straight away, so the visitor gets used to it." So there is no intro and
no call: **the visit opens on a station**, on the map, with the track
running on and the next station at the window's edge. The first scroll
is already a hop. By the time the questions come, hopping is a habit.

The story is fourteen stations on one track that leads to the fork, and one that closes it (`STORY` in `places.js`; Claude's words after the owner's
outline of 2026-12-22, not the researcher's; `WAY_IN` in `world.js` lays them
out on the side of the network with the most room):

**The lines are the owner's own** (2026-12-30, `SIXTEEN-SLIDES.md`, which "replaces all earlier versions"): "Dark says it, blue finishes the thought." Each
place works by itself, there is no sound, nobody is persuaded, and the comedy is in the pictures. They are in `places.js`, once; the phone takes them from
there. Don't change a word of them. (The scenes' own heads in `film/scenes/` quote the lines they were first drawn for.)
All of it with the beats in between, as a storyboard: `node scripts/travelling-storyboard.mjs <folder>` (the beats are named in `film/storyboard.js`).

1. Procedures rarely leave space for lectures. *Everyone is locked in.*
2. Everything may lean on just one perspective. *But that’s quite hard to share in hindsight.*
3. So, a gopro (not affiliated) to your forehead. *And off you go!*
4. It goes wherever you go. *And it sees what you see.*
5. Now everyone can see what you saw. *Your hands, your words, your way with a patient.*
6. Have a look at it yourself first. *Take your time, nobody else has seen it yet.*
7. Jot down what stands out. *Start with what went well.*
8. Then grab a colleague. *See if they can follow what you did.*
9. Now find a time that suits everyone. *That may take a few tries.*
10. Everyone’s round the table. *Finally, some space to talk.*
11. Found something useful? Wrap it up and share it. *Someone else might be looking for it.*
12. It doesn’t have to be a procedure. *A chat at the bedside counts too.*
13. Someone else wants a go? *Show them how you did it.*
14. Four units already have this up and running. *They’ve figured out the awkward parts, so you don’t have to.*
15. Consent, storage, planning, it’s all in here. *Just pick whatever you’re curious about.*
16. Already got a star team? Great, carry on. *Otherwise, help yourself.*

Meeting protocol is left out (the owner: the researcher's film "focussed a
bit too much on the meeting protocols than is appropriate for an intro").

They are stations like any other: dark when you are on them, one gesture
one step, the same keys and wheel, the hover that aims
(`data-goto="s:k"`). What they mean is told by the film.

- **The fourth is a place to stay** (the owner, 2026-12-22: "the doctor can
  roam the corridors at random in a loop until the user scrolls forwards,
  then the doctor finds the closest door where miraculously the operating
  floor is and he can start"). It has no end of its own; the button says
  "Take a door" (`on`).
- **Under the fifth** a film moment is tucked (under = what it rests
  on), and the station comes apart along its seams: your hands, your
  words, your way with a patient (the units stress it is every practical
  intervention, not hands alone). The moment is the one `STORY.proof`
  names (the build checks it exists), and it is found again in its own
  place on the map.
- **From the last** the track runs to hub 01, and one more step lands
  on the first unit's answer to "What do you record?".

What was walked of the way in is drawn in the blue of a walked way
(`ledWay`), like every other track.

## The fork

The last sentence before the questions is a wall of nine little rooms (`forks` in `STORY`, `FORK` in `world.js`,
`film/scenes/fork.js`): the eight questions, each acted out once as small as it can be told, and "Start yourself".
They can be entered in any order. On from a question goes to the next one that was not asked yet, round and round
(`nextAsk`), and after the eighth back to the wall; a step back is the way you came (`path` in the state). Escape, "Skip
to the questions" and the small wall at the beginning of the route all lead here. The first scroll on from it, without
choosing, takes them in order.

It has an address, as every place of the story has: `/travelling?at=questions`, `?at=desk` (`storyAddress`, world.js). Who comes back by it from a page they went to from here
finds the wall as they left it, ticks and all. The page behind a question (`website/wider`) is `/questions/<slug>`: as soon
as that is in `shared/routeMeta.js`, "Read more" stands at its answers (`pageOf` in `Words.jsx`), and not before.

## The way out

The ninth room, or a step on from the fork when all eight were asked, is a closing sentence (`closes` in
`STORY`, `CLOSING` in `world.js`): "Film something you do well." It hangs
on the last question's hub, on the side with most room. It is reached
from the fork, up goes back to the fork, down does nothing, and its button goes to the toolbox's
Quick-start. The three people of "Beside you" are in the film again, and
now they see how. `LED_IN` counts the sentences on the way in; don't use
`STORY.length` for that. In the list (a small touch screen without 3D) there is no story, so no way
out either (`ends` on the panel).

Staying at the closing station lays the pile out (`laidOut`, `LAID`):
all eight questions in their order, each with the last answer you read to
it, or as the open question if you read none. The
pile itself is hidden while they lie there (`.trv-pile.apart`), and is
back in the hand when the reader moves on. They lie along the foot of the
stage, under the film's last picture.

At rest nothing on the map is smaller than about 10 px, at 1440 by 900 and
in a laptop's low window (1440 by 780); the sweep measures both (`SCREENS`). Map units are not pixels: at rest they are
seen at 0.63 to 0.7.

Three things keep the words legible, all found by
`scripts/travelling-sweep.mjs` (run it after changing type, cards or
words): a headline does not break inside a hyphenated word (`whole`),
where an answer comes from is said once, in the panel, and why two
questions are tied is on the signpost.

A step lasts as long as the film's journey (`FLIGHT` in `world.js`,
`useCamera`, `lasts` in `film/stage.js`): the question at take-off, the
words when `captions.js` says so, mostly with the landing. The same step again lands at once; going back
is a short hop.

THE BUILDING (`film/building.js`): while the film plays you travel in the
film, not over the map: a corridor goes by and opens at every place, another
unit is another floor. The words you leave go with their room. The map's lines and nodes
(`.trv-ground`, under the cards, same camera) are there only when
there is no film.

A step itself is looked at with `scripts/travelling-hop.mjs <out.png>
<address> <key>`: twelve exact moments of it on one sheet. While the film
plays there are no cards in it, only words.

## A film moment's still

A film moment's still is laid so that the one who speaks is in the
corner that shows (`face`, `wide`; `stillOf`). A new one needs both.

## Down to the source

The slips under a station (`under` in `places.js`) are links. `SOURCES`
says where each is read: a page of this site, or the publisher's by DOI.
A new name in `under` needs an entry there; `smoke-check.mjs` checks both.
The pages listed under "As published" (`TOOLBOX_TREE`) open the same way.
All of this is on the map only, for a browser without WebGL. With the film (since 2026-12-29) an answer goes on to two parts of our own pages (`parts` in
`places.js`), which open under the film, and the panel is one line, without "As published".
Leaving for a page of ours keeps the walk in memory (`walk.js`), and the
browser's Back restores it. So does the card you left: `WalkCard.jsx`,
mounted by `App.jsx` outside every page, shows it on toolbox and paper
pages. It has its own small stylesheet because those pages don't load
`travelling.css`.

## The browser's Back

From a question to the wall of eight, from there to where the visitor was in the story, and from there off the site (`backs.js`). Moving from
slide to slide, or between questions and units, only changes the address and adds nothing to the history. Nor does walking on through the pages
under the film. A page one asks for (a link in the text, the column beside it, the contents) does: Back is the page before, where one was reading
it (`kept.at`, Page.jsx).

**By itself** (`autoplay.js`; the owner, 2027-01-02, for stands and conferences): three things, each with its own button. **Autoplay** is on or off; how long each place stays is in `STAYS`, and after the four units
(`LAST`, where "Skip to the end" leads as well) it is run back and begins again. **Pause** stops all that moves, this too. **The logo** runs the story back from wherever one is; pressed again one is there at once, and at
the beginning it opens the contents. The rewind is a small film of its own (`film/rewind.js`): the corridor with every place as a very simple room, each undone as he runs by, backwards. Nothing of the scenes is loaded
for it, and it is a quarter of the work of one. A new place in the story needs a room there (`ROOMS`, in the story's order). `node scripts/film-strip.mjs out.png units:0= --rewind 13@12 --step 0.1 --quick --at 13,14,15`
shows it; `scripts/travelling-autoplay.mjs` checks all of this.

## Stepping back

"All four" beside the units takes you out of the building and shows it in
cross-section (`CrossSection.jsx`): eight questions side by side, four units
on top of each other, the question you are at open. Every room is a way
there. It is a way of looking, not a step: nothing is added to the trail or
the pile. Going to an answer, Esc, or your own room ends it.

Without the film (no WebGL) there is no building to step out of: then it is
the map, with the camera back until the question's four answers are in the
window (`wideCamera`, `overMap`), and every card of the question shows its
other face (`.trv-st__wide`).

## The tracks from here

At rest the tracks that start where the reader stands (`waysFrom`) are
drawn again over the others (`.trv-tracks__laid.mine`), which recede; on
a hop the whole network is there at full strength.

## The signposts

The second depth, "Further on", says where the tracks go that leave the
window: the next question, along the foot of the film, and beside it the nearest unit you have not heard
about this one ("Same question · Ask Vienna"; gone when you have heard all four) (`signposts` in `world.js`; until
2026-12-23 also every question that rests on the same source, `LINKS`: those are only on the map now). They are on the glass (window
pixels), not on the map. A walked cross-link is drawn on its own track
(`walked`).

## The panel and the route

- **On the way in there is almost no chrome**: the name, "Skip to the
  questions" (Esc does the same), and one button that says what to do
  ("Scroll to walk on", then what you do next: "Put it on", "Take a door", `on` in places.js). The panel is there but away, above
  the stage, and inert.
- **At the first question the panel comes down** across the top (the
  question, the units, the view switch, the small matrix) and
  **the route comes up** along the bottom: the eight questions in the
  order a unit meets them, a dark marker with the unit you are in, what
  you have walked in blue. Every stop is a link. They arrive with the
  thing they control, not before it.
- **The panel's own parts do the same.** First the question, the units
  and the first depth; a depth's name when you have stayed that long (a
  dot until then); the view switch and the small matrix after the first
  step (`.trv-console.walked`). On and back have no buttons in it, except
  in the list (a small touch screen without 3D), where there is no route.
- **It is one line** (`.trv-console.line`): question, units, "All four" and
  where the answer comes from. View, depth and the small matrix open under
  it, over the picture, with the button at its end (depth only on the map without a film: with it, what comes by staying is
  two lines and two signs, and three buttons for that told nobody anything). In the list it is a
  stack with everything in it.
- **Back to the fork:** up from the question you entered by (↑ or a scroll
  up) is the wall again, and the panel goes away; the name in
  the panel goes to the first sentence.

There are no phases. The state is where you are: on sentence `s` of the
way in, or among the questions at (`q`, `u`) with `s` null. A link to a
place starts among the questions; so does a small touch screen, which
has no way in (it shows the station you are on and its ways on as a
stack). When the page opens, the stations rise and the tracks lay
themselves out from where you stand, each edge drawn along its length (a
mask in `Tracks`, there only while they are being laid: it is as large
as the map). The map is seen through a window between panel and route
(`VIEW` in `world.js`).

## The pile: the card you leave comes along

(Since 2026-12-22 only in a browser without WebGL: with the film there are
no cards. Kept because that browser gets this, and for what was learnt.)

The owner, 2026-12: "The hopping means you lose your old card. Which
feels disorientating, because what if you hadn't read it properly? For a
brief moment you're untethered and then you're onto a new card without
the context of the last one. So to avoid that vertigo, we're going to
stack the cards. The card travels with the user and slides under the new
one."

- **It stays where your eyes are, and stays dark** (the owner,
  2026-12-22: "It's very uncomfortable to be looking at the active card,
  tracking it with your eyes and then seeing it go negative with the next
  card appearing dark behind it while your familiar card shifts behind
  it"). When you move on, the card you were on does not go with the map
  and does not move aside: it is held in the window, whole, and only
  rises by the height of a tab, to the spot it will lie in. `useCamera`
  holds it: the pile is an element in the map whose transform is worked
  out every frame so that it is seen where it should be (`inWindow`,
  `heldAt` in `world.js`).
- **Nothing you look at turns into its negative.** The station you are
  going to turns dark early in the hop, small and far off
  (`CAMERA.turn`, `.coming`); the card in your hand keeps its look. The
  place it came from is an empty outline while you hold it (`.gone`): its
  white copy used to come out from behind the dark card. A card that has
  been read is a dark tab, a shade lighter (`--slate`), not a white one.
- **Near never goes behind far.** A first version let the new station
  land on top of the card. The owner: "This is worse, because it breaks
  all z-dimension: what you think is close suddenly slides behind
  something that is far. The older card lands next to the new one and
  only slides under it after the landing." So for as long as the map
  moves, the card in the hand is over everything on it, and the station
  comes down **beside** it (`besideBox`, `beside`), as large and as near.
- **Then over.** A moment later (`PILE.waitMs`) the station comes over the
  card, in the direction it was already going, and is there to be read in
  the same spot (`PILE.overMs`). The card's top still shows above it as a
  **tab**: where it was and what it said. Under = what it rests on; what
  you read rests on what you read before.
- **A pile.** Every card below goes one deeper: the two before the last
  show an edge each, narrower every time; older ones are in the pile but
  out of sight (`PILE` in `world.js`). The pile travels as a whole, in
  the hand, under the card you just took up.
- **Back.** The tab is a button (and a place the wheel can aim at): it
  takes you back to that card. One rule for every move, back included:
  the card you leave goes on top, and a card is in one place only, so
  the one you go to leaves the pile. A place you passed over without
  landing leaves no card.

Going on, the new card comes out of the void on the right, where the film
is, and over the one you hold; going back, from the left. The build
checks that a full pile is clear of everything and inside the window at
every place and depth, and that a station lands in sight beside the card.

## Stations, the camera, the tracks

Every place (question × unit) is a `.trv-st` button at a fixed spot on
the map, all 32 always drawn; a place nobody has filled is a smaller
node (`sizeOf`). The layout (`world.js`) is computed once, from fixed
seeds, so it is the same on every visit:

- **Hubs** (`.trv-hub`, one per question) are placed by a small force
  simulation: springs along the spine and the cross-links (`LAYOUT`),
  every hub pushing every other away. That is what spreads the clusters
  in two directions.
- **Stations** go round their hub in unit order, a quarter turn apart
  give or take, each cluster turned its own way, on spokes of their own
  length (`SPOKE`).
- **Cross-links** (`LINKS`) are derived from the material: two questions
  not next to each other that share a source (`under`) or a toolbox
  chapter (`pages`). The units' own pages and the FAQ are under nearly
  every question, so they don't count.

Change any of these, or add questions, and the build tells you if it
went wrong: `scripts/travelling-check.mjs` (in `build.sh`) walks all 32
places at every depth, and the way in, and fails when two things overlap (stations, hubs
with their labels, what comes up round a station) or when something
that comes up would fall outside the window. What a station is to you is
a class:

| Class | Which station | Look |
|---|---|---|
| `here` | where you are, once the camera is down | dark, big headline, the unit's name huge and faint behind it |
| `next` | one step away: the other answers round the hub, and the unit's answer to the next and the last question | white; can be taken (click; Tab stops at the ones round the hub, which are in the window) |
| `off` / `soon` | two steps away | half faded; brighter after 1.2 s of staying (out of the window at rest: see "Not yet verified") |
| `far` | further | faint |
| `none` | a place a unit has not answered | a ghost card that says so (`open: true` in its cell; without a cell "Their answer isn't here yet.", `answerOf` in `places.js`), still a station you can go to |

On a hop (`.is-hopping` on the map) every station is legible, so the
pulled-out view reads as the whole map.

**The camera** (`useCamera` in `Travelling.jsx`, numbers in `CAMERA` in
`world.js`) is a transform on one element, driven per frame outside
React. A hop dips the zoom in log space (so pulling out and coming down
feel even) while the point it looks at crosses with an ease-in-out, so
most of the crossing happens high up. `hopTop` picks how far out: at
least `out` × the resting zoom, further until both stations fit. A new
step mid-hop starts the next hop from wherever the camera is. Opening
the page, a deep link, coming back from "As published" and reduced
motion are not hops: the camera is simply there.

Where it rests is `cameraAt(q, u)`: with the station in the caption's
spot. Always the same spot and size, so staying never moves anything.

**The tracks** (`tracks` in `world.js`) are the network's edges, each a
curve that bows by its own amount, under the nodes: spokes (hub to
answer), the spine (hub to next hub, broadest), threads (a unit's answer
to its next answer, thin) and cross-links (teal, dotted, with their
reason). The way you came (`walked`) is drawn again in blue along the
same curves: to another unit in and out through the hub, to the next
question along the unit's thread. Each piece is drawn once however
often it was walked, so the dashes stay dashes. A jump (a hub, a stop on
the route, a dot in the matrix) is drawn as the flight it was, thin and
dotted, straight across: nobody walked the stations in between.
After the owner (2026-11): the dashed lines imply planning,
coordination, protocol, and should form the graph you travel along.

### Seams: what is inside a card

Between cards the language is overlap: over = part of it, under = what
it rests on, separate = elsewhere (the owner, 2026-11: the overlaps are
the more intuitive language and stay). **Seams are only for what is
inside one card**: an answer that has parts (`parts` in `places.js`:
three moments of consent, two hospitals, three changes) is one surface
cut where the parts meet. Fused on arrival, it reads as one block; at
"Underneath" the seams open from a hairline and the corners round as
the gap grows. What holds for every part (`all`) stays fused beneath
them, so the parts are teeth on one spine. After the owner's Splits
sandbox (talentexecutive, `splits.js`: a layout is a tree of seams, each
open or fused). This is plain CSS, enough for a row on a spine; the
hollow corners where a tooth meets the spine stay square, which the
real engine would round.

The station you are on has a fixed size on the map and shows its whole
answer, so it **fits its own text**: `Station` measures the card with
the seams open and steps the type down (`--fit`) until nothing runs out
of it. No answer is cut off silently, whatever is written in
`places.js`.

Depth by staying (`DEPTHS` in `world.js`), counted from the moment the
camera has come down: the ways on at once; the stations two steps away
brighten after 1.2 s; after 3 s the sources the question rests on slide
out from under the station's lower edge and a film moment (Leiden only)
from under its lower right corner (under = rests on). Every move resets it. Space
brings the next depth now; on the map without a film three pills set it by hand (for
presenting) and stop the clock until the next move.

A place has an address: `/travelling?q=the-staffs-say&unit=vienna`, and in the
story `/travelling?at=desk` (`storyAddress`, world.js). It follows the reader with
`replaceState`; what Back does is in `backs.js`.

## Traps

- **Two coordinate systems.** The stage is 1440×900 to 1800×800
  design units, 1120 wide in a narrower window (`.snug`) and 700×1180 to
  1000×1600 in one that is higher than wide (`.upright`: the film above, the
  caption at the foot; among the questions it sits lower, clear of the
  panel: `filmFrame(story)`), by the window's shape (`SHAPE`, `UPRIGHT`, `shapeStage` in
  `world.js`), scaled to the window as one piece (console, route). Never
  write 1440 or 900 in the CSS or keep `STAGE` or `VIEW` in a constant:
  they change when the window does. `travelling-check.mjs` checks the map
  in ten shapes. The map has its own
  units (stations 480×400), seen through the camera; its text sizes are
  map units too, so they read at about 0.7 of what the CSS says.
- **A phone on its side** (a window under 430 px high) has a stage of its own,
  960 to 1600 wide and only 560 high (`LYING` in `world.js`, `.lying`,
  `lying()` in `captions.js`): the words down the side they are on anyway,
  every label in the scene as a line under them, one line at the top, and of
  the route the dots. `BESIDE` holds the places that want more width there.
  `travelling-sweep.mjs phone` and `tale` look at it.
- **`.trv-st.here` can be two elements.** The card in the hand is drawn
  by the same components as a station (`carried`), so it carries the
  same classes, plus `carried`. Anything that looks for the station you
  are on has to say `:not(.carried)`.
- **The station you are going to is `here` from the middle of the hop**
  (`dark` in `Travelling`: landed, or `turned` by the camera's `onTurn`),
  not from the landing; `lit` (landed) still gates what comes up round
  it and the depth clock. Its layout changes at that moment, high up in
  the hop where it is small, not at the landing.
- **A hop starts on the render the reader moves**, not a frame later:
  `lit` is "the camera has come down on *this* place" (`landed` in
  `Travelling`) and `tucked` is "the pile lies under *this* place", so
  the card is in the hand from its first frame. A plain boolean set from
  the camera's effect let the card be drawn once as a tab first, and it
  slid.
- **The pile's stacking order changes, and only where nothing shows
  it.** In the hand it is above every station (`.trv-pile.in-hand`);
  under a station it is below that one. The switch happens while the
  card stands beside the station, touching nothing. Don't move it.
- **Don't put the camera's transform in React state.** It changes every
  frame of a hop; `useCamera` writes it straight to the element. The
  inline `transform` React renders is only where the camera is now. A touch
  screen under 900 px (`isList`) falls back to a stack that is not designed, only made not to
  break.
- **The answers are paraphrased by Claude, in the unit's own voice ("We let them know."); not the researcher's
  wording and nobody's literal words, so never in quotation marks**,
  and the panel says so for the answer you are at, with a link to where
  it was paraphrased from (the unit's own page, or `from`). Keep that label or replace the sentences
  before this is more than a design study. Film lines are verbatim
  subtitles; never edit those.
- **No Google Fonts.** The prototype linked them; here the faces come
  from `shared/fonts.css`.

## Not yet verified

- **The way in's wording is a first draft** and makes a claim about
  expertise (you do well what you no longer think about; those beside
  you cannot see how) that the researcher has to stand behind or
  rewrite. The film line under it is someone seeing something on film;
  whether that speaker is the right example is the owner's call.
- **Where the map starts** moved to the first question ("What do you
  record?"), because the story ends in "ask them how". "What changed
  because of it?" is then the end of the route, not the door.

- **The camera's timings are guesses too:** the tracks laying
  themselves out (.9 s), the hop (`CAMERA` in `world.js`), how far the
  way in's stations stand apart (`STRIDE`).
- **The pile has not been felt either.** The card in the hand covers
  part of the pulled-out map during a hop; whether that costs the hop
  its overview, how long the two cards stand side by side
  (`PILE.waitMs`), how much of the last card the tab should show, and
  whether the pile should ever be emptied are open.
- **Never felt by hand on a trackpad.** The reading of the wheel is
  tested on recordings (`gesture.js`); how it feels is not, and the dwell
  timings (`DEPTHS`) are guesses.
- The stations above and below show only as a white edge at rest; the
  station you are on is smaller than the first version's subject card.
  8 × 4 may be too small a map to feel like travelling at all.

## Where next

1. Feel it on a trackpad and tune `DEPTHS`, `WHEEL.rest`, the curve (`--ease`).
2. Lengthen the axes with more of the questions below, filled from
   `docs-content/`. Keep the unanswered places.
3. Join it to the composition (`website/composition/`): the hop is the
   map-shaped sibling of `atlas.js`'s `move`, and the station classes
   are the ontology's need / adjacent / under / witness.

## The toolbox as twenty-four questions

Sorted by what a unit has to decide, in the order it has to decide it.
"In" lists where the published toolbox holds pieces of the answer (chapter
numbers as in `docs-content/SUMMARY.md`; "4" is the four unit pages).
"Open" is what no unit has said. **Bold** rows are in `places.js`.

| # | Question | In | Open |
|---|---|---|---|
| 1 | What is it for? | 1.1 (last third), 13, FAQ, 4 | |
| 2 | Is it worth the time? | 1.4, FAQ, 6 | What a programme costs in hours a week |
| 3 | Who starts it? | 2.1, 4 | What to do when the person who wants it is junior, or alone |
| 4 | How do the team and the management come along? | 2.2, 2.3, Quick-start, FAQ | A unit where it did not take |
| **5** | **Does the family have to agree?** | 3.1, 4, FAQ | Where the patient is an adult and awake |
| **6** | **Do the staff have to agree?** | 3.1, 5, 5.1, 5.3, 2.3, FAQ | Whether asking three times is what fills the room |
| 7 | Who can be recognized? | 3.3, 4, 5.3, 9.2 | |
| **8** | **Where does the file live, how long, can the family see it?** (two demo questions: "Can the family see it?", "How long is it kept?") | 3.2, 4, 9.1, 9.3, 13.3, FAQ | How long Vienna keeps them (where, its page does say); whether a recording can be used in court |
| 9 | What if a mistake is on the recording? | FAQ, 8.3, 2.3 | |
| **10** | **What do you record first?** (demo: "What do you record?") | Quick-start, 3.3, 5.2, 6, 4 | |
| 11 | With what? | 6 and its five sub-pages, 7, 8.1, 8.2, 3.2, 4 | How to record the breathing monitor alongside ("MEER UITLEG") |
| 12 | Who presses record? | FAQ, 2.3, 4, 6.5 | A fix that worked |
| 13 | What happens to the file before the session? | 11.3, 9.2 | |
| **14** | **Who sees it first?** | 10, 10.1, 4 | What Melbourne's coaching study found |
| **15** | **Who is in the room, for how long, how often?** | 11.1, 2.3, 4, FAQ | Together or apart; nobody has compared |
| 16 | Who runs it, and by what rules? | 11.2, 11.3, Quick-start, 4 | |
| 17 | What do you look for? | 11.4, 10.1, 1.1, FAQ | |
| 18 | How do you know it felt safe? | 11.4 | What the other units ask, if anything |
| **19** | **What is done with what was said?** (demo: "What changed because of it?") | 12, 13 and its four sub-pages | What Philadelphia changed |
| 20 | How do you know a change held? | 13, 13.1 | Whether patients are better off |
| 21 | What else can a recording do? | 13.2–13.4, 14, 15, 16, 4 | |
| 22 | How does it stay alive? | 17, FAQ, Welcome | Whether any programme has stopped, and why |
| 23 | Can two units watch together? | 18 | Only one pair has done it |
| 24 | Does it work outside a neonatal unit? | 1.3, 1.4, preface | Everything; the toolbox fills this with five imagined cases |

The imagined cases, for whoever extends row 24: a knee-replacement team
reviewing a routine operation; trainee intensivists recording their own
intubations; specialists guiding an outback hospital by video and reviewing
afterwards; a low-resource and a high-resource hospital reviewing together
(all in 1.2); and the adult-ICU triple-consent story of Dr. van der Velde
and Nurse Jeroen (chapter 5). None of them happened.

## The preview page

`node scripts/travelling-preview.mjs <folder>` (from `website/`) makes a small
site of the interface, for the shared preview: all files in that folder go along (its
last line lists them). It is built from this source each time; never edit the output.
(It was one HTML file, and showed nothing until all 3.3 MB of it was there.)

**How a section of a page is laid out** is decided in one place, `layout.css`, and described in `SECTIONS.md`: by the room its own frame has, and for as much or as little text as it is given.
`node scripts/travelling-layout.mjs` (with `dist/` served) tries that.
