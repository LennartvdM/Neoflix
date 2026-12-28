# The film

The owner, 2026-12-22: "Maybe the problem is that the block of text is the
only thing we're giving the user to focus on. But it should be the role of
a caption to the real slide. And the real slide would be some spectacular
animated abstract cartoon that tells the story. And you can do that for
each transition (not just the destination but the transition itself has a
story). […] That gives the user something stable and coherent to focus on
and it makes the site feel more calmer."

So: one film that never cuts. The visitor scrolls; the film travels on
(**the journey**) and arrives (**the place**). The words stand in the picture
("The captions can be wherever the animations need them to be", the owner,
2026-12-22): `../captions.js` says where, and moves the frame aside for them.
So leave wall or floor free on one side, or over people's heads.

## The one story

The hero is **what you know**: two hands round a child, and the
**thread** of light they draw. The owner, 2026-12-22: the leading
professional keeps it to themselves, "not because they're selfish but
because they lack the means to share it", so it all happens "inside their
head or in a thought bubble without anyone to access this". One picture,
first in a thought, then on a screen: it is the same picture
(`headcam.js`), and that is the whole argument.

1. Someone works; above their head is all of it, bright. A whole team stands
   round them: one across the table, one with a tray, one on their toes
   behind their back. All they share is the endoscope's picture, a round
   tunnel with nothing beside it. (`moment`)
2. They try to put it into words. In their head it stays sharp; what comes
   out of their mouth, and is over the others' heads then, is the same
   picture **out of focus**. (`beside`)
3. The pale one, who only ever saw that back, has an idea: a camera. They
   bring it, the other puts it on, and the thought goes in behind it.
   (`offer`) Through it we walk the corridors with them, for as long as we
   like. (`rounds`)
4. We go on: they take the nearest door, and there is the table. They tell
   what they do (the voice along the foot of the picture), and it becomes a
   **recording**: a screen, that someone holds over their head, exactly
   where the thought was. (`onfilm`)
5. It has to be carried. First to their own desk, high over the city, where
   they watch it alone and do not know yet what to do with it. (`desk`) Then
   they do: they draw it on an empty board (almost right), and stick three questions on
   the screen. (`notes`) Then one colleague: can they follow it? They
   can't, for the drawing was wrong; it is drawn once more. (`peer`)
   Then nobody is waiting; a time has to be found that suits everyone.
   (`plan`) Then a round table, questions, and the same thread over every
   head. (`together`) What came of it is packed and goes on, to another
   group, the community, the cabinet. (`packet`) It isn't only about
   surgery. (`wider`) Then others want to do it too, and it all starts again,
   this time drawn on a whiteboard. (`teach`) And who may see it, and for how long? Four units had to
   decide. (`units`)
6. Eight questions are eight things that happen to that recording: what is
   in it, who it belongs to, who may stop it, who may see it, how long it
   lasts, who opens it, who sits round it, what comes out of it again.
7. It ends where it began, at the same table (`work.js`), with a phone
   beside it, set upright by that same pale one; and then the thought that was over one head is over four.
   (`yours`)

## Where it takes place

One long building (`building.js`, round 26 in EXPLORATION.md). It is
a working hospital: people are about everywhere in it (`passers.js`), on
their way, and none of them is a crowd. The recording
travels along its corridor; every place is an opening in the wall, with a
ring on the floor. The stage does this for every scene: at 68% of the journey
(`ARRIVE`) you are there, so what a scene asks comes under way and what it
answers comes in the place. The wall stands at z = -6.6 and is open from
-5.5 to 5.5. When a visitor moves on, a scene's own things stay behind with
the place, unless the next one says it goes on with them (`along: '<name>'`).

## What it looks like

- **Porcelain toys in a pale void.** Matte, soft, rounded, heavy enough to
  have a shadow. Abstract, a little funny, never cute for its own sake.
- **Cold palette only** (`INK`, `ROLE` in kit.js), *outside a recording*. What is on film has warm, real colours since 2026-12-28 (`palette.js`, `footage.js`, FOOTAGE.md). No red, orange, yellow,
  pink, brown, beige. The thread (indigo to mint) is the one thing that
  shines; anything else that glows must have to do with it or with the
  child's breath.
