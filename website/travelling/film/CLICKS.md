# Things in the film one can click

The owner, 2026-12-28: "Assets in the story movie should be clickable (like the globe, being an obvious candidate) that should take the visitor the corresponding text section."

## The brief

A visitor who is curious about a thing in the picture (the globe, the camera on a forehead, the whiteboard, the parcel, the monitor) clicks it, and is at the part of the text that is about it. Not at the top of a page: at the heading.

- **Only things that lead somewhere.** First a list, per place of the story (16) and per question and unit (8 × 4): which thing, which page, which part of it (`wider/content/more.js` has one name per part; `wider/find.js` and the contents already lead straight to a part). A thing that has no good text gets no click. Two or three to a scene is plenty; one good one is better.
- **One sees it before one clicks.** Pointing at it: the thing answers, small and in its own way (the globe turns a little, the lid lifts), stiff and faint, with a slight overshoot, as the owner asked of all hovering. With it a short label with where it goes ("Elsewhere in the world"), in the look of "Read more". The pointer changes. No pulsing dots or hotspots all over the picture: the scene stays calm.
- **Touch and keyboard as well.** On a phone (384 × 700) there is no hovering: decide how one finds out, without cluttering the picture. For a keyboard and a screen reader there are real links with real names in the order of the scene, and focus shows where the thing is.
- **What is there keeps working.** Scrolling walks on, also with the pointer over a thing. A click on nothing does what it does now. While the film travels nothing is clickable. In the fork the rooms are already chosen by pointing (`picks`). On a page, where the film is small above or beside the text, a click on a thing goes to its part of the text there.
- **The way there is the way there is now**: how a page opens, and the rides between places. Back brings one back to the scene.
- **It costs next to nothing.** No ray through every shape on every movement of the mouse: a few balls or boxes a scene, asked at most once a frame. Nothing at all as long as nobody points.
- The words lie over the picture: what lies under them, under a button or behind something else is not clickable.
- Things move. The place of a thing comes from the scene itself at that moment (`flightRef.current.where`, `holds`, `picks` in `stage.js` do this already for a few), not from a number written down.

## Whose files are whose

- **Yours:** this file, one new list of what leads where (Node-safe, so that `bash build.sh` can fail on a page or part that isn't there), the code for pointing and the label, a check of your own in `scripts/`.
- **With care:** `stage.js`, `Travelling.jsx`, `travelling.css`, the scenes: small changes, each one said in the log. A scene gets a name for a thing and perhaps a small answer; its timing and its cast stay.
- **Not yours:** the texts (`wider/content/**`, the session for the wider site), the figures (`wider/figures/**`, the illustration session), the palette (`palette.js`, `footage.js`), the opening video.
- If what the opening shows changes, say so: the story's session bakes the video again.

## The owner's rules that count here

No warm colours outside footage, no black in the animations, nothing loops, no jitter, no brain symbols. Words plain and short, as one colleague to another. Decisions of the owner go under "For the owner"; meanwhile assume the best and build it.

## Log

## For the owner
