/**
 * Visitors.jsx — how many people visit the site, counted without cookies.
 *
 * Reads the day totals that the site's beacon (website/lib/visits.js) adds
 * up on the server (server/visits.js), through the gate's
 * /studio-api/visits — for editors only. Nothing here identifies anyone:
 * the server only ever kept counts.
 *
 * A period is the last so many days, or a calendar year. What is on the page
 * can be saved as a spreadsheet (lib/visitorSheet.js).
 *
 * The top half is the numbers that answer "is anyone reading it?" (visits,
 * pages viewed, papers downloaded) and one chart of visits per day; the
 * days before counting began are drawn as "not measured", never as zero
 * (server/visits.js marks each day `measured`); the
 * bottom half is plain ranked lists. Names are made readable here: a path
 * becomes the page's title, a PDF's file name its paper, a country code
 * its name, a search engine's host its name.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw, AlertTriangle, BarChart3, Download, ShieldCheck, Table2 } from 'lucide-react';
import { getBackend, useWs } from '../state/workspace.js';
import { useSummary, flatten } from '../state/tree.js';
import { Button, IconButton, Segmented, Spinner, timeAgo, toast, useTick } from '../components/ui.jsx';
import TopBar from '../components/TopBar.jsx';
import { ROUTE_META } from '../../../shared/routeMeta.js';
import { SITE_NAME } from '../../../site.config.js';
import { publicationRecords, publicationSlugs } from '../../../pages/publications/records.js';
import { pathOf } from '../../../pages/toolbox/address.js';
import { pageSlugFromRelPath } from '../../../scripts/lib/compile-docs.mjs';
import { STUDIO } from '../config.js';
import { isStaleChunk } from '../lib/staleChunk.js';
import '../styles/visitors.css';

const RANGES = [
  { value: 7, label: '7 days' },
  { value: 30, label: '30 days' },
  { value: 90, label: '90 days' },
  { value: 365, label: 'A year' },
];
const OTHER = '…'; // server/visits.js: names past a day's limit

// ===========================================================================
// Names
// ===========================================================================

const TAIL = ` | ${SITE_NAME}`;
const stripSite = (t) => (t.endsWith(TAIL) ? t.slice(0, -TAIL.length) : t);
const FIXED_PAGES = {
  ...Object.fromEntries(Object.entries(ROUTE_META).map(([path, m]) => [path, stripSite(m.title || path)])),
  '/': 'Homepage',
  '/404': 'Page not found',
};

function usePageNames() {
  const tree = useSummary();
  return useMemo(() => {
    const names = new Map(Object.entries(FIXED_PAGES));
    for (const [id, slug] of Object.entries(publicationSlugs)) {
      const r = publicationRecords[id];
      if (r?.title) names.set(`/publications/${slug}`, r.title);
    }
    if (tree) {
      for (const e of flatten(tree)) {
        if (!e.node.path) continue;
        const slug = pageSlugFromRelPath(e.node.path);
        const path = pathOf(slug);
        if (!names.has(path)) names.set(path, e.node.title);
      }
    }
    return names;
  }, [tree]);
}

function pageLabel(path, names) {
  if (path === OTHER) return { name: 'Other pages', detail: null };
  const name = names.get(path);
  if (name) return { name, detail: path };
  return { name: path, detail: null };
}

const PAPER_BY_FILE = Object.fromEntries(
  Object.values(publicationRecords)
    .filter((r) => r?.pdf)
    .map((r) => [r.pdf.split('/').pop(), r.title])
);

// Well-known places a visit comes from, by host.
const SOURCES = [
  [/^(scholar\.google)\./, 'Google Scholar'],
  [/^(google|googleapis|news\.google)\.|\.google\./, 'Google'],
  [/^bing\.com$/, 'Bing'],
  [/^duckduckgo\.com$/, 'DuckDuckGo'],
  [/^(search\.)?yahoo\.com$|\.yahoo\.com$/, 'Yahoo'],
  [/^ecosia\.org$/, 'Ecosia'],
  [/^(lnkd\.in|linkedin\.com|.*\.linkedin\.com)$/, 'LinkedIn'],
  [/^(t\.co|x\.com|twitter\.com)$/, 'X (Twitter)'],
  [/^([lm]\.)?facebook\.com$/, 'Facebook'],
  [/^(l\.)?instagram\.com$/, 'Instagram'],
  [/^bsky\.app$/, 'Bluesky'],
  [/^(pubmed\.)?ncbi\.nlm\.nih\.gov$|^pmc\.ncbi\.nlm\.nih\.gov$/, 'PubMed'],
  [/^chatgpt\.com$|^chat\.openai\.com$/, 'ChatGPT'],
  [/^perplexity\.ai$/, 'Perplexity'],
  [/^(teams\.microsoft\.com|outlook\.(live|office|office365)\.com)$/, 'Microsoft Teams / Outlook'],
  [/^mail\.google\.com$/, 'Gmail'],
];
function sourceName(host) {
  if (host === '') return 'Direct, a bookmark, or not said';
  if (host === OTHER) return 'Other sites';
  for (const [re, name] of SOURCES) if (re.test(host)) return name;
  return host;
}

let regionNames = null;
function countryName(code) {
  if (code === OTHER) return 'Other countries';
  try {
    regionNames ??= new Intl.DisplayNames(['en'], { type: 'region' });
    return regionNames.of(code) || code;
  } catch {
    return code;
  }
}

const DEVICE_NAMES = { laptop: 'Laptop or desktop', tablet: 'Tablet', phone: 'Phone' };

// ===========================================================================
// Shaping the report
// ===========================================================================

/** {name: n} → [{key, label, detail, n}] largest first, rows that read the same merged. */
function rank(table, label) {
  const rows = new Map();
  for (const [key, n] of Object.entries(table || {})) {
    const l = label(key);
    const { name, detail = null } = typeof l === 'string' ? { name: l } : l;
    const row = rows.get(name) || { key, name, detail, n: 0 };
    row.n += n;
    rows.set(name, row);
  }
  return [...rows.values()].sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));
}

