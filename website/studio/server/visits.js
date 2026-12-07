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
 * kept for KEEP_DAYS. The Studio reads them (gate.js, /studio-api/visits;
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
const SINCE = 'since'; // { day }: the first day anything was counted
const empty = () => ({ v: 1, views: 0, visits: 0, pages: {}, sources: {}, devices: {}, countries: {}, downloads: {}, outbound: {} });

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

const noContent = () => new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } });

export function createVisits({ store, now = () => Date.now(), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), random = Math.random, log = (line) => console.warn(line) }) {
  let sinceKept = false; // this instance has made sure `since` is written

  /** Write the day counting began, once: the first write wins, later ones change nothing. */
  async function keepSince(day) {
    if (sinceKept) return;
    await store.setJSON(SINCE, { day }, { onlyIfNew: true });
    sinceKept = true;
  }

  /** Read–change–write, conditional on the version read; retried when another write got there first. */
  async function bump(key, change) {
    for (let attempt = 0; attempt < 16; attempt++) {
      const cur = await store.getWithMetadata(key, { type: 'json' });
      const day = apply(cur?.data && typeof cur.data === 'object' ? { ...empty(), ...cur.data } : empty(), change);
      const res = cur ? await store.setJSON(key, day, { onlyIfMatch: cur.etag }) : await store.setJSON(key, day, { onlyIfNew: true });
      if (!res || res.modified !== false) return true;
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
      if (await bump(keyOf(day), change)) await keepSince(day);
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

  /** Forget days older than KEEP_DAYS. */
  async function prune() {
    const oldest = dayOf(now() - KEEP_DAYS * 86400000);
    const { blobs = [] } = (await store.list({ prefix: 'day/' })) || {};
    const old = blobs.map((b) => b.key).filter((k) => k.slice(4) < oldest);
    await Promise.all(old.map((k) => store.delete(k)));
    return old.length;
  }

  return { record, report, prune };
}
