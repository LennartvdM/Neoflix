/**
 * crossref.js — what the DOI's registry says about a paper, in the shape
 * of a record in records.js, for "Check against Crossref" in the
 * publications editor.
 *
 * Crossref holds what the publisher registered for a DOI. It is the
 * source for the facts that change after a paper first appears online:
 * an "online first" paper later gets a volume, issue and page range.
 * It is read through /studio-api/crossref/ (a same-origin proxy; see
 * netlify.toml) because the site's CSP only allows its own origin.
 */

import { doiIn } from '../../core/newPaper.js';

const decode = (s) => {
  if (!s) return '';
  const el = document.createElement('textarea');
  el.innerHTML = String(s).replace(/<[^>]+>/g, '');
  return el.value.replace(/\s+/g, ' ').trim();
};

const pad = (n) => String(n).padStart(2, '0');
function dateOf(parts) {
  const [y, m, d] = parts?.['date-parts']?.[0] || [];
  if (!y) return null;
  return [y, m && pad(m), m && d && pad(d)].filter(Boolean).join('-');
}

const CC = [
  [/creativecommons\.org\/licenses\/by-nc-nd\//, 'CC BY-NC-ND'],
  [/creativecommons\.org\/licenses\/by-nc\//, 'CC BY-NC'],
  [/creativecommons\.org\/licenses\/by-sa\//, 'CC BY-SA'],
  [/creativecommons\.org\/licenses\/by\//, 'CC BY'],
];

function licenceOf(list = []) {
  for (const l of list) {
    if (l['content-version'] === 'tdm') continue;
    const hit = CC.find(([re]) => re.test(l.URL || ''));
    if (hit) return hit[1];
  }
  return null;
}

/**
 * The abstract as the publisher registered it, with its labelled parts in
 * the text ("Aim: … Methods: …"), as records.js keeps them.
 */
function abstractOf(xml) {
  if (!xml) return null;
  return (
    decode(
      String(xml)
        .replace(/<jats:title>\s*(abstract|summary)\s*<\/jats:title>/gi, '')
        .replace(/<jats:title>([^<]*?)[:.]?\s*<\/jats:title>/gi, ' $1: ')
        .replace(/<\/jats:(p|sec)>/gi, ' '),
    ) || null
  );
}

/** → a partial record (only what Crossref knows), or throws a readable Error. */
export async function lookupDoi(doi) {
  const clean = doiIn(doi);
  if (!clean) throw new Error('That doesn’t look like a DOI (they start with “10.”).');
  let res;
  const get = () =>
    fetch(`/studio-api/crossref/works/${clean.split('/').map(encodeURIComponent).join('/')}`, {
      headers: { accept: 'application/json' },
    });
  try {
    res = await get();
    // Crossref turns people away for a moment when many ask at once.
    for (const wait of [1500, 4000]) {
      if (res.status !== 429 && res.status < 500) break;
      await new Promise((r) => setTimeout(r, wait));
      res = await get();
    }
  } catch {
    throw new Error('Crossref couldn’t be reached. Check the connection and try again.');
  }
  if (res.status === 404) throw new Error('Crossref has no record of this DOI. Check it for typos.');
  if (!res.ok) throw new Error('Crossref is too busy to answer. Try again in a minute.');
  const m = (await res.json()).message || {};
  const out = {
    title: decode(m.title?.[0]),
    authors: (m.author || []).map((a) => [a.given, a.family].filter(Boolean).join(' ') || a.name).filter(Boolean),
    journal: decode(m['container-title']?.[0]),
    journalAbbrev: decode(m['short-container-title']?.[0]).replace(/\./g, ''),
    publisher: decode(m.publisher),
    volume: m.volume || null,
    issue: m.issue || null,
    pages: (m.page || m['article-number'] || '').replace(/-/g, '–') || null,
    published: dateOf(m['published-online']) || dateOf(m.issued),
    licence: licenceOf(m.license),
  };
  // Only an open licence lets the site reprint it.
  if (out.licence) out.abstract = abstractOf(m.abstract);
  for (const k of Object.keys(out)) if (out[k] == null || out[k] === '' || (Array.isArray(out[k]) && !out[k].length)) delete out[k];
  return out;
}

const loose = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, ' ').trim();

/**
 * Where the record and Crossref disagree, as suggestions to accept one
 * by one. Names and titles are only offered where the record has none:
 * publishers register them in their own house style (lower-case titles,
 * "Ruben SGM" for "Ruben S. G. M."), which is a difference of spelling,
 * not of fact. Licence is offered only towards an open one.
 */
export function suggestions(record, found) {
  const FIELDS = [
    ['title', 'Full title', 'empty-or-different'],
    ['authors', 'Authors', 'empty'],
    ['journal', 'Journal', 'empty'],
    ['journalAbbrev', 'Journal abbreviation', 'empty'],
    ['publisher', 'Publisher', 'empty'],
    ['volume', 'Volume', 'different'],
    ['issue', 'Issue', 'different'],
    ['pages', 'Pages or article number', 'different'],
    ['published', 'Published', 'different'],
    ['licence', 'Licence', 'different'],
    ['abstract', 'Abstract', 'empty'],
  ];
  const out = [];
  for (const [key, label, rule] of FIELDS) {
    if (found[key] == null) continue;
    const ours = record?.[key];
    const theirs = found[key];
    const empty = ours == null || ours === '' || (Array.isArray(ours) && !ours.length);
    let offer = false;
    if (empty) offer = true;
    else if (rule === 'different') offer = loose(ours) !== loose(theirs);
    else if (rule === 'empty-or-different') offer = loose(ours) !== loose(theirs) && loose(ours).replace(/ /g, '') !== loose(theirs).replace(/ /g, '');
    if (key === 'published' && !empty && String(theirs).length < String(ours).length && String(ours).startsWith(theirs)) offer = false; // ours is more precise
    if (offer) out.push({ key, label, ours: empty ? null : ours, theirs });
  }
  return out;
}
