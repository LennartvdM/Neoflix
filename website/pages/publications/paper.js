/**
 * paper.js — what is worked out from the papers' records: their
 * addresses, dates, names as a citation needs them, licences, links.
 * The records themselves are data, in records.js; this is the same on
 * every site. The build reads it in Node: no import.meta.env, no assets.
 */
import { isClosed } from '../../shared/contributions.js';
import { orcids, publicationOrder, publicationRecords, publicationSlugs } from './records.js';
import { say, sayDay, LANG } from '../../shared/say.js';

/** The papers this site shows, in order: none while the page is switched off (site.parts.js). */
export const papersShown = () => (isClosed('/publications') ? [] : publicationOrder.filter((id) => publicationRecords[id]));

/** Ids that have their own page, in page order. */
export function papersWithPages() {
  return papersShown().filter((id) => publicationSlugs[id]);
}

export function recordForSlug(slug) {
  const id = Object.keys(publicationSlugs).find((key) => publicationSlugs[key] === slug);
  return id && publicationRecords[id] ? { id, slug, record: publicationRecords[id] } : null;
}

export function paperPath(id) {
  return publicationSlugs[id] ? `/publications/${publicationSlugs[id]}` : null;
}

export function doiUrl(record) {
  return record?.doi ? `https://doi.org/${record.doi}` : null;
}

/** 2024, from '2024-02-07' (or a bare year, for a record not yet dated). */
export function yearOf(record) {
  const m = String(record?.published ?? record?.year ?? '').match(/^\d{4}/);
  return m ? Number(m[0]) : null;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** Is it a day (or a month, or a year) that exists, written as year-month-day? */
export function isDate(value) {
  const m = String(value || '').match(/^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2] ?? 1), Number(m[3] ?? 1)];
  const date = new Date(Date.UTC(y, mo - 1, d));
  return date.getUTCMonth() === mo - 1 && date.getUTCDate() === d;
}

/** '2024-02-07' → '7 February 2024'; '2024-01' → 'January 2024'. */
export function formatDate(value) {
  const m = String(value || '').match(/^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/);
  if (!m) return value || '';
  const [, y, mo, d] = m;
  if (!mo) return y;
  if (!MONTHS[Number(mo) - 1]) return value;
  const month = LANG === 'en' ? MONTHS[Number(mo) - 1] : sayDay(`${y}-${mo}-01`, { month: 'long' });
  return d ? `${Number(d)} ${month} ${y}` : `${month} ${y}`;
}

/**
 * A name split the way citations need it. Lowercase particles stay with
 * the surname: "Henriette A. van Zanten" → van Zanten / Henriette A. / HA,
 * "Arjan B. te Pas" → te Pas / Arjan B. / AB.
 */
export function splitName(name) {
  const parts = String(name || '').split(/\s+/).filter(Boolean);
  const surname = [parts.pop()];
  while (parts.length > 1 && /^\p{Ll}/u.test(parts[parts.length - 1])) surname.unshift(parts.pop());
  return {
    family: surname.join(' '),
    given: parts.join(' '),
    initials: parts.map((p) => p.replace(/[^\p{L}-]/gu, '').split('-').map((x) => x[0] || '').join('-')).join(''),
  };
}

