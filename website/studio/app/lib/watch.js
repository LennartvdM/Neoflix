/**
 * watch.js — the Studio's watch: a short, ranked list of what deserves
 * attention on the site, worked out by rules (no AI, no guessing).
 *
 * Site health's checks find every flaw; the watch decides which ones
 * matter and why. It combines what the checks know with what nothing
 * else in the Studio does: what Google is actually shown for each page
 * (the same toolboxRouteMeta the build uses), which pages people read and
 * which addresses they reach that don't exist (the visitor numbers),
 * whether visits suddenly stop, the papers' records, the files' weight,
 * and work left lying around (unsaved edits, change requests nobody
 * reviewed).
 *
 * Each subject goes through a small decision tree. A tree is questions
 * with yes/no branches ending in a leaf (advice, or nothing to say); the
 * questions answered on the way are kept, so every finding can say why it
 * is there ("Read 41 times · No description of its own · Opening paragraph
 * too short"). Leaves that share a `group` are folded into one finding
 * that lists its subjects, most-read first, so sixty pages without a
 * description are one line, not sixty.
 *
 * Pure: facts in, findings out (test/watch.test.mjs). The Studio gathers
 * the facts (state/watch.js) and draws the result (views/Health.jsx).
 *
 * facts = {
 *   now,                                   ms
 *   pages:     [{ rel, slug, title, description, lead, words }]   toolbox
 *   issues:    { [rel]: { broken: n, other: [label…] } }           from the checks
 *   sitePages: [{ path, title, description }]                      ROUTE_META
 *   papers:    [{ id, path, title, abstract, keywords, pdf, licence, published, accepted, volume, pages }]
 *   files:     [{ name, size, sha, usedBy: [rel] }]                 Files & media
 *   traffic:   null | { week: report, wide: report }               server/visits.js reports (7 and 42 days)
 *   known:     Set of every address the site answers (lower case)
 *   work:      { drafts: [{ path, label, updatedAt }], crs: [{ id, title, status, createdAt }] }
 * }
 */
import { toolboxRouteMeta } from '../../../shared/pageMeta.js';
import { pathOf } from '../../../pages/toolbox/address.js';
import { TOOLBOX_NAME } from '../../../site.config.js';

// ---------------------------------------------------------------------------
// Decision trees
// ---------------------------------------------------------------------------

/** A question: `q` is how the answer reads (a fact, phrased positively). */
export const ask = (q, test, yes = null, no = null) => ({ q, test, yes, no });
/** A leaf: what to say, from the subject (and the answers on the way). */
export const say = (make) => ({ leaf: make });

/** Walk a tree for one subject. Returns { advice, path } or null (nothing to say). */
export function decide(tree, x) {
  const path = [];
  let node = tree;
  while (node && !node.leaf) {
    const yes = !!node.test(x);
    path.push({ q: typeof node.q === 'function' ? node.q(x) : node.q, yes });
    node = yes ? node.yes : node.no;
  }
  if (!node) return null;
  const advice = node.leaf(x, path);
  return advice ? { advice, path } : null;
}

export const LEVELS = ['now', 'soon', 'later', 'good'];
const LEVEL_WEIGHT = { now: 1000, soon: 100, later: 10, good: 1 };
const higher = (a, b) => (LEVELS.indexOf(a) <= LEVELS.indexOf(b) ? a : b);

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

const DAY = 86400000;
const n = (k, one, many = `${one}s`) => `${k} ${k === 1 ? one : many}`;
const times = (k) => (k === 1 ? 'once' : k === 2 ? 'twice' : `${k} times`);
const mb = (bytes) => `${(bytes / 1e6).toFixed(bytes >= 1e7 ? 0 : 1)} MB`;
const ago = (ms, now) => Math.max(0, Math.floor((now - ms) / DAY));
const quote = (s, max = 70) => {
  const t = String(s || '').replace(/\s+/g, ' ').trim();
  return t.length > max ? `“${t.slice(0, max - 1).replace(/\s+\S*$/, '')}…”` : `“${t}”`;
};
const IMAGE = /\.(png|jpe?g|gif|webp|avif|svg)$/i;
const VIDEO = /\.(mp4|mov|webm|m4v)$/i;

