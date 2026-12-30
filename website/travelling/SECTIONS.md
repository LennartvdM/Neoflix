# A section of a page

Every page under `/questions/` is a row of sections, and a section is a plain object in `wider/content/more.js`. One day a CMS will send those objects (the owner, 2026-12-28), so a section
is laid out by what it is and never by hand: `Page.jsx` puts each in the same frame (`Section`, `.trv-pg__part`), and `layout.css` does the rest.

## The four rules (`layout.css`)

1. **A section goes by the room its frame has**, never by the window. The same section stands on a page as wide as the window, beside the film, in a side panel and on a phone. So a new breakpoint
   is `@container` (the frame), and never `@media (width)`. The width is said in letters
   (`em`, px / 17): with larger letters a section then has less room, and lies as it does in a narrower frame.
2. **There are two widths.** What one reads is at most `--measure` wide; what one looks at is as wide as the page. Everything ends at one of two edges.
3. **Cards fill their row**, however many there are: three in a row or one by one, four in a row or two and two, five as two and three. Cards of different lengths are columns and not a grid.
4. **Short or long, it holds.** Nothing has a height, a long word breaks, and a figure that needs room asks for it.

Between two sections there is a fifth of the window (`--apart`), and a new one comes out of the faint and is caught, gently, where it begins (`sections.js`): that goes by the part having a name, so a section a CMS sends has it by itself.

## What a CMS would send

| `kind` | what it holds | what it becomes |
| --- | --- | --- |
| `text`, `history` | `name`, `text` (paragraphs, with links as in more.js) | text; or on a white card |
| `list` | `name`, `lines[]` | a list |
| `steps` | `name`, `steps[] { title, text, draw? }` | numbered; a strip of panels where every step has a drawing |
| `table` | `name`, `heads[]`, `rows[][]` | a table, the names as wide as the longest needs; with two or more columns of words in a narrow section each name stands over its cells; on a phone a card per row |
| `number` | `figure`, `what` | one large figure with what it says |
| `passage` | `text`, `who`, `from` | a quote, word for word |
| `dialogue` | `name`, `lines[] { who, text }`, `at` | who said what |
| `clip` | `name`, `clips[] { src, what, alt }` | clips with a line under them |

All of them may have `note` and `from` (its sources), and a `draw`. A figure or a scrollytell comes in the place of a section through `wider/figures/where.js`, by the section's name; one that isn't
named there is simply itself, so a section never needs a figure. A scrollytell (`figures/Walk.jsx`) measures its own longest text and is as high as that needs; too long for a panel, its words scroll
under the picture.

What the layout can't make good: the names over a column of small pictures (`uses`) are a word or two, and a scrollytell's text is about eighty words at most to stay one panel.

## Holding it to that

    node scripts/travelling-layout.mjs          (dist/ served; about a minute)

opens every page in nine widths, with its own texts, with two words in every place and with more than twice as many, long words among them. It fails where text lies over text, stands out of its
frame, is cut off, has to be scrolled sideways or is squeezed into a few letters. What it can't see is whether it is beautiful: look, at the owner's window sizes (820 to 1160 wide, 970 high) too.