const plain = (s) => String(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const personKey = (name) => {
  const { family, given } = splitName(name);
  return `${plain(given.split(' ')[0] || '')} ${plain(family)}`;
};
const ORCID_BY_PERSON = new Map(Object.entries(orcids).map(([name, id]) => [personKey(name), id]));

/** '0000-0003-1972-3375' for a byline name, or null. */
export function orcidFor(name) {
  return ORCID_BY_PERSON.get(personKey(name)) || null;
}

/**
 * Where a name leads — the best address there is for it:
 *   their ORCID record, if the iD is known (see `orcids`);
 *   otherwise PubMed's own list of that author's papers, which it
 *   works out from this paper (the link PubMed itself puts on a name),
 *   so a common surname does not bring up strangers.
 * { href, kind: 'orcid' | 'pubmed', title } or null.
 */
export function authorLink(name, record) {
  const orcid = orcidFor(name);
  if (orcid) return { href: `https://orcid.org/${orcid}`, kind: 'orcid', title: say('{name} on ORCID ({orcid})', { name, orcid }) };
  if (!record?.pmid) return null;
  const { family, initials } = splitName(name);
  const term = encodeURIComponent(`${family} ${initials.replace(/-/g, '')}`).replace(/%20/g, '+');
  return {
    href: `https://pubmed.ncbi.nlm.nih.gov/?term=${term}&cauthor_id=${record.pmid}`,
    kind: 'pubmed',
    title: say('Papers by {name} on PubMed', { name }),
  };
}

/** The paper's record in PubMed, and its free full text in PubMed Central. */
export function pubmedUrl(record) {
  return record?.pmid ? `https://pubmed.ncbi.nlm.nih.gov/${record.pmid}/` : null;
}
export function pmcUrl(record) {
  return record?.pmcid ? `https://pmc.ncbi.nlm.nih.gov/articles/${record.pmcid}/` : null;
}

/** More papers under a keyword: a PubMed search for the phrase. */
export function keywordUrl(keyword) {
  return `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(`"${keyword}"`).replace(/%20/g, '+')}`;
}

/** The publishers' own sites, by the name the records give them. */
const PUBLISHERS = {
  'Frontiers Media': 'https://www.frontiersin.org/',
  BMJ: 'https://journals.bmj.com/',
  'Springer Nature': 'https://www.springernature.com/',
  Elsevier: 'https://www.elsevier.com/',
  MDPI: 'https://www.mdpi.com/',
};
export function publisherUrl(record) {
  return PUBLISHERS[record?.publisher] || null;
}

/** The licences these journals use, with the deed a reader can check. */
const LICENCES = {
  'CC BY': { name: 'Creative Commons Attribution 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' },
  'CC BY-NC': { name: 'Creative Commons Attribution-NonCommercial 4.0', url: 'https://creativecommons.org/licenses/by-nc/4.0/' },
  'CC BY-NC-ND': { name: 'Creative Commons Attribution-NonCommercial-NoDerivatives 4.0', url: 'https://creativecommons.org/licenses/by-nc-nd/4.0/' },
  'CC BY-SA': { name: 'Creative Commons Attribution-ShareAlike 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' },
};

/** { code, name, url } for an open licence; null for a publisher's own terms. */
export function licenceInfo(record) {
  const code = String(record?.licence || '').trim();
  if (!code) return null;
  return { code, ...(LICENCES[code] || { name: code, url: null }) };
}

/** "Heesters V, Witlox R, van Zanten HA, et al." — display form. */
export function shortAuthors(record, max = 3) {
  const names = record?.authors || [];
  const short = names.slice(0, max).map((name) => {
    const { family, initials } = splitName(name);
    return `${family} ${initials.replace(/-/g, '')}`;
  });
  return names.length > max ? `${short.join(', ')}, et al.` : short.join(', ');
}

/**
 * The preface as /publications lays it out: its opening (two
 * paragraphs), the rest, the name it is signed with
 * ("<span>- Veerle</span>" → "Veerle") and how long it takes to read.
 */
export function prefaceParts(markdown) {
  const blocks = String(markdown || '')
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);
  let signature = '';
  const last = blocks.at(-1) || '';
  if (/^(<span>\s*)?[-–—]\s*\S/.test(last) && last.replace(/<[^>]+>/g, '').length < 40) {
    signature = last.replace(/<[^>]+>/g, '').replace(/^[\s\-–—]+/, '').trim();
    blocks.pop();
  }
  const words = blocks.join(' ').split(/\s+/).length;
  return {
    opening: blocks.slice(0, 2).join('\n\n'),
    rest: blocks.slice(2).join('\n\n'),
    signature,
    minutes: Math.max(1, Math.round(words / 220)),
  };
}

/**
 * The abstract in its parts, where the journal labelled them
 * ("Aim: … Methods: … Results: …"); one unlabelled part otherwise.
 * Only labels at the start of a sentence count, so a colon in the prose
 * stays prose.
 */
export function abstractParts(text) {
  const src = String(text || '').trim();
  if (!src) return [];
  const LABEL = /(?:^|(?<=[.!?])\s+)((?:[A-Z][a-z]+)(?:\s?\/\s?[A-Z][a-z]+|\sand\s[a-z]+)?):\s+/g;
  const hits = [...src.matchAll(LABEL)];
  if (!hits.length || hits[0].index !== 0 || hits.length < 2) return [{ label: null, text: src }];
  return hits.map((m, i) => ({
    label: m[1].replace(/\s?\/\s?/g, ' / '),
    text: src.slice(m.index + m[0].length, i + 1 < hits.length ? hits[i + 1].index : src.length).trim(),
  }));
}

/**
 * The collection as a whole, for the head of /publications: how many
 * papers, the years they span, the journals, the people, how many are
 * open access. Counted from the records every time, so a seventh paper
 * (or a corrected byline) changes the numbers by itself.
 */
export function collectionFacts(ids = publicationOrder) {
  const records = ids.map((id) => publicationRecords[id]).filter(Boolean);
  const years = records.map(yearOf).filter(Boolean).sort();
  const firsts = new Set(records.map((r) => personKey(r.authors[0] || '')));
  const lead = firsts.size === 1 ? records[0]?.authors[0] || null : null;
  const people = new Set();
  for (const r of records) for (const name of r.authors) people.add(personKey(name));
  return {
    papers: records.length,
    from: years[0] || null,
    to: years.at(-1) || null,
    journals: new Set(records.map((r) => r.journal)).size,
    lead,
    coauthors: lead ? people.size - 1 : people.size,
    openAccess: records.filter((r) => licenceInfo(r)).length,
  };
}