/** Search results show about this much of a title (characters). */
export const TITLE_FITS = 60;
/** …and of a description. */
export const DESCRIPTION_FITS = 158;
/** A description this long stands on its own (toolboxRouteMeta). */
const DESCRIPTION_SAYS_ENOUGH = 80;
/** An opening paragraph this long makes a usable snippet. */
const LEAD_ENOUGH = 60;
/** "Most-read": the top this many toolbox pages, if read at least MIN_READS times. */
const TOP = 10;
const MIN_READS = 5;

/** Views per path over the wide window, and each toolbox page's rank by them. */
function readership(facts) {
  const views = new Map(Object.entries(facts.traffic?.wide?.pages || {}));
  const rank = new Map();
  [...(facts.pages || [])]
    .map((p) => [p.rel, views.get(pagePath(p)) || 0])
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1])
    .forEach(([rel], i) => rank.set(rel, i + 1));
  return { has: !!facts.traffic, views, rank };
}
const MOST_READ = (x) => (x.traffic ? `One of the ${TOP} most-read pages` : 'Known to be much read (no visitor numbers here)');
const pagePath = (p) => pathOf(p.slug);

function pageSubject(p, r) {
  const views = r.views.get(pagePath(p)) || 0;
  const rank = r.rank.get(p.rel) ?? Infinity;
  return { ...p, views, rank, top: rank <= TOP && views >= MIN_READS, traffic: r.has };
}

// ---------------------------------------------------------------------------
// The trees
// ---------------------------------------------------------------------------

/** What a toolbox page gives a search engine to show under its title. */
export const SNIPPET = ask(
  'Has a description of its own',
  (x) => x.description,
  ask(
    'Its description says enough on its own (80+ characters)',
    (x) => x.description.length >= DESCRIPTION_SAYS_ENOUGH,
    ask('It fits in a search result (158 characters)', (x) => x.description.length <= DESCRIPTION_FITS, null, say(() => ({ level: 'later', group: 'desc-long' }))),
    ask('The opening paragraph fills it out', (x) => x.lead.length >= LEAD_ENOUGH, null, say((x) => ({ level: x.top ? 'soon' : 'later', group: 'desc-thin' }))),
  ),
  ask(
    'The opening paragraph works as a snippet',
    (x) => x.lead.length >= LEAD_ENOUGH,
    ask(
      MOST_READ,
      (x) => x.top,
      say((x) => ({
        level: 'soon',
        id: `desc-top:${x.rel}`,
        title: `Give “${x.title}” a description`,
        detail: `It’s one of the most-read pages, and Google shows its first paragraph under the title instead: ${quote(x.lead)}`,
      })),
      say(() => ({ level: 'later', group: 'desc-none' })),
    ),
    say((x) => ({ level: x.views ? 'soon' : 'later', group: 'desc-generic' })),
  ),
);

export const TITLE = ask(`The title fits in a search result (${TITLE_FITS} characters)`, (x) => x.searchTitle.length <= TITLE_FITS, null, say(() => ({ level: 'later', group: 'title-long' })));

/** A toolbox page with problems the checks found, weighed by readers. */
export const FIX_FIRST = ask(
  'Has something broken (a dead link or a missing file)',
  (x) => x.broken > 0,
  say((x) => ({
    level: 'now',
    id: `broken:${x.rel}`,
    title: `Repair ${x.broken === 1 ? 'a broken link or file' : `${x.broken} broken links or files`} on “${x.title}”`,
    detail: x.views ? `Readers hit it: the page was read ${times(x.views)}.` : 'Readers who click it land nowhere.',
  })),
  ask(
    'Other things to tidy',
    (x) => x.other.length > 0,
    ask(
      MOST_READ,
      (x) => x.top,
      say((x) => ({
        level: 'soon',
        id: `tidy:${x.rel}`,
        title: `Tidy “${x.title}”, a much-read page`,
        detail: x.other.join(' · '),
      })),
    ),
  ),
);

