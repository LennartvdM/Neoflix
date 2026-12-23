/**
 * watchRun.js — gathers the facts the watch reasons over (lib/watch.js)
 * from her working copy, and runs it. Loaded on demand by state/watch.js.
 *
 * Everything is read the way the rest of the Studio reads it, unsaved
 * edits included, so the watch is about the site as she is making it:
 * the toolbox pages through Site health's own reading of them (the site's
 * compiler), the site's titles and descriptions and the papers' records
 * through jsfields, the files from the library listing, unsaved edits and
 * change requests from the workspace.
 */
import { ws, listFiles, readMany, readText } from '../state/workspace.js';
import { ensurePagesIndex } from '../state/pages.js';
import { checkSite, closedNow } from '../views/Health.jsx';
import { STUDIO, docRel, isDocPath } from '../config.js';
import { describePath } from './describePath.js';
import { getField } from '../../core/jsfields.js';
import { runWatch, signature, countingFrom } from './watch.js';
import { isOwnPage, pathOf } from '../../../pages/toolbox/address.js';
import { MOVED_PAGES } from '../../../pages/toolbox/movedPages.js';
import legacySlugMap from '../../../pages/toolbox/legacySlugMap.js';
import { SITE_NAME } from '../../../site.config.js';
import { SITE_PAGES } from '../../../site.pages.js';

// The same files describePath.js names (rule 13 in CLAUDE.md).
const ROUTES_FILE = 'website/shared/routeMeta.js';
const RECORDS_FILE = 'website/pages/publications/records.js';
const label = (address) => (address === '/toolbox' ? 'Toolbox (front page)' : SITE_PAGES.find((p) => p.live === address)?.name || address);

// Checks the watch reasons about itself, or that aren't about one page.
const OWN = new Set(['descriptions', 'broken-links', 'missing-files', 'unused-files', 'toc', 'duplicate-titles']);

const field = (text, path) => {
  try {
    return text == null ? undefined : getField(text, path);
  } catch {
    return undefined; // mid-edit, or reshaped: say nothing rather than something wrong
  }
};

/** → { findings, scope }: what needs her, and what was read to decide it. */
export async function gatherAndRun({ traffic = null, now = Date.now() } = {}) {
  const index = await ensurePagesIndex();
  const paths = Object.keys(index).sort();
  const [texts, routesText, recordsText] = await Promise.all([readMany(paths), readText(ROUTES_FILE).catch(() => null), readText(RECORDS_FILE).catch(() => null)]);

  // The toolbox, read by Site health's checks.
  const prefix = `${STUDIO.assetsDir}/`;
  const library = listFiles().filter((f) => f.path.startsWith(prefix));
  const closed = closedNow(await readText('website/site.parts.js').catch(() => null));
  const res = checkSite({ pages: paths.filter((p) => texts[p] != null).map((p) => [docRel(p), texts[p]]), assetNames: library.map((f) => f.path.slice(prefix.length)), closed });
  const issues = {};
  const counts = {};
  for (const g of res.groups) {
    for (const it of g.items) {
      if (!it.rel) continue;
      const e = (issues[it.rel] ||= { broken: 0, other: [], problems: [] });
      if (g.id === 'broken-links' || g.id === 'missing-files') {
        e.broken++;
        e.problems.push({ link: it.quote || null, problem: it.detail || null }); // for the prompt (lib/watchPrompt.js)
      }
      else if (!OWN.has(g.id) && g.severity !== 'suggestion') (counts[it.rel] ||= {})[g.title] = (counts[it.rel]?.[g.title] || 0) + 1;
    }
  }
  for (const [rel, by] of Object.entries(counts)) issues[rel].other = Object.entries(by).map(([t, k]) => (k > 1 ? `${t} (${k})` : t));

  const usedBy = new Map();
  for (const r of res.reports) for (const a of r.usedAssets || []) usedBy.set(a, [...(usedBy.get(a) || []), r.rel]);
  const files = library.map((f) => {
    const name = f.path.slice(prefix.length);
    return { name, size: f.size || 0, sha: f.sha || null, usedBy: usedBy.get(name) || [] };
  });

  // The site's own pages, as Search & sharing has them.
  const routeMeta = field(routesText, 'ROUTE_META') || {};
  const sitePages = Object.entries(routeMeta)
    .filter(([path, m]) => !closed.has(path) && (!m?.canonicalPath || m.canonicalPath === path)) // /contact is /neoflix's page
    .map(([path, m]) => ({ path, label: label(path), title: String(m?.title || '').split('${SITE_NAME}').join(SITE_NAME), description: m?.description || '' }));

  // The papers, while there is a page for them.
  const records = field(recordsText, 'publicationRecords') || {};
  const slugs = field(recordsText, 'publicationSlugs') || {};
  const papers = Object.entries(closed.has('/publications') ? {} : records).map(([id, r]) => ({ id, path: slugs[id] ? `/publications/${slugs[id]}` : null, ...r }));

  // Every address the site answers, to tell a dead end from a page.
  const known = new Set([...Object.keys(routeMeta), '/toolbox', '/404']);
  for (const r of res.reports) known.add(pathOf(r.slug));
  for (const p of papers) if (p.path) known.add(p.path);
  for (const old of Object.keys(MOVED_PAGES)) known.add(pathOf(old).toLowerCase());
  for (const old of Object.keys(legacySlugMap)) known.add(`/toolbox/${old}`.toLowerCase());

  // Work in hand.
  const st = ws.get();
  const drafts = Object.values(st.drafts).map((d) => {
    const named = describePath(d.path, index);
    return { path: d.path, label: named.label, updatedAt: d.updatedAt, target: isDocPath(d.path) ? { kind: 'page', rel: docRel(d.path) } : null };
  });

  const findings = runWatch({
    now,
    pages: res.reports,
    issues,
    sitePages,
    papers,
    files,
    traffic,
    known,
    work: { drafts, crs: st.crs || [] },
  });
  // What the watch read, so the panel can say so.
  const days = traffic?.wide?.days || [];
  const first = countingFrom(days);
  const ownPages = res.reports.filter((r) => isOwnPage(r.slug)).length;
  const scope = {
    pages: res.reports.length - ownPages,
    sitePages: sitePages.length + ownPages,
    papers: papers.length,
    files: files.length,
    // null: no visitor numbers here at all; otherwise how many days were counted, and how many visits.
    visitors: traffic ? { days: first < 0 ? 0 : days.length - first, visits: traffic.wide?.visits || 0 } : null,
  };
  return { findings: findings.map((f) => ({ ...f, sig: signature(f) })), scope };
}
