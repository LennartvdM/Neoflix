/**
 * /publications — the site's own words on the page. Each paper's facts are
 * in records.js; a paper is added in the Studio, which puts its record there
 * and a place for a summary here. The page is on the site while
 * `publications` is on in site.parts.js.
 */
export const PUBLICATIONS_INTRO = {
  heading: 'Publications',
  lede: 'A sentence about the research these papers come from.',
};

// Above the list of papers.
export const PUBLICATIONS_PAPERS = {
  heading: 'The papers',
  note: '',
};

/** The parts of the page, top to bottom. A preface without text isn't shown. */
export const PUBLICATIONS_PARTS = ['heading', 'preface', 'papers'];

/** The preface, then a summary per paper, by its id in records.js. */
export const baseSections = [
  {
    id: 'preface',
    title: 'Preface',
    content: '',
  },
];