/** One of the site's own pages (Search & sharing). */
export const SITE_PAGE = ask(
  'Has a description',
  (x) => x.description,
  ask(
    'It fits in a search result (158 characters)',
    (x) => x.description.length <= DESCRIPTION_FITS,
    ask('It says enough (70+ characters)', (x) => x.description.length >= 70, null, say(() => ({ level: 'later', group: 'site-desc-short' }))),
    say(() => ({ level: 'later', group: 'site-desc-long' })),
  ),
  say(() => ({ level: 'now', group: 'site-desc-none' })),
);

/** An address people reached that the site doesn't answer. */
export const DEAD_END = ask(
  'Reached more than once',
  (x) => x.views >= 2,
  ask('Looks like an address of this site, not a robot probing', (x) => x.plausible, say((x) => ({ level: x.views >= 5 ? 'now' : 'soon', group: 'dead-ends' }))),
);

/** Are visits still coming in, at the usual rate? */
export const PULSE = ask(
  'Counting for three weeks or more',
  (x) => x.counting >= 21,
  ask(
    'Usually two visits a day or more',
    (x) => x.usual >= 2,
    ask(
      'Visits in the last three days',
      (x) => x.last3 > 0,
      ask(
        'This week at least half the usual',
        (x) => x.ratio >= 0.5,
        ask(
          'This week more than double the usual',
          (x) => x.ratio > 2,
          say((x) => ({
            level: 'good',
            id: 'pulse-up',
            title: `Visits ${x.ratio >= 3 ? `are up ${Math.round(x.ratio)}×` : 'more than doubled'} this week`,
            detail: x.lead ? `Most new visits came from ${x.lead}.` : `${x.week} visits against a usual ${Math.round(x.usual * 7)}.`,
            target: { kind: 'visitors' },
          })),
        ),
        say((x) => ({
          level: 'soon',
          id: 'pulse-down',
          title: `Visits fell ${Math.round((1 - x.ratio) * 100)}% this week`,
          boost: 50, // a site in trouble outranks tidying
          detail: `${x.week} visits against a usual ${Math.round(x.usual * 7)}. If nothing changed on purpose, check that the site and its links work.`,
          target: { kind: 'visitors' },
        })),
      ),
      say((x) => ({
        level: 'now',
        id: 'pulse-stopped',
        title: 'No visits counted for three days',
        detail: `Usually about ${Math.round(x.usual)} a day. Open the site to check it’s up; if it is, the counter has stopped.`,
        target: { kind: 'live' },
      })),
    ),
  ),
);

/** A new site that started sending visitors this week. */
export const NEW_SOURCE = ask('Sent three visits or more this week', (x) => x.week >= 3, ask('Never before in six weeks', (x) => x.before === 0, say(() => ({ level: 'good', group: 'new-sources' }))));

/** A paper's record, as Google Scholar and the site read it. */
export const PAPER = {
  pdf: ask('The full text (PDF) is on the site', (x) => x.pdf, null, ask('Its licence allows sharing it (CC)', (x) => /^CC/i.test(x.licence || ''), say(() => ({ level: 'soon', group: 'paper-pdf' })))),
  abstract: ask('Has its abstract', (x) => (x.abstract || '').length >= 200, null, say(() => ({ level: 'soon', group: 'paper-abstract' }))),
  keywords: ask('Has keywords', (x) => x.keywords?.length > 0, null, say(() => ({ level: 'later', group: 'paper-keywords' }))),
  doi: ask('Its DOI is recorded', (x) => x.doi, null, say(() => ({ level: 'soon', group: 'paper-doi' }))),
  licence: ask('Its licence is recorded', (x) => x.licence, null, say(() => ({ level: 'later', group: 'paper-licence' }))),
  final: ask(
    'Has a publication date',
    (x) => x.published,
    ask('Volume and pages are recorded', (x) => x.volume && x.pages, null, ask('Published three months ago or more', (x) => x.months >= 3, say(() => ({ level: 'soon', group: 'paper-final' })))),
    ask('Accepted two months ago or more', (x) => x.acceptedMonths >= 2, say(() => ({ level: 'soon', group: 'paper-inpress' }))),
  ),
};

