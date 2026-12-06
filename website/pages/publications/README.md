# website/pages/publications/

`/publications` — the collection — and `/publications/<paper>`, a
publisher-style article page per paper (abstract, plain-words summary,
citation box, details, the PDF).

| | |
|---|---|
| `PublicationsPage.jsx` | The route: hands the sections to the index |
| `PublicationsIndex.jsx`, `publications-index.css` | `/publications`, at every width: on the video backdrop: contents on dark glass, a masthead that is a window onto the video (heading, counted facts), then cards of paper — the preface (its opening, folding out into the whole), then one catalogue record per paper — with the video between them. Each paper is in pieces on one grid, on the publisher's page as its ground: a label on the record's edge (number, type, year), the record (title, authors, summary's opening, actions, and at its foot `doi:` `licence:` `access:` — `RecordId`), and a "Published in" slip with the journal, volume, issue, pages and date, one `key:` per line (`RecordSlip`) |
| `PublisherGround.jsx`, `publisher-ground.css` | The publisher's page as a band across the top of a paper's own page (see below) |
| `PaperCover.jsx`, `paper-cover.css` | A paper drawn as one volume of a series — number, year, short name, journal, the logo's arcs — set from its record, never an image. Used in the index's contents and on each paper's page. |
| `PaperPage.jsx`, `paper-page.css` | One paper's own page |
| `records.js` | **The facts**, once: type, title, authors, journal, volume/issue/pages, dates, DOI, licence, keywords, abstract, PDF path. Plus what is read from them: names, ORCIDs, dates, licences, the abstract's parts, the preface's parts, and `collectionFacts()` — the numbers under the heading. |
| `citations.js` | Everything generated from a record: the short citation, Vancouver, APA, BibTeX, RIS, and the `citation_*` tags Google Scholar reads |
| `content.js` | The words: the heading and the sentence under it (`PUBLICATIONS_INTRO`), the preface, and each paper's plain-words summary. The index shows a summary's opening paragraph; the article page shows all of it. PDF page counts and sizes come from the build's manifest, never typed. |
| `pdfPages.js` | Reads a PDF's page count from the file (shared by the build and the Studio, so both print the same number) and words it: `pdfMeta()` → "9 pages · 1.8 MB" |
| `PublicationBundle.jsx` | "Download all the papers", on the glass and on the closing card |

**One tree for every width.** Unlike Home and Neoflix there is no separate
phone tree: below 1100px the glass gives way to a row of chips stuck to
the top of the column, below 600px the masthead is the opening screen
and the cards run nearly edge to edge — the video still showing at
their edges and between them. Check 1440, 1024 and 390 wide after a
change.

Where the facts come from (see the comment at the top of `records.js`):
Crossref for the bibliographic data, the PDF's first page for article
type, received/accepted dates and keywords. Never type a citation, a
count or a year by hand anywhere — fix the record and everything follows.

The PDFs themselves are in `public/papers/`. Replace one under the same
name (the Studio's PDF tab does this) and its address, page count and size
all follow. `public/previews/` holds a screenshot of each paper's page at its
publisher (WebP, about 1100px wide, cookie banner dismissed), named by
the record's `preview`. On /publications it is each entry's ground
(full bleed, cropped from its top left, the record and slip lying on
it); on the paper's
own page `PublisherGround.jsx` lays it as a band across the top of the
masthead, at full strength, with the cover straddling its edge. A new paper needs one taken by hand: the
publishers turn automated browsers away.

`records.js`, `citations.js` and `pdfPages.js` are also read by build
scripts running in plain Node, so they must not use any Vite-only syntax
(`content.js` is Vite-side and may).
