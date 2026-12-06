/**
 * publicationRecords.js — the bibliographic facts about each paper.
 *
 * Separate from publicationsPage.js because the build scripts read this
 * too, and they run in plain Node: nothing here may import assetUrl,
 * touch import.meta.env, or use a Vite glob.
 *
 * This exists so machines can read the work without downloading it. The
 * papers themselves are 1.5–3.5MB of two-column PDF; a crawler spends
 * all of that to recover text that comes back out as "video-reﬂecti"
 * and "re- time", which is no basis for a citation. The same facts as
 * structured data cost a couple of KB and are unambiguous.
 *
 * Where the facts come from, so they can be checked again:
 *   - title, byline, journal, volume, issue, pages, licence and ORCID iDs:
 *     the DOI's Crossref record (api.crossref.org/works/<doi>), which is
 *     what the publisher registered;
 *   - pmid and pmcid: PubMed's record for the DOI (a search for
 *     "<doi>[doi]") and PubMed Central's ID converter; pmcid is null
 *     where the paper is not in PubMed Central;
 *   - journalUrl: the journal's own front page;
 *   - article type, received/accepted dates and keywords: the first page
 *     of the PDF, as the journal printed them;
 *   - published: the first date the version of record was online (some
 *     papers were in print months later; that issue is the volume/issue).
 * Author lists are the full bylines, not the "et al." of a display
 * citation, because a citation tool needs every name.
 *
 * Dates are written 'YYYY-MM-DD' (or 'YYYY-MM' where the journal gives
 * only a month). The citations, the paper pages and the metadata search
 * engines read are all generated from these fields — nothing about a
 * paper is typed twice. citations.js formats them.
 *
 * Keyed by section id in content.js.
 */