/** A file in Files & media. */
export const FILE = ask(
  'Used on a page',
  (x) => x.usedBy.length > 0,
  ask(
    'An image',
    (x) => IMAGE.test(x.name),
    ask('Heavier than 1 MB', (x) => x.size > 1e6, say((x) => ({ level: x.size > 2e6 || x.top ? 'soon' : 'later', group: 'heavy-images' }))),
    ask('A video heavier than 20 MB', (x) => VIDEO.test(x.name) && x.size > 2e7, say(() => ({ level: 'later', group: 'heavy-videos' }))),
  ),
);

/** Work on this device and in review. */
export const DRAFT = ask('Edited two days ago or more', (x) => x.days >= 2, say((x) => ({ level: x.days >= 7 ? 'soon' : 'later', group: 'old-drafts' })));
export const CHANGE_REQUEST = ask(
  'Open',
  (x) => x.status === 'open',
  ask('Waiting a week or more', (x) => x.days >= 7, say((x) => ({ level: 'soon', id: `cr:${x.id}`, title: `“${x.title}” has waited ${x.days} days for review`, detail: 'Merge it, ask for changes, or close it.', target: { kind: 'changes', id: x.id } }))),
);

// ---------------------------------------------------------------------------
// Groups: many subjects, one finding
// ---------------------------------------------------------------------------

