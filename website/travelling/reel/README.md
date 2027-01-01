# The session film, in the site itself

The owner, 2027-01-01: "the site draws heavily from the movie, which is fine, but the whole thing is hosted on vimeo out of our reach which
means we can't encapsulate [it] in a piece of software that integrates into the site", and "you can literally do whatever you want with that
movie, build a player that's fit for this site, cut segment it, chapterise it".

Nothing of it shows as long as there is no film of our own: `SESSION_FILE` in `system/content/films.js` is null, and every way to a moment is a
link to Vimeo, as before. Put an address there and the same links play it here.

| File | What |
| --- | --- |
| `reel.js` | The film: one `<video>`, whoever asks for it. It moves to the frame it is for, and plays on while it does. |
| `moments.js` | What is said when (from `system/content/session-film.js`), and the film's fifteen chapters, each with where these pages go on about it. Node-safe. |
| `Reel.jsx` | The frames it can stand in, the line with the chapters, the list of chapters, and what asks it to play (`FilmAt`, `Said`). |
| `reel.css` | All of its looks. |

## Where it plays

- **Beside the text**, in the cartoon's place. The cartoon rests meanwhile, and nothing in the text moves. Under it the column says what the film is about here.
- **At the foot of the window**, where there is no column (a phone).
- **In the text** on "What does a session look like?". Out of sight it goes on beside the text.
- **Large, over the story**: out of a card with a quote, or out of the screen in the room at "Now everyone can see what you saw.". The keys are the film's then:
  space, five seconds on or back, Escape. Beside it is what is in it, and where to read on.

A quote plays to its own end, a part that is named in the column to the end of that part; then it waits seven seconds for who wants to hear more, and goes. It never plays by itself.

## The film

`node scripts/film-web.mjs <the finished film> <folder>` makes what the site needs: the film for the web, a smaller one for the preview and the sheet with small pictures, and says what to
put in `films.js`. Film and preview files don't go into the repository; the sheet goes to `public/videos/session/`.

The film's own address is https://film.neoflix.care (Bunny, set up by the owner). In another cut the seconds are others: then `session-film.js` and the chapters in `moments.js` have to go along.
A film without titles in the picture needs subtitles from us; the lines and their seconds are there.

If somebody in it withdraws their consent, it has to come down in two places: there and at Vimeo.

## Trying it

`node scripts/travelling-pages.mjs --only film` plays a stand-in (`scripts/stand-in-film.mp4`, which shows what second it is) in a window and on a phone.
By hand: set `window.NEOFLIX_FILM` to an address before the site loads, and `window.NEOFLIX_SHEET` for the sheet.