export const publicationRecords = {
  narrative: {
    type: 'Review',
    abstract:
      'As the complexity of emergency care increases, current research methods ' +
      'to improve care are often unable to capture all aspects of everyday ' +
      'clinical practice. Video recordings can visualize clinical care in an ' +
      'objective way. They can be used as a tool to assess care and to reflect ' +
      'on care with the caregivers themselves. Although the use of video ' +
      'recordings to reflect on medical interventions (video-reflection) has ' +
      'increased over the years, it is still not used on a regular basis. ' +
      'However, video-reflection proved to be of educational value and can ' +
      'improve teams\' management and performance. It has a positive effect on ' +
      'guideline adherence, documentation, clinical care and teamwork. ' +
      'Recordings can also be used for video-reflexivity. Here, caregivers ' +
      'review recordings together to reflect on their everyday practice from ' +
      'new perspectives with regard to context and conduct in general. Although ' +
      'video-reflection in emergency care has proven to be valuable, certain ' +
      'preconditions have to be met and obstacles need to be overcome. These ' +
      'include gaining trust of the caregivers, having a proper ' +
      'consent-procedure, maintaining confidentiality and adequate use of ' +
      'technical equipment. To implement the lessons learned from ' +
      'video-reflection in a sustainable way and to continuously improve care, ' +
      'it should be integrated in regular simulation training or education. ' +
      'This narrative review will describe the development of video recording ' +
      'in emergency care and how video-reflection can improve patient care and ' +
      'safety in new ways. On our own department, the NICU at the LUMC, ' +
      'video-reflection has already been implemented and we want to further ' +
      'expand this. We will describe the use of video-reflection in our own ' +
      'unit. Based on the results of this narrative review we will propose ' +
      'options for future research to increase the value of video-reflection.',
    title:
      'Video recording emergency care and video-reflection to improve patient care; a narrative review and case-study of a Neonatal Intensive Care Unit',
    authors: [
      'Veerle Heesters',
      'Ruben Witlox',
      'Henriette A. van Zanten',
      'Sophie J. Jansen',
      'Remco Visser',
      'Veerle Heijstek',
      'Arjan B. te Pas',
    ],
    journal: 'Frontiers in Pediatrics',
    journalAbbrev: 'Front Pediatr',
    journalUrl: 'https://www.frontiersin.org/journals/pediatrics',
    publisher: 'Frontiers Media',
    volume: '10',
    issue: null,
    pages: '931055',
    published: '2022-08-04',
    received: '2022-04-28',
    accepted: '2022-07-18',
    doi: '10.3389/fped.2022.931055',
    pmid: '35989985',
    pmcid: 'PMC9385994',
    licence: 'CC BY',
    keywords: [
      'video recording',
      'emergency care',
      'video review',
      'clinical audit',
      'quality improvement',
      'video-reflection',
      'videotape recording',
    ],
    pdf: '/papers/narrative-review-frontiers-2022.pdf',
    preview: '/previews/narrative-review-frontiers-preview.webp',
  },
  providers: {
    type: 'Original research',
    title:
      'Using the providers’ perspective on video review of neonatal procedures to create a roadmap: a qualitative study',
    authors: [
      'Veerle Heesters',
      'Henriëtte A. van Zanten',
      'Maria C. den Boer',
      'Arjan B. te Pas',
      'Ruben S. G. M. Witlox',
    ],
    journal: 'Archives of Disease in Childhood — Fetal and Neonatal Edition',
    journalAbbrev: 'Arch Dis Child Fetal Neonatal Ed',
    journalUrl: 'https://fn.bmj.com/',
    publisher: 'BMJ',
    volume: '109',
    issue: '5',
    pages: '550–556',
    published: '2024-02-07',
    received: '2023-10-27',
    accepted: '2024-01-29',
    doi: '10.1136/archdischild-2023-326528',
    pmid: '38326027',
    pmcid: null,
    licence: null,
    keywords: [],
    pdf: '/papers/providers-perspective-adc-fetal-neonatal-2024.pdf',
    preview: '/previews/providers-perspective-bmj-preview.webp',
  },
  recordreflectrefine: {
    type: 'Quality improvement article',
    title:
      'Record, reflect and refine: using video review as an initiative to improve neonatal care',
    authors: [
      'Veerle Heesters',
      'Henriette A. van Zanten',
      'Veerle Heijstek',
      'Arjan B. te Pas',
      'Ruben S. G. M. Witlox',
    ],
    journal: 'Pediatric Research',
    journalAbbrev: 'Pediatr Res',
    journalUrl: 'https://www.nature.com/pr/',
    publisher: 'Springer Nature',
    volume: '96',
    issue: '2',
    pages: '299–308',
    published: '2024-02-14',
    received: '2023-10-16',
    accepted: '2024-01-27',
    doi: '10.1038/s41390-024-03083-w',
    pmid: '38356026',
    pmcid: null,
    licence: null,
    keywords: [],
    pdf: '/papers/record-reflect-refine-pediatric-research-2024.pdf',
    preview: '/previews/record-reflect-refine-nature-preview.webp',
  },
  practicalguidance: {
    type: 'Quality improvement report',
    abstract:
      'Video review (VR) of procedures in the medical environment can be used ' +
      'to drive quality improvement. However, first it has to be implemented in ' +
      'a safe and effective way. Our primary objective was to (re)define a ' +
      'guideline for implementing interprofessional VR in a neonatal intensive ' +
      'care unit (NICU). Our secondary objective was to determine the rate of ' +
      'acceptance by providers attending VR. For 9 months, VR sessions were ' +
      'evaluated with a study group, consisting of different stakeholders. A ' +
      'questionnaire was embedded at the end of each session to obtain feedback ' +
      'from providers on the session and on the safe learning environment. In ' +
      'consensus meetings, success factors and preconditions were identified ' +
      'and divided into different factors that influenced the rate of adoption ' +
      'of VR. The number of providers who recorded procedures and attended VR ' +
      'sessions was determined. A total of 18 VR sessions could be organised, ' +
      'with an equal distribution of medical and nursing staff. After the ' +
      '9-month period, 101/125 (81%) of all providers working on the NICU ' +
      'attended at least 1 session and 80/125 (64%) of all providers recorded ' +
      'their performance of a procedure at least 1 time. In total, 179/297 ' +
      '(61%) providers completed the questionnaire. Almost all providers (99%) ' +
      'reported to have a positive opinion about the review sessions. ' +
      'Preconditions and success factors related to implementation were ' +
      'identified and addressed, including improving the pathway for obtaining ' +
      'consent, preparation of VR, defining the role of the chair during the ' +
      'session and building a safe learning environment. Different strategies ' +
      'were developed to ensure findings from sessions were used for quality ' +
      'improvement. VR was successfully implemented on our NICU and we ' +
      'redefined our guideline with various preconditions and success factors. ' +
      'The adjusted guideline can be helpful for implementation of VR in ' +
      'emergency care settings.',
    title:
      'Quality improvement initiative: implementing and redefining video review of real-time neonatal procedures using action research',
    authors: [
      'Veerle Heesters',
      'Henriette A. van Zanten',
      'Linsey C. C. de Boer',
      'Remco Visser',
      'Veerle Heijstek',
      'Arjan B. te Pas',
      'Ruben S. G. M. Witlox',
    ],
    journal: 'BMJ Open Quality',
    journalAbbrev: 'BMJ Open Qual',
    journalUrl: 'https://bmjopenquality.bmj.com/',
    publisher: 'BMJ',
    volume: '13',
    issue: '2',
    pages: 'e002588',
    published: '2024-05-15',
    received: '2023-09-06',
    accepted: '2024-04-24',
    doi: '10.1136/bmjoq-2023-002588',
    pmid: '38749540',
    pmcid: 'PMC11097868',
    licence: 'CC BY-NC',
    keywords: [],
    pdf: '/papers/practical-guidance-bmj-open-quality-2024.pdf',
    preview: '/previews/practical-guidance-bmj-open-quality-preview.webp',
  },
  drivingresearch: {
    type: 'Clinical paper',
    abstract:
      'Aim: Studies in animals have shown that vocal cords (VCs) close during ' +
      'apnoea before and after birth, thereby impairing the effect of ' +
      'non-invasive ventilation. We tested the feasibility of visualising VCs ' +
      'using ultrasonography (US) and investigated the position and movement of ' +
      'the VCs during non-invasive respiratory support of preterm infants at ' +
      'birth. Methods: In an observational study, VCs were visualised using US ' +
      'in infants <30 weeks gestation during both stabilisation after birth and ' +
      'at one hour after birth. Respiratory efforts were simultaneously ' +
      'recorded. The percentage of time the VCs were closed in the first ten ' +
      'minutes was determined from videoframes acquired at 15 Hz and compared ' +
      'with respiratory flow patterns measured using a respiratory function ' +
      'monitor. Results: US of the VCs could be performed in 20/20 infants ' +
      'included (median (IQR) gestational age 27+6 (27+1–28+6) weeks) without ' +
      'interfering with stabilisation, of whom 60% (12/20) were initially ' +
      'breathing and 40% (8/20) were apnoeic at birth. In breathing infants, ' +
      'the VCs closed between breaths and during breath holds, which accounted ' +
      'for 57% (49–66) of the time. In apnoeic infants receiving positive ' +
      'pressure ventilation, the VCs were closed for 93% (81–99) of the time. ' +
      'US at one hour after birth could be performed in 14/20 infants, VCs were ' +
      'closed between breaths and during breath holds, accounting for 46% ' +
      '(27–52) of the time. Conclusion: Visualising VCs in preterm infants at ' +
      'birth using US is feasible. The VCs were closed during apnoea, in ' +
      'between breaths and during breath holds, impairing the effect of ' +
      'ventilation given.',
    title:
      'The vocal cords are predominantly closed in preterm infants <30 weeks gestation during transition after birth; an observational study',
    authors: [
      'Veerle Heesters',
      'Janneke Dekker',
      'Timothy J. R. Panneflek',
      'Kristel L. A. M. Kuypers',
      'Stuart B. Hooper',
      'Remco Visser',
      'Arjan B. te Pas',
    ],
    journal: 'Resuscitation',
    journalAbbrev: 'Resuscitation',
    journalUrl: 'https://www.sciencedirect.com/journal/resuscitation',
    publisher: 'Elsevier',
    volume: '194',
    issue: null,
    pages: '110053',
    published: '2024-01',
    received: '2023-10-11',
    accepted: '2023-11-12',
    doi: '10.1016/j.resuscitation.2023.110053',
    pmid: '37979668',
    pmcid: null,
    licence: 'CC BY',
    keywords: [
      'preterm infant',
      'vocal cords',
      'ultrasonography',
      'neonatal stabilisation',
      'neonatal resuscitation',
      'breathing',
    ],
    pdf: '/papers/driving-research-resuscitation-2024.pdf',
    preview: '/previews/driving-research-sciencedirect-preview.webp',
  },
  internationalcollab: {
    type: 'Research article',
    abstract:
      'Background/Objectives: The Leiden University Medical Center (LUMC) and ' +
      'the Medical University of Vienna (MUV) both implemented video recording ' +
      'and review in their neonatal intensive care unit (NICU). The two centers ' +
      'initiated collaborative, multicenter video review sessions to facilitate ' +
      'international knowledge exchange. Methods: In this exploratory, ' +
      'descriptive study, collaborative video review sessions were organized ' +
      'with the interprofessional NICU staff of the LUMC and the MUV. We aimed ' +
      'to describe our experience with organizing these sessions and to report ' +
      'procedural variations, and document lessons learned that led to new ' +
      'perspectives on care. Results: We conducted five sessions using ' +
      'recordings of different patients undergoing intubation, less invasive ' +
      'surfactant administration, umbilical, central-catheter insertion and ' +
      'physiologically based cord clamping after birth. The videos were ' +
      'selected to ensure technical and clinical comparability. Sessions were ' +
      'attended by a mean of eight providers per center. A total of 19 relevant ' +
      'differences were described, of which seven (37%) prompted changes in ' +
      'practice or new insights for one or both centers. Finally, we developed ' +
      'a roadmap for organizing multicenter video review sessions. Conclusions: ' +
      'This study shows that multicenter video review may represent a feasible ' +
      'and innovative educational approach for identifying practice variations ' +
      'and fostering cross-institutional clinical refinement.',
    title:
      'International Multicenter Video Review on Neonatal Procedures: Lessons Learned from a Collaborative Study',
    authors: [
      'Veerle Heesters',
      'Hannah Schwarz',
      'Henriette A. van Zanten',
      'Katharina Bibl',
      'Tobias Werther',
      'Katrin Klebermass-Schrehof',
      'Angelika Berger',
      'Sophie Jansen',
      'Arjan B. te Pas',
      'Ruben Witlox',
      'Michael Wagner',
    ],
    journal: 'Children',
    journalAbbrev: 'Children (Basel)',
    journalUrl: 'https://www.mdpi.com/journal/children',
    publisher: 'MDPI',
    volume: '13',
    issue: '6',
    pages: '816',
    published: '2026-06-13',
    received: '2026-04-22',
    accepted: '2026-06-10',
    doi: '10.3390/children13060816',
    pmid: '42353986',
    pmcid: 'PMC13297573',
    licence: 'CC BY',
    keywords: [
      'video recording',
      'neonatal care',
      'quality improvement',
      'video review',
      'international',
    ],
    pdf: '/papers/international-collaboration-children-2026.pdf',
    preview: '/previews/international-collaboration-mdpi-preview.webp',
  },
};

