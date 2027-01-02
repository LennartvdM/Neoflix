# Peeks: what one sees of a thing before going there

The owner, 2026-12-30: "The Neoflix CMS and the Gitzbook repo have a thumbnail preview that I like … But rather than a single coherent preview the preview thumbnail's complexity depends on the context in which its shown
and also the target that it is showing."

## What makes those two pleasant (looked at, running, 2026-12-30)

- It is **the page itself**, small: its own letters and layout, so one recognises it on arriving. Not a description of it.
- It lies **beside the list, just over its edge**, level with the row. The list stays readable.
- It is there **almost at once** (some 100 ms after the pointer slows down), and from row to row without waiting again. Sweeping past shows nothing.
- One can **read the title and the first lines**. The rest fades away under them. The CMS (420 wide, at three quarters) is better at this than Gitzbook (340 wide, at under half, where the text is only a texture).
- Left out: anything to press, the page's menus, everything below the first screen. The CMS adds one line under it that the list doesn't have: what is on the page.

Kept: the thing itself, beside and never on what one reads, quick, a few words one can read, and only what the link doesn't say already. Not kept: growing into the page on a click (here the film and the page have a movement of
their own, `into.js`), and springs after the pointer.

## The table

Two short lists, and **the lower of the two decides** (`levels.js`). Nothing is decided per link.

| Where it stands | allows | where it comes |
| --- | --- | --- |
| a link in running text | 1 | over the line, on what one has read already |
| a source beside the answer, "Before this" at the top | 1 | after it, on the same line |
| a row in the column | 2 | at the column's edge |
| "On this page" | 2 | beside the list; over it where it is a row |
| a result of looking something up | 2 | beside the list |
| "What there is to use" | 2 | beside the list |
| a sign in the picture of the session film | 2 | over the text where the film is beside it, else next to it; under the words of a title |
| a chapter's "Read", beside the large film | 2 | beside the list, over the film |
| a page in the contents | 3 | beside the list |
| "Before this" and "Next" at the end | 3 | above it |

| What it points at | has | what is its own when it is small |
| --- | --- | --- |
| a source, a paper | 1 | a sheet with its year; what it is, and that it opens elsewhere |
| a hospital, a subject | 2 | on which pages it comes, and the first of them |
| a section | 2 | a drawing: itself. A table: its columns and the names of its rows. Steps: the numbers. A number: large. A quote: its first words. A clip: its picture. Anything else: its first line |
| a sheet to print | 2 | the sheet of paper, with the names of its parts |
| a page | 3 | its picture; at 3 what is on it, as small pictures |

| Level | |
| --- | --- |
| 1, a tag | a stamp of it and its name, two lines |
| 2, a glimpse | the thing itself, and under it what it is called |
| 3, a page | what is on it |

So a table is a stamp in the middle of a sentence and a small table beside a list; a paper is a tag everywhere.

**What a place says already is left out**: the title in the link, the name of the page one is on. A source that is called what it is called, on another site, has none. Beside a list there has to be room; in a narrow window it comes over the link instead.

A section out of a CMS has a `kind`, and gets the small picture of that kind; a kind nobody has thought of yet gets its first line. Nobody draws one. A page of text only has the names of its parts at 3, in place of small pictures.

## Adding a link

`data-peek="<address>"` on it, and that is all: `/questions/<page>#<name of the section>`, `/sheets/<id>`, `/threads/<id>`, or a source's own. Another kind of place where links stand is one line in `CONTEXTS`.

## Rules

- **One can go to it** (the owner, 2027-01-02). From the link towards the card it stays, whatever lies between, as long as one comes closer; level with it or away from it, it goes at once, so a list still reads from row to row. On the card it stays. Pressed, it is its link that was pressed. The focus stays where it was, and a screen reader never comes across it.
- The card is frosted glass (`--glass`, travelling.css), and in a glimpse the thing stands on it without a canvas of its own; it is solid where a browser can't, or where somebody asked their computer for less transparency.
- It goes when one leaves the link, scrolls, presses, or on Escape (the first Escape is the peek's, the next one the page's).
- With the Tab key it is there at once. It is hidden from a screen reader: the link says all of it.
- A phone has none: there is no pointing there, and the cards that need a picture have one. None on paper.
- Nothing is loaded for it before somebody points at something, and nothing at all from elsewhere.

`gallery.html` (with `npx vite`, at `/travelling/peek/gallery.html`; not in the build) has all of them side by side. The check is `scripts/travelling-peeks.mjs`. Rounds: `LOG.md`.
