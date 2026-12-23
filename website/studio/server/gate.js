/**
 * gate.js — Google sign-in for the hosted Studio, and the gate that does
 * the GitHub work for people who signed in that way.
 *
 * Why it exists: an editor shouldn't need a GitHub account. She signs in
 * with Google; this server-side piece checks her address against a list,
 * hands her browser a signed session, and from then on forwards the
 * Studio's GitHub calls with a credential only the server holds. The
 * browser code is the same GitHubBackend as ever: it just talks to
 * /studio-api/gate instead of /studio-api/github.
 *
 * It runs as one Netlify Function (functions/studio-gate.mjs) and is
 * written against the web-standard Request/Response so the tests can drive
 * it without Netlify. No dependencies, no cookies, nothing stored: the
 * session is a signed token in the editor's browser.
 *
 *   GET  /studio-api/google/config     → { enabled, missing[] }
 *   GET  /studio-api/google/setup      → how far sign-in is set up, tried out (setup.js)
 *   GET  /studio-api/google/start      → 302 to Google
 *   GET  /studio-api/google/callback   → 302 back to /studio/#studio-signin=…
 *   POST /studio-api/google/session    → { session, profile } for a handoff + verifier
 *   ANY  /studio-api/gate/<GitHub API path>
 *   GET  /studio-api/visits?days=30     → the site's visitor numbers (visits.js), editors only; ?year=2027 for a calendar year
 *   GET  /studio-api/diary              → Site health's diary (diary.js), editors only
 *   POST /studio-api/diary { findings } → add what the watch saw on the live site
 *   GET  /studio-api/accounts           → who may sign in, and the log (admins only)
 *   POST /studio-api/accounts { email, name } → invite a moderator (admins, fresh sign-in)
 *   PATCH /studio-api/accounts { email, publishes } → whether a moderator may put work live (admins)
 *   DELETE /studio-api/accounts { email } → remove a moderator (admins)
 *   GET  /studio-api/holders            → who holds the repository, the credential, the settings
 *   GET  /studio-api/news               → what is new in the Studio where updates come from (news.js)
 *                                         (holders.js; admins only, and never a value)
 *
 * The session never travels in a URL. The browser keeps a random verifier
 * and sends only its SHA-256 (the challenge) along to Google and back; the
 * callback returns a two-minute handoff bound to that challenge, and the
 * session is handed over, in a response body, only to whoever can show the
 * verifier. A copied or logged return address is worth nothing.
 *
 * With the session comes a small profile for the Studio to greet her with:
 * her name, her Google picture (fetched here once and passed on as a data:
 * URL, so her browser never loads anything from Google and the site's CSP
 * stays as strict as it is), and Google's opaque id for her account. The
 * Studio keeps that id on her device and sends it along the next time
 * (`h=`), which lets Google skip its account chooser: one click and she is
 * back in. None of it is stored here or written to the repository.
 *
 * What the gate lets through is the short list of endpoints github.js
 * calls, on this one repository, narrowed to what the Studio does: files
 * under docs-content/ and the site's content modules, branches under
 * studio/, no forced ref updates. It also signs the work with the editor's
 * name: commits get her as author, comments and change requests carry her
 * name in their invisible studio: header, and publishing adds a
 * `Studio-Editor: <name>` line. Her Google address is never written into the
 * (public) repository.
 *
 * What this does NOT make safe: whoever holds a session can publish, and
 * what the Studio publishes includes JS content modules that the build and
 * every visitor's browser run. The list of editors is the trust boundary,
 * exactly as GitHub write access is; the narrowing above limits accidents
 * and casual misuse, not a determined holder of a stolen session.
 *
 * Who is on that list: the admins in STUDIO_EDITORS, and the moderators
 * they invited from the Studio (accounts.js, which says why the two differ).
 * Both are asked for on every call, not just at sign-in, so a moderator who
 * is removed is out within ROLE_CACHE_MS. A moderator whose work waits for
 * an admin (`publishes: false`) can do everything here but change the live
 * branch: PUBLISHES below names the calls that do.
 *
 * Settings, all Netlify environment variables (STUDIO.md, "Sign in with
 * Google"):
 *   STUDIO_GOOGLE_CLIENT_ID, STUDIO_GOOGLE_CLIENT_SECRET   Google OAuth client
 *   STUDIO_EDITORS             the admins: addresses allowed in (comma/space separated),
 *                              who may also invite moderators; an entry may name its
 *                              person: Ada Lovelace <ada@example.com>
 *   STUDIO_INVITES             'off' locks every moderator out and stops invitations
 *   STUDIO_SESSION_SECRET      ≥ 32 random characters; changing it signs everyone out
 *   STUDIO_GITHUB_APP_ID + STUDIO_GITHUB_APP_PRIVATE_KEY   a GitHub App …
 *     (STUDIO_GITHUB_APP_INSTALLATION_ID optional; looked up otherwise)
 *   STUDIO_GITHUB_TOKEN        … or a fine-grained token instead
 *   STUDIO_REPO                owner/name, default: site.config.js's REPO
 *   STUDIO_COMMIT_EMAIL        address on her commits, default noreply@ the site's domain
 */
import { REPO, SITE_HOST } from '../../site.config.js';
import { SITE_PAGES } from '../../site.pages.js';
import { SITE_FILES, mayEdit } from '../core/sitePages.js';
import { movedGrants } from './movedGrants.js';
import { isGrantable, mayTouch, widens, MAX_PAGES } from '../core/grants.js';
import { nextAsk } from '../core/asking.js';
import { ADDRESS_FILES } from '../core/addresses.js';
import { namesIn, onlyWords } from '../core/onlyWords.js';
import { AccountsError, emailOk, INVITES_PER_DAY, MAX_MODERATORS } from './accounts.js';
import { isPictureIn } from '../core/pictures.js';
import { WHOSE_FILE } from '../core/whose.js';
import { readHolders } from './holders.js';
import { readNews } from './news.js';
import { readSetup } from './setup.js';
import { createHash, createHmac, createPrivateKey, randomBytes as nodeRandomBytes, sign as rsaSign, timingSafeEqual } from 'node:crypto';

export const DEFAULT_REPO = `${REPO.owner}/${REPO.name}`;
const GOOGLE_AUTH = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN = 'https://oauth2.googleapis.com/token';
const GOOGLE_ISSUERS = new Set(['accounts.google.com', 'https://accounts.google.com']);
const GITHUB_API = 'https://api.github.com';

const DAY = 86400;
export const SESSION_DAYS = 30; // signed in for a month after the last visit…
const RENEW_AFTER = DAY; // …because any call more than a day after issue gets a fresh token…
export const SESSION_MAX_DAYS = 90; // …but never longer than this after the Google sign-in itself
const STATE_SECONDS = 10 * 60; // time allowed on Google's pages
const HANDOFF_SECONDS = 120; // time allowed between Google's return and the Studio asking for its session
const SESSION_PREFIX = 'nfs1.';
const FRESH_SECONDS = 15 * 60; // inviting someone needs a Google sign-in this recent
const ROLE_CACHE_MS = 30 * 1000; // how long one function instance trusts what it read about an account
const PICTURE_HOST = /(^|\.)googleusercontent\.com$/; // where Google serves profile pictures from
const PICTURE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const PICTURE_MAX = 60 * 1024; // bytes; a 128px avatar is a tenth of that
const PICTURE_MS = 2500; // signing in never waits longer than this for a picture

const META_RE = /^<!--\s*studio:(.*?)\s*-->[ \t]*(?:\r?\n)?/;
const SHA = '[0-9a-f]{40}';

