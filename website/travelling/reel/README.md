# The session film, in the site itself

The owner, 2027-01-01: "the site draws heavily from the movie, which is fine, but the whole thing is hosted on vimeo out of our reach which
means we can't encapsulate [it] in a piece of software that integrates into the site", and "you can literally do whatever you want with that
movie, build a player that's fit for this site, cut segment it, chapterise it".

The film is at `SESSION_FILE` in `system/content/films.js` since 2027-01-01. With null there nothing of this shows, and every way to a moment is a link
to the page with the film. Nothing here leads to Vimeo any more (the owner, 2027-01-02): a new tab gets `filmAt(second)`, the page about a session, ready to play from there.

| File | What |
| --- | --- |
| `reel.js` | The film: one `<video>`, whoever asks for it. It moves to the frame it is for, and plays on while it does. |
| `moments.js` | What is said when (from `system/content/session-film.js`), and the film's fifteen chapters, each with where these pages go on about it. Node-safe. |
| `Reel.jsx` | The frames it can stand in, the line with the chapters, the list of chapters, and what asks it to play (`FilmAt`, `Said`). |
| `subtitles.js` | What is being said, in English, in the picture: everybody in the film speaks Dutch. On, unless one switches it off. |
| `signs.js`, `Signs.jsx` | The small buttons in the picture, each to what these pages say about what one sees there: which, when, on what, where to. `signs-go.js` (made) is where each of them goes. |
| `reel.css` | All of its looks. |

## Where it plays

- **Beside the text**, in the cartoon's place. The cartoon rests meanwhile, and nothing in the text moves. Under it the column says what the film is about here.
- **At the foot of the window**, where there is no column (a phone).
- **In the text** on "What does a session look like?". Out of sight it goes on beside the text.
- **Large, over the story**: out of a card with a quote, or out of the screen in the room at "Now everyone can see what you saw.". The keys are the film's then:
  space, five seconds on or back, Escape. Beside it is what is in it, and where to read on.

A quote plays to its own end, a part that is named in the column to the end of that part; then it waits seven seconds for who wants to hear more, and goes. It never plays by itself.

## The signs

The owner, 2027-01-01: "subtle overlays on the video referring back to the site … discrete subtle buttons but hovering shows the preview thumbnail". One at a time, on a thing and never on a face, four seconds at least; on a title under
the words. Pointing at one holds the film and shows the glimpse of `peek/`; pressing it goes there, and the film waits. Where nobody can point the button has its name.

A new one is a row in `signs.js`: from, to, what it is on (`[second, x, y]` in hundredths of the picture), and the address. Then `python3 scripts/film-signs.py <the film> <folder>` follows that thing through the shot (the camera is in
somebody's hand) and puts pictures in the folder: look at them, for what walks in front of it. The build fails on an address that isn't there, one that is there too short, and two at once. In another cut of the film all of them have to be looked at again.

## The film

`node scripts/film-web.mjs <the finished film> <folder>` makes what the site needs: the film for the web, a smaller one for the preview and the sheet with small pictures, and says what to
put in `films.js`. Film and preview files don't go into the repository; the sheet goes to `public/videos/session/`.

**What is there now** (`session.mp4`, made by the session that has the raw footage, put there by the owner): 1280 × 720, 103 MB, a whole picture every second, the teal and
the titles in the picture, no subtitles. The teal stays in the file: it covers faces, the child and the procedure, and what a page lays over a film hides nothing from
somebody who opens the file. The clean footage does not go online, nor pictures from it, until the owner has cleared it. (Checked: the teal is there during every
second of the 24 pieces of narration.) Another version needs another name: browsers keep a file for a month.

The film's own address is https://film.neoflix.care (Bunny, set up by the owner). In another cut the seconds are others: then `session-film.js` and the chapters in `moments.js` have to go along.
**The subtitles** are the lines in `session-film.js`, cut where a sentence ends; within a long turn their times are an estimate, by length. The film's own subtitle file
(`2 Subtitles.vtt`, 104 of them) has the right ones: once the owner has sent it, take the times from there. `[Patient]` stays as it is.

If somebody in it withdraws their consent, it has to come down in two places: there and at Vimeo.

## Trying it

`node scripts/travelling-pages.mjs --only film` plays a stand-in (`scripts/stand-in-film.mp4`, which shows what second it is) in a window and on a phone.
By hand: set `window.NEOFLIX_FILM` to an address before the site loads, and `window.NEOFLIX_SHEET` for the sheet.
