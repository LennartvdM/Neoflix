/**
 * citations.js — a paper's record (records.js) in the forms people cite
 * it in, and the tags Google Scholar reads.
 *
 * Every one of these is generated, so a correction to the record (a
 * misspelt name, a page range) reaches all of them at once. Plain data
 * in, strings out: the build runs this in Node (scripts/build-route-html.mjs
 * writes the Scholar tags into each paper's HTML) and the paper page runs
 * it in the browser (the "Cite" box).
 */
import { splitName, yearOf, doiUrl, licenceInfo, shortAuthors } from './paper.js';

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const stripEnd = (s) => String(s || '').trim().replace(/[.\s]+$/, '');
const pageRange = (pages) => String(pages || '').replace(/[–—]/g, '-');

/** Where in the journal: "10:931055", "109(5):550-556". */
function locator(record) {
  const vol = record.volume ? String(record.volume) : '';
  const issue = record.issue ? `(${record.issue})` : '';
  const pages = record.pages ? `:${pageRange(record.pages)}` : '';
  return `${vol}${issue}${pages}`;
}

/** The short form under a paper's title: "Heesters V, … et al. Front Pediatr. 2022;10:931055." */
export function shortCitation(record) {
  const where = locator(record);
  return `${shortAuthors(record).replace(/\.?$/, '.')} ${record.journalAbbrev || record.journal}. ${yearOf(record)}${where ? `;${where}` : ''}.`;
}

/**
 * Vancouver, as medical journals and PubMed print it: up to six authors,
 * then "et al.".
 *   Heesters V, Witlox R, … et al. Title. Front Pediatr. 2022;10:931055. doi:…
 */
export function vancouver(record) {
  const names = record.authors.map((n) => {
    const { family, initials } = splitName(n);
    return `${family} ${initials.replace(/-/g, '')}`;
  });
  const authors = names.length > 6 ? `${names.slice(0, 6).join(', ')}, et al` : names.join(', ');
  const where = locator(record);
  const parts = [
    `${authors}.`,
    `${stripEnd(record.title)}.`,
    `${record.journalAbbrev || record.journal}.`,
    `${yearOf(record)}${where ? `;${where}` : ''}.`,
  ];
  if (record.doi) parts.push(`doi:${record.doi}`);
  return parts.join(' ');
}

/**
 * APA 7th edition: every author up to twenty, initials after the
 * surname, "&" before the last.
 *   Heesters, V., Witlox, R., … & te Pas, A. B. (2022). Title. Journal, 10, 931055. https://doi.org/…
 * Returned as { text, journal } pieces so the page can italicise the
 * journal and volume as APA asks; `apaText` joins them.
 */
export function apa(record) {
  const names = record.authors.map((n) => {
    const { family, given } = splitName(n);
    const initials = given
      .split(/\s+/)
      .filter(Boolean)
      .map((g) => g.replace(/\.$/, '').split('-').map((x) => `${x[0]}.`).join('-'))
      .join(' ');
    return `${family}, ${initials}`;
  });
  let authors;
  if (names.length === 1) authors = names[0];
  else if (names.length <= 20) authors = `${names.slice(0, -1).join(', ')}, & ${names.at(-1)}`;
  else authors = `${names.slice(0, 19).join(', ')}, … ${names.at(-1)}`;
  const title = stripEnd(record.title);
  const issue = record.issue ? `(${record.issue})` : '';
  const pages = record.pages ? `, ${record.pages}` : '';
  return {
    before: `${authors} (${yearOf(record)}). ${title}. `,
    journal: `${record.journal}${record.volume ? `, ${record.volume}` : ''}`,
    after: `${issue}${pages}.${record.doi ? ` ${doiUrl(record)}` : ''}`,
  };
}

export function apaText(record) {
  const p = apa(record);
  return `${p.before}${p.journal}${p.after}`;
}