const fmt = (n) => new Intl.NumberFormat('en-GB').format(n);
const parseDay = (d) => new Date(`${d}T12:00:00Z`);
const dayLabel = (d, opts = { day: 'numeric', month: 'short' }) => new Intl.DateTimeFormat('en-GB', { ...opts, timeZone: 'UTC' }).format(parseDay(d));

/** Was this day counted? (A report from before the server said so: yes.) */
const measuredDay = (d) => d.measured !== false;

/** A year of days is drawn as weeks (Monday to Sunday) so the bars stay readable. */
function buckets({ days, months }) {
  if (months)
    return months.map((m) => {
      const name = dayLabel(`${m.month}-01`, { month: 'long', year: 'numeric' });
      return { ...m, date: `${m.month}-01`, measured: m.measured > 0, label: m.measured && m.measured < m.of ? `${name} (${m.measured} of its ${m.of} days measured)` : name, short: dayLabel(`${m.month}-01`, { month: 'short' }) };
    });
  if (days.length <= 120) return days.map((d) => ({ ...d, measured: measuredDay(d), label: dayLabel(d.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }), short: dayLabel(d.date) }));
  const weeks = [];
  for (const d of days) {
    const monday = (parseDay(d.date).getUTCDay() + 6) % 7 === 0;
    if (!weeks.length || monday) weeks.push({ date: d.date, views: 0, visits: 0, n: 0, m: 0 });
    const w = weeks[weeks.length - 1];
    w.views += d.views;
    w.visits += d.visits;
    w.n += 1;
    if (measuredDay(d)) w.m += 1;
  }
  // The first and last weeks are usually cut short by the period, and the
  // week counting began only partly measured; say so.
  return weeks.map(({ n, m, ...w }) => {
    const part = m && m < n ? ` (${m} of its ${n} days measured)` : n < 7 ? ` (${n} ${n === 1 ? 'day' : 'days'} of it)` : '';
    return { ...w, measured: m > 0, label: `Week of ${dayLabel(w.date, { day: 'numeric', month: 'short', year: 'numeric' })}${part}`, short: dayLabel(w.date) };
  });
}

/** "since 7 Dec 2026", or null when the whole period was counted. */
function countedFrom(report) {
  const all = report.dayCount ?? (report.days?.length || 0);
  const measured = report.measuredDays ?? all;
  if (measured >= all) return null;
  return { measured, unmeasured: all - measured, since: report.since };
}

// A round top for the axis whose half is a whole number too.
function niceMax(v) {
  if (v <= 4) return 4;
  const p = 10 ** Math.floor(Math.log10(v));
  for (const m of [1.2, 1.6, 2, 2.4, 3, 4, 5, 6, 8, 10]) if (m * p >= v && Number.isInteger((m * p) / 2)) return m * p;
  return 10 * p;
}

