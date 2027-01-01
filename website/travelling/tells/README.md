# What a picture says of itself

The owner, 2027-01-01: "Accessibility now, but not just alt-text. The alt text has its own hover tooltip effect so non-lesser-abled people also get the access to the accessibility."

Every picture on the pages has its words (`wider/figures/alt.js`; a clip or a small film has them as its `alt`). A screen reader reads them out. **Point at the picture for a moment, and the same words come beside it.** There is no second text: the card
reads the picture's accessible name out of the page (`tells.js`), so what one hears and what one reads can't grow apart, and a picture that comes later has a card by itself as soon as it has a name.

## How it behaves

- It is quiet (the owner, the same day: "'in picture' is redundant and it needs to be more subtle"): only the words, small, in the soft ink, with hardly a shadow and no label. Where it lies says what it is about.
- It waits 0.85 s, so who only goes by sees nothing. From one picture to the next it is quicker. It comes into focus out of a blur, from the picture's side.
- It lies where it covers the least that is there to read: under the picture, over it, beside it, or on its foot (`spot`: lines of text count most, then what is drawn, then other pictures).
- It takes no pointer: a click and the wheel go to what is under it. It stays while the pointer is on it, so it can be read at leisure.
- It goes when one leaves, scrolls, presses or uses Escape. The first Escape is only for the card; the page stays.
- Not at links (those have a peek, `../peek/`), nor at a clip while it plays.
- In a scrollytell it says what the picture shows at the stop where one is.
- On a phone: a tap on the picture, and a tap anywhere to send it away.

## With the keys

The first thing the Tab key comes to on a page is a button that nobody else sees: "Stop at the pictures too, and read what's in them". Without it somebody who only uses the keys would either miss the cards, or have to go past every picture to reach the next link.

## In the film

There the pointer is over the picture all the time, so nothing comes by itself. A button with an eye, beside the one that stops the movement, shows what is in the picture (`Told.jsx`; the words are those of `told.js`). Pressed, it stays and goes along from place to place, like subtitles.

## On Framer's own pages

There a drawing stands by itself, and Framer cuts a component off at its edges: the card lies on the page (`framer/engine/figure.jsx`).

## The check

`scripts/travelling-tells.mjs` opens every page (`dist/` served; some 40 s): no drawing without words, no stop without words, pointing brings the same words as are read aloud, inside the window, Escape sends them away, and the keys find them.
`scripts/figures-check.mjs` (in `build.sh`) holds the number of sentences against the number of stops. Not tried: a real screen reader.
