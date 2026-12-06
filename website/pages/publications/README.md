# website/pages/publications/

`/publications` — the index of papers — and `/publications/<paper>`, a
publisher-style article page per paper (abstract, plain-words summary,
citation box, details, the PDF).

| | |
|---|---|
| `PublicationsPage.jsx` | Picks the surface; the laptop version renders through `../../shared/BlogPage.jsx` |
| `PublicationsPhone.jsx` | The phone version |
| `PaperPage.jsx`, `paper-page.css` | One paper's own page |
| `records.js` | **The facts**, once: type, title, authors, journal, volume/issue/pages, dates, DOI, licence, keywords, abstract, PDF path, preview image. Plus the helpers that read them (names, ORCIDs, dates, licences, abstract parts). |
| `citations.js` | Everything generated from a record: the short citation under each title, Vancouver, APA, BibTeX, RIS, and the `citation_*` tags Google Scholar reads |
| `content.js` | The words: the preface and each paper's plain-words summary. The index shows a summary's opening paragraph; the article page shows all of it. PDF page counts and sizes come from the build's manifest, never typed. |
| `pdfPages.js` | Reads a PDF's page count from the file — shared by the build and the Studio, so both print the same number |
| `PublicationAttachment.jsx`, `PublicationBundle.jsx` | The download cards |

Where the facts come from (see the comment at the top of `records.js`):
Crossref for the bibliographic data, the PDF's first page for article
type, received/accepted dates and keywords. Never type a citation by hand
anywhere — fix the record and every format follows.

The PDFs themselves are in `public/papers/`. Replace one under the same
name (the Studio's PDF tab does this) and its address, page count and size
all follow. Card thumbnails are in `public/previews/`.

`records.js`, `citations.js` and `pdfPages.js` are also read by build
scripts running in plain Node, so they must not use any Vite-only syntax
(`content.js` is Vite-side and may).