// ===========================================================================
// The view
// ===========================================================================

export default function Visitors() {
  useTick(30000);
  const kind = useWs((s) => s.kind);
  const names = usePageNames();
  const [days, setDays] = useState(30); // or a calendar year: 'y2027'
  const year = typeof days === 'string' ? Number(days.slice(1)) : null;
  const [state, setState] = useState({ status: 'loading', report: null, error: null, at: null });
  const [run, setRun] = useState(0);

  useEffect(() => {
    const backend = getBackend();
    if (!backend || typeof backend.visitorNumbers !== 'function') {
      setState({ status: 'unavailable', report: null, error: null, at: null });
      return undefined;
    }
    let live = true;
    setState((s) => ({ ...s, status: s.report ? 'refreshing' : 'loading', error: null }));
    (year ? backend.visitorNumbers(undefined, { year }) : backend.visitorNumbers(days)).then(
      (report) => live && setState({ status: 'ready', report, error: null, at: Date.now() }),
      (e) => live && setState((s) => ({ ...s, status: e?.code === 'not-found' ? 'unavailable' : e?.code === 'auth' ? 'denied' : 'error', error: e?.message || String(e) }))
    );
    return () => {
      live = false;
    };
  }, [days, year, run, kind]);

  const { report } = state;
  const years = []; // since counting began, the newest first
  for (let y = new Date().getFullYear(); report?.since && y >= Number(report.since.slice(0, 4)); y--) years.push(y);
  const busy = state.status === 'loading' || state.status === 'refreshing';

  return (
    <>
      <TopBar title="Visitors" />
      <div className="st-scroll">
        <div className="st-panel-page st-visitors">
          <div className="st-panel-head">
            <div style={{ flex: 1, minWidth: 220 }}>
              <h1>Visitors</h1>
              <p>How many people come to the site, what they read and where they come from. Counted without cookies.</p>
            </div>
            <div className="st-row st-visitors-tools">
              {state.at && (
                <span className="st-small st-muted st-hide-narrow" aria-live="polite">
                  {state.status === 'refreshing' ? 'Updating…' : `Updated ${timeAgo(state.at)}`}
                </span>
              )}
              <Segmented label="Period" value={days} onChange={setDays} options={RANGES} />
              {years.length > 0 && (
                <select className="st-select st-visitors-year" aria-label="A calendar year" value={year || ''} onChange={(e) => setDays(e.target.value ? `y${e.target.value}` : 30)}>
                  <option value="">By year</option>
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              )}
              {report && report.views > 0 && <SaveButton report={report} names={names} />}
              <IconButton icon={RefreshCw} label="Update the numbers" onClick={() => setRun((n) => n + 1)} disabled={busy} />
            </div>
          </div>

          {state.status === 'unavailable' && (
            <Notice icon={BarChart3} title="Visitor numbers are counted on the live site">
              They appear here when the Studio is opened on the site itself, at <strong>{STUDIO.siteHost}/studio</strong>. This copy of the Studio has no
              server to ask.
            </Notice>
          )}
          {state.status === 'denied' && (
            <Notice icon={AlertTriangle} tone="warning" title="These numbers are for the site’s editors">
              {state.error}
            </Notice>
          )}
          {state.status === 'error' && !report && (
            <Notice icon={AlertTriangle} tone="danger" title="The numbers couldn’t be read" action={<Button size="sm" onClick={() => setRun((n) => n + 1)}>Try again</Button>}>
              {state.error}
            </Notice>
          )}
          {state.status === 'loading' && !report && (
            <div className="st-card-panel st-visitors-loading" aria-busy="true">
              <Spinner /> Counting…
            </div>
          )}

          {report && <Report report={report} days={days} names={names} stale={state.status === 'refreshing'} />}

          {state.status !== 'unavailable' && (
            <p className="st-visitors-privacy">
              <ShieldCheck size={15} aria-hidden="true" />
              <span>
                Counted without cookies or anything stored on a visitor’s device, and nothing that could tell who they are: the site only says which page was
                shown, which site linked to it, and whether it was drawn for a laptop, tablet or phone. A visit is the first page someone opens; reloading
                doesn’t count again. Visitors whose browser asks not to be tracked aren’t counted at all, nor are search engines’ robots, so the real numbers
                are a little higher.
              </span>
            </p>
          )}
        </div>
      </div>
    </>
  );
}