- **Nothing black or near it** (the owner, 2026-12-22: "remove the black
  elements out of the animations, it's jarring"). The darkest things are the
  slate of a wheel and the indigo of ink. There are no dark cards any more either.
- **No faces, letters, numbers, logos, ticks, crosses or question marks.**
  A "no" is something that closes, stops or turns away. A number is a
  count of things. (Only the building has numbers: the questions', on its walls.)
- **The child is always well.** Never still, never dropped, never alone in
  an alarming way; it breathes in every shot it is in.
- Nobody is a villain. A unit that answers "no" has its reasons: show the
  arrangement, not a judgement.

- **The recording goes through nobody.** Out of a room it goes round the back of whoever is there (`clears` in
  `brings.js`), or over their heads. `scripts/travelling-clips.mjs` watches it, like people among each other.

## The tone: recognisable, and dry

The owner, 2026-12-22, asked for something of the spirit of the web comic
Work Chronicles, "without stealing the actual style"; and then: it "does
have faces but the style works without faces (and that's probably better
for a sterile corporate medical environment) but the rest of the style is
good reference". So none of its characters, lines, words or jokes, and no
faces. What we do learn from it:

- **What people at work recognise** is the subject, with the relief of "so
  it is not just us".
- **Very large heads on small, plain bodies** (the owner, 2026-12-24: "you go
  all the way with it, anything less looks like you fumbled real
  proportions"). `BUILD` in `kit.js` is the one place that says how large;
  a chin is at 0.48, so furniture stays under that. A head is most of what
  one sees, so a small turn of it is an event. Ours wear a theatre cap in their own
  tone (`person`, `capGeometry` in `kit.js`), which leaves the front free:
  without a face one still sees at once who looks where. It is tied at the
  back with two short strings of its colour, no bow. They lie over the edge of a seat, and differ a little (`ties.js`): not to be noticed, only not copies. **A cap is for who is medical**:
  patients, families, the janitor have hair (`hair`); a newborn has its own
  little hat. **A mask is for the table**, nowhere else.
- *Two who stand close and face each other are kissing* (the owner,
  2026-12-23): without faces nothing says otherwise. Who argues does it from
  a distance, with the arms; who comes close comes from behind.
- **The picture holds still and one thing changes.** During a dry beat the
  camera, the frame and everybody else stand still.
- **Nothing in the background**, two or three people, side by side, turned
  a little towards us. Someone leaning into the picture from its edge.
- **The silent panel**: the moment in which nobody does anything comes
  just before the reaction, and it is what makes it funny.

- **One dry beat per scene, or per unit.** Something small that everyone
  on a ward has seen: the last one in, three people who nod at what they
  did not see, the one who is asked for the third time, a camera that
  gives up and everybody waits.
- **It is in the timing**: something happens, nothing happens (a second
  of stillness, a little too long), and then a small reaction, a head that
  turns, one look at us. No slapstick, no bouncing, nothing that shouts.
  Who misses it misses no information.
- **We laugh at ourselves.** At being human at work: hierarchy, habits,
  meetings, equipment. Never at the child, the parents, someone who says
  no, or how a unit has arranged it. Nothing goes wrong with the care.
- It comes late in the loop, after the answer has been told, and it is
  the first thing to go if it makes the answer less clear.

## How it moves

- **Calm.** One thing happens at a time and there is one place to look.
  No shake, flash, flicker, spin for its own sake, or fast zoom. A thing
  that crosses the picture takes at least a second. Rest between beats.
- **The hero holds the middle.** It may turn, open, grow, shrink, lift,
  but the eye must be able to stay near the centre. If it has to go
  somewhere, the camera goes with it.
- **What is behind stands in haze** (the owner): the building and who passes by (`haze.js`), never who a scene is about, a window, or the corridor through his own eyes.
- **Never a cut, never a pop.** Things grow, slide, rise, close, come from
  outside. Outside is further than it looks: a picture beside its words can
  show 9 units to one side (`../captions.js`), more where the camera turns. Colours blend slowly, and nothing large goes from dark to light
  or back while it is being looked at.
- **What you leave stays as it is until it is out of the window, and what is at the next place already stands there.** Nothing flies
  through the corridor by itself: somebody carries it. Everything stands on something. (The owner, 2026-12-23: "messy … buggy, incomplete, shoddy".)
- **A visitor may look for themselves** (`picks`, `holds` in stage.js; `opens` in `../captions.js`): point at a room and it opens. Before they
  walk past what they have not seen it nudges, once.
- **The journey tells something too.** 3.5 to 5.5 seconds in which the
  last question turns into this one. It must make sense without words.
  The visitor flies as long as it lasts (`journey`), with the question in
  view and the answer not yet: it lands with the film. So the journey asks
  and shows, and the words are the last word.
- **The place breathes.** After the journey a loop of 8 to 14 seconds that
  keeps telling the answer, quietly, with stillness in it.
- **Spectacular is the idea made visible**, large and beautifully lit, not
  more things on the stage.

## It lives on, it is held by hand, and it is measured

The owner, 2026-12-22, about three things at once. They hold for every scene.

- **Nobody loops, nobody gives up.** After its piece a scene goes on by
  itself, never the same: no `% LOOP`. Everyone gets a handful of things they
  do, and `improv.js` picks: `improv` for whole acts, `glances` for where one
  looks, `settles` for what is held and moves on. The example is
  `scenes/moment.js` (`TRIES`, from "and on it goes"). Whoever wanted
  something still wants it: the fun is in what they come up with next, and in
  the others who don't notice. Long rests in between; one thing at a time.
- **In a room the camera stands still** (`operator.js`; the owner, 2026-12-23:
  "There's multiple moments where it's appropriate to fix the camera, like when
  they're in a room"). One picture per room, wide enough for all that happens
  there; scenes in the same room share the very same one (`ROOMS`), so from
  one slide to the next there nothing moves but who is in it. A scene says
  where the picture should be (`cam`): constants, no `seg` to go closer for a
  moment. Something is small? Make it bigger, or have them hold it up. When the
  picture has to become another one (out of someone's eyes, another unit's
  room), it goes there in one movement, and that is the last of it.
- **And they walk along themselves** (`follower`, same file; the owner,
  2026-12-23: "The camera is bound to the protagonist rather than being its
  own agent. It should track the protagonist but at the camera man's
  discretion, which also means it has inertia and slight overshoots"). Between
  two places whoever holds it has a place and a weight of their own in the
  building: off a moment late, after him, a little past him, and back. And a
  mild hop up and over to every next room. Only into
  someone's eyes is one movement, without any discretion: `cam.dives` (0 to 1).
- **The words can follow.** Where the things an answer names come one after
  another, the scene says which it is showing (`tells.now`, from 0; -1 when
  none), and Words.jsx lets that part stand out.
- **Nothing trembles and nothing leaps.** That is not to be seen on a contact
  sheet. `node scripts/travelling-motion.mjs <scene> --from 2 --for 60` plays
  a scene, follows everyone in it and says who leaps, who shakes, and who
  does the same again. The usual cause: `sin(t * fast)` where `fast` changes.
  One tempo; let how MUCH vary. The other one: `on ? a : b` where `a` and `b`
  are not in the same place at that moment.
- **The way between two scenes is followed, not sampled.** A contact sheet shows the places; what goes wrong
  goes wrong in the half second between them. After touching a scene: `node scripts/travelling-flow.mjs`, and
  look at each thing it names on a photograph before calling it meant. Going back is a way too.
- **What walks goes round.** Whoever comes or goes has a lane of their own (`brings.js`: `lane`, `leaves`,
  `clear`): in front of, or behind, what stands in the room they leave, not only in the one they come to.

## How it is made

`kit.js` cast, stuff, timing · `hero.js` the hero · `carry.js` the hero as a thing one carries · `stage.js` light,
camera, who is on · `acting.js` how to act (keyframes, exact grips, squash) ·
`scenes/<name>.js` one file per scene; `troupe.js`, `round.js` and
`wider-acts.js` help several people act in one ·
`improv.js` going on without a loop, `life.js` and `lives.js` for one and for several, `marker.js` drawings on a whiteboard; `operator.js` who holds the camera ·
`scripts/film-strip.mjs` draws a contact sheet, `scripts/travelling-motion.mjs` measures. Read `kit.js`, `hero.js`
and `scenes/moment.js`, `scenes/beside.js` (the two finished examples:
their level is the standard).

A scene is a function that returns

```js
{ group,        // THREE.Group with everything of its own, added to the stage
  journey: 4.5, // seconds from the start until the place is reached
  still: 9,     // the second at which one single picture tells it best
  turn: 1.5,    // the longest passage from one unit to another, if not this; or (from, to) => seconds
  update({ t, entered, unit, prev, since, out, clock, hero, cam }) {} }
```

`update` is called every frame and must draw the moment **from its
arguments alone** (no state kept between frames, no `Math.random`, no
`Date`): the same arguments give the same picture.

- `t` seconds since this scene began (the journey is `t < journey`). It
  can start beyond `journey` when the visitor comes back from the other
  side, so everything must also be right when it begins there.
- `entered` seconds since the visitor came to this scene, from either
  side: coming back, `t` begins past the journey and `entered` at 0. Let
  actors grow in on this one. Or give the scene `rides: true`: then all of it
  comes along with the room, and it never notices (all questions but the first).
- `unit` 0 Leiden, 1 Vienna, 2 Philadelphia, 3 Melbourne; `prev` the unit
  before it in this same scene, or null; `since` seconds since this unit
  was chosen, `prevSince` the same for the one before. Let a unit's loop
  run on its own `since`, so that it begins at its beginning. Going round a question is a change **within** the scene: go
  from `prev`'s picture to `unit`'s in about 1.5 seconds. On arrival
  `since` starts running at 60% of the journey, `prev` null. A step that
  comes in the middle of a passage waits until it is over (`turn`).
- `out` 0 to 1 when the visitor has moved on: by 1 everything in `group`
  must be gone, gracefully (shrink, sink, slide out). Actors' own loops
  go on meanwhile.
- `hero`, `cam`: plain numbers, handed over fresh every frame at `HOME`
  and `CAMERA_HOME`; change what differs. The stage blends from the scene
  before in the first second, so at `t = 0` start from about where the
  last scene left the hero (see the storyboard) and take it from there.
  When leaving, what you do to them is ignored.
- `clock` runs on for ever: use it for idle life (`bob`), so nothing jumps.

The frame: about 1.55 wide to 1 high. At z = 0 the camera at home sees x
from -4.3 to 4.3 and y from -1.4 to 4.2, floor at y = 0. The outer tenth is feathered
away on every side, so nothing that matters goes there; things may come
in and go out through it.

Cost: under 160 draw calls and 350,000 triangles in any frame, and no new
geometry or material inside `update` (use `motes` for many small things,
share materials). Only `three` and the kit; no pictures, no text.

Do not change `kit.js`, `hero.js` or `stage.js`: seven people build on
them. A helper you need goes in your own file.

## The storyboards

`HOME` = the porcelain box, open, glass over it, hands and child and the
whole thread inside. A question scene begins and ends there unless it says
otherwise, so that any two fit together.

One person walks through the whole way in, up to `units` (`thinker.js`): the scene that is
on takes them over where they are.

### moment: "The best of what you know happens in your head. Nobody else can see it." (done)
The pale one at the back does everything to see past that back: over the
shoulder, under the elbow, a jump that brings their head right beside the
thought without their noticing. The others look at the endoscope, one way
and then the other. A hand wants something without a word; the ring? no.
Ends: the thought over their head, bright.

### beside: "If only you could just hand it over. Put into words, it blurs." (done)
- *Journey*: a time-out (the owner, 2026-12-23: "more like a team coach taking
  a T break and huddle", "his crew should be right behind him (but they have
  inertia, he leads)"). The very three from the table; near, at walking pace,
  past a bed and a balloon; heads together, a hand on two shoulders, and the
  last one jumps to see over them.
- *Place* (the owner, 2026-12-22: "the thought is sharp but when he tries to
  vocalize it's blurred"). Small white clouds out of the mouth, one to each
  of the three, that lose focus on the way (`same().blur`): thrown with both
  hands, caught, held upside down, compared. Then the doctor jumps for their
  own thought, and it jumps along.
- Ends: the thought over their head, bright. No box: the hero is out of
  sight until `onfilm` needs a screen.

### offer: "The next best thing is simple. 'Would you wear this?'" (done)

The turning point (the owner, 2026-12-22: "that's the most important step …
it shouldn't be found, the character that can't see the operation at the
start is the one who offers it"). What they heard, out of focus, dissolves.
Over the pale one, who stood behind that back, comes a thought of their
own, small and sharp: a camera. They jump, pluck it out, wipe the lens, and
hold it out. A finger on it, as if it were hot; both hands take it, and it
stays on by itself. Whoever it looks at stands up straight. Then the great
thought goes in behind it, and its light goes on. Behind them a doctor of
flesh and blood does the same, in the same second (`broll.js`).
And then: how does it look? It isn't much of a fashion statement, so nobody
knows what to say. They look at each other, one nods a little too long,
someone claps, alone; the pale one, who thought of it, looks at us.
(`VERDICTS`; the owner: "awkward glances at each other", "just subtle comedy".)

### Footage of real people (`broll.js`)

Snippets of the researcher's film and of the toolbox's own clips, large,
behind the actors, in their own colours, seen through a lens that finds its
focus: a blur, sharp within the second, and out of focus again. The lens does that live, over the moving picture (`KEYS`),
and only once in and once out: a cut has to fall while it is sharp and calm, at least half a second from either. (A blur baked into
the clip as well, or a still of another moment under it, reads as a misplaced keyframe.) Never a slow
fade, never a print: that is a memory, and this is happening. "Mainly there to
prove that humans are already doing it": so only where someone in the scene
does the very same thing, and in time with them. Each plays once a visit, and again the next time you come by, from
either side (`AGAIN`); then it is gone for as long as you are there (the owner: "their job was to show evidence of real
life people and that's all they ever had to do"), two to three seconds. Never sound, one to a
scene. It is the only thing in the film that is not in its inks.
At `offer`, `units`, `onfilm`, `peer`, `plan` and `together`; and on a screen at the end (`yours`) the phone shows who sets
one up like that, seen from the camera.

### rounds: "Show what you see. No more looking at your back."
- *Journey.* The thought goes back into the head; on the forehead is
  a camera. They walk on, what it sees going ahead of them as a pyramid of
  light; in its frame are the very corridors they walk (`sight` in `headcam.js`; the owner, 2026-12-24:
  "the actual corridors he walks through"). We go after them and into the back of their head, and are in that same picture.
- *Place* (the owner, 2026-12-22: "the doctor can roam the corridors at
  random in a loop until the user scrolls forwards"). A hospital without an
  end (`corridors.js`): one crossing over and over, left, right or on, a
  glance round every corner and at whoever stands there. Where they are is
  a function of the clock. It is the one place that waits for nothing.
  He is in no hurry: slower where there are people, to the other side in good
  time, and past before he comes back to the middle (`steer`). Nobody is ever
  walked through; the build measures it (`scripts/travelling-corridors.mjs`).

### onfilm: "Explain what you do. Now it's out of your head."
**Who is in that room (the owner, 2026-12-23): "part of the point is that the
assistants are standing behind him or facing away from him (checking monitors
or managing tools/drugs) so they can't catch what he's doing […] But some of
the crew should be in his shot still because it's compelling."** But not a
wall of backs either: **"eerie when they're all standing facing away. Like the blair
witch project, and there's too many. So some should be facing away, some towards him, and
some perpendicular minding a monitor or tools."** So five: one across the table faces
us, and behind that broad back somebody who is here to learn tries to see past it; two stand
sideways, at the monitor and at the breathing; one has their back to us, at the medicines. When
he comes in they look up, one after another, and go on with their work. The same crew is in every recording.

Parts: your hands, your words, your way with a patient.
- *Journey* ("then the doctor finds the closest door where miraculously the
  operating floor is and he can start"). A light goes on over the nearest
  door ahead, their eyes go there, it slides aside, and the table is behind
  it: any door will do. How long that takes depends on how far the door is
  (`ready`, a `journey` that is worked out at the moment of going). A
  colleague, a child, our own two hands. The colleague looks at us and
  nods. Then the picture has an edge, it is a screen, we step back, and
  someone is holding it. They hoist it over their head.
- *Two cameras.* What is recorded is a film of its own, with its own room
  and lens (`headcam.js`), on a head that nobody steers: eyes that jump and
  go a little too far, feet, breath, a tilt (`handheld.js`). It goes on
  being restless on the screen. Ours stands still by then. That difference
  is how one sees that it is a recording; never ease the one or shake the
  other.
- *The hands* (`hands.js`, `handiwork.js`): surgical gloves,
  thin and tight, no creases drawn on them ("a bit too literal", the owner,
  of white cartoon gloves). The arms are sturdy ("creepy like Tim Burton", of
  thin ones). *What one sees follows from what one doesn't* (the owner,
  2026-12-23: "the elbows don't need to be on screen. But they determine the
  position and movement of the arms"): the shoulder stays, the elbow hangs
  from it below the picture, the forearm (a hand and a quarter long) swings
  about it and comes up from the corner, the wrist does the rest. And what
  is fine is held as a pen is: forefinger on it, thumb against it, middle
  finger under it, its tail in the web of the thumb; the thread comes from
  its point. Look with `scripts/hands-bench.mjs`, from the side and from above
  too: from the eye alone a wrong arm only looks "weird". *The other hand does
  one thing* (the owner, 2026-12-23: "needs to do less and his fingers
  shouldn't curl outward. Maybe simply carefully holding the loop he's
  drawing is enough"): it holds the loop, between forefinger and thumb, from
  below, the rest tucked under it, and it keeps still. They put the gloves on first: two tugs, one far too long, and it snaps;
  everyone jumps. And they have habits. Not fast; sure, and unlike anyone else's.
- *Place.* It has a weight: it leans over, they go after it.

### desk: "You see it first. And now?"
- *Journey* (the owner: "the doctor phsycially carries a large screen, and
  that screen still shows the recording as the screen moves through being
  carried"). Through the building with it over their head (`carry.js`).
  Where the wall opens there is a window this time, and a city (`office.js`;
  it is cut to the window in its shader, for the floor is transparent).
- *Place.* It is day, the board is empty, and they have no idea yet (the owner:
  "he watches it, gets bored, spins his chair, starts walking to the back, to
  the window, gazing outside. Sips a cup of coffee, notices its cold gets a
  fresh cup of coffee, arbitrarily repeats these motions in random order
  because he's idle until the next scroll"). Never the same order twice.

### notes: "Write down what you see. What goes further is up to you."
- *Journey.* None: same room. From wherever they were idling, back to the desk.
- *Place.* (The owner: "He should physically draw … sophisticated pixar
  manouvres".) Off on the chair, the curve on the board with all of them,
  three notes beside it, and those carried to the screen's edge, the third on
  the forehead. Who comes back finds them there, with all of it done.

### peer: "Then show one colleague. Can they follow it?"
- *Journey.* None: same room (`roomOf` in `world.js`), someone comes in. The
  colleague belongs to `office.js` (`guest`), so that they are still there
  when the screen is carried out.
- *Place.* What they make of it is what is on the board, and that has a loop too
  many ("First ideas are more convoluted"; the owner: "His first drawing on the whiteboard should be flawed,
  almost but not quite. And then when his colleague can't figure it out he
  realises he has to redraw it but this time the right way so they both get
  it"). `almost` and `crosses` in `office.js`, `MISSED` is where they differ. The
  doctor watches them, not the film. They tilt their head and tap the glass;
  "oh! it's the drawing!", all of it off with a sleeve (and out of the cloud),
  and once more, the end of it in another colour; the film runs back,
  they follow it with a hand through the air, and it closes over their head
  too. They clap hands on it.
- *After.* Coffee, once (`coffee.js`): the colleague craves one, the host makes
  it, and both cups stay on the desk from then on (`office.js`: `serves`,
  `served`). Then whatever comes; first of all one of the notes, that they
  borrow, ask about and give back (`asks`).

### plan: "Nobody is waiting for it. So find a time that suits everyone."
- *Journey.* Up with the screen, out of the office (the building waits until
  they have it: `waits`). They look left and right. Nobody.
- *Place.* Four empty stools, and a calendar: a column per day, a row per
  person. The session is a tile out of the screen. Along the days with it; one
  thing is in the way and takes two hands, so the session goes on the head;
  then up it goes, past everyone, and each of them nods.

### together: "Then watch it together. They ask. Now they see it too."
- *Journey.* Four are waiting round a table with one stool free, each in
  their own way. The table and who sits there are `meeting.js`, one set for
  this scene and the next. The screen is heaved onto its pole.
- *Place.* Over every head something else. The eager one hops off the stool
  to tap the picture; the answer is drawn in the air while the film runs
  back; the first sees it, then the second. One does not: plucks their
  thought out of the air, puts it on the table, and two of them turn it until
  it fits. How to run a session is left out on purpose (the owner: "half of
  veerles film is about how to handle that meeting which isn't fun").

### packet: "Pack up what you learned. So others can use it too."
- *Journey.* None: same table. Two of them lift the screen off its pole and set
  it on the table; whoever had to be convinced pulls a ribbon round it. That is
  all, in three seconds, and it goes on playing. (Until 2026-12-23 it went into
  a case that would not shut. The owner: "confusing, it's like they're stowing it".)
- *Place.* One stays, three leave: one is handed to another group, one is
  thrown onto the globe, where it spreads, the last goes into the cabinet.
  All three are higher than the heads at the table: the group comes up on a round step, and it goes on the shelf above the books.
- *Afterwards* the case after all, as something to do when nobody needs anything
  ("it's fun as an idle animation"): a copy in it, it will not shut, somebody
  jumps on it, is proud, gets off, it springs open. Without the copy it shuts perfectly.

### wider: "It isn't only about surgery. Film what you want to pass on."
- *Journey.* The screen with its ribbon goes along, over his head, and is set down
  before three small stages.
- Each stage is one shell, front to back, with the round corners of its frame: nothing of it
  sticks out. Its roof gives no shadow.
- **What is at the front is large and lies over the others, and hides them** (`masked`). (The owner, 2026-12-24, of
  a version that kept them apart: "That's lame. I want you to solve it through masking magic. If anything
  increase the hover scale so they intersect even more".) They are drawn from back to front, before all else, and each first
  punches its own outline out of what is there. The outer side stays put; a name slides to
  the middle of what is left to see of its room; and where one lies over another, that is the one you point at.
- *Place.* Someone by a bed, listening to who lies in it. Someone walking
  backwards before a person who learns to walk again, hands out, not
  touching. Someone showing a parent how to hold their child, who then lets
  go. One after the other, each a small acted piece (`wider-acts.js`); the
  one who gives care learns something in it too. All three wear the camera. These are what it is for, not cases that
  took place: nobody outside a neonatal unit has described theirs yet.

### teach: "Then others want to do it too. Show them how. And it starts again."
- *The joke, and the lesson* (the owner: "the doctor eventually has to teach
  other staff the same procedure, so that's when the whole thing starts again
  but as a 2D animation on a whiteboard"). The procedure is ours: record it,
  watch it alone, then with one, then with all, pass it on. Not the medical one.
- *The drawing* (`marker.js`; "not just slides, he somehow figured out how to
  2D animate with a marker"). One drawing that goes on, never a next picture:
  what is in their head goes into the camera, comes out on a screen, is packed
  and sent. Ten drawings a second, every line put down anew and never quite
  where it was. It ends with them at a whiteboard, on which it begins.
- *Place.* Two taps with the marker and it goes. Nobody explains how. They point
  along, write a note, stick it on, answer a question, wave back at the board,
  and see themselves standing there. Then the cloth, with a jump at the top of
  every stroke; one in the class was still writing, and the pale one has hands
  before their eyes in good time. **This is the one place that loops**, because
  that is the point; who asks and who still writes is another one each time.

**The questions go from doing it to what it takes** (the owner, 2026-12-23: "Privacy before
recording techniques is a bit awkward in the narrative order. Privacy is a formality and
multi-view recording is a practicality"): recorded, firstlook, room; then the chapter of the others who are in it (staff, family, kept, shown),
the chapter below (staff, family, kept, shown); then what came of it, changed.

### units: "Four units already do this. Each in its own way. Ask them how."
(Until 2026-12-23 four of the same screen, with threads. The owner: "the multiple
screens don't convey any message at all … use different devices".)
- *Journey.* They fetch the recording from behind the whiteboard and hang it
  on the bare foot in a small lecture hall.
- *Place.* The same recording, in four units, their names on the floor before them (since 2026-12-25; until
  then it was four devices, and nobody's). How each of them watches is from their own page or a paper, the same as in the
  questions after it; what it is *on* is ours. Leiden: a hall, together. Vienna: a mother and a doctor over a tablet
  (parents watch too). Philadelphia: whoever wants to, alone, behind a desk. Melbourne: one to one, someone with a coach, on the phone.
- *It lives on:* the tablet is turned and so are two heads; the phone is too
  small, further off, no, nearer; somebody in the hall has a question; the one at the
  desk creeps into the screen; one of them sees us. The name of whoever's turn it is stands out.

### recorded: "What do you record?"
(Until 2026-12-23 a loose frame went over a pale room. The owner: "This slide
is also very abstract. I don't understand it … show the FoV lines like you did
with the first person transition, only now the FOV's from multiple points
merge together into a single collage"; and of the first try: "the sight line
funnels should move in and out of it like the first person transition … it
should use more first person transitions and not just as a secondary screen".)
(And then, 2026-12-23: "the right idea but too convoluted". Five things came of it. **The
screen hangs from the ceiling** and is so large that its top is behind the bar. **One pair of
lines at a time**, never two. **No arms, no posts**: a camera is a camera. **The monitor
comes along**, off its own glass. **And when all pictures are there they take turns**, as in
a reconstruction (`split`): one has it all, makes room, others stand beside it, another
one has it all. The window goes over a wall of pictures, so nothing ever crosses.)
- *Journey.* The recording is pushed in, on its stand, to behind a bed where
  four people are at work. Two cords come down and take it up, and it goes on
  playing until we are in the first camera.
- *Every camera is a thing in the room, and we go in with it.* Its lines come
  out (`beam`, as in `rounds`). Along them we go, past its body, into the lens: the
  whole window is what it sees, with the frame round it that it had. We stay
  there a moment. Then we draw back, and that was a picture on the
  screen. Then the next, and it moves up. The room is the same in all four: **the
  answer is which cameras there are, and what they have in their picture.**
- *Leiden: "We add the monitor."* It puts one picture together (the owner, 2026-12-24: "about assembling footage to
  enrich it, like by adding monitor data", and "that same scene to convey the point … in regards to privacy").
  The hands, close; under them, as wide as the screen, what the monitor says, written as it comes: **the hand squeezes
  the balloon and the line goes up**. Beside the hands the room, with a voice. Then the room goes out of focus, for that is where one
  can be recognised, and goes; the hands and what they did stay sharp (`COMPOSED`, `together_`). It is what their paper shows (Paper 1, figure 2). From here on
  that line is along the foot of Leiden's recording, at every question after it (`monitored` in `carry.js`).
  When both have been told, in the words: "Wait, do I have to become a film director?" (`aside`; our own note, and it says so).
- *Everybody has a post* (the owner, 2026-12-23: "disciplined and purposeful and restrained, only moving
  when they need to … More like the bridge of a navy vessel on their stations"). One at the head
  and one across have their hands on the child, and stay. One at the counter, one behind the trolley, one at the
  monitor, one with the log, at the back. **One errand at a time** (`WATCH`): something is brought;
  the monitor's numbers are written down; what was that?; a number called out, a nod. Each has a lane of their
  own, and is back at the post after it. When the camera gives up, all of them wait.
- *Whose picture is the largest, that camera has its lines out*, always, one at a time (`leads`), and **the lines
  come first**: it lights up, and from there its picture grows. Of the monitor the edge lights up. (The owner,
  2026-12-24: the "fov funnel appearance" dragged "behind what's shown on screen".)
- *Some are close, some have everybody.* From the ceiling hangs a room camera, wide:
  the whole crew, and how they work together (the owner, 2026-12-23: "A few of the cameras are meant to be
  wide-angled room shots purely to show coordination of the entire crew").
- *Vienna: "Ours is a long list."* The room camera, then the glasses, for longer, your own hand before you:
  one thing after another is taken from the trolley, held at the child (never up before the
  glasses: then it is a shape, not a thing), laid back. The last three
  stay behind as pictures of their own.
- *Philadelphia: "The bed, from above."* It hangs straight over the
  bed. The room camera. And the monitor's own picture.
- *Melbourne: "One camera, on magnets."* Somebody holds a
  small camera to the rail of the bed and it leaps on. One wide picture, with the monitor in it. It gets warm:
  wisps, the picture goes pale, they all look up and wait.
- In the room the camera stands still; it only moves to go into a lens and out of the screen.
- Ends: HOME, with the screen; what is next puts its own recording on it.

### firstlook: "Who sees it first?"
- *Journey.* The recording stops: a pause sign on it, once it stands there. Nobody has looked yet. (It used to go to sleep under a
  blue veil, with footsteps as rings on the floor. The owner: "I don't understand why the screen mutes".)
- *Leiden: "The people in it."* Whoever is in the picture walks out at its
  edge and comes round from behind the screen, with the one who wore the
  camera; they turn round and look at themselves. The one who guides stands
  beside them, a little back. Then they decide: a row of seats for the
  others, or the screen off.
- *Vienna: not said.* The recording on pause, an empty seat before it. Somebody comes by, looks round for whoever it is for (at us, too), sets the seat straight, and goes. The next one thinks it was not.
- *Philadelphia: "Whoever wants to."* Several come and go: one sits down
  before it alone, in his own time; others walk on to a group.
- *Melbourne: "One to one."* Two seats, two people, the recording between
  them. A quiet talk, rings to and fro. Behind them, small and pale, the
  same two seats again and again: ten in all.
- Ends: HOME, one person before it.

### room: "Who is in the room?"
- *Journey.* The one who looks alone is not alone: a second chair, a
  third, and the box grows into a screen while rows of seats fill with
  people coming from both sides.
- *Leiden: "Doctors and nurses, together."* A lecture theatre (the owner: "not on
  a flat floor"): four rows with desks, each a step higher. **It builds itself** (the owner, 2026-12-24: "assemble or flow out of the ground like a
  Red Alert building"): out of the floor a block, that folds open to both sides, out of that the next, then the desks, then the seats from the
  middle; and only then do they walk in (`build`). To another unit and back it sinks and rises whole, with everybody on it (`rise`). Thirty seats and seventeen people, sat down as in any lecture hall (the owner: "some
  participants cluster some disperse arbitrarily"): a few together, a few alone, hardly anybody at the front,
  empty chairs between (`HALL`, `FREE`), the two tones mixed all through. (They come at the nurses'
  handover: one shift comes in as the other goes.) Whoever says something has
  a balloon over their head (`chat` in `asks.js`), and the one it is for looks up.
- *Vienna: "Everyone who gives care."* More tones, more shapes and sizes
  of people, the rows running out into the void on both sides: how often
  is not said, how many neither.
- *Philadelphia: "Our fellows run it."* A few of the younger ones step out
  of the rows and stand at the front; from them the talk starts. Beside
  the screen a year goes by on a calendar; every other month is marked, and then
  the whole room is with them: six times a year.
- *Melbourne: "Doctors and nurses, apart."* The rows part and drift to
  two sides, each round its own screen, tone by tone. Now and then a few
  cross over and sit mixed.
- Ends: the box as a screen (`s` 1.4, higher), people before it.

### The chapter: staff, family, kept, shown
(The owner, 2026-12-23: "narratively hard to follow … because of all the generic travel
transitions in it. It's one chapter, scroll-ticks between each point are fine … but they
should feel all nearby"; "Find the narrative, the plot in it".) You are not the only one in it.
- **One hall.** They lie 12 units apart instead of 30 (`near`, `NEAR` in `asks.js`), so there is no
  corridor between them, no doors, no numbers on a wall: he walks a few steps on with it and there are the next.
- **The same two parents** all through it: they are asked, they are there when the days
  are counted, and last they sit there with their child and see it. That is where it goes:
  the chapter ends on them, not on a term of keeping.
- **A line leads in** (`lead` in `places.js`), and the lines read on their own: It starts with a picture. Somebody
  goes first. Who gets a chair? You're not the only one in it. It's somebody's child. It has to live
  somewhere. There's one more audience. Was it worth it? (Since the fork each also has to stand alone.)

### family and staff: who is asked, and how they say it
(The answers are said by the unit itself: "we", in the present, a paraphrase and never a quote. The owner:
"like 'we ask them three times' rather than the proverbial you as that's dogmatic". The question stays "you": it is the visitor's, to them.)

(Until 2026-12-23 a recording went through porcelain gates here. The owner:
"These gates are very cerebral btw. I don't like it". **Nothing stands for an
answer any more: people ask, and people answer.** `scenes/asks.js`.)
- *Both.* The doctor walks ahead of the recording, a hand on it, to who stands
  there already. He asks: a balloon with a question mark. They answer: a
  tick, a cross. Over the screen is a blind, and his hand is on it: down is not
  to be seen, up is. Paper is paper: held out, read, signed.
- *family, Leiden: "If we can see them, we ask."* Hands only: it plays, nobody is asked. Then the
  mother is in the picture herself. She points. Down goes the blind; they are
  asked; up it goes.
- *Vienna: "They can say no."* It plays. They get a sheet and read it. Mostly
  it goes back; now and then it is a no, and that one is covered.
- *Philadelphia: "They agree when they come in."* She signs, the blind goes up. A
  calendar counts to 28: down goes the blind, and he asks again.
- *Melbourne: "To teach, we don't have to ask."* Two come to learn from it, and nobody is asked. Then
  someone with a suitcase, open already, for a hall. For that he asks. A yes flies into the case, and shut.
  Later one for a study: nobody asks the parents, and into the case go forms, until it will not shut.
- *The doctor has a clipboard*, always, in his left hand on our side (the owner, 2026-12-24); what he does, he does with
  his right. It is also the sheet that is held out and signed.
- *staff, Leiden: "Three opportunities to opt out."* With the camera in his hand, with the
  recording, with the others there to see it. Three plates, three ticks. (The
  third time she looks at us first.) In one round of three somebody says no: the
  blind stays down. No blame, no drama. And three is how often he asks, not where it ends (the owner: "people have the right to
  opt out in hindsight as well"): they are all watching it (the two who come for the session in front, with their backs to us), and one of those who were asked would rather not after all. A nod, and it is gone.
- *Vienna: "We ask, they say so."* Their hands are full: a tower of towels, a tray. So all they
  can do is say it. A nod, and there goes the topmost towel; he catches it, asks on with it in his hand, and lays it back.
  Later both begin to speak, and both stop.
- *Philadelphia: "We let them know."* He says it, with a megaphone and from much too near; they hold their ears, and nod. When someone from
  elsewhere wants it there is a hand up: first ask. That is done without it.
- *Melbourne: "First a word, then a firm yes."* A yes, and the camera goes on. A name,
  and the blind goes up; he was a little early, she had not finished.

### shown: "Can the family see it too?"

(Since round 45 it is the recording itself, on a screen: the box becomes one
as it sets off. Hands and child only, no voice, as Leiden's parents get it.
Somebody of the unit stands with it in all four, and gives the answer.)
- *Journey.* The recording goes on past the
  place where the parents wait, a little apart, on two seats. It slows
  down. Will it turn round?
- *Leiden: "Yes. They can even have a copy."* It turns to them, and its light
  falls on them. They lean in, one hand on the other's. A small copy is
  handed over his head into his lap, and stays there. What they say (a balloon) is
  written down, and the note goes on the screen's edge: up to four, and they stay.
- *Vienna: "Yes, we watch it with them."* It turns to them, and they watch together.
- *Philadelphia, Melbourne: "No, not here."* It keeps its back to them (its plain
  porcelain back), and goes on a little. The parents have the child
  itself: it is with them, breathing. Now and then one of them asks (a question mark), and
  whoever stands with the recording says no (a cross, a shake of the head). Give the two a different angle or
  distance so a step from one to the other is a movement.
- Ends: HOME.

### kept: "How long do you keep it?"

(Since round 46 these are recordings on screens. The one "with heads" is
somebody else's, with a colleague in it; the one that stays shows hands and
child only.)
- *Journey.* The light goes round: shadows wheel slowly over the floor,
  a day, another day (you may add a light of your own that moves). The
  recording stands still in it.
- *Leiden: "Until we've used it."* Two recordings side by side: one with
  heads in it, one with hands only. Some people come, watch, and go. The
  one with heads lets go of itself, bead by bead, upward. The other
  slides into a drawer of a slim white cabinet (the medical record).
(Until 2026-12-23 the days were beads in rings and the years were rings on the floor.
"Very cerebral", as the gates were. **Time is a calendar now** (`calendar.js`):
a leaf is torn off, comes down, and lies there.)
- *Vienna: "On one locked computer."* The blind comes down and there hangs a lock. A colleague tries four numbers; it shakes
  its head. Somebody of the team types, they politely look the other way, and by the time they dare to look it is shut.
- *Philadelphia: "A month, or a little longer."* Two recordings, a calendar beside each. The
  leaves fly off. At the last one its recording lets go of itself; or the
  parents say yes, and it begins again at 1.
- *Melbourne: "Seven years. The state says so."* The leaves are years. Somebody stands guard and
  slowly sags, and every year there is a candle more on the cake. At seven they
  look at us, pull themselves up, and blow them out.
- Ends: HOME.

### changed: "What changed because of it?"
(Until 2026-12-23 a thread ran out of the recording, through shapes over heads,
boxes and arcs. "Very cerebral", as the gates were. **What changes is what people
do, so they do it**, and it stays changed: nothing here is told twice.)
- *Journey.* Somebody pushes the recording there; they stand there already.
- *Leiden: "We do three things differently."* One room, three things. Somebody lifts the
  box of gloves away from the water. A word is said and two hold up two different
  things; said again, and it is the same one. Two at work; one says stop, all
  hands halt. Somebody with the camera on comes by and has a look at each.
  Afterwards a hand still goes to where the gloves always were.
- *Vienna: "We took three things home."* Two recordings, a table between them. Somebody
  from Leiden fetches a thing, shows what it does; somebody from Vienna puts it on
  their own trolley. Three times. Later Vienna tries one of them again.
- *Philadelphia: "It gets us talking."* Two groups with their backs to each other. The recording makes them turn round and
  cross over; from then on everybody talks to somebody of the other group.
- *Melbourne: "Our recordings now teach a course."* A queue before the recording: look, try it on the doll, look once more,
  and it works. The next one steps up.
- (Until 2026-12-23 the one looked behind an empty board and the other shook an empty box, under "Nobody has said". The
  owner: "like a riddle or an accusation". Who has no answer is not at fault: give them something to do.)
- Ends: HOME.

### yours: "Now it's in more heads than yours. What else is still only in there?"
(The first sentence was "The best of what you know happens in your head": this one answers it, and
the picture had been saying so all along. "Film something you do well" was, the owner, "redundant, like filler".)
Parts: agree on it first; a routine procedure; a phone will do.
- *Journey.* The great box grows small, and thinner, until it is a phone.
  It comes to stand on the floor in a plain place: yours. Your hands are
  there, and the child, as at the very beginning.
- *Place.* The three from the second scene are there again. They nod (they
  agree); the phone's light comes on. Your hands draw, and the thread
  stays, and it goes on: out of your hands, past the phone, to the first,
  the second, the third. In front of each a small thread of their own
  begins to draw itself. Hold on that. It is the last picture: let it be
  the most beautiful one.
- *And then you.* The one who gave him the camera comes up to the front and holds one out to whoever is watching;
  the others look round too. Never pressing: nobody takes it, and they go back with it, till another time.