// The files the Studio writes: the toolbox, and the files website/site.pages.js
// lists for the site's own pages. That list is outside what it allows, so
// nobody can widen it from the Studio (gate.test.mjs).
export const EDITABLE_PREFIX = 'docs-content/';
// In the toolbox: pages, and what a page can show or offer to download.
// Nothing a browser would run.
const TOOLBOX_FILE = /\.(md|png|jpe?g|gif|webp|avif|svg|mp4|m4v|mov|webm|mp3|m4a|wav|ogg|vtt|srt|pdf|docx?|xlsx?|pptx?|odt|ods|odp|csv|txt|rtf|zip)$/i;
const isToolboxFile = (path) => path.startsWith(EDITABLE_PREFIX) && (TOOLBOX_FILE.test(path) || path === WHOSE_FILE);
// Plus the two tables that keep a moved or deleted page's address answered.
export const EDITABLE_FILES = [...Object.keys(SITE_FILES), ...ADDRESS_FILES];
// The papers' PDFs, which the publications editor can replace: one level
// deep, a plain lower-case name ending in .pdf — nothing else in public/.
export const PAPERS_PREFIX = 'website/public/papers/';
const isPaperPdf = (path) => path.startsWith(PAPERS_PREFIX) && /^[a-z0-9][a-z0-9-]*\.pdf$/.test(path.slice(PAPERS_PREFIX.length));
// The pictures of a page that names a folder for them: webp, jpg or png, never svg.
const isPagePicture = (path) => SITE_PAGES.some((p) => p.pictures && isPictureIn(p.pictures, path));
const editable = (path) =>
  typeof path === 'string' &&
  !/[\\\0]/.test(path) &&
  !path.split('/').some((seg) => seg === '' || seg === '.' || seg === '..') &&
  (isToolboxFile(path) || EDITABLE_FILES.includes(path) || isPaperPdf(path) || isPagePicture(path));
const PLAIN_FILE = '100644'; // git's mode for an ordinary file: not a link to another one, not a program

// What github.js calls, relative to /repos/{owner}/{repo}. Anything else is refused.
export const ROUTES = [
  ['GET', /^$/],
  ['GET', /^\/commits$/],
  ['GET', new RegExp(`^/commits/${SHA}/(check-runs|statuses)$`)],
  ['GET', /^\/compare\/.+$/],
  ['GET', /^\/contents\/.+$/],
  ['POST', /^\/git\/blobs$/],
  ['GET', new RegExp(`^/git/blobs/${SHA}$`)],
  ['POST', /^\/git\/trees$/],
  ['GET', /^\/git\/trees\/.+$/],
  ['POST', /^\/git\/commits$/],
  ['GET', new RegExp(`^/git/commits/${SHA}$`)],
  ['GET', /^\/git\/ref\/heads\/.+$/],
  ['GET', /^\/git\/matching-refs\/heads(\/.*)?$/],
  ['POST', /^\/git\/refs$/],
  ['PATCH', /^\/git\/refs\/heads\/.+$/],
  ['DELETE', /^\/git\/refs\/heads\/.+$/],
  ['POST', /^\/merges$/],
  ['GET', /^\/pulls$/],
  ['POST', /^\/pulls$/],
  ['GET', /^\/pulls\/\d+$/],
  ['PATCH', /^\/pulls\/\d+$/],
  ['PUT', /^\/pulls\/\d+\/merge$/],
  ['GET', /^\/issues$/],
  ['POST', /^\/issues$/],
  ['GET', /^\/issues\/\d+$/],
  ['PATCH', /^\/issues\/\d+$/],
  ['GET', /^\/issues\/\d+\/comments$/],
  ['POST', /^\/issues\/\d+\/comments$/],
];

// Of those, the ones that change the live site. Everything else the Studio
// writes lands on a change request's own branch, under studio/ (`gate` below).
const PUBLISHES = (method, sub) =>
  (method === 'PUT' && /\/merge$/.test(sub)) || (method === 'PATCH' && sub.startsWith('/git/refs/') && !sub.startsWith('/git/refs/heads/studio/'));

// Response headers worth passing back to the Studio.
const PASS_HEADERS = ['content-type', 'etag', 'last-modified', 'retry-after', 'x-ratelimit-limit', 'x-ratelimit-remaining', 'x-ratelimit-reset', 'x-github-request-id'];

// =============================================================================
// small helpers
// =============================================================================

const b64url = (v) => Buffer.from(v).toString('base64url');
const fromB64url = (s) => Buffer.from(String(s), 'base64url').toString('utf8');

// netlify.toml's [[headers]] don't reach a function's responses, so every one carries these itself.
const ALWAYS = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow', 'x-content-type-options': 'nosniff' };

const json = (status, body, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...ALWAYS, ...headers } });

/** A short machine word from outside (Google's error code), or `fallback` if it isn't one. */
const word = (s, fallback) => (/^[a-z0-9_]{1,40}$/.test(String(s ?? '')) ? String(s) : fallback);
/** Someone else's sentence, made safe for a log line: plain characters, no long tokens, short. */
const forLog = (s) =>
  String(s ?? '')
    .replace(/[^\w .,:'()-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w && w.length <= 24)
    .join(' ')
    .slice(0, 120);

const redirect = (location) => new Response(null, { status: 302, headers: { location, ...ALWAYS, 'referrer-policy': 'no-referrer' } });

const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));

/**
 * Who may sign in: "a@x.com, B@y.com" (commas, semicolons, spaces or new
 * lines between them) → Map of lower-case address → null.
 *
 * An entry may also say what the Studio calls that person, in the form
 * mail programs use: "Ada Lovelace <ada@x.com>" → 'ada@x.com' → 'Ada
 * Lovelace'. That name is then used as written — on her commits, comments
 * and in every greeting — whatever her Google account says.
 */