function Notice({ icon: Icon, tone, title, children, action }) {
  return (
    <div className="st-card-panel st-visitors-notice" data-tone={tone} role={tone === 'danger' ? 'alert' : undefined}>
      <Icon size={20} aria-hidden="true" />
      <div>
        <strong>{title}</strong>
        <div className="st-small st-muted">{children}</div>
      </div>
      {action}
    </div>
  );
}

const downloaded = (report) => Object.values(report.downloads || {}).reduce((a, b) => a + b, 0);

/** The ranked lists, on the page and in the spreadsheet alike. */
const listsOf = (report, names) => [
  { title: 'Pages people read', unit: 'views', rows: rank(report.pages, (p) => pageLabel(p, names)), total: report.views },
  { title: 'Where visitors came from', unit: 'visits', rows: rank(report.sources, sourceName), total: report.visits },
  { title: 'Devices', unit: 'visits', rows: rank(report.devices, (d) => DEVICE_NAMES[d] || d), total: report.visits, limit: 3 },
  { title: 'Countries', unit: 'visits', rows: rank(report.countries, countryName), total: report.visits },
  { title: 'Papers downloaded', unit: 'downloads', rows: rank(report.downloads, (f) => ({ name: PAPER_BY_FILE[f] || f, detail: PAPER_BY_FILE[f] ? f : null })), empty: 'No paper downloaded yet.' },
  { title: 'Links followed to other sites', unit: 'clicks', rows: rank(report.outbound, (h) => (h === OTHER ? 'Other sites' : h)), empty: 'Nobody followed a link out yet.' },
];

/** What one bar of the chart is. */
const unitOf = (report) => (report.months ? 'month' : report.days.length > 120 ? 'week' : 'day');

function SaveButton({ report, names }) {
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try {
      const { visitorSheet } = await import('../lib/visitorSheet.js');
      const { blob, name } = await visitorSheet({ report, downloads: downloaded(report), lists: listsOf(report, names), bars: buckets(report), unit: unitOf(report), site: STUDIO.siteHost });
      const url = URL.createObjectURL(blob);
      Object.assign(document.createElement('a'), { href: url, download: name }).click();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      toast(`Saved as ${name}`);
    } catch (e) {
      toast(isStaleChunk(e) ? 'The Studio was updated while this tab was open. Reload it, and try again.' : `That didn’t work: ${e?.message || e}`, { tone: 'error' });
    } finally {
      setBusy(false);
    }
  };
  return (
    <Button size="sm" icon={Download} onClick={save} disabled={busy}>
      Save as a spreadsheet
    </Button>
  );
}