/** A BibTeX key people recognise: heesters2022video. */
export function citeKey(record) {
  const family = splitName(record.authors[0] || 'anon').family.split(' ').pop();
  const word = (String(record.title).toLowerCase().match(/[a-z]{4,}/) || ['paper'])[0];
  return `${family.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z]/g, '')}${yearOf(record)}${word}`;
}

const bib = (s) => String(s).replace(/[{}\\]/g, '').replace(/&/g, '\\&').replace(/%/g, '\\%');

export function bibtex(record) {
  const month = MONTHS_SHORT[Number(String(record.published || '').match(/^\d{4}-(\d{2})/)?.[1]) - 1];
  const fields = [
    ['title', `{${bib(stripEnd(record.title))}}`],
    ['author', record.authors.map((n) => { const { family, given } = splitName(n); return `${family}, ${given}`; }).join(' and ')],
    ['journal', record.journal],
    ['year', yearOf(record)],
    month && ['month', month.toLowerCase()],
    record.volume && ['volume', record.volume],
    record.issue && ['number', record.issue],
    record.pages && ['pages', pageRange(record.pages).replace('-', '--')],
    record.doi && ['doi', record.doi],
    record.publisher && ['publisher', record.publisher],
  ].filter(Boolean);
  const body = fields.map(([k, v]) => `  ${k} = {${k === 'title' ? v : bib(v)}}`).join(',\n');
  return `@article{${citeKey(record)},\n${body}\n}\n`;
}

/** RIS — what reference managers (EndNote, Zotero, Mendeley) import. */
export function ris(record) {
  const [first, last] = String(record.pages || '').split(/[-–—]/);
  const date = String(record.published || '').replace(/-/g, '/');
  const lines = [
    ['TY', 'JOUR'],
    ['TI', stripEnd(record.title)],
    ...record.authors.map((n) => { const { family, given } = splitName(n); return ['AU', `${family}, ${given}`]; }),
    ['JO', record.journal],
    record.journalAbbrev && ['J2', record.journalAbbrev],
    ['PY', String(yearOf(record))],
    date && ['DA', date],
    record.volume && ['VL', record.volume],
    record.issue && ['IS', record.issue],
    first && ['SP', first],
    last && ['EP', last],
    record.doi && ['DO', record.doi],
    record.doi && ['UR', doiUrl(record)],
    record.publisher && ['PB', record.publisher],
    ...(record.keywords || []).map((k) => ['KW', k]),
    record.abstract && ['AB', record.abstract],
    ['ER', ''],
  ].filter(Boolean);
  return `${lines.map(([k, v]) => `${k}  - ${v}`.trimEnd()).join('\r\n')}\r\n`;
}

/**
 * Highwire Press tags — the <meta name="citation_*"> set Google Scholar
 * asks publishers for. Without them Scholar guesses from the page text;
 * with them it lists this page as a version of the paper, PDF included.
 * Returns [name, content] pairs in Scholar's documented order.
 */
export function scholarMeta(record, { pdfUrl = null, pageUrl = null } = {}) {
  const [first, last] = String(record.pages || '').split(/[-–—]/);
  const date = String(record.published || yearOf(record)).replace(/-/g, '/');
  return [
    ['citation_title', stripEnd(record.title)],
    ...record.authors.map((n) => ['citation_author', n]),
    ['citation_publication_date', date],
    ['citation_journal_title', record.journal],
    record.journalAbbrev && ['citation_journal_abbrev', record.journalAbbrev],
    record.publisher && ['citation_publisher', record.publisher],
    record.volume && ['citation_volume', String(record.volume)],
    record.issue && ['citation_issue', String(record.issue)],
    first && ['citation_firstpage', first],
    last && ['citation_lastpage', last],
    record.doi && ['citation_doi', record.doi],
    record.pmid && ['citation_pmid', String(record.pmid)],
    ...(record.keywords || []).map((k) => ['citation_keywords', k]),
    pageUrl && ['citation_abstract_html_url', pageUrl],
    pdfUrl && ['citation_pdf_url', pdfUrl],
    licenceInfo(record)?.url && ['citation_license', licenceInfo(record).url],
  ].filter(Boolean);
}
