/**
 * The publications' generated parts, over the real records and PDFs:
 * page counts read from the files, the citation formats, the abstract's
 * labelled parts, ORCID matching across spellings, and what the
 * Studio's "Check against Crossref" offers.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { countPdfPages, humanSize, isPdf, pdfMeta } from '../../pages/publications/pdfPages.js';
import { publicationRecords as R, publicationOrder, orcids } from '../../pages/publications/records.js';
import {
  papersWithPages,
  paperPath,
  recordForSlug,
  orcidFor,
  abstractParts,
  formatDate,
  splitName,
  licenceInfo,
  collectionFacts,
  prefaceParts,
  authorLink,
  pubmedUrl,
  pmcUrl,
  keywordUrl,
  publisherUrl,
} from '../../pages/publications/paper.js';
import { vancouver, apaText, bibtex, ris, scholarMeta, shortCitation } from '../../pages/publications/citations.js';
import { suggestions } from '../app/site/crossref.js';

const PAPERS = new URL('../../public/papers/', import.meta.url);
const inflate = async (b) => inflateSync(b);

test('every PDF reads as a PDF with pages, and every record points at one that exists', async () => {
  const names = readdirSync(PAPERS).filter((n) => n.endsWith('.pdf'));
  assert.ok(names.length >= 6);
  for (const n of names) {
    const pages = await countPdfPages(new Uint8Array(readFileSync(new URL(n, PAPERS))), inflate);
    assert.ok(pages > 0 && pages < 200, `${n}: ${pages}`);
  }
  for (const id of publicationOrder) assert.ok(names.includes(R[id].pdf.split('/').pop()), `${id} → ${R[id].pdf}`);
  assert.equal(await countPdfPages(new TextEncoder().encode('not a pdf at all'), inflate), null);
  assert.equal(isPdf(new TextEncoder().encode('<html>please sign in</html>')), false);
  const locked = new TextEncoder().encode('%PDF-2.0\n1 0 obj <</Type/ObjStm/Filter/FlateDecode>> stream\nlocked\nendstream');
  assert.equal(isPdf(locked), true, 'one the publisher locked still opens for everyone');
  assert.equal(await countPdfPages(locked, inflate), null, 'its pages can’t be counted');
  assert.equal(pdfMeta({ pages: null, size: '1.8 MB' }), '1.8 MB');
  assert.equal(humanSize(1928971), '1.8 MB');
  assert.equal(humanSize(12233560), '12 MB');
});

test('every paper has its own address, and slugs are unique', () => {
  const ids = papersWithPages();
  assert.deepEqual(ids, publicationOrder);
  const paths = ids.map(paperPath);
  assert.equal(new Set(paths).size, paths.length);
  for (const id of ids) assert.equal(recordForSlug(paperPath(id).split('/').pop()).id, id);
});

test('records carry what a citation needs, dates written one way', () => {
  for (const id of publicationOrder) {
    const r = R[id];
    for (const k of ['type', 'title', 'journal', 'published', 'doi']) assert.ok(r[k], `${id}.${k}`);
    assert.ok(r.authors.length > 0);
    for (const k of ['published', 'received', 'accepted']) if (r[k]) assert.match(r[k], /^\d{4}(-\d{2}(-\d{2})?)?$/, `${id}.${k}`);
    assert.match(r.doi, /^10\.\d{4,9}\/\S+$/);
  }
  assert.equal(formatDate('2024-02-07'), '7 February 2024');
  assert.equal(formatDate('2024-01'), 'January 2024');
});

test('names: particles stay with the surname; ORCIDs match across spellings', () => {
  assert.deepEqual(splitName('Henriette A. van Zanten'), { family: 'van Zanten', given: 'Henriette A.', initials: 'HA' });
  assert.deepEqual(splitName('Ruben S. G. M. Witlox'), { family: 'Witlox', given: 'Ruben S. G. M.', initials: 'RSGM' });
  assert.equal(orcidFor('Ruben S. G. M. Witlox'), orcidFor('Ruben Witlox'));
  assert.equal(orcidFor('Henriëtte A. van Zanten'), orcidFor('Henriette A. van Zanten'));
  assert.equal(orcidFor('Veerle Heijstek'), null, 'a different Veerle');
});

test('every fact that has a place elsewhere links to it', () => {
  for (const id of publicationOrder) {
    const r = R[id];
    // identifiers as the indexes write them
    assert.match(r.pmid, /^\d{6,9}$/, `${id}.pmid`);
    if (r.pmcid !== null) assert.match(r.pmcid, /^PMC\d+$/, `${id}.pmcid`);
    assert.equal(pubmedUrl(r), `https://pubmed.ncbi.nlm.nih.gov/${r.pmid}/`);
    assert.equal(pmcUrl(r), r.pmcid ? `https://pmc.ncbi.nlm.nih.gov/articles/${r.pmcid}/` : null);
    // the journal and its publisher have an address
    assert.match(r.journalUrl, /^https:\/\/[^\s/]+\//, `${id}.journalUrl`);
    assert.match(publisherUrl(r) || '', /^https:\/\//, `${id}: no address for publisher “${r.publisher}”`);
    // and every author goes somewhere: ORCID if claimed, else PubMed
    for (const name of r.authors) {
      const link = authorLink(name, r);
      assert.ok(link, `${id}: ${name}`);
      if (orcidFor(name)) assert.equal(link.href, `https://orcid.org/${orcidFor(name)}`);
      else assert.ok(link.href.endsWith(`&cauthor_id=${r.pmid}`), link.href);
    }
  }
  for (const iD of Object.values(orcids)) assert.match(iD, /^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/);
  // PubMed's own spelling of an author: family name, initials, no stops
  assert.equal(
    authorLink('Arjan B. te Pas', R.narrative).href,
    'https://pubmed.ncbi.nlm.nih.gov/?term=te+Pas+AB&cauthor_id=35989985'
  );
  assert.equal(authorLink('Veerle Heesters', R.narrative).kind, 'orcid');
  assert.equal(authorLink('Somebody Else', { authors: [] }), null, 'no PubMed ID, no ORCID: plain words');
  assert.equal(keywordUrl('video review'), 'https://pubmed.ncbi.nlm.nih.gov/?term=%22video+review%22');
  assert.equal(publisherUrl({ publisher: 'A press nobody listed' }), null);
  assert.ok(scholarMeta(R.narrative, {}).some(([k, v]) => k === 'citation_pmid' && v === '35989985'));
});

test('citation formats', () => {
  assert.equal(
    vancouver(R.providers),
    'Heesters V, van Zanten HA, den Boer MC, te Pas AB, Witlox RSGM. Using the providers’ perspective on video review of neonatal procedures to create a roadmap: a qualitative study. Arch Dis Child Fetal Neonatal Ed. 2024;109(5):550-556. doi:10.1136/archdischild-2023-326528'
  );
  assert.match(vancouver(R.internationalcollab), /^Heesters V, Schwarz H, van Zanten HA, Bibl K, Werther T, Klebermass-Schrehof K, et al\. /);
  assert.match(apaText(R.narrative), /, Heijstek, V\., & te Pas, A\. B\. \(2022\)\. .*Frontiers in Pediatrics, 10, 931055\. https:\/\/doi\.org\/10\.3389\/fped\.2022\.931055$/);
  assert.equal(shortCitation(R.narrative), 'Heesters V, Witlox R, van Zanten HA, et al. Front Pediatr. 2022;10:931055.');
  const b = bibtex(R.providers);
  assert.match(b, /^@article\{heesters2024using,/);
  assert.match(b, /pages = \{550--556\}/);
  const r = ris(R.drivingresearch).split('\r\n');
  assert.equal(r[0], 'TY  - JOUR');
  assert.equal(r.filter((l) => l.startsWith('AU  - ')).length, R.drivingresearch.authors.length);
  assert.equal(r.at(-2), 'ER  -');
  const meta = scholarMeta(R.providers, { pdfUrl: 'https://x/p.pdf' });
  assert.deepEqual(meta.filter(([k]) => k === 'citation_firstpage' || k === 'citation_lastpage'), [['citation_firstpage', '550'], ['citation_lastpage', '556']]);
  assert.equal(meta.filter(([k]) => k === 'citation_author').length, 5);
  assert.equal(licenceInfo(R.practicalguidance).url, 'https://creativecommons.org/licenses/by-nc/4.0/');
  assert.equal(licenceInfo(R.providers), null);
});

test('abstracts split on their labels, and only there', () => {
  assert.deepEqual(abstractParts(R.drivingresearch.abstract).map((p) => p.label), ['Aim', 'Methods', 'Results', 'Conclusion']);
  assert.deepEqual(abstractParts(R.internationalcollab.abstract).map((p) => p.label), ['Background / Objectives', 'Methods', 'Results', 'Conclusions']);
  assert.deepEqual(abstractParts(R.narrative.abstract).map((p) => p.label), [null]);
  assert.deepEqual(abstractParts('Note: one label only. Then prose.').map((p) => p.label), [null]);
  assert.deepEqual(abstractParts(''), []);
});

test('Crossref suggestions: facts that differ, names only when missing', () => {
  const found = { title: 'Using the providers’ perspective on video review of neonatal procedures to create a roadmap: a qualitative study', authors: ['Veerle Heesters', 'Ruben SGM Witlox'], journal: 'Arch', volume: '110', issue: '5', pages: '550–556', published: '2024-02', licence: 'CC BY' };
  const offers = suggestions(R.providers, found);
  assert.deepEqual(offers.map((o) => o.key), ['volume', 'licence']);
  assert.deepEqual(suggestions({ ...R.providers, authors: [] }, found).map((o) => o.key), ['authors', 'volume', 'licence']);
  assert.deepEqual(suggestions(R.providers, { ...found, volume: '109', licence: undefined }).map((o) => o.key), []);
});

test('the collection, counted: people once however they are spelled', () => {
  const f = collectionFacts();
  assert.equal(f.papers, publicationOrder.length);
  assert.equal(f.lead, 'Veerle Heesters');
  assert.equal(f.journals, 6);
  assert.equal(f.from, 2022);
  assert.equal(f.to, 2026);
  // "Ruben Witlox" and "Ruben S. G. M. Witlox", "Henriette" and "Henriëtte"
  // are one person each; Veerle herself is not her own co-author.
  assert.equal(f.coauthors, 18);
  assert.equal(f.openAccess, publicationOrder.filter((id) => licenceInfo(R[id])).length);
  assert.equal(collectionFacts(['providers']).coauthors, R.providers.authors.length - 1);
});

test('the preface: opening, rest, signature', () => {
  const md = 'One.\n\nTwo **strong**.\n\nThree.\n\nLet us go on, one step at a time.\n\n<span>- Veerle</span>';
  const p = prefaceParts(md);
  assert.equal(p.opening, 'One.\n\nTwo **strong**.');
  assert.equal(p.rest, 'Three.\n\nLet us go on, one step at a time.');
  assert.equal(p.signature, 'Veerle');
  assert.equal(p.minutes, 1);
  assert.equal(prefaceParts('Only.\n\n— V. Heesters').signature, 'V. Heesters');
  assert.equal(prefaceParts('A line - with a dash.').signature, '', 'a dash in prose is not a signature');
  assert.deepEqual(prefaceParts(''), { opening: '', rest: '', signature: '', minutes: 1 });
});

test('PDF meta: pages and size, singular when it is one page', () => {
  assert.equal(pdfMeta({ pages: 9, size: '1.8 MB' }), '9 pages · 1.8 MB');
  assert.equal(pdfMeta({ pages: 1, size: '80 KB' }), '1 page · 80 KB');
  assert.equal(pdfMeta({ size: '2 MB' }), '2 MB');
  assert.equal(pdfMeta(null), '');
});