const toolboxTarget = (x) => ({ kind: 'page', rel: x.rel });
const GROUPS = {
  'desc-none': {
    title: (k) => `${n(k, 'page')} without a description of ${k === 1 ? 'its' : 'their'} own`,
    detail: 'Google shows the page’s first paragraph under its title instead. That works, but a description written for the purpose tells searchers better why to click.',
  },
  'desc-generic': {
    title: (k) => `${n(k, 'page')} that Google can only describe with a stock sentence`,
    detail: 'They have no description, and their first paragraph is too short to stand in for one. Add a description under the page title.',
  },
  'desc-thin': {
    title: (k) => `${n(k, 'page')} with a one-line description and little else`,
    detail: 'A short label works as a subtitle. But with only a short first paragraph behind it, Google has almost nothing to show under the title.',
  },
  'desc-long': { title: (k) => `${n(k, 'description')} longer than Google shows`, detail: 'Google shows about 158 characters and cuts the rest, so put what matters first.' },
  'title-long': { title: (k) => `${n(k, 'title')} too long for Google`, detail: `Google adds “| ${TOOLBOX_NAME}” and shows about ${TITLE_FITS} characters, so the end of these is cut off. A shorter title, or the key words first, fixes it.` },
  'site-desc-none': { title: (k) => `${n(k, 'site page')} without a description`, detail: 'Search results and shared links will show whatever text they find first.', target: { kind: 'site', which: 'seo' } },
  'site-desc-long': { title: (k) => `${n(k, 'site page description')} too long for search results`, detail: 'Google cuts after about 158 characters.', target: { kind: 'site', which: 'seo' } },
  'site-desc-short': { title: (k) => `${n(k, 'site page description')} under 70 characters`, detail: 'There’s room to say more about the page.', target: { kind: 'site', which: 'seo' } },
  'dead-ends': {
    title: (k, xs) => `${n(xs.reduce((a, x) => a + x.views, 0), 'visit')} reached ${k === 1 ? 'an address that doesn’t exist' : `${k} addresses that don’t exist`}`,
    detail: 'Something out there links to them: an old bookmark, a post, a printed QR code. Visitors who follow it get “page not found”. Your developer can send each address on to the right page; copy the list for them.',
    copy: (xs) => xs.map((x) => `${x.label}${x.guess ? ` → ${x.guess}` : ''}   (${times(x.views)})`).join('\n'),
    target: null,
  },
  'new-sources': { title: (k, xs) => `${k === 1 ? xs[0].host : `${k} sites`} started sending visitors`, detail: 'New this week; none in the six weeks before.', target: { kind: 'visitors' } },
  'paper-pdf': { title: (k) => `${n(k, 'paper')} without the PDF on the site`, detail: 'The licence allows it, and Google Scholar indexes papers with full text far better.', target: { kind: 'site', which: 'publications' } },
  'paper-abstract': { title: (k) => `${n(k, 'paper')} without an abstract`, detail: 'Search engines and Scholar read it; “Fill from DOI” may find it.', target: { kind: 'site', which: 'publications' } },
  'paper-keywords': { title: (k) => `${n(k, 'paper')} without keywords`, detail: 'Keywords feed the paper page and its search tags.', target: { kind: 'site', which: 'publications' } },
  'paper-doi': { title: (k) => `${n(k, 'paper')} without a DOI`, detail: 'It is how readers and Google Scholar find the publisher’s own copy. It stands on the paper’s first page.', target: { kind: 'site', which: 'publications' } },
  'paper-licence': { title: (k) => `${n(k, 'paper')} without a licence recorded`, detail: 'Readers can’t tell whether they may share it.', target: { kind: 'site', which: 'publications' } },
  'paper-final': { title: (k) => `${n(k, 'paper')} missing volume or pages`, detail: 'Published a while ago; “Fill from DOI” can complete the citation.', target: { kind: 'site', which: 'publications' } },
  'paper-inpress': { title: (k) => `${n(k, 'paper')} still in press`, detail: 'Accepted months ago; check whether it has been published and fill in the date.', target: { kind: 'site', which: 'publications' } },
  'heavy-images': {
    title: (k) => `${n(k, 'image')} heavier than 1 MB on the toolbox`,
    detail: 'Slow on a phone. Export at about 1600 pixels wide as JPEG or WebP, then replace it in Files & media.',
    target: { kind: 'media' },
  },
  'heavy-videos': { title: (k) => `${n(k, 'video')} over 20 MB in the toolbox`, detail: 'Each visitor downloads it from the site. Vimeo streams it at the right size instead.', target: { kind: 'media' } },
  'duplicate-files': { title: (k) => `${n(k, 'file')} stored twice`, detail: 'Identical copies under different names. Point the pages at one and delete the other.', target: { kind: 'media' } },
  'old-drafts': { title: (k) => `${n(k, 'edit')} not saved for days`, detail: 'They live only in this browser until saved.', target: { kind: 'changes' } },
};

// ---------------------------------------------------------------------------
// Running the watch
// ---------------------------------------------------------------------------