export function parseEditors(s) {
  const out = new Map();
  for (const piece of String(s || '').split(/[,;\n]+/)) {
    const named = /^\s*([^<>]*?)\s*<\s*([^<>\s]+@[^<>\s]+)\s*>\s*$/.exec(piece);
    if (named) out.set(named[2].toLowerCase(), named[1].replace(/^["']|["']$/g, '').trim().slice(0, 80) || null);
    else {
      // plain addresses; anything else in the piece (a mangled name) is ignored, the address kept
      for (const word of piece.split(/\s+/)) {
        const e = word.replace(/^<|>$/g, '').toLowerCase();
        if (/^[^\s<>@]+@[^\s<>@]+$/.test(e)) out.set(e, out.get(e) ?? null);
      }
    }
  }
  return out;
}

/**
 * A name from a Google account, without titles: "Dr. Ada Lovelace, PhD" →
 * "Ada Lovelace". The Studio is on first-name terms, and a title someone
 * once typed into their account is not for the Studio to repeat on every
 * commit and greeting. (A name set in STUDIO_EDITORS is used as written.)
 */
export function plainName(name) {
  const full = String(name || '').replace(/\s+/g, ' ').trim();
  const bare = full
    .replace(/^(?:(?:prof|dr|drs|ir|mr|mrs|ms|mx|mevr|mw|dhr)\.?\s+)+/i, '')
    .replace(/(?:,?\s+(?:md|phd|msc|bsc|ma|mba|ph\.d\.|m\.d\.))+$/i, '')
    .trim();
  return bare || full;
}

/** The private key as Netlify may hand it over: real newlines, literal \n, or base64 of the PEM. */
export function readPrivateKey(raw) {
  let pem = String(raw || '').trim();
  if (!pem) return null;
  if (!pem.includes('BEGIN')) pem = Buffer.from(pem, 'base64').toString('utf8');
  pem = pem.replace(/\\n/g, '\n');
  return createPrivateKey(pem);
}

/** Thread/CR header (same escaping as github.js): `<` and `>` never appear raw in the JSON. */
export function formatMeta(meta, text) {
  const j = JSON.stringify(meta).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
  return `<!-- studio:${j} -->\n${text}`;
}

export function parseMeta(body) {
  const s = String(body || '');
  const m = s.match(META_RE);
  if (!m) return { meta: {}, text: s };
  try {
    const meta = JSON.parse(m[1]);
    return { meta: meta && typeof meta === 'object' ? meta : {}, text: s.slice(m[0].length) };
  } catch {
    return { meta: {}, text: s };
  }
}

/** Trailer naming her on commits GitHub makes under the server's identity (merges). */
const trailer = (name) => `Studio-Editor: ${String(name).replace(/[\r\n]/g, ' ')}`;

// =============================================================================
// the gate
// =============================================================================

export function createGate({ env = {}, fetch = globalThis.fetch, now = () => Date.now(), randomBytes = nodeRandomBytes, log = (line) => console.warn(line), visits = null, diary = null, accounts = null, contributions = null } = {}) {
  // Trimmed: a value pasted into Netlify easily picks up a trailing newline.
  const v = (k) => String(env[k] ?? '').trim();
  const cfg = {
    googleId: v('STUDIO_GOOGLE_CLIENT_ID'),
    googleSecret: v('STUDIO_GOOGLE_CLIENT_SECRET'),
    editors: parseEditors(env.STUDIO_EDITORS),
    secret: v('STUDIO_SESSION_SECRET'),
    appId: v('STUDIO_GITHUB_APP_ID'),
    appKey: v('STUDIO_GITHUB_APP_PRIVATE_KEY'),
    installationId: v('STUDIO_GITHUB_APP_INSTALLATION_ID'),
    token: v('STUDIO_GITHUB_TOKEN'),
    repo: v('STUDIO_REPO') || DEFAULT_REPO,
    email: v('STUDIO_COMMIT_EMAIL') || `noreply@${SITE_HOST}`,
    invites: v('STUDIO_INVITES').toLowerCase() !== 'off',
  };
  const [owner, repoName] = cfg.repo.split('/');
  const repoPrefix = `/repos/${owner}/${repoName}`.toLowerCase();

  const missing = [];
  if (!cfg.googleId) missing.push('STUDIO_GOOGLE_CLIENT_ID');
  if (!cfg.googleSecret) missing.push('STUDIO_GOOGLE_CLIENT_SECRET');
  if (!cfg.editors.size) missing.push('STUDIO_EDITORS');
  if (cfg.secret.length < 32) missing.push('STUDIO_SESSION_SECRET');
  if (!cfg.token && !(cfg.appId && cfg.appKey)) missing.push('STUDIO_GITHUB_APP_ID + STUDIO_GITHUB_APP_PRIVATE_KEY (or STUDIO_GITHUB_TOKEN)');
  // A mangled key must show up here, not as a failure after she has signed in.
  let key = null;
  if (!cfg.token && cfg.appId && cfg.appKey) {
    try {
      key = readPrivateKey(cfg.appKey);
    } catch {
      missing.push('STUDIO_GITHUB_APP_PRIVATE_KEY (set, but not a readable private key)');
    }
  }
  const enabled = missing.length === 0;
  const secs = () => Math.floor(now() / 1000);

  // --- signed tokens (sessions and OAuth state) ----------------------------
  const mac = (data) => createHmac('sha256', cfg.secret).update(data).digest('base64url');
  const seal = (payload) => {
    const body = b64url(JSON.stringify(payload));
    return `${body}.${mac(body)}`;
  };
  /** The payload if the signature is ours (expired or not), else null. */
  const signed = (token) => {
    const [body, sig, extra] = String(token || '').split('.');
    if (!body || !sig || extra !== undefined || !cfg.secret) return null;
    const want = Buffer.from(mac(body));
    const got = Buffer.from(sig);
    if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
    try {
      const p = JSON.parse(fromB64url(body));
      return p && typeof p === 'object' ? p : null;
    } catch {
      return null;
    }
  };
  const open = (token, typ) => {
    const p = signed(token);
    return p && p.typ === typ && p.exp > secs() ? p : null;
  };
  // `since` is the Google sign-in itself; renewals keep it, so a session
  // (stolen ones included) ends SESSION_MAX_DAYS after that at the latest.
  const newSession = ({ email, name, since = secs() }) =>
    SESSION_PREFIX + seal({ typ: 'session', email, name, since, cap: since + SESSION_MAX_DAYS * DAY, iat: secs(), exp: Math.min(secs() + SESSION_DAYS * DAY, since + SESSION_MAX_DAYS * DAY) });
  const readSession = (req) => {
    const m = /^Bearer\s+(\S+)$/i.exec(req.headers.get('authorization') || '');
    if (!m || !m[1].startsWith(SESSION_PREFIX)) return null;
    const p = open(m[1].slice(SESSION_PREFIX.length), 'session');
    return p && typeof p.email === 'string' && typeof p.iat === 'number' && typeof p.since === 'number' ? p : null;
  };
  const challengeOf = (verifier) => createHash('sha256').update(String(verifier)).digest('base64url');
  // Not her address (it must never reach the repository, and `login` is the
  // field code is most likely to interpolate somewhere); stable across secret changes.
  const loginOf = (email) => `g-${createHash('sha256').update(`neoflix-studio:${email}`).digest('hex').slice(0, 12)}`;

  // --- who may sign in --------------------------------------------------------
  const accountsStore = () => (typeof accounts === 'function' ? accounts() : accounts);
  const known = new Map(); // email → { who, until }
  /** { role: 'admin' | 'moderator', name, publishes, pages } for an address allowed in, else null. */
  async function roleOf(email) {
    if (cfg.editors.has(email)) return { role: 'admin', name: cfg.editors.get(email), publishes: true, pages: null };
    if (!cfg.invites) return null;
    const a = accountsStore();
    if (!a) return null;
    const hit = known.get(email);
    if (hit && hit.until > now()) return hit.who;
    const m = await a.moderator(email);
    const who = m ? { role: 'moderator', name: m.name || null, publishes: m.publishes !== false && !m.pages, pages: m.pages || null } : null;
    known.set(email, { who, until: now() + ROLE_CACHE_MS });
    return who;
  }

  // --- GitHub credential ----------------------------------------------------
  let appToken = null; // { token, until (ms) }
  let installation = cfg.installationId || null;

  const appJwt = () => {
    const t = secs();
    const head = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
    const body = b64url(JSON.stringify({ iat: t - 60, exp: t + 9 * 60, iss: String(cfg.appId) }));
    const sig = rsaSign('RSA-SHA256', Buffer.from(`${head}.${body}`), key).toString('base64url');
    return `${head}.${body}.${sig}`;
  };

  const appCall = async (method, path, body) => {
    const res = await fetch(GITHUB_API + path, {
      method,
      headers: { accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28', 'user-agent': 'neoflix-studio-gate', authorization: `Bearer ${appJwt()}`, ...(body ? { 'content-type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw Object.assign(new Error(`GitHub App ${method} ${path} → ${res.status}${data?.message ? `: ${data.message}` : ''}`), { status: res.status });
    return data;
  };

  const githubToken = async () => {
    if (cfg.token) return cfg.token;
    if (appToken && appToken.until - now() > 5 * 60 * 1000) return appToken.token;
    if (!installation) installation = String((await appCall('GET', `/repos/${owner}/${repoName}/installation`)).id);
    const t = await appCall('POST', `/app/installations/${installation}/access_tokens`, { repositories: [repoName] });
    appToken = { token: t.token, until: Date.parse(t.expires_at) || now() + 50 * 60 * 1000 };
    return appToken.token;
  };

  const github = async (method, path, { headers = {}, body } = {}) => {
    const send = async () =>
      fetch(GITHUB_API + path, {
        method,
        headers: { 'user-agent': 'neoflix-studio-gate', 'x-github-api-version': '2022-11-28', accept: 'application/vnd.github+json', ...headers, authorization: `Bearer ${await githubToken()}` },
        body,
      });
    let res = await send();
    if (res.status === 401 && !cfg.token) {
      appToken = null; // revoked or expired early: one fresh try
      res = await send();
    }
    return res;
  };

  // --- what a branch may move to ----------------------------------------------

  const repoGet = async (path) => {
    const res = await github('GET', `/repos/${owner}/${repoName}${path}`);
    return res.ok ? res.json() : null;
  };
  let live = null;
  const liveBranch = async () => (live ||= (await repoGet(''))?.default_branch || null);

  /** The last commit two have in common. */
  const parted = async (a, b) => (await repoGet(`/compare/${encodeURIComponent(a)}...${b}`))?.merge_base_commit?.sha;
  /**
   * The last commit of live that is in `sha`: what a change request is judged
   * against. Null when there is no single one, because its commits follow
   * points of live of which neither came after the other.
   */
  const partedFromLive = async (sha) => {
    const main = await liveBranch();
    if (!main) return null;
    const own = new Set();
    const follows = new Set();
    let base;
    for (let page = 1; ; page++) {
      const c = await repoGet(`/compare/${encodeURIComponent(main)}...${sha}?per_page=100&page=${page}`);
      base = c?.merge_base_commit?.sha;
      if (!base) return null;
      for (const x of c.commits || []) {
        own.add(x.sha);
        for (const p of x.parents || []) follows.add(p.sha);
      }
      if (!(c.total_commits > own.size)) break;
      if (!c.commits?.length || page === 30) return null;
    }
    const others = [...follows].filter((s) => s !== base && !own.has(s));
    const earlier = await Promise.all(others.map(async (s) => (await parted(base, s)) === s));
    return earlier.every(Boolean) ? base : null;
  };
  /** Every file at a commit: Map(path → { sha, mode }), or null. */
  async function filesAt(commit) {
    const t = await repoGet(`/git/trees/${commit}?recursive=1`);
    return Array.isArray(t?.tree) && !t.truncated ? new Map(t.tree.filter((e) => e.type !== 'tree').map((e) => [e.path, { sha: e.sha, mode: e.mode }])) : null;
  }
  const textOf = async (sha) => {
    const b = await repoGet(`/git/blobs/${sha}`);
    return typeof b?.content === 'string' ? Buffer.from(b.content, 'base64').toString('utf8') : null;
  };

  /** What someone keeps goes along when a page of theirs gets another address. Best effort: while GitHub doesn't answer, the list stays as it is. */
  async function followPages(email, pages) {
    try {
      const main = await liveBranch();
      const moved = main && (await movedGrants(pages, {
        files: (sha = main) => filesAt(sha),
        text: textOf,
        lastTouched: async (path) => {
          const [c] = (await repoGet(`/commits?sha=${encodeURIComponent(main)}&path=${encodeURIComponent(path)}&per_page=1`)) || [];
          return c && { sha: c.sha, parent: c.parents?.[0]?.sha };
        },
      }));
      if (!moved?.size) return false;
      await accountsStore().movePages({ email, moved });
      known.delete(email);
      return true;
    } catch (e) {
      log(`studio: could not look where a page went: ${e.message}`);
      return false;
    }
  }

  /**
   * Why a branch may not go from one commit to another, or null when it may:
   * only files the Studio edits, and only words in those that are code
   * (core/onlyWords.js). It looks at the files as they would be, not at what
   * was sent, so it doesn't matter how the commit came about. `before`
   * ({ base, head }) is the branch so far and the live commit it stands on: a
   * change that is on it already, on the same live file, was judged when it came.
   */
  async function objection(from, to, who, before) {
    if (from === to) return null;
    const [was, is, base, head] = await Promise.all([from, to, before?.base, before?.head].map((sha) => sha && filesAt(sha)));
    if (!was || !is || (before && (!base || !head))) return 'The Studio couldn’t check these changes, so nothing was saved. Try again.';
    const same = (a, b, p) => a.get(p)?.sha === b.get(p)?.sha && a.get(p)?.mode === b.get(p)?.mode;
    const changed = [...new Set([...was.keys(), ...is.keys()])].filter((p) => !same(was, is, p) && !(before && same(head, is, p) && same(base, was, p)));
    for (const p of changed) {
      if (!editable(p) || (is.has(p) && is.get(p).mode !== PLAIN_FILE)) return `The Studio doesn't edit ${p.slice(0, 120)}.`;
      const page = Object.hasOwn(SITE_FILES, p) && SITE_FILES[p].page;
      if (page && !mayEdit(page, who.role)) return `Only the site’s admins can change ${page.name}.`;
      if (!mayTouch(who.pages, p, { was: was.has(p), is: is.has(p) })) return `You keep certain pages of this site, and ${p.slice(0, 120)} isn’t one of them. Nothing was saved.`;
    }
    const checks = await Promise.all(
      changed.filter(namesIn).map(async (p) => {
        const [a, b] = await Promise.all([was.get(p), is.get(p)].map((f) => (f ? textOf(f.sha) : null)));
        return onlyWords(p, a, b) ? null : p;
      }),
    );
    const code = checks.find(Boolean);
    if (!code) return null;
    // Said to an editor whose tab is older than the site, as a rule: the new version puts their words where they belong.
    const page = (Object.hasOwn(SITE_FILES, code) && SITE_FILES[code].page?.name) || code;
    return `This changes more than the words of ${page}, so nothing was saved. What you typed is still in this browser. If the site was just updated, load the Studio again and save once more.`;
  }

  /**
   * For someone who keeps certain pages: why they may not touch this change
   * request, or null. It is theirs when all it changes on the live site is
   * those pages, so nobody else's work is ever theirs to add to, rename, close
   * or delete. `sha` is what it would become.
   */
  async function notTheirs(sha, who) {
    const base = sha && (await partedFromLive(sha));
    return base ? objection(base, sha, who) : 'The Studio couldn’t check these changes, so nothing was saved. Try again.';
  }
  const headOf = async (branch) => (await repoGet(`/git/ref/heads/${branch}`))?.object?.sha;
  async function mayMoveTheirs(method, sub, body, who) {
    const heads = '/git/refs/heads/';
    if (method === 'PATCH' && sub.startsWith(heads)) return notTheirs(body.sha, who);
    if (method === 'DELETE') return notTheirs(await headOf(sub.slice(heads.length)), who);
    if (method === 'POST' && sub === '/pulls') return notTheirs(await headOf(body.head), who);
    if (method === 'POST' && sub === '/merges') return notTheirs(await headOf(body.base), who);
    if (method === 'PATCH' && /^\/pulls\/\d+$/.test(sub)) return notTheirs((await repoGet(sub))?.head?.sha, who);
    // To GitHub a change request is an issue too, and this would close one.
    if (method === 'PATCH' && /^\/issues\/\d+$/.test(sub)) {
      const issue = await repoGet(sub);
      return issue && !issue.pull_request ? null : 'This isn’t a comment.';
    }
    return null;
  }

  /** The same for every way of moving a branch. */
  async function mayMove(method, sub, body, who) {
    if (who.pages) {
      const theirs = await mayMoveTheirs(method, sub, body || {}, who);
      if (theirs) return theirs;
      if (method === 'PATCH') who = { ...who, pages: null }; // held to their pages above, by what it makes of the live site
    }
    const no = 'The Studio couldn’t check these changes, so nothing was saved. Try again.';
    const isSha = (x) => new RegExp(`^${SHA}$`).test(String(x || ''));
    if (method === 'PATCH' && sub.startsWith('/git/refs/heads/')) {
      const now = (await repoGet(`/git/ref/heads/${sub.slice('/git/refs/heads/'.length)}`))?.object?.sha;
      if (!isSha(now) || !isSha(body.sha)) return no;
      if (!sub.startsWith('/git/refs/heads/studio/')) return objection(now, body.sha, who);
      // A change request is judged by what it would make of the live site, never
      // only by how it differs from what it was: what it stands on can change too.
      const [base, stood] = await Promise.all([partedFromLive(body.sha), partedFromLive(now)]);
      return isSha(base) && isSha(stood) ? objection(base, body.sha, who, { base: stood, head: now }) : no;
    }
    if (method === 'POST' && sub === '/git/refs') {
      // A new branch starts from the live site, now or earlier.
      const base = isSha(body.sha) && (await partedFromLive(body.sha));
      return isSha(base) ? objection(base, body.sha, who) : no;
    }
    if (method === 'POST' && sub === '/merges') return body.head === (await liveBranch()) ? null : 'The Studio only brings live changes into a change request this way.';
    if (method === 'PUT' && /\/merge$/.test(sub)) {
      const pr = await repoGet(sub.replace(/\/merge$/, ''));
      const ours = pr?.head?.ref?.startsWith('studio/') && pr.head.repo?.full_name?.toLowerCase() === `${owner}/${repoName}`.toLowerCase();
      if (!ours || pr.base?.ref !== (await liveBranch())) return 'The Studio only merges its own change requests.';
      // Words only, once more, for a branch that was changed somewhere else. An
      // admin's settings may be in it: those were theirs to change.
      const base = isSha(pr.head.sha) && (await partedFromLive(pr.head.sha));
      if (!isSha(base)) return no;
      body.sha = pr.head.sha; // what goes live is what was looked at
      const why = await objection(base, pr.head.sha, { role: 'admin', pages: null });
      return why && why !== no ? 'This change request holds more than the Studio’s own edits, so it can’t be put live from here. Someone with access at GitHub can.' : why;
    }
    return null;
  }

  // --- routes -----------------------------------------------------------------

  async function start(url) {
    const c = url.searchParams.get('c') || '';
    if (!enabled) return redirect(`/studio/#studio-signin=error&reason=not-configured`);
    if (!/^[A-Za-z0-9_-]{43}$/.test(c)) return redirect(`/studio/#studio-signin=error&reason=invalid`); // base64url SHA-256
    const state = seal({ typ: 'state', c, r: url.searchParams.get('r') === '1' ? 1 : 0, exp: secs() + STATE_SECONDS, j: b64url(randomBytes(8)) });
    const q = new URLSearchParams({
      client_id: cfg.googleId,
      redirect_uri: `${url.origin}/studio-api/google/callback`,
      response_type: 'code',
      scope: 'openid email profile',
      state,
      access_type: 'online',
      include_granted_scopes: 'false',
    });
    // Someone this device has seen before: name the account (Google's own
    // opaque id for it, never her address) and Google passes her straight
    // through if she is signed in there. Otherwise, let her choose.
    const hint = url.searchParams.get('h') || '';
    if (/^\d{6,40}$/.test(hint)) q.set('login_hint', hint);
    else q.set('prompt', 'select_account');
    return redirect(`${GOOGLE_AUTH}?${q}`);
  }

  async function callback(url) {
    // The query of our own is deliberate: Netlify hands a function's
    // query-less Location the query of the request it answers, which here
    // is Google's — the one-time code would end up in her address bar.
    const back = (fields) => redirect(`/studio/?signin=${fields.handoff ? 'ok' : 'error'}#${new URLSearchParams({ 'studio-signin': fields.handoff ? 'ok' : 'error', ...fields })}`);
    // Google (or its answer) let us down. Say where and with which of
    // Google's error codes: in the function log for the developer, and as
    // `why` for the door. Never the code, a token, the secret or an address.
    const failed = (c, step, why, detail = '') => {
      log(`[studio-gate] Google sign-in failed at ${step}: ${why}${detail ? ` (${detail})` : ''}`);
      return back({ reason: 'google', why, c });
    };
    const rawState = url.searchParams.get('state') || '';
    const state = open(rawState, 'state');
    if (!state) {
      // Ours but too old gets a kinder message than forged or garbled.
      const old = signed(rawState);
      return back({ reason: old?.typ === 'state' ? 'expired' : 'invalid' });
    }
    const c = state.c;
    if (!enabled) return back({ reason: 'not-configured', c });
    const err = url.searchParams.get('error');
    if (err === 'access_denied') return back({ reason: 'cancelled', c });
    if (err) return failed(c, 'Google’s sign-in page', word(err, 'other'), forLog(url.searchParams.get('error_description')));
    const code = url.searchParams.get('code');
    if (!code) return back({ reason: 'invalid', c });

    // The ID token comes straight from Google's token endpoint over TLS, so
    // (OpenID Connect Core §3.1.3.7) its signature needn't be re-checked;
    // its claims still are.
    let res;
    let data;
    try {
      res = await fetch(GOOGLE_TOKEN, {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' },
        body: new URLSearchParams({ code, client_id: cfg.googleId, client_secret: cfg.googleSecret, redirect_uri: `${url.origin}/studio-api/google/callback`, grant_type: 'authorization_code' }).toString(),
      });
    } catch (e) {
      return failed(c, 'the token exchange', 'unreachable', forLog(e?.cause?.code || e?.name));
    }
    try {
      data = await res.json();
    } catch {
      data = null;
    }
    if (!res.ok || !data?.id_token) {
      return failed(c, 'the token exchange', word(data?.error, res.ok ? 'no_id_token' : 'other'), `HTTP ${res.status}${data?.error_description ? `, ${forLog(data.error_description)}` : ''}`);
    }
    let claims;
    try {
      claims = JSON.parse(fromB64url(String(data.id_token).split('.')[1]));
    } catch {
      return failed(c, 'reading Google’s answer', 'unreadable_token');
    }
    if (!GOOGLE_ISSUERS.has(claims.iss)) return failed(c, 'checking Google’s answer', 'wrong_issuer');
    if (claims.aud !== cfg.googleId) return failed(c, 'checking Google’s answer', 'wrong_audience');
    if (!(claims.exp > secs() - 60)) return failed(c, 'checking Google’s answer', 'stale_token', 'is this server’s clock right?');
    const email = String(claims.email || '').toLowerCase();
    if (!email || claims.email_verified !== true) return back({ reason: 'unverified', c });
    const who = await roleOf(email);
    if (!who) return back({ reason: 'not-allowed', email, c });
    // What she is called everywhere: the name set for her in STUDIO_EDITORS
    // (or when she was invited), else her Google name without titles.
    const name = (who.name || plainName(claims.name || claims.given_name) || email.split('@')[0]).slice(0, 80);
    const extra = {};
    if (/^\d{6,40}$/.test(String(claims.sub || ''))) extra.sub = String(claims.sub);
    if (pictureUrl(claims.picture)) extra.pic = String(claims.picture);
    // Not the session: a short-lived ticket that only the tab holding the verifier can cash in.
    return back({ handoff: seal({ typ: 'handoff', c, email, name, ...extra, r: state.r, exp: secs() + HANDOFF_SECONDS }), c });
  }

  /** Google's picture URL as we would fetch it (128px, square), or null if it isn't one of theirs. */
  function pictureUrl(raw) {
    if (typeof raw !== 'string' || raw.length > 400) return null;
    let u;
    try {
      u = new URL(raw);
    } catch {
      return null;
    }
    if (u.protocol !== 'https:' || u.username || u.port || !PICTURE_HOST.test(u.hostname)) return null;
    return u.href.replace(/=s\d+(-c)?$/, '=s128-c');
  }

  /**
   * Her Google picture as a data: URL, or null. Fetched here so her browser
   * never talks to Google for it (the CSP wouldn't let it anyway). It is a
   * nicety: any trouble, or a slow answer, and she simply gets her initials.
   */
  async function picture(raw) {
    const href = pictureUrl(raw);
    if (!href) return null;
    try {
      const res = await fetch(href, { redirect: 'error', signal: AbortSignal.timeout(PICTURE_MS), headers: { accept: 'image/webp,image/jpeg,image/png' } });
      const type = String(res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
      if (!res.ok || !PICTURE_TYPES.has(type) || Number(res.headers.get('content-length') || 0) > PICTURE_MAX) return null;
      const bytes = Buffer.from(await res.arrayBuffer());
      if (!bytes.length || bytes.length > PICTURE_MAX) return null;
      return `data:${type};base64,${bytes.toString('base64')}`;
    } catch {
      return null;
    }
  }

  /** POST { handoff, verifier } → { session, remember, profile }. The one place a session is issued. */
  async function session(req) {
    let body;
    try {
      body = await req.json();
    } catch {
      body = null;
    }
    const h = open(body?.handoff, 'handoff');
    if (!h) return json(400, { reason: signed(body?.handoff)?.typ === 'handoff' ? 'expired' : 'invalid' });
    const want = Buffer.from(String(h.c));
    const got = Buffer.from(challengeOf(body.verifier ?? ''));
    if (want.length !== got.length || !timingSafeEqual(want, got)) return json(400, { reason: 'window' });
    if (!enabled) return json(400, { reason: 'not-configured' });
    if (!(await roleOf(h.email))) return json(400, { reason: 'not-allowed' });
    const profile = { name: h.name, picture: await picture(h.pic), hint: h.sub || null };
    return json(200, { session: newSession({ email: h.email, name: h.name }), remember: h.r === 1, profile });
  }

  async function gate(req, url, rest) {
    const s = readSession(req);
    if (!s) return json(401, { message: 'Your sign-in has expired. Sign in again.' });
    let who = await roleOf(s.email);
    if (!who) return json(401, { message: `${s.email} is no longer on the Studio's list of editors.` });
    const renewed = secs() - s.iat > RENEW_AFTER ? { 'x-studio-session': newSession(s) } : {};
    if (!enabled) return json(503, { message: 'The Studio’s Google sign-in is not fully set up on the server.' });

    const method = req.method.toUpperCase();
    if (method === 'GET' && rest === '/user') {
      if (who.pages && (await followPages(s.email, who.pages))) who = (await roleOf(s.email)) || who;
      return json(200, { login: loginOf(s.email), email: s.email, name: s.name, avatar_url: null, type: 'User', studio_via: 'google', studio_role: who.role, studio_publishes: who.publishes, ...(who.pages && { studio_pages: who.pages }) }, renewed);
    }

    // /repos/{owner}/{repo}… on this repository only, one of the routes above.
    // The URL parser has already resolved ./.. (also written %2e); an encoded
    // slash or backslash is something github.js never sends, so it never passes.
    if (/%2f|%5c|%00|\\/i.test(rest)) return json(403, { message: 'Not a path the Studio uses.' });
    const lower = rest.toLowerCase();
    if (!(lower === repoPrefix || lower.startsWith(`${repoPrefix}/`))) return json(403, { message: 'The Studio only works on its own repository.' });
    const sub = rest.slice(repoPrefix.length);
    if (!ROUTES.some(([m, re]) => m === method && re.test(sub))) return json(403, { message: `The Studio doesn't use ${method} ${sub || '/'}.` });
    if (!who.publishes && PUBLISHES(method, sub)) return json(403, { reason: 'asks-first', message: 'An admin of this site puts your work live.' }, renewed);

    // File contents (up to megabytes of base64) go through untouched and unparsed.
    const raw = method === 'POST' && sub === '/git/blobs' ? await req.arrayBuffer() : null;
    let body = null;
    if (!raw && !['GET', 'HEAD', 'DELETE'].includes(method)) {
      const text = await req.text();
      try {
        body = text ? JSON.parse(text) : {};
      } catch {
        return json(400, { message: 'Expected a JSON body.' });
      }
      if (!body || typeof body !== 'object' || Array.isArray(body)) return json(400, { message: 'Expected a JSON object.' });
    }

    // Narrower than GitHub would be: only what the Studio itself does.
    if (method === 'PATCH' && sub.startsWith('/git/refs/') && body.force) return json(403, { message: 'The Studio never force-moves a branch.' });
    if (method === 'DELETE' && !sub.startsWith('/git/refs/heads/studio/')) return json(403, { message: 'The Studio only deletes its own change-request branches.' });
    if (method === 'POST' && sub === '/git/refs' && !String(body.ref || '').startsWith('refs/heads/studio/')) return json(403, { message: 'The Studio only creates change-request branches.' });
    if (method === 'POST' && sub === '/pulls' && !String(body.head || '').startsWith('studio/')) return json(403, { message: 'A change request comes from a change-request branch.' });
    if (method === 'POST' && sub === '/merges' && !String(body.base || '').startsWith('studio/')) return json(403, { message: 'The Studio only brings live changes into a change request this way.' });
    if (method === 'POST' && sub === '/git/trees') {
      // On top of an existing tree, and only files the Studio edits.
      if (!/^[0-9a-f]{40}$/.test(String(body.base_tree || '')) || !Array.isArray(body.tree)) return json(403, { message: 'The Studio only saves changes on top of the current files.' });
      const stray = body.tree.find((e) => !editable(e?.path) || e.mode !== PLAIN_FILE);
      if (stray) return json(403, { message: `The Studio doesn't edit ${String(stray?.path).slice(0, 120)}.` });
    }
    if (method === 'PATCH' && /^\/issues\/\d+$/.test(sub)) body = pick(body, ['state', 'state_reason']); // resolve / reopen, nothing else
    if (method === 'PATCH' && /^\/pulls\/\d+$/.test(sub)) body = pick(body, ['title', 'body', 'state']);

    let no;
    try {
      no = await mayMove(method, sub, body, who);
    } catch (e) {
      return json(502, { message: `The Studio's server couldn't reach GitHub: ${e.message}` }, renewed);
    }
    if (no) return json(403, { message: no }, renewed);

    // Her name on the work.
    const by = s.name;
    if (method === 'POST' && sub === '/git/commits') {
      body.author = { name: by, email: cfg.email };
      delete body.committer;
    } else if (method === 'POST' && (sub === '/issues' || sub === '/pulls' || /^\/issues\/\d+\/comments$/.test(sub))) {
      const { meta, text } = parseMeta(body.body);
      // A new change request says who opened it and nothing else yet.
      body.body = formatMeta(sub === '/pulls' ? { by } : { ...meta, by }, text);
    } else if (method === 'PATCH' && /^\/pulls\/\d+$/.test(sub) && typeof body.body === 'string') {
      // Editing a description keeps whoever opened the change request — and
      // doesn't put her name on one a GitHub-signed-in colleague opened.
      const cur = await github('GET', `/repos/${owner}/${repoName}${sub}`);
      const was = cur.ok ? parseMeta((await cur.json()).body).meta : {};
      const { meta: want, text } = parseMeta(body.body);
      const meta = { ...(typeof was.by === 'string' && was.by && { by: was.by }), ...nextAsk(was, want, { by, now: new Date(now()).toISOString(), mayAnswer: who.publishes }) };
      body.body = Object.keys(meta).length ? formatMeta(meta, text) : text;
    } else if ((method === 'PUT' && /\/merge$/.test(sub)) || (method === 'POST' && sub === '/merges')) {
      const t = trailer(by);
      body.commit_message = body.commit_message ? `${body.commit_message}\n\n${t}` : t;
    }

    const headers = {};
    for (const h of ['accept', 'if-none-match', 'content-type']) {
      const v = req.headers.get(h);
      if (v) headers[h] = v;
    }
    if (body || raw) headers['content-type'] = 'application/json';
    let res;
    try {
      res = await github(method, `/repos/${owner}/${repoName}${sub}${url.search}`, { headers, body: raw ?? (body ? JSON.stringify(body) : undefined) });
    } catch (e) {
      return json(502, { message: `The Studio's server couldn't reach GitHub: ${e.message}` }, renewed);
    }
    const out = { ...ALWAYS, ...renewed };
    for (const h of PASS_HEADERS) {
      const val = res.headers.get(h);
      if (val) out[h] = val;
    }
    const data = res.status === 204 || res.status === 304 ? null : await res.arrayBuffer();

    // GitHub refusing the SERVER's credential must not look like HER sign-in
    // failing (the Studio would sign her out, she would sign in, and so on).
    // Rate limits are the one 403 that is about the moment, not the credential.
    if (res.status === 401 || res.status === 403) {
      let said = '';
      try {
        said = JSON.parse(Buffer.from(data).toString('utf8')).message || '';
      } catch {
        /* not JSON */
      }
      const limited = res.status === 403 && (res.headers.get('x-ratelimit-remaining') === '0' || res.headers.get('retry-after') || /rate limit/i.test(said));
      if (!limited) {
        const what = res.status === 401 ? 'GitHub didn’t accept the credential the Studio’s server uses' : 'GitHub wouldn’t let the Studio’s server do this';
        return json(500, { message: `${what}${said ? ` (“${said}”)` : ''}. This isn’t about your sign-in: ask the site’s developer to check the GitHub App or token.` }, renewed);
      }
    }
    return new Response(data, { status: res.status, headers: out });
  }

  // --- the site's visitor numbers -------------------------------------------
  // For editors only: a Google session (as for the gate), or — for those who
  // sign in to the Studio with GitHub — a GitHub token that can push to the
  // repository. GitHub's answer is remembered for a few minutes per token.
  const pushers = new Map(); // sha256(token) → until (ms)
  // 'push' (may), 'no' (a real token without push access), 'invalid'.
  async function canPush(token) {
    const id = createHash('sha256').update(token).digest('hex');
    if ((pushers.get(id) || 0) > now()) return 'push';
    let res;
    try {
      res = await fetch(`${GITHUB_API}/repos/${owner}/${repoName}`, {
        headers: { accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28', 'user-agent': 'neoflix-studio-gate', authorization: `Bearer ${token}` },
      });
    } catch {
      return 'no';
    }
    if (res.status === 401) return 'invalid';
    const data = res.ok ? await res.json().catch(() => null) : null;
    if (!data?.permissions?.push) return 'no';
    pushers.set(id, now() + 10 * 60 * 1000);
    return 'push';
  }

  /** null when she may read the editors' numbers and diary, else the answer to give. Someone who keeps certain pages may not: what was sent in has addresses in it. */
  async function editorsOnly(req, what) {
    const m = /^Bearer\s+(\S+)$/i.exec(req.headers.get('authorization') || '');
    if (!m) return json(401, { message: `Sign in to the Studio to see ${what}.` });
    // 401 means "sign in again" to the Studio; 403 means signed in, but not an editor.
    const s = readSession(req);
    const who = s && (await roleOf(s.email));
    const said = s ? (who && !who.pages ? 'push' : 'no') : m[1].startsWith(SESSION_PREFIX) ? 'invalid' : await canPush(m[1]);
    if (said === 'invalid') return json(401, { message: `Your sign-in has expired. Sign in again to see ${what}.` });
    if (said !== 'push') return json(403, { message: `Only the site’s editors can see ${what}.` });
    return null;
  }

  async function visitNumbers(req, url) {
    const no = await editorsOnly(req, 'visitor numbers');
    if (no) return no;
    const v = typeof visits === 'function' ? visits() : visits;
    if (!v) return json(503, { message: 'Visitor numbers aren’t collected here.' });
    const year = url.searchParams.get('year');
    const out = /^20\d\d$/.test(year || '') ? await v.yearReport(Number(year)) : await v.report({ days: url.searchParams.get('days') });
    // Now and then, put days past keeping away in their year.
    if (Math.random() < 0.05) v.prune().catch((e) => log(`visits: prune failed: ${e.message}`));
    return json(200, out);
  }

  // --- Site health's diary ----------------------------------------------------
  async function diaryPage(req) {
    const no = await editorsOnly(req, 'the diary');
    if (no) return no;
    const d = typeof diary === 'function' ? diary() : diary;
    if (!d) return json(503, { message: 'The diary isn’t kept here.' });
    if (req.method === 'GET') return json(200, await d.read());
    const text = await req.text();
    if (text.length > 200000) return json(413, { message: 'Too much for the diary at once.' });
    let body;
    try {
      body = JSON.parse(text);
    } catch {
      return json(400, { message: 'Expected a JSON body.' });
    }
    if (!body || !Array.isArray(body.findings)) return json(400, { message: 'Expected { findings: [...] }.' });
    return json(200, await d.record(body.findings));
  }

  // --- what visitors sent in ----------------------------------------------------
  /** GET → what waits, and who asked to hear about theirs; POST { id, do, of }: `do` a function of server/contributions.js, `of` for 'told'. Putting one on its page is a change like any other: this only keeps the list. */
  async function contributionsPage(req) {
    const no = await editorsOnly(req, 'what was sent in');
    if (no) return no;
    const c = typeof contributions === 'function' ? contributions() : contributions;
    if (!c) return json(503, { message: 'Nothing can be sent in here.' });
    if (req.method === 'GET') return json(200, { waiting: await c.list(), asked: await c.asked() });
    let body;
    try {
      body = JSON.parse((await req.text()).slice(0, 8000));
    } catch {
      body = null;
    }
    if (typeof body?.id !== 'string' || !['take', 'live', 'remove', 'told', 'forget'].includes(body.do)) return json(400, { message: 'Expected { id, do }.' });
    if (body.do === 'told' && !(Array.isArray(body.of) && body.of.every((x) => typeof x === 'string' && x.length <= 64))) return json(400, { message: 'Expected { of: [ids] }.' });
    const more = { take: readSession(req)?.name || null, told: body.of }[body.do];
    return json(200, { found: await c[body.do](body.id, more) });
  }

  // --- accounts: admins invite and remove moderators ---------------------------
  const logins = new Map(); // sha256(token) → { login, until }
  /** The GitHub login behind a token that can push, for the log. */
  async function githubLogin(token) {
    const id = createHash('sha256').update(token).digest('hex');
    const hit = logins.get(id);
    if (hit && hit.until > now()) return hit.login;
    let login = null;
    try {
      const res = await fetch(`${GITHUB_API}/user`, { headers: { accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28', 'user-agent': 'neoflix-studio-gate', authorization: `Bearer ${token}` } });
      login = res.ok ? String((await res.json())?.login || '') || null : null;
    } catch {
      login = null;
    }
    logins.set(id, { login, until: now() + 10 * 60 * 1000 });
    return login;
  }

  /** → { by, fresh } for an admin, or the answer to give anyone else. */
  async function adminOf(req) {
    const m = /^Bearer\s+(\S+)$/i.exec(req.headers.get('authorization') || '');
    if (!m) return json(401, { message: 'Sign in to the Studio to manage who can edit.' });
    const s = readSession(req);
    if (s) {
      const who = await roleOf(s.email);
      if (!who) return json(401, { message: `${s.email} is no longer on the Studio's list of editors.` });
      if (who.role !== 'admin') return json(403, { reason: 'not-admin', message: 'Only the site’s admins can see and change who can edit.' });
      return { by: s.email, fresh: secs() - s.since <= FRESH_SECONDS };
    }
    if (m[1].startsWith(SESSION_PREFIX)) return json(401, { message: 'Your sign-in has expired. Sign in again.' });
    const said = await canPush(m[1]);
    if (said === 'invalid') return json(401, { message: 'Your sign-in has expired. Sign in again.' });
    if (said !== 'push') return json(403, { reason: 'not-admin', message: 'Only the site’s admins can see and change who can edit.' });
    const login = await githubLogin(m[1]);
    // GitHub's own sign-in is the fresh one here: whoever holds a token that
    // can push could change this code anyway.
    return { by: login ? `@${login} on GitHub` : 'GitHub', fresh: true };
  }

  const NO_PAGES = `Choose at least one page of the site, and at most ${MAX_PAGES}.`;
  /** The pages in a request: a list, null for the whole site, undefined when it is neither. */
  const pagesIn = ({ pages = null }) => (pages === null ? null : Array.isArray(pages) && pages.length && pages.length <= MAX_PAGES && pages.every(isGrantable) ? pages : undefined);

  async function accountsPage(req) {
    const me = await adminOf(req);
    if (me instanceof Response) return me;
    const a = accountsStore();
    if (!a) return json(503, { message: 'Accounts aren’t kept here.' });
    const answer = async () => {
      const d = await a.read();
      return json(200, {
        you: { by: me.by, fresh: me.fresh, freshSeconds: FRESH_SECONDS },
        invites: cfg.invites,
        limits: { perDay: INVITES_PER_DAY, max: MAX_MODERATORS },
        admins: [...cfg.editors].map(([email, name]) => ({ email, name })),
        moderators: Object.entries(d.moderators)
          .map(([email, m]) => ({ email, ...m }))
          .sort((x, y) => String(x.at).localeCompare(String(y.at))),
        log: d.log.slice(-100).reverse(),
      });
    };
    if (req.method === 'GET') {
      if (enabled) for (const [email, m] of Object.entries((await a.read()).moderators)) if (m.pages) await followPages(email, m.pages);
      return answer();
    }

    const text = await req.text();
    if (text.length > 10000) return json(413, { message: 'Too much at once.' });
    let body;
    try {
      body = JSON.parse(text);
    } catch {
      body = null;
    }
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!emailOk(email)) return json(400, { reason: 'email', message: 'That isn’t an email address.' });
    try {
      if (req.method === 'POST') {
        if (!cfg.invites) return json(409, { reason: 'invites-off', message: 'Invitations are switched off for this site (STUDIO_INVITES in Netlify).' });
        if (!me.fresh) return json(403, { reason: 'fresh-sign-in', message: 'To invite someone, sign in with Google again first. It keeps a stolen sign-in from letting others in.' });
        if (cfg.editors.has(email)) return json(409, { reason: 'admin', message: `${email} is an admin already.` });
        const name = typeof body.name === 'string' ? plainName(body.name).slice(0, 80) || null : null;
        const pages = pagesIn(body);
        if (pages === undefined) return json(400, { reason: 'pages', message: NO_PAGES });
        await a.invite({ email, name, by: me.by, publishes: body.publishes !== false, pages });
      } else if (req.method === 'PATCH') {
        if (cfg.editors.has(email)) return json(409, { reason: 'admin', message: `${email} is an admin, and admins can always publish.` });
        if ('pages' in body) {
          const pages = pagesIn(body);
          if (pages === undefined) return json(400, { reason: 'pages', message: NO_PAGES });
          const has = (await a.moderator(email))?.pages || null;
          if (!me.fresh && widens(has, pages)) return json(403, { reason: 'fresh-sign-in', message: 'To let someone change more, sign in with Google again first.' });
          await a.setPages({ email, by: me.by, pages });
          return await answer();
        }
        if (typeof body.publishes !== 'boolean') return json(400, { reason: 'publishes', message: 'Say whether they may publish.' });
        // Giving someone more needs a fresh sign-in, as inviting does; taking it back never waits.
        if (body.publishes && !me.fresh) return json(403, { reason: 'fresh-sign-in', message: 'To let someone publish, sign in with Google again first.' });
        await a.setPublishes({ email, by: me.by, publishes: body.publishes });
      } else {
        if (cfg.editors.has(email)) return json(409, { reason: 'admin', message: `${email} is an admin: only the site’s owner can change that, in Netlify.` });
        await a.remove({ email, by: me.by });
      }
    } catch (e) {
      if (e instanceof AccountsError) return json(409, { reason: e.reason, message: e.message });
      throw e;
    } finally {
      known.delete(email);
    }
    return answer();
  }

  // --- who holds what -----------------------------------------------------------
  async function holdersPage(req) {
    const me = await adminOf(req);
    if (me instanceof Response) return me;
    const has = (k) => (missing.some((m) => m.startsWith(`${k} (`) || m === k) && v(k) ? 'unusable' : v(k) ? 'set' : 'missing');
    const kind = cfg.token ? 'token' : key ? 'app' : null;
    // Without a credential of its own the server asks as the admin who is
    // signed in with GitHub (nobody else can be, then).
    const theirs = (path) => fetch(GITHUB_API + path, { method: 'GET', headers: { accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28', 'user-agent': 'neoflix-studio-gate', authorization: req.headers.get('authorization') } });
    const names = ['STUDIO_GOOGLE_CLIENT_ID', 'STUDIO_GOOGLE_CLIENT_SECRET', 'STUDIO_EDITORS', 'STUDIO_SESSION_SECRET', 'STUDIO_GITHUB_APP_ID', 'STUDIO_GITHUB_APP_PRIVATE_KEY', 'STUDIO_GITHUB_TOKEN'];
    return json(
      200,
      await readHolders({
        kind,
        repo: `${owner}/${repoName}`,
        settings: Object.fromEntries(names.map((k) => [k, has(k)])),
        onNetlify: !!v('SITE_ID'),
        admins: cfg.editors.size,
        accounts: accountsStore(),
        github: kind ? (path) => github('GET', path) : theirs,
        app: () => appCall('GET', '/app'),
        now,
      })
    );
  }

  // --- a newer Studio -----------------------------------------------------------
  let news = null; // kept an hour: it changes seldom, and every admin asks
  async function newsPage(req) {
    const me = await adminOf(req);
    if (me instanceof Response) return me;
    if (!news || news.until < now()) {
      const headers = { accept: 'application/vnd.github.raw+json' };
      const own = !!cfg.token || !!key;
      const read = async (repo, path) => {
        const p = `/repos/${repo}/contents/${path}`;
        const res = own ? await github('GET', p, { headers }) : await fetch(GITHUB_API + p, { headers: { ...headers, 'x-github-api-version': '2022-11-28', 'user-agent': 'neoflix-studio-gate', authorization: req.headers.get('authorization') } });
        if (res.ok) return res.text();
        // A credential kept to this site's repository may not reach another; a public one answers anybody.
        if (repo !== `${owner}/${repoName}`) {
          const open = await fetch(GITHUB_API + p, { headers: { ...headers, 'x-github-api-version': '2022-11-28', 'user-agent': 'neoflix-studio-gate' } });
          if (open.ok) return open.text();
        }
        if (res.status === 404) return null;
        throw new Error(`GitHub answered ${res.status}`);
      };
      const asked = { until: now() + 60 * 60 * 1000, said: readNews({ repo: `${owner}/${repoName}`, read }) };
      news = asked;
      asked.said.catch(() => {
        if (news === asked) news = null;
      });
    }
    try {
      return json(200, await news.said);
    } catch {
      return json(502, { message: 'What is new couldn’t be fetched just now.' });
    }
  }

  // --- setting up -------------------------------------------------------------
  // Asked by anyone, so what it asks Google and GitHub in turn is kept a while.
  let setup = null;
  async function setupPage() {
    if (!setup || setup.until < now()) {
      const read = readSetup({
        googleClient: {
          id: cfg.googleId,
          secret: cfg.googleSecret,
          tried: async () => {
            const body = new URLSearchParams({ code: 'setup-check', client_id: cfg.googleId, client_secret: cfg.googleSecret, redirect_uri: `https://${SITE_HOST}/studio-api/google/callback`, grant_type: 'authorization_code' }).toString();
            const res = await fetch(GOOGLE_TOKEN, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body });
            return (await res.json())?.error || null;
          },
        },
        githubWork: {
          appId: cfg.appId,
          appKey: cfg.appKey,
          readable: !!key,
          token: cfg.token,
          app: () => appCall('GET', '/app'),
          installation: () => appCall('GET', `/repos/${owner}/${repoName}/installation`),
          repository: () => github('GET', `/repos/${owner}/${repoName}`),
        },
        editors: { given: !!v('STUDIO_EDITORS'), count: cfg.editors.size },
        secret: cfg.secret,
      });
      setup = { until: now() + 20 * 1000, read };
    }
    const steps = await setup.read;
    // Once all of it works there is nothing to look at again soon.
    if (Object.values(steps).every((s) => s.state === 'done')) setup.until = now() + 10 * 60 * 1000;
    // The project's name at Netlify only makes the link to its settings; not said once it isn't needed.
    const open = Object.values(steps).some((s) => s.state !== 'done');
    return json(200, { enabled, steps, project: (open && v('SITE_NAME')) || null });
  }

  async function handle(req) {
    const url = new URL(req.url);
    const p = url.pathname;
    try {
      if (p === '/studio-api/google/config') return json(200, { enabled, missing });
      if (p === '/studio-api/google/setup' && req.method === 'GET') return await setupPage();
      if (p === '/studio-api/google/start' && req.method === 'GET') return await start(url);
      if (p === '/studio-api/google/callback' && req.method === 'GET') return await callback(url);
      if (p === '/studio-api/google/session' && req.method === 'POST') return await session(req);
      if (p.startsWith('/studio-api/gate/')) return await gate(req, url, p.slice('/studio-api/gate'.length));
      if (p === '/studio-api/visits' && req.method === 'GET') return await visitNumbers(req, url);
      if (p === '/studio-api/diary' && (req.method === 'GET' || req.method === 'POST')) return await diaryPage(req);
      if (p === '/studio-api/contributions' && (req.method === 'GET' || req.method === 'POST')) return await contributionsPage(req);
      if (p === '/studio-api/accounts' && ['GET', 'POST', 'PATCH', 'DELETE'].includes(req.method)) return await accountsPage(req);
      if (p === '/studio-api/news' && req.method === 'GET') return await newsPage(req);
      if (p === '/studio-api/holders' && req.method === 'GET') return await holdersPage(req);
      return json(404, { message: 'Not found.' });
    } catch (e) {
      return json(500, { message: `The Studio's server failed: ${e.message}` });
    }
  }

  return { handle, enabled, missing };
}
