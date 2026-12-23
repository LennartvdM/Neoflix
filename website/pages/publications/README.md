# website/pages/publications/

`/publications` — the collection — and `/publications/<paper>`, a
publisher-style article page per paper (abstract, plain-words summary,
citation box, details, the PDF).

| | |
|---|---|
| `PublicationsPage.jsx` | The route: hands the sections to the index |
| `PublicationsIndex.jsx`, `publications-index.css` | `/publications`, at every width: on the video backdrop: contents on dark glass (a plain numbered list — number, name — and the download of all the papers; white on glass, no accent colour), a masthead that is a window onto the video (heading, counted facts), then cards of paper — the preface (its opening, folding out into the whole), then the papers — with the video between them. Each paper is set out the way its publisher sets out an article's page, in the site's own type (Inter; no monospace), and **broken into its parts**: tiles of paper with the video showing in the gaps between them. The tiles: the top of the publisher's page (their name, the journal, their menu — a background at its own size, never a framed picture, and printed in the site's navy and thinning out to the right, where the video shows through it, so it reads as a print of their page, not a menu bar of this site; it shows its own colours while pointed at); *Read the article* and *Download PDF* (the two buttons are tiles themselves, with no fill behind them; the download has a lip — a rounded end reaching out past the entry's edge — so it reads as a button); the article's header — type \| open access \| published, the title, the authors, the citation line with *Cite this article*, the DOI; the summary's opening with the keywords; and *About this article* (received, accepted, published, licence, publisher, PubMed, PMC: `about` in `PaperEntry`). **Every fact that has a place of its own elsewhere is a link to it** (see below). **A tile is rounded only where it is the entry's outside** (each such corner is set on its tile: the entry cannot clip them, because the lip has to reach out of it); where tiles meet they are all but square — except the header's top right corner, at the crossing of the four tiles, which is rounded like the outside. The entries lay themselves out by their column's width (a container query), not the window's: where it is narrow the tiles run in one column, in reading order |
| `PublisherGround.jsx`, `publisher-ground.css` | The publisher's page as a band across the top of a paper's own page (see below) |
| `PaperCover.jsx`, `paper-cover.css` | A paper drawn as one volume of a series — number, year, short name, journal — set from its record, never an image, with Neoflix's own mark on it: the logo's rings, from `public/favicon.svg` (the file the navbar and the site's icon use; the homepage's opening slide assembles the same shapes), upright and never redrawn, set large and cropped by the cover's top right corner (the number and year sit together top left, clear of it). Used on each paper's page (and, as a swatch, in its list of the series). |
| `PaperPage.jsx`, `paper-page.css` | One paper's own page |
| `records.js` | **The facts**, once: type, title, authors, journal (and its address), volume/issue/pages, dates, DOI, PubMed and PubMed Central IDs, licence, keywords, abstract, PDF path. Plus what is read from them: names, ORCIDs, dates, licences, where each fact links to (`authorLink`, `pubmedUrl`, `pmcUrl`, `keywordUrl`, `publisherUrl`), the abstract's parts, the preface's parts, and `collectionFacts()` (which of the authors is the site's own, shown in bold). The page deliberately shows no tally of papers, journals or co-authors: an academic's list of work speaks for itself. |
| `citations.js` | Everything generated from a record: the short citation, Vancouver, APA, BibTeX, RIS, and the `citation_*` tags Google Scholar reads |
| `content.js` | The words: the heading and the sentence under it (`PUBLICATIONS_INTRO`), the heading and sentence above the list of papers (`PUBLICATIONS_PAPERS`), the preface, and each paper's plain-words summary. Also the order of the page's parts — heading, preface, the papers — in `PUBLICATIONS_PARTS` (the papers among themselves follow `publicationOrder` in `records.js`, which numbers them; `orderSections` sorts them, so their order in `baseSections` doesn't matter). Both orders are dragged in the Studio. The index shows a summary's opening paragraph; the article page shows all of it. PDF page counts and sizes come from the build's manifest, never typed. |
| `sections.js` | The papers with all a page draws of them: words, record, address, PDF. Made from `content.js` and `records.js`; `draft.js` does the same with what the Studio's preview sends |
| `useCitation.js` | *Cite this paper*: the style picked, copying, the files for reference managers |
| `pdfPages.js` | Reads a PDF's page count from the file (shared by the build and the Studio, so both print the same number) and words it: `pdfMeta()` → "9 pages · 1.8 MB" |
| `PublicationBundle.jsx` | "Download all the papers", on the glass and on the closing card |

**Other sites.** The records, citations, `sections.js` and `useCitation.js` are
shared with every site; the pages here are Neoflix's own. A new site has the
plain ones in `../papers/`, off until an admin switches *Publications* on
(`publications` in its `site.parts.js`). While it is off, `papersShown()` in
`paper.js` is empty, so no page, tag or list has a paper.

**One tree for every width.** Unlike Home and Neoflix there is no separate
phone tree: below 1100px the glass gives way to a row of chips stuck to
the top of the column, below 600px the masthead is the opening screen
and the cards run nearly edge to edge — the video still showing at
their edges and between them. Check 1440, 1024 and 390 wide after a
change.

Where the facts come from (see the comment at the top of `records.js`):
Crossref for the bibliographic data, the PDF's first page for article
type, received/accepted dates and keywords, PubMed for the paper's
PubMed ID (`pmid`) and, where the full text is deposited, its PubMed
Central ID (`pmcid`). Never type a citation, a count or a year by hand
anywhere — fix the record and everything follows.

**Where the facts link to**, on the index and on a paper's page alike —
each to the best place there is for it, in a new tab:

| | |
|---|---|
| An author | Their ORCID record, if `orcids` in `records.js` has their iD; otherwise PubMed's list of their papers, disambiguated through this paper (`authorLink`). An iD goes in `orcids` only when the author's ORCID record lists one of these papers — never one found by searching for a name |
| The journal's name | The journal's own front page (`journalUrl` in the record) |
| *Open access*, and the licence | The licence's deed at Creative Commons |
| The DOI, and the publisher's band | The article at its publisher |
| A keyword | A PubMed search for the phrase (`keywordUrl`) |
| Publisher | The publisher's site (`PUBLISHERS` in `records.js`, by the name the record gives — a new publisher needs a row there) |
| PubMed, PMC | The paper's record in PubMed; its free full text in PubMed Central |

The article type and the dates have nowhere to go and stay words. The
build also writes the PubMed ID into each paper's Scholar tags
(`citation_pmid`) and its structured data.

The PDFs themselves are in `public/papers/`. Replace one under the same
name (the Studio's PDF tab does this) and its address, page count and size
all follow. `public/previews/` holds a screenshot of each paper's page at its
publisher (WebP, about 1100px wide, cookie banner dismissed), named by
the record's `preview`. On /publications its top 120 pixels are the band
across the top of the paper's entry (so capture with the publisher's
header in view, scrolled to the top); on the paper's own
page `PublisherGround.jsx` lays it as a band across the top of the
masthead, with the cover straddling its edge. Both print it in the site's navy, not its own colours: untreated it reads as a menu bar of this site. A paper is added in the Studio (*Add a paper*, `studio/core/newPaper.js`) and looks finished without one (`preview: null`); a new paper needs one taken by hand: the
publishers turn automated browsers away.

`records.js`, `citations.js` and `pdfPages.js` are also read by build
scripts running in plain Node, so they must not use any Vite-only syntax
(`content.js` is Vite-side and may).