export function runWatch(facts) {
  const now = facts.now ?? Date.now();
  const r = readership(facts);
  const days = facts.traffic?.wide?.days?.length || 42;
  const leaves = []; // { advice, path, subject: { label, note, target, views } }
  const run = (tree, x, subject) => {
    const d = decide(tree, x);
    if (d) leaves.push({ ...d, subject });
  };

  // Toolbox pages: snippet, title, things to fix.
  for (const p of facts.pages || []) {
    if (!p.slug) continue; // the toolbox's front page is a site page (/toolbox)
    const x = { ...pageSubject(p, r), days };
    const meta = toolboxRouteMeta(p.slug, { title: p.title, description: p.description }, p.lead);
    x.searchTitle = meta.title;
    x.snippet = meta.description;
    // `facts`: the raw values, for the prompt an AI can be handed (lib/watchPrompt.js).
    const raw = { page: p.title, file: p.rel, address: pagePath(p), description: x.description || null, searchTitle: x.searchTitle, searchSnippet: x.snippet };
    const subject = { label: p.title, views: x.views, target: toolboxTarget(x), facts: raw };
    run(SNIPPET, x, { ...subject, note: x.description ? quote(x.description, 50) : null });
    run(TITLE, x, { ...subject, note: `${x.searchTitle.length} characters` });
    const iss = facts.issues?.[p.rel];
    if (iss) run(FIX_FIRST, { ...x, broken: iss.broken || 0, other: iss.other || [] }, { ...subject, facts: { ...raw, problems: iss.problems || [] } });
  }

  // The same snippet on several pages.
  const bySnippet = new Map();
  for (const p of facts.pages || []) {
    if (!p.slug) continue;
    const s = toolboxRouteMeta(p.slug, { title: p.title, description: p.description }, p.lead).description;
    bySnippet.set(s, [...(bySnippet.get(s) || []), p]);
  }
  for (const [s, ps] of bySnippet) {
    if (ps.length < 2) continue;
    leaves.push({
      advice: {
        level: 'soon',
        id: `same-snippet:${ps.map((p) => p.rel).sort().join('|')}`,
        title: `${ps.length} pages show the same text in Google`,
        detail: `Under each title Google would show ${quote(s)}. Pages that look alike may be shown as one. Give each its own description.`,
        items: ps.map((p) => ({ label: p.title, target: toolboxTarget(p), facts: { page: p.title, file: p.rel, description: p.description || null, searchSnippet: s } })),
      },
      path: [{ q: 'Search results show the same text for several pages', yes: true }],
    });
  }

  // The site's own pages.
  for (const sp of facts.sitePages || []) {
    const x = { ...sp, description: String(sp.description || '').trim() };
    const raw = { route: sp.path, title: sp.title || null, description: x.description || null };
    run(SITE_PAGE, x, { label: sp.label || sp.path, note: sp.path, target: { kind: 'site', which: 'seo' }, facts: raw });
    if (sp.title && sp.title.length > TITLE_FITS) {
      leaves.push({
        advice: { level: 'later', group: 'site-title-long' },
        path: [{ q: `The title fits in a search result (${TITLE_FITS} characters)`, yes: false }],
        subject: { label: sp.label || sp.path, note: `${sp.title.length} characters`, target: { kind: 'site', which: 'seo' }, facts: raw },
      });
    }
  }

  // Visitors.
  if (facts.traffic) {
    const known = facts.known || new Set();
    for (const [path, views] of Object.entries(facts.traffic.wide?.pages || {})) {
      if (path === '…' || known.has(path)) continue;
      const x = { path, views, plausible: plausible(path), guess: nearest(path, known) };
      run(DEAD_END, x, { label: path, views, guess: x.guess, verb: 'reached', note: x.guess ? `probably meant ${x.guess}` : null, target: null, facts: { address: path, visits: views, probablyMeant: x.guess || null } });
    }
    const pulse = pulseOf(facts.traffic, now);
    if (pulse) run(PULSE, pulse, null);
    const before = { ...(facts.traffic.wide?.sources || {}) };
    for (const [host, k] of Object.entries(facts.traffic.week?.sources || {})) before[host] = (before[host] || 0) - k;
    for (const [host, k] of Object.entries(facts.traffic.week?.sources || {})) {
      if (!host || host === '…') continue;
      run(NEW_SOURCE, { host, week: k, before: before[host] || 0 }, { label: host, note: `${n(k, 'visit')}`, host, target: { kind: 'visitors' } });
    }
  }

  // Papers.
  for (const p of facts.papers || []) {
    const x = {
      ...p,
      months: p.published ? (now - Date.parse(p.published)) / (30.4 * DAY) : 0,
      acceptedMonths: p.accepted ? (now - Date.parse(p.accepted)) / (30.4 * DAY) : 0,
    };
    const raw = { paper: p.id, title: p.title, doi: p.doi || null, licence: p.licence || null, published: p.published || null };
    const subject = { label: shortTitle(p.title), target: { kind: 'site', which: 'publications' }, facts: raw };
    for (const tree of Object.values(PAPER)) run(tree, x, subject);
  }

  // Files.
  const pageViews = (rel) => {
    const p = (facts.pages || []).find((q) => q.rel === rel);
    return p ? r.views.get(pagePath(p)) || 0 : 0;
  };
  const bySha = new Map();
  for (const f of facts.files || []) {
    const used = (f.usedBy || []).map((rel) => ({ rel, views: pageViews(rel), top: (r.rank.get(rel) ?? Infinity) <= TOP }));
    const x = { ...f, usedBy: f.usedBy || [], top: used.some((u) => u.top) };
    const on = used.sort((a, b) => b.views - a.views)[0];
    const title = on && (facts.pages || []).find((q) => q.rel === on.rel)?.title;
    const raw = { file: f.name, bytes: f.size, usedOn: x.usedBy };
    run(FILE, x, { facts: raw, label: f.name, note: `${mb(f.size)}${title ? ` · on “${title}”` : ''}${IMAGE.test(f.name) ? ` · ~${Math.max(1, Math.round((f.size * 8) / 4e6))} s on a phone` : ''}`, views: on?.views || 0, target: { kind: 'media', file: f.name } });
    if (f.sha) bySha.set(f.sha, [...(bySha.get(f.sha) || []), f]);
  }
  for (const copies of bySha.values()) {
    if (copies.length < 2) continue;
    for (const f of copies.slice(1)) {
      leaves.push({
        advice: { level: 'later', group: 'duplicate-files' },
        path: [{ q: 'The same file is in the library under another name', yes: true }],
        subject: { label: f.name, note: `same as ${copies[0].name}`, target: { kind: 'media', file: f.name }, facts: { file: f.name, sameAs: copies[0].name, usedOn: f.usedBy || [], originalUsedOn: copies[0].usedBy || [] } },
      });
    }
  }

  // Work.
  for (const d of facts.work?.drafts || []) {
    if (!d.updatedAt) continue;
    run(DRAFT, { days: ago(d.updatedAt, now) }, { label: d.label || d.path, note: `${ago(d.updatedAt, now)} days`, target: d.target || null });
  }
  for (const cr of facts.work?.crs || []) run(CHANGE_REQUEST, { ...cr, days: ago(Date.parse(cr.createdAt), now) }, null);

  return assemble(leaves);
}