function Report({ report, days, names, stale }) {
  const downloads = downloaded(report);
  const lists = listsOf(report, names);
  const perVisit = report.visits ? report.views / report.visits : 0;
  const partial = countedFrom(report);
  const period = partial
    ? partial.since
      ? `since counting began, ${dayLabel(partial.since)}`
      : 'nothing counted yet'
    : report.year
      ? `in ${report.year}`
      : days === 365
      ? 'in the last year'
      : `in the last ${days} days`;
  const nothing = report.views === 0 && downloads === 0;

  return (
    <div className="st-visitors-report" data-stale={stale || undefined}>
      <section className="st-visitors-tiles" aria-label="Totals">
        <Tile label="Visits" value={fmt(report.visits)} note={period} />
        <Tile label="Pages viewed" value={fmt(report.views)} note={report.visits ? `${perVisit.toFixed(1)} per visit` : period} />
        <Tile label="Papers downloaded" value={fmt(downloads)} note="PDFs opened from the site" />
      </section>

      {partial && (
        <p className="st-visitors-unmeasured" role="note">
          <span className="st-visitors-hatch" aria-hidden="true" />
          <span>
            {partial.since ? (
              <>
                Counting began on <strong>{dayLabel(partial.since, { day: 'numeric', month: 'long', year: 'numeric' })}</strong>. The{' '}
                {partial.unmeasured === 1 ? 'day' : `${fmt(partial.unmeasured)} days`} before it in this period {partial.unmeasured === 1 ? 'wasn’t' : 'weren’t'}{' '}
                measured, so {partial.unmeasured === 1 ? 'it is' : 'they are'} shown as <em>not measured</em>, not as zero.
              </>
            ) : (
              <>Nothing has been counted yet, so none of these days were measured. The first visits show up here within a minute of happening.</>
            )}
          </span>
        </p>
      )}

      {nothing ? (
        <div className="st-card-panel st-visitors-empty">
          <BarChart3 size={26} aria-hidden="true" />
          <h2>{partial && !partial.since ? 'No visits counted yet' : `No visits counted ${period}`}</h2>
          <p className="st-muted">The first visits show up here within a minute of happening.</p>
        </div>
      ) : (
        <>
          <DailyChart report={report} />
          <div className="st-visitors-lists">
            {lists.map((l) => (
              <RankList key={l.title} {...l} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function Tile({ label, value, note }) {
  return (
    <div className="st-card-panel st-visitors-tile">
      <span className="st-visitors-tile-label">{label}</span>
      <strong className="st-visitors-tile-value">{value}</strong>
      <span className="st-visitors-tile-note">{note}</span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Visits per day: one series, one hue, a tooltip on hover, a table on request
// ---------------------------------------------------------------------------

const H = 180; // plot height in px
const PAD = { top: 10, right: 8, bottom: 26, left: 34 };

function DailyChart({ report }) {
  const { since } = report;
  const bars = useMemo(() => buckets(report), [report]);
  const unit = unitOf(report);
  const [asTable, setAsTable] = useState(false);
  const [hover, setHover] = useState(null);
  const box = useRef(null);
  const [width, setWidth] = useState(640);

  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(240, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, [asTable]);

  const max = niceMax(Math.max(...bars.map((b) => b.visits), 1));
  const ticks = [0, max / 2, max];
  const plotW = width - PAD.left - PAD.right;
  const slot = plotW / bars.length;
  const gap = slot > 6 ? 2 : slot > 3 ? 1 : 0;
  const barW = Math.max(1, Math.min(28, slot - gap));
  const y = (v) => PAD.top + H - (v / max) * H;
  const xOf = (i) => PAD.left + i * slot + (slot - barW) / 2;
  // Labels under the axis: the first, the last, and a few between that fit.
  const every = Math.max(1, Math.ceil(bars.length / Math.max(2, Math.floor(plotW / 70))));
  const labelled = bars.map((_, i) => i).filter((i) => i % every === 0 && bars.length - 1 - i >= every).concat(bars.length - 1);

  const r = Math.min(4, barW / 2);
  const barPath = (x, top, w) => {
    const bottom = PAD.top + H;
    const h = bottom - top;
    if (h <= 0) return '';
    const rr = Math.min(r, h);
    return `M${x},${bottom}V${top + rr}Q${x},${top} ${x + rr},${top}H${x + w - rr}Q${x + w},${top} ${x + w},${top + rr}V${bottom}Z`;
  };

  const hb = hover != null ? bars[hover] : null;
  const notMeasured = since ? `Not measured: counting began ${dayLabel(since, { day: 'numeric', month: 'short', year: 'numeric' })}` : 'Not measured: nothing counted yet';
  // Runs of days nobody was counting, drawn as one hatched band each.
  const gaps = [];
  bars.forEach((b, i) => {
    if (b.measured) return;
    const last = gaps[gaps.length - 1];
    if (last && last.to === i - 1) last.to = i;
    else gaps.push({ from: i, to: i });
  });

  return (
    <section className="st-card-panel st-visitors-chart" aria-label={`Visits per ${unit}`}>
      <div className="st-card-panel-head">
        <h2>{`Visits per ${unit}`}</h2>
        <Button size="sm" variant="ghost" icon={asTable ? BarChart3 : Table2} onClick={() => setAsTable((v) => !v)}>
          {asTable ? 'Show chart' : 'Show table'}
        </Button>
      </div>
      {asTable ? (
        <div className="st-visitors-table-wrap">
          <table className="st-visitors-table">
            <thead>
              <tr>
                <th scope="col">{unit[0].toUpperCase() + unit.slice(1)}</th>
                <th scope="col">Visits</th>
                <th scope="col">Pages viewed</th>
              </tr>
            </thead>
            <tbody>
              {[...bars].reverse().map((b) => (
                <tr key={b.date}>
                  <th scope="row">{b.label}</th>
                  {b.measured ? (
                    <>
                      <td>{fmt(b.visits)}</td>
                      <td>{fmt(b.views)}</td>
                    </>
                  ) : (
                    <td colSpan={2} className="st-visitors-table-unmeasured">
                      Not measured
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="st-visitors-plot" ref={box} onMouseLeave={() => setHover(null)}>
          <svg width={width} height={H + PAD.top + PAD.bottom} role="img" aria-label={`${`Visits per ${unit}`}, most ${fmt(Math.max(...bars.map((b) => b.visits)))}${gaps.length ? `; ${notMeasured.toLowerCase()}, so the days before it are not measured` : ''}. Use “Show table” for the numbers.`}>
            <defs>
              <pattern id="st-visitors-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="6" height="6" className="st-visitors-gap-ground" />
                <line x1="0" y1="0" x2="0" y2="6" className="st-visitors-gap-line" />
              </pattern>
            </defs>
            {gaps.map((g) => {
              const x = PAD.left + g.from * slot;
              const w = (g.to - g.from + 1) * slot;
              return <rect key={g.from} className="st-visitors-gap" x={x} y={PAD.top} width={w} height={H} fill="url(#st-visitors-hatch)" />;
            })}
            {ticks.map((t) => (
              <g key={t}>
                <line className="st-visitors-grid" x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} data-base={t === 0 || undefined} />
                <text className="st-visitors-axis" x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end">
                  {fmt(t)}
                </text>
              </g>
            ))}
            {/* Over the grid, so no line runs through the words. */}
            {gaps.map((g) => {
              const w = (g.to - g.from + 1) * slot;
              return w < 84 ? null : (
                <text key={g.from} className="st-visitors-gap-label" x={PAD.left + g.from * slot + w / 2} y={PAD.top + H / 2} dy="0.32em" textAnchor="middle">
                  Not measured
                </text>
              );
            })}
            {bars.map((b, i) =>
              b.measured ? <path key={b.date} className="st-visitors-bar" d={barPath(xOf(i), y(b.visits), barW)} data-dim={hover != null && hover !== i ? '' : undefined} /> : null
            )}
            {labelled.map((i) => (
              <text key={i} className="st-visitors-axis" x={xOf(i) + barW / 2} y={PAD.top + H + 17} textAnchor={i === 0 ? 'start' : i === bars.length - 1 ? 'end' : 'middle'}>
                {bars[i].short}
              </text>
            ))}
            {/* Hit areas: the whole column, not just the bar. */}
            {bars.map((b, i) => (
              <rect key={b.date} x={PAD.left + i * slot} y={PAD.top} width={slot} height={H} fill="transparent" onMouseEnter={() => setHover(i)} />
            ))}
          </svg>
          {hb && (
            <div
              className="st-visitors-tip"
              style={{ left: Math.min(Math.max(xOf(hover) + barW / 2, 90), width - 90), top: hb.measured ? Math.max(y(hb.visits) - 8, 34) : PAD.top + H / 2 }}
              role="status"
            >
              <span className="st-visitors-tip-date">{hb.label}</span>
              {hb.measured ? (
                <span>
                  <strong>{fmt(hb.visits)}</strong> {hb.visits === 1 ? 'visit' : 'visits'} · {fmt(hb.views)} {hb.views === 1 ? 'page' : 'pages'}
                </span>
              ) : (
                <span>{notMeasured}</span>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------
// Ranked lists
// ---------------------------------------------------------------------------

function RankList({ title, unit, rows, total, limit = 8, empty = 'Nothing yet.' }) {
  const [all, setAll] = useState(false);
  const shown = all ? rows : rows.slice(0, limit);
  const top = rows[0]?.n || 1;
  return (
    <section className="st-card-panel st-visitors-list" aria-label={title}>
      <div className="st-card-panel-head">
        <h2>{title}</h2>
        <span className="st-small st-muted">{unit}</span>
      </div>
      {rows.length === 0 ? (
        <p className="st-visitors-list-empty st-muted">{empty}</p>
      ) : (
        <ol>
          {shown.map((row) => (
            <li key={row.key} title={row.detail || undefined}>
              <span className="st-visitors-meter" style={{ '--share': `${(row.n / top) * 100}%` }} aria-hidden="true" />
              <span className="st-visitors-name">{row.name}</span>
              <span className="st-visitors-n">
                {fmt(row.n)}
                {total ? <span className="st-visitors-pct"> {row.n / total < 0.005 ? '<1' : Math.round((row.n / total) * 100)}%</span> : null}
              </span>
            </li>
          ))}
        </ol>
      )}
      {rows.length > limit && (
        <button type="button" className="st-visitors-more" onClick={() => setAll((v) => !v)}>
          {all ? 'Show fewer' : `Show all ${rows.length}`}
        </button>
      )}
    </section>
  );
}
