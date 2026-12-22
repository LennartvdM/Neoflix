/**
 * newPaper.js — adding a paper to /publications, and taking one back
 * before it is live. Pure: text in, text out (core/jsfields.js).
 *
 * A paper is four things in two files, under one id: its record, its
 * address and its place in the order (records.js), and the site's own
 * writing about it (content.js). They come and go together.
 *
 * The build writes a page, citations and Scholar tags for every paper and
 * stops when one of those can't be made, so a paper is only added with
 * everything they need (`missingFor`).
 */
import { getField, getItems, insertItem, removeItem, setField } from './jsfields.js';

/**
 * The DOI in whatever was pasted: the identifier itself, a doi.org link, or
 * the address of the paper at its publisher. Null when there is none.
 */
export function doiIn(text) {
  let s = String(text || '').trim();
  try {
    s = decodeURIComponent(s);
  } catch {
    /* a stray % in it: read it as it is */
  }
  const m = s.match(/10\.\d{4,9}\/[^\s?#"<>]+/);
  if (!m) return null;
  return m[0].replace(/\/(full|pdf|abstract|epdf|html?)$/i, '').replace(/[.,;)\]]+$/, '');
}

const plain = (s) =>
  String(s || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f’']/g, '')
    .toLowerCase();

/** "Parents’ Perspective" → 'parents-perspective': the end of the paper's address. */
export const slugFor = (name) =>
  plain(name)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/, '');

// Names the editor and the page use for other things in the same list.
const TAKEN = ['preface', 'intro', 'heading', 'papers', 'new'];

/** The name the files know the paper by: letters and digits, not yet used. */
export function idFor(slug, used = []) {
  const stem = slug.replace(/-/g, '').replace(/^\d+/, '') || 'paper';
  const bad = (id) => used.includes(id) || TAKEN.includes(id) || id in {};
  let id = stem;
  for (let n = 2; bad(id); n++) id = `${stem}${n}`;
  return id;
}

const DAY = /^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/;

/** What is still needed before the paper can be added, in words; empty when it is complete. */
export function missingFor({ title, authors, journal, published, name }, slugs = []) {
  const out = [];
  if (!String(title || '').trim()) out.push('the full title');
  if (!authors?.length) out.push('the authors');
  if (!String(journal || '').trim()) out.push('the journal');
  if (!DAY.test(published || '')) out.push('the date it was published');
  if (!slugFor(name)) out.push('a short name');
  else if (slugs.includes(slugFor(name))) out.push('another short name (a paper here already has this one)');
  return out;
}

// Crossref has the publishers' company names; the site links them by the names readers know (paper.js).
const PUBLISHERS = [
  [/^frontiers/i, 'Frontiers Media'],
  [/^bmj/i, 'BMJ'],
  [/^springer/i, 'Springer Nature'],
  [/^elsevier/i, 'Elsevier'],
  [/^mdpi/i, 'MDPI'],
];

/**
 * The record of a new paper: what was found or typed, in the order the
 * other records have. What another paper from the same journal already
 * says about that journal is taken from there.
 */
export function newRecord(doi, facts, records = {}) {
  const sister = Object.values(records).find((r) => plain(r?.journal) === plain(facts.journal)) || {};
  return {
    type: facts.type || '',
    abstract: facts.abstract || null,
    title: facts.title.trim(),
    authors: facts.authors,
    journal: sister.journal || facts.journal.trim(),
    journalAbbrev: sister.journalAbbrev || facts.journalAbbrev || null,
    journalUrl: sister.journalUrl || null,
    publisher: sister.publisher || PUBLISHERS.find(([re]) => re.test(facts.publisher || ''))?.[1] || facts.publisher || null,
    volume: facts.volume || null,
    issue: facts.issue || null,
    pages: facts.pages || null,
    published: facts.published,
    received: null,
    accepted: null,
    doi,
    pmid: null,
    pmcid: null,
    licence: facts.licence || null,
    keywords: [],
    pdf: null,
    preview: null,
  };
}

/** The id of the paper that already has this DOI, or null. */
export const paperWithDoi = (records, doi) => Object.keys(records || {}).find((id) => plain(records[id]?.doi) === plain(doi)) || null;

/** records.js with the paper in it, last in the order. */
export function putRecord(src, id, slug, record) {
  let out = setField(src, `publicationRecords.${id}`, record);
  out = setField(out, `publicationSlugs.${id}`, slug);
  return insertItem(out, 'publicationOrder', getItems(out, 'publicationOrder').length, id);
}

/** content.js with a place for the site's own words about it. */
export const putSection = (src, id, title) => insertItem(src, 'baseSections', getItems(src, 'baseSections').length, { id, title: title.trim(), content: '' });

/** Both the other way round. */
export function takeRecord(src, id) {
  let out = src;
  for (const path of [`publicationRecords.${id}`, `publicationSlugs.${id}`]) if (getField(out, path) !== undefined) out = setField(out, path, undefined);
  const at = (getItems(out, 'publicationOrder') || []).indexOf(id);
  return at < 0 ? out : removeItem(out, 'publicationOrder', at);
}
export function takeSection(src, id) {
  const at = (getItems(src, 'baseSections') || []).findIndex((s) => s?.id === id);
  return at < 0 ? src : removeItem(src, 'baseSections', at);
}