const SITE_GROUPS = { 'site-title-long': { title: (k) => `${n(k, 'site page title')} too long for search results`, detail: `Google cuts titles after about ${TITLE_FITS} characters.`, target: { kind: 'site', which: 'seo' } } };

/** Leaves → findings: groups folded, everything ranked. */
function assemble(leaves) {
  const findings = [];
  const groups = new Map();
  for (const l of leaves) {
    const a = l.advice;
    if (a.group) {
      const g = groups.get(a.group) || { level: 'good', subjects: [], path: l.path };
      g.level = higher(g.level, a.level);
      g.subjects.push(l.subject);
      groups.set(a.group, g);
    } else {
      const { boost = 0, ...rest } = a;
      findings.push({ ...rest, target: a.target === undefined ? l.subject?.target || null : a.target, facts: l.subject?.facts ? { ...l.subject.facts, ...(l.subject.views ? { views: l.subject.views } : {}) } : null, path: l.path, weight: LEVEL_WEIGHT[a.level] + boost + Math.min(99, l.subject?.views || 0) });
    }
  }
  for (const [id, g] of groups) {
    const spec = GROUPS[id] || SITE_GROUPS[id];
    const subjects = g.subjects.filter(Boolean).sort((a, b) => (b.views || 0) - (a.views || 0) || String(a.label).localeCompare(String(b.label)));
    const k = subjects.length;
    const reads = subjects.reduce((s, x) => s + (x.views || 0), 0);
    findings.push({
      id,
      level: g.level,
      title: spec.title(k, subjects),
      detail: spec.detail,
      items: subjects.map(({ label, note, target, views, facts, verb = 'read' }) => ({ label, note: [views ? `${verb} ${times(views)}` : null, note].filter(Boolean).join(' · ') || null, target, facts: facts ? { ...facts, ...(views ? { views } : {}) } : null })),
      target: spec.target === undefined ? subjects[0]?.target || null : spec.target,
      copy: spec.copy ? spec.copy(subjects) : null,
      path: g.path,
      weight: LEVEL_WEIGHT[g.level] + Math.min(99, reads),
      count: k,
    });
  }
  return findings.sort((a, b) => b.weight - a.weight || String(a.title).localeCompare(String(b.title)));
}