/**
 * ORCID iDs, one per person rather than per paper: the same people sign
 * several of these papers, sometimes spelled differently ("Ruben Witlox",
 * "Ruben S. G. M. Witlox"). Matched on first name and surname, ignoring
 * accents. Listed are the iDs a publisher registered with Crossref, and
 * those whose own ORCID record lists one of these papers by its DOI
 * under the same name (pub.orcid.org, a search for doi-self:"<doi>") —
 * never an iD found by searching for a name.
 */
export const orcids = {
  'Veerle Heesters': '0000-0003-1972-3375',
  'Henriette A. van Zanten': '0000-0001-8397-000X',
  'Ruben Witlox': '0000-0002-5063-1316',
  'Angelika Berger': '0000-0001-8775-2405',
  'Michael Wagner': '0000-0003-0982-2310',
  'Sophie J. Jansen': '0000-0002-2075-7487',
  'Janneke Dekker': '0000-0002-6710-3587',
  'Timothy J. R. Panneflek': '0000-0001-8987-3323',
  'Stuart B. Hooper': '0000-0003-1676-4825',
};

/**
 * Section id → URL slug for its own page at /publications/<slug>.
 *
 * Every paper has one. A page's address is public (search results,
 * citations, shared links), so a slug never changes once published.
 */
