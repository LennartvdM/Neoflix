/**
 * visits.js — the site's visitor numbers, counted without cookies.
 *
 * The site sends a small beacon (website/lib/visits.js) when a page is
 * shown, a paper's PDF is downloaded, or a link to another site is
 * followed. This adds it to that day's totals and forgets it. What is
 * kept is a handful of counts per day — nothing about any one visitor:
 *
 *   views      pages shown
 *   visits     arrivals: the first page of a visit (a page load whose
 *              referrer is not this site)
 *   pages      { "/publications": 12, … }        per page shown
 *   sources    { "google.com": 3, "": 5, … }      where visits came from ("" = typed, bookmarked, or not said)
 *   devices    { laptop, tablet, phone }          per visit, as the site's own layout decided
 *   countries  { NL: 7, … }                       per visit, from Netlify's location lookup; the address itself is never seen here
 *   downloads  { "narrative-review.pdf": 2, … }   papers' PDFs
 *   outbound   { "doi.org": 1, … }                sites linked to, by host
 *
 * It also keeps the day counting began (`since`), so a report can tell a
 * day with no visitors from a day nobody was counting: the days before it
 * are marked `measured: false`, and the Studio shows them as not measured
 * rather than as zero.
 *
 * No cookie, no browser storage, no identifier, no IP address, no user
 * agent is stored; robots are skipped. Days are Amsterdam days and are
 * kept for KEEP_DAYS. Then they are added to the total of their year (`prune`),
 * with the visits and views of each month, and deleted: how the site was used in
 * a year can still be asked years later. The Studio reads them (gate.js, /studio-api/visits;
 * views/Visitors.jsx), for editors only.
 *
 * Written against web-standard Request/Response and an injected store with
 * the Netlify Blobs interface, so the tests drive it with a fake. Two
 * beacons landing at once must not lose a count, so every write is
 * conditional on the version read (onlyIfMatch / onlyIfNew) and retried.
 */

export const VISIT_PATH = '/api/visit';
export const DEVICES = ['laptop', 'tablet', 'phone'];
export const KEEP_DAYS = 400;
export const MAX_DAYS = 366; // the longest stretch the Studio asks for
const MAX_KEYS = 300; // per table per day; past this, new names count as OTHER
export const OTHER = '…';
const MAX_BODY = 1024;
const TABLES = ['pages', 'sources', 'devices', 'countries', 'downloads', 'outbound'];

// Crawlers, link previews, monitors and headless browsers.
const ROBOT = /bot|crawl|spider|slurp|scrape|fetch|monitor|uptime|preview|headless|lighthouse|pagespeed|facebookexternalhit|embedly|whatsapp|telegram|discord|skype|curl|wget|python|java\/|node-fetch|axios|go-http|okhttp|httpclient|phantom|selenium|playwright|puppeteer/i;

/** YYYY-MM-DD in Amsterdam. */
export const dayOf = (ms) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms));
const keyOf = (day) => `day/${day}`;
const yearKey = (year) => `year/${year}`; // the days that were deleted, added up; `merged` says which
const YEAR_KEYS = 1000; // per table per year
const SINCE = 'since'; // { day }: the first day anything was counted
const empty = () => ({ v: 1, views: 0, visits: 0, pages: {}, sources: {}, devices: {}, countries: {}, downloads: {}, outbound: {} });
const emptyYear = () => ({ ...empty(), months: {}, merged: [] });