/** What changed about a finding that makes it worth showing as new again. */
export const signature = (f) => `${f.level}:${f.count ?? 1}`;

// ---------------------------------------------------------------------------
// Visitors: the pulse, dead ends
// ---------------------------------------------------------------------------

/**
 * Where counting began among a report's days (oldest first): the first day
 * the server marks measured — a quiet day after it is a real zero — or, from
 * a server that doesn't say, the first day with anything counted. -1: none.
 */
export function countingFrom(days = []) {
  if (days.some((d) => typeof d.measured === 'boolean')) return days.findIndex((d) => d.measured);
  return days.findIndex((d) => d.visits > 0 || d.views > 0);
}

/** Rates from the wide report's days (oldest first). */
export function pulseOf(traffic, now = Date.now()) {
  const days = traffic?.wide?.days;
  if (!days?.length) return null;
  const first = countingFrom(days);
  if (first < 0) return null;
  const counting = days.length - first;
  const v = days.map((d) => d.visits);
  const week = v.slice(-7).reduce((a, b) => a + b, 0);
  const baseDays = v.slice(Math.max(first, v.length - 35), -7);
  const usual = baseDays.length ? baseDays.reduce((a, b) => a + b, 0) / baseDays.length : 0;
  const last3 = v.slice(-3).reduce((a, b) => a + b, 0);
  // Who sent this week's extra visitors, if one site stands out.
  let lead = null;
  const wk = traffic.week?.sources || {};
  const wide = traffic.wide?.sources || {};
  let best = 0;
  for (const [host, k] of Object.entries(wk)) {
    const extra = k - ((wide[host] || 0) - k) / 5; // vs its usual week over the five before
    if (host && host !== '…' && extra > best) {
      best = extra;
      lead = host;
    }
  }
  return { counting, week, usual, last3, ratio: usual ? week / (usual * 7) : 0, lead: best >= 3 ? lead : null, now };
}

/** Robots probe for other software; people follow links to pages. */
export function plausible(path) {
  if (/\.(php|asp|aspx|jsp|cgi|env|ini|sql|bak|xml|txt)$/i.test(path)) return false;
  if (/(^|\/)(wp-|wordpress|admin|xmlrpc|\.git|cgi-bin|phpmyadmin|vendor|\.well-known)/i.test(path)) return false;
  return path.length <= 160;
}

const words = (p) => new Set(String(p).toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2));
/** The known address sharing the most words with `path`, if it shares enough. */
export function nearest(path, known) {
  const a = words(path);
  if (!a.size) return null;
  let best = null;
  let score = 0;
  for (const k of known) {
    const b = words(k);
    let common = 0;
    for (const w of a) if (b.has(w)) common++;
    const s = common / (a.size + b.size - common);
    if (s > score) {
      score = s;
      best = k;
    }
  }
  return score >= 0.34 ? best : null;
}

const shortTitle = (t) => {
  const s = String(t || '').split(/[:;.?]\s/)[0];
  return s.length > 64 ? `${s.slice(0, 63).replace(/\s+\S*$/, '')}…` : s;
};