export const publicationSlugs = {
  narrative: 'narrative-review',
  providers: 'providers-perspective',
  recordreflectrefine: 'record-reflect-refine',
  practicalguidance: 'practical-guidance',
  drivingresearch: 'driving-research',
  internationalcollab: 'international-collaboration',
};

/** Ordered the way the site presents them. */
export const publicationOrder = [
  'narrative',
  'providers',
  'recordreflectrefine',
  'practicalguidance',
  'drivingresearch',
  'internationalcollab',
];

/** Ids that have their own page, in page order. */
export function papersWithPages() {
  return publicationOrder.filter((id) => publicationSlugs[id] && publicationRecords[id]);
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

/** '2024-02-07' → '7 February 2024'; '2024-01' → 'January 2024'. */
export function formatDate(value) {
  const m = String(value || '').match(/^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/);
  if (!m) return value || '';
  const [, y, mo, d] = m;
  if (!mo) return y;
  const month = MONTHS[Number(mo) - 1];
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
  if (orcid) return { href: `https://orcid.org/${orcid}`, kind: 'orcid', title: `${name} on ORCID (${orcid})` };
  if (!record?.pmid) return null;
  const { family, initials } = splitName(name);
  const term = encodeURIComponent(`${family} ${initials.replace(/-/g, '')}`).replace(/%20/g, '+');
  return {
    href: `https://pubmed.ncbi.nlm.nih.gov/?term=${term}&cauthor_id=${record.pmid}`,
    kind: 'pubmed',
    title: `Papers by ${name} on PubMed`,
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