// --- what a beacon may say ----------------------------------------------------
export function cleanPath(p) {
  if (typeof p !== 'string' || p.length > 200) return null;
  let s = p.split(/[?#]/)[0].toLowerCase();
  if (!/^\/[a-z0-9\-_./]*$/.test(s) || s.includes('..') || s.includes('//')) return null;
  if (s.length > 1) s = s.replace(/\/+$/, '').replace(/\/index\.html$|\.html$/, '') || '/';
  return s;
}
export function cleanHost(h) {
  if (typeof h !== 'string') return null;
  const s = h.trim().toLowerCase().replace(/^www\./, '');
  return /^(?=.{1,80}$)[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(s) ? s : null;
}
const cleanFile = (f) => (typeof f === 'string' && /^[a-z0-9][a-z0-9-]{0,79}\.pdf$/.test(f) ? f : null);
const cleanCountry = (c) => (typeof c === 'string' && /^[A-Z]{2}$/.test(c) ? c : null);

/** The changes one beacon makes to a day, or null for one to ignore. */
export function readBeacon(body, { country = null, siteHost = null } = {}) {
  if (!body || typeof body !== 'object') return null;
  const t = body.t ?? 'view';
  if (t === 'view') {
    const page = cleanPath(body.p);
    if (!page || page.startsWith('/studio') || page.startsWith('/api')) return null;
    const device = DEVICES.includes(body.d) ? body.d : null;
    const arrival = body.a === 1;
    let source = null;
    if (arrival) {
      const host = cleanHost(body.r);
      source = host && host !== siteHost ? host : '';
    }
    // Devices, countries and sources describe visits, so each table adds up to them.
    return { views: 1, visits: arrival ? 1 : 0, pages: page, devices: arrival ? device : null, countries: arrival ? cleanCountry(country) : null, sources: source };
  }
  if (t === 'download') {
    const file = cleanFile(body.f);
    return file ? { downloads: file } : null;
  }
  if (t === 'out') {
    const host = cleanHost(body.h);
    return host && host !== siteHost ? { outbound: host } : null;
  }
  return null;
}

const add = (table, name) => {
  if (name == null) return;
  if (!(name in table) && Object.keys(table).length >= MAX_KEYS) name = OTHER;
  table[name] = (table[name] || 0) + 1;
};
export function apply(day, change) {
  day.views += change.views || 0;
  day.visits += change.visits || 0;
  for (const t of TABLES) if (t in change) add(day[t], change[t]);
  return day;
}

const sum = (into, from) => {
  for (const [k, n] of Object.entries(from || {})) if (typeof n === 'number') into[k] = (into[k] || 0) + n;
};

/** The largest names of a table; what is past the limit counts as OTHER. */
function largest(table, limit = YEAR_KEYS) {
  const rows = Object.entries(table).sort((a, b) => b[1] - a[1]);
  if (rows.length <= limit) return table;
  const out = Object.fromEntries(rows.slice(0, limit));
  for (const [, n] of rows.slice(limit)) out[OTHER] = (out[OTHER] || 0) + n;
  return out;
}

/** Add one day's totals to `into`, which has the tables and `months`. */
function addDay(into, date, record) {
  const views = Number(record?.views) || 0;
  const visits = Number(record?.visits) || 0;
  into.views += views;
  into.visits += visits;
  const month = (into.months[date.slice(0, 7)] ||= { views: 0, visits: 0 });
  month.views += views;
  month.visits += visits;
  for (const t of TABLES) sum(into[t], record?.[t]);
}

const noContent = () => new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } });

export function createVisits({ store, now = () => Date.now(), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), random = Math.random, log = (line) => console.warn(line) }) {
  let sinceKept = false; // this instance has made sure `since` is written

  /** Write the day counting began, once: the first write wins, later ones change nothing. */
  async function keepSince(day) {
    if (sinceKept) return;
    await store.setJSON(SINCE, { day }, { onlyIfNew: true });
    sinceKept = true;
  }

  /** Read–change–write, conditional on the version read; retried when another write got there first. → 'first' when this began the day */
  async function bump(key, change) {
    for (let attempt = 0; attempt < 16; attempt++) {
      const cur = await store.getWithMetadata(key, { type: 'json' });
      const day = apply(cur?.data && typeof cur.data === 'object' ? { ...empty(), ...cur.data } : empty(), change);
      const res = cur ? await store.setJSON(key, day, { onlyIfMatch: cur.etag }) : await store.setJSON(key, day, { onlyIfNew: true });
      if (!res || res.modified !== false) return cur ? true : 'first';
      // Growing, jittered pauses, so writers that collided spread out.
      await sleep(10 + random() * 30 * 1.5 ** attempt);
    }
    log(`visits: gave up on ${key} after repeated write conflicts`);
    return false;
  }

  /** POST /api/visit — always answers 204, whatever it decided. */
  async function record(req, { country = null } = {}) {
    if (req.method !== 'POST') return new Response(null, { status: 405, headers: { allow: 'POST' } });
    const url = new URL(req.url);
    // Only the site's own pages: a browser says where a request comes from.
    const site = req.headers.get('sec-fetch-site');
    const origin = req.headers.get('origin');
    if (site ? site !== 'same-origin' : origin !== url.origin) return noContent();
    if (ROBOT.test(req.headers.get('user-agent') || '')) return noContent();
    let body;
    try {
      const text = await req.text();
      if (text.length > MAX_BODY) return noContent();
      body = JSON.parse(text);
    } catch {
      return noContent();
    }
    const change = readBeacon(body, { country, siteHost: cleanHost(url.hostname) });
    if (!change) return noContent();
    try {
      const day = dayOf(now());
      const counted = await bump(keyOf(day), change);
      if (counted) await keepSince(day);
      if (counted === 'first') await prune(); // once a day, also when nobody opens the Studio
    } catch (e) {
      log(`visits: couldn't count a visit: ${e.message}`);
    }
    return noContent();
  }

  /**
   * The last `days` days, newest last, with every table summed over them.
   * `since` is the day counting began (null: nothing counted yet); each day
   * says whether it was `measured`.
   */
  async function report({ days = 30 } = {}) {
    const n = Math.max(1, Math.min(MAX_DAYS, Math.floor(Number(days)) || 30));
    const t = now();
    const dates = [];
    for (let i = n - 1; i >= 0; i--) dates.push(dayOf(t - i * 86400000));
    // Daylight-saving days can repeat a date or skip one; the set keeps each once.
    const unique = [...new Set(dates)];
    const [records, kept] = await Promise.all([
      Promise.all(unique.map((d) => store.get(keyOf(d), { type: 'json' }).catch(() => null))),
      store.get(SINCE, { type: 'json' }).catch(() => null),
    ]);
    // Days counted before `since` was kept (or if writing it failed) still count as measured.
    let since = typeof kept?.day === 'string' ? kept.day : null;
    const firstRecord = unique.find((d, i) => records[i]);
    if (firstRecord && (!since || firstRecord < since)) since = firstRecord;
    const out = { from: unique[0], to: unique[unique.length - 1], since, measuredDays: 0, days: [], views: 0, visits: 0 };
    for (const table of TABLES) out[table] = {};
    unique.forEach((date, i) => {
      const r = records[i] || {};
      const views = Number(r.views) || 0;
      const visits = Number(r.visits) || 0;
      const measured = since != null && date >= since;
      if (measured) out.measuredDays += 1;
      out.days.push({ date, views, visits, measured });
      out.views += views;
      out.visits += visits;
      for (const table of TABLES) sum(out[table], r[table]);
    });
    return out;
  }

  /**
   * A calendar year, up to today when it isn't over: the tables summed as in
   * `report`, and per month instead of per day { month, views, visits, of:
   * its days in the period, measured: how many of those were counted }.
   */
  async function yearReport(year) {
    const today = dayOf(now());
    const from = `${year}-01-01`;
    const dates = [];
    for (let t = Date.parse(`${from}T12:00:00Z`); ; t += 86400000) {
      const d = new Date(t).toISOString().slice(0, 10);
      if (d > today || !d.startsWith(String(year))) break;
      dates.push(d);
    }
    // The days first: one that is added to its year meanwhile is in both, never in neither.
    const records = await Promise.all(dates.map((d) => store.get(keyOf(d), { type: 'json' })));
    const [past, kept] = await Promise.all([store.get(yearKey(year), { type: 'json' }), store.get(SINCE, { type: 'json' }).catch(() => null)]);
    const total = { ...emptyYear(), ...past };
    const merged = new Set(total.merged);
    const counted = dates.filter((d, i) => records[i] || merged.has(d));
    let since = typeof kept?.day === 'string' ? kept.day : null;
    if (counted[0] && (!since || counted[0] < since)) since = counted[0];
    dates.forEach((d, i) => records[i] && !merged.has(d) && addDay(total, d, records[i]));
    const months = [];
    for (const d of dates) {
      const month = d.slice(0, 7);
      if (months.at(-1)?.month !== month) months.push({ month, views: 0, visits: 0, ...total.months[month], of: 0, measured: 0 });
      months.at(-1).of += 1;
      if (since && d >= since) months.at(-1).measured += 1;
    }
    const { views, visits } = total;
    const tables = Object.fromEntries(TABLES.map((t) => [t, total[t]]));
    return { year, from, to: dates.at(-1) ?? from, since, dayCount: dates.length, measuredDays: months.reduce((n, m) => n + m.measured, 0), days: [], months, views, visits, ...tables };
  }

  /** Add days older than KEEP_DAYS to the total of their year, and delete them. → how many */
  async function prune() {
    const oldest = dayOf(now() - KEEP_DAYS * 86400000);
    const { blobs = [] } = (await store.list({ prefix: 'day/' })) || {};
    const old = blobs.map((b) => b.key.slice(4)).filter((d) => d < oldest);
    let gone = 0;
    for (const year of new Set(old.map((d) => d.slice(0, 4)))) {
      const dates = old.filter((d) => d.startsWith(year));
      const records = await Promise.all(dates.map((d) => store.get(keyOf(d), { type: 'json' })));
      // Not kept in the year, then not deleted: the next time tries again.
      if (!(await addToYear(year, dates.map((date, i) => ({ date, record: records[i] })).filter((d) => d.record)))) continue;
      await Promise.all(dates.map((d) => store.delete(keyOf(d))));
      gone += dates.length;
    }
    return gone;
  }

  /** Each day once, also when two do this at the same time or one stopped halfway: `merged` has the days that are in it. */
  async function addToYear(year, days) {
    for (let attempt = 0; attempt < 8; attempt++) {
      const cur = await store.getWithMetadata(yearKey(year), { type: 'json' });
      const total = { ...emptyYear(), ...cur?.data };
      const fresh = days.filter((d) => !total.merged.includes(d.date));
      if (!fresh.length) return true;
      for (const { date, record } of fresh) addDay(total, date, record);
      for (const t of TABLES) total[t] = largest(total[t]);
      total.merged = [...total.merged, ...fresh.map((d) => d.date)].sort();
      const res = await store.setJSON(yearKey(year), total, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true });
      if (!res || res.modified !== false) return true;
      await sleep(10 + random() * 30 * 1.5 ** attempt);
    }
    log(`visits: gave up on ${yearKey(year)} after repeated write conflicts`);
    return false;
  }

  return { record, report, yearReport, prune };
}
