/**
 * workspace.js — the Studio's working state, and every action that
 * changes content.
 *
 * Mental model (GitBook's, on top of git):
 *
 *   live branch      what the site is built from (`main` on GitHub; locally
 *                    whatever branch is checked out).
 *   change request   a `studio/*` branch + PR. Edits land there, get a
 *                    preview, get reviewed, then merge to live.
 *   draft            an edit not yet saved to any branch. Every keystroke
 *                    updates a draft (kept in IndexedDB, so a crash or a
 *                    closed tab loses nothing); a save turns ALL of the
 *                    current branch's drafts into ONE commit.
 *
 * A file's content as the Studio sees it = its draft if there is one, else
 * the branch's copy. Nothing here knows about markdown — pages, SUMMARY.md,
 * JS content files and uploaded images are all just paths with text or
 * bytes. Editors parse and serialise; the workspace stores and commits.
 *
 * Conflicts: every draft remembers the version of its file it was edited
 * from (`baseSha`: the blob sha, or null for "no file yet"). Right before
 * each commit, the save compares those against the branch as it is at that
 * moment — not against anything cached, which a tab switch, a reopened
 * Studio or "Bring in live changes" may have moved on. If a file changed
 * underneath a draft, the save stops and the UI asks whose version wins,
 * per file. In local mode "the branch" is the working tree, so uncommitted
 * hand edits count as someone else's change too.
 */
import { createStore, useStore } from './store.js';
import { settings } from './settings.js';
import { idbEntries, idbSet, idbDel, idbGet, idbLasts } from './idb.js';
import { gitBlobSha, base64ToBytes, mimeFor } from '../lib/gitsha.js';
import { STUDIO, docRel, isDocPath } from '../config.js';
import { StudioError, branchForTitle } from '../../core/backends/contract.js';
import { summarize, joinSummary, splitSummary } from '../../core/changeSummary.js';
import { LocalBackend } from '../../core/backends/local.js';
import { GitHubBackend } from '../../core/backends/github.js';
import { loadToken, saveToken, clearToken, replaceToken, isRemembered } from '../../core/backends/githubAuth.js';
import { isGateSession, GATE_API, takeGoogleRedirect, finishGoogleSignIn, startGoogleSignIn, sessionInfo } from '../lib/googleSignIn.js';
import { loadProfile, callName } from '../lib/profile.js';
import { toast, clearToasts } from '../components/toast.js';
import { quote } from '../lib/quote.js';
import { whyNotSaved } from '../../core/saveError.js';
import { mayTouch } from '../../core/grants.js';
import { changesFor, combineFile, combining } from '../../core/combining.js';
import { finish } from '../../core/combine.js';
import { namesIn, onlyWords } from '../../core/onlyWords.js';
import { ADDRESS_FILES, MOVED, LEGACY, movedSince, pastOf, readMoved, relink, settle, slugOf } from '../../core/addresses.js';
import { headingsOf, relinkHeadings, renamedHeadings } from '../../core/headings.js';

export const ws = createStore({
  phase: 'boot', // 'boot' | 'signin' | 'ready' | 'fatal'
  arrived: null, // when she walked in through the door this page load (ms), else null
  error: null,
  notice: null, // a calm word for the front door: 'signed-out' | 'expired'
  // Coming back from Google: who is arriving and how far along we are
  // ({ step: 'signin' | 'opening' | 'pages', name, picture }), shown on the
  // door's stage instead of a bare spinner. null on an ordinary start.
  arrival: null,
  // Her sign-in stopped working while she was at work ({ message, snoozed }).
  // Nothing is lost: drafts are on this device. See signInAgain().
  reauth: null,
  kind: null,
  user: null,
  repo: null,
  live: null, // live branch name
  branch: null, // branch being edited
  head: null, // head of `branch` our cache is based on
  files: [], // [{ path, sha, size }] under docsRoot on `branch`
  drafts: {}, // path → Draft (current branch only)
  save: { status: 'idle', at: null, error: null, conflicts: null },
  combine: null, // a change request to be put together with live (combineWithLive)
  crs: [],
  pending: {}, // branch → { title, description } for change requests not yet saved
  threads: [],
  rev: 0, // bumps whenever cached file content changes (re-read signal)
});

export const useWs = (selector) => useStore(ws, selector);

let backend = null;
export const getBackend = () => backend;

/** Whether this person's work goes live by their own hand; else an admin merges it (server/accounts.js). */
export const mayPublish = (s = ws.get()) => s.user?.publishes !== false;
/** What someone who keeps certain pages (core/grants.js) can't do, in words, or null. The gate refuses it anyway; this is before a word is typed for nothing. */
function notTheirs(path, is) {
  const pages = ws.get().user?.pages;
  if (!pages) return null;
  const was = ws.get().files.some((f) => f.path === path);
  return mayTouch(pages, path, { was, is }) ? null : new StudioError('invalid', 'That isn’t one of the pages you keep. Ask an admin of the site.');
}
/** Do edits made on live start a change request? Always, for someone who can't publish. */
const viaChangeRequests = () => !mayPublish() || settings.get().publishMode === 'change-requests';

// path → { content?, base64?, sha } for the current branch (outside React state)
let cache = new Map();
let inflight = new Map();

// Drafts and pending change requests are kept per backend, repository and
// person: another account or repository in the same browser never sees,
// let alone commits, someone else's unsaved work.
const scope = () => {
  const { kind, repo, user } = ws.get();
  return `${kind}:${repo ? `${repo.owner}/${repo.name}` : '?'}:${user?.login || user?.name || '?'}`;
};
const draftPrefix = (branch) => `draft:${scope()}:${branch}:`;
const draftKey = (branch, path) => `${draftPrefix(branch)}${path}`;
const pendingKey = (branch) => `pendingcr:${scope()}:${branch}`;

// ---------------------------------------------------------------------------
// boot & sign-in
// ---------------------------------------------------------------------------

// Coming back from Google: read (and wipe) the address-bar fragment before
// the router can treat it as a route. See lib/googleSignIn.js.
let signInReturn = null;
export function takeSignInReturn() {
  signInReturn = takeGoogleRedirect();
}

/** A GitHub token talks to GitHub (via the proxy); a Google session talks to the gate. */
function backendFor(token) {
  const repo = { owner: STUDIO.repo.owner, repo: STUDIO.repo.name, token, onUnauthorized: lostSignIn };
  return isGateSession(token) ? new GitHubBackend({ ...repo, apiBase: GATE_API, onSession: replaceToken }) : new GitHubBackend(repo);
}

// Long enough to read "Welcome back, …" when everything else is instant.
const ARRIVAL_MIN_MS = 900;
let arrivedAt = 0;
const REAUTH_KEY = 'neoflix-studio-reauth'; // set while away at Google from the "sign in again" prompt

export async function boot() {
  let returned = signInReturn;
  signInReturn = null;
  const known = returned?.handoff ? loadProfile() : null;
  ws.set({ phase: 'boot', error: null, notice: null, reauth: null, arrival: returned?.handoff ? { step: 'signin', name: known?.name || null, picture: known?.picture || null, returning: !!known } : null });
  try {
    // Only `npm run studio` (the Vite dev server) serves the local API.
    if (import.meta.env.DEV && (await LocalBackend.available())) {
      return await connect(new LocalBackend());
    }
    // Back from Google: trade the handoff for the session (stored on success).
    if (returned?.handoff) {
      returned = await finishGoogleSignIn(returned);
      if (returned.ok) {
        arrivedAt = Date.now();
        ws.set({ arrival: { step: 'opening', name: returned.profile?.name || known?.name || null, picture: returned.profile?.picture || null, returning: !!known } });
      }
    }
    const token = loadToken();
    if (!token) return ws.set({ phase: 'signin', kind: 'github', error: returned?.error || null, arrival: null });
    // A session that has run out doesn't need a round trip to say so.
    const info = sessionInfo(token);
    if (info && info.exp * 1000 < Date.now()) {
      clearToken();
      return ws.set({ phase: 'signin', kind: 'github', notice: 'expired', arrival: null });
    }
    await connect(backendFor(token));
  } catch (e) {
    const gate = isGateSession(loadToken());
    // Through the gate only a 401 is about HER sign-in; anything else is the
    // server's own trouble with GitHub, which signing in again can't fix.
    if (e?.code === 'auth' && (!gate || e.detail?.status === 401)) {
      clearToken();
      // The gate words its refusals for people ("Your sign-in has expired…").
      const said = gate ? e.detail?.github?.message : null;
      return ws.set({ phase: 'signin', kind: 'github', error: said || e.message, arrival: null });
    }
    ws.set({ phase: 'fatal', arrival: null, error: (gate && e?.detail?.github?.message) || e?.message || String(e) });
  }
}

export async function signInWithToken(token, { remember = false } = {}) {
  const b = backendFor(token);
  await connect(b); // throws on a bad token, before we store it
  saveToken(token, { remember });
}

/** Unsaved edits stay in this browser (IndexedDB) and come back with the next sign-in. */
export async function signOut() {
  if (backend) {
    await flushEditors();
    await flushPersist();
  }
  clearTimeout(autosaveTimer);
  clearToasts();
  clearToken();
  backend = null;
  cache = new Map();
  ws.set({ phase: 'signin', notice: 'signed-out', error: null, reauth: null, arrival: null, user: null, repo: null, drafts: {}, crs: [], threads: [] });
}

/**
 * A call came back 401 while she was working: the sign-in ran out, or was
 * withdrawn. Nothing is thrown away — the Studio stays as it is, saving
 * stops, and <Reauth> asks her to sign in again.
 */
function lostSignIn(message) {
  const s = ws.get();
  if (s.phase !== 'ready') return; // while starting up, boot() deals with it
  clearTimeout(autosaveTimer);
  if (!s.reauth) ws.set({ reauth: { message: message || null, snoozed: false } });
}

/** "Not now": keep reading; the top of the page keeps saying she is signed out. */
export function snoozeReauth() {
  if (ws.get().reauth) ws.set((s) => ({ reauth: { ...s.reauth, snoozed: true } }));
}
export function showReauth() {
  if (ws.get().reauth) ws.set((s) => ({ reauth: { ...s.reauth, snoozed: false } }));
}

/**
 * Sign in again without losing the page or the work: drafts are written
 * to this device first, the route is remembered across the trip to Google
 * (lib/googleSignIn.js), and the same account is asked for.
 */
export async function signInAgain() {
  await flushEditors();
  await flushPersist();
  if (!isGateSession(loadToken())) return signOut(); // GitHub: back to the front door
  try {
    sessionStorage.setItem(REAUTH_KEY, '1');
  } catch {
    /* unavailable */
  }
  return startGoogleSignIn({ remember: isRemembered(), hint: loadProfile()?.hint || null });
}

async function connect(b) {
  const init = await b.init();
  const { repo } = init;
  let { user } = init;
  // Her Google picture never goes through GitHub: it is on this device (lib/profile.js).
  if (user?.via === 'google') user = { ...user, avatarUrl: loadProfile()?.picture || null };
  if (ws.get().arrival) ws.set((s) => ({ arrival: { ...s.arrival, step: 'pages', name: s.arrival.name || user?.name || null, picture: s.arrival.picture || user?.avatarUrl || null } }));
  backend = b;
  const remembered = sessionStorage.getItem('neoflix-studio-branch');
  ws.set({ kind: b.kind, user, repo, live: repo.defaultBranch });
  const pendingEntries = await idbEntries(`pendingcr:${scope()}:`);
  ws.set({ pending: Object.fromEntries(pendingEntries.map(([, v]) => [v.branch, v])) });
  let branch = repo.defaultBranch;
  if (remembered && remembered !== branch) {
    try {
      await b.head(remembered);
      branch = remembered;
    } catch {
      /* the CR was merged or deleted meanwhile */
    }
  }
  await enterBranch(branch, { quiet: true });
  const arriving = !!ws.get().arrival;
  if (arriving) await new Promise((r) => setTimeout(r, Math.max(0, ARRIVAL_MIN_MS - (Date.now() - arrivedAt))));
  ws.set({ phase: 'ready', arrival: null, arrived: arriving ? Date.now() : null });
  if (arriving) greetBack(user);
  refreshChangeRequests();
  refreshThreads();
  published(false);
  meetTabs();
}

/** Is what was published on the site yet? (lib/goneLive.js, which reads this file: hence loaded when needed) */
function published(mine = true) {
  import('../lib/goneLive.js').then((m) => m.watchGoneLive({ mine })).catch(() => {});
}

/** Back from signing in again mid-work: say that nothing was lost. */
function greetBack(user) {
  let again = false;
  try {
    again = sessionStorage.getItem(REAUTH_KEY) === '1';
    sessionStorage.removeItem(REAUTH_KEY);
  } catch {
    /* unavailable */
  }
  const n = Object.keys(ws.get().drafts).length;
  const who = callName(user?.name);
  if (again) toast(n ? `You’re signed in again${who ? `, ${who}` : ''} — your ${n === 1 ? 'unsaved edit is' : `${n} unsaved edits are`} right where you left ${n === 1 ? 'it' : 'them'}.` : `You’re signed in again${who ? `, ${who}` : ''}. Nothing was lost.`, { tone: 'success', timeout: 6000 });
  else if (n) toast(`Your ${n === 1 ? 'unsaved edit is' : `${n} unsaved edits are`} still here from last time.`, { timeout: 6000 });
}

// ---------------------------------------------------------------------------
// branches
// ---------------------------------------------------------------------------

/**
 * Edit another branch. Keystrokes an editor is still holding land on the
 * branch they were typed on, and a save in flight finishes first — its
 * results belong to the branch it started on.
 */
export const switchBranch = (branch, opts = {}) =>
  whileSwitching(async () => {
    await flushEditors();
    if (saving) await saving.catch(() => {});
    await flushPersist();
    return enterBranch(branch, opts);
  });

// On the way from one branch to another nothing is saved: a save would take
// the edits of the one to the other. They are kept on this device meanwhile.
let switching = null;
function whileSwitching(work) {
  clearTimeout(autosaveTimer);
  const before = switching;
  const mine = (async () => {
    await before?.catch(() => {});
    return work();
  })();
  switching = mine;
  const done = () => {
    if (switching === mine) switching = null;
  };
  mine.then(done, () => {
    done();
    if (Object.keys(ws.get().drafts).length) scheduleAutosave(); // still where she was
  });
  return mine;
}

// Set while drafts were just carried from one branch to another: an editor
// whose write was already on its way still names the old branch.
let carried = null;
/** Did a save just take everyone's edits from the one branch to the other? Then an editor has the same text before it as a moment ago. */
export const tookEdits = (from, to) => carried?.from === from && carried.to === to;

/**
 * `carry`: take the current drafts along (in memory, so nothing typed
 * while the network calls run is lost) instead of loading the branch's own.
 */
async function enterBranch(branch, { quiet = false, carry = false } = {}) {
  const [head, files] = await Promise.all([backend.head(branch), backend.listTree(branch, STUDIO.docsRoot)]);
  let drafts;
  const from = ws.get().branch;
  if (carry) {
    drafts = { ...ws.get().drafts };
    for (const d of Object.values(drafts)) {
      clearTimeout(persistTimers.get(d.path));
      persistTimers.delete(d.path);
      idbSet(draftKey(branch, d.path), d).catch(() => {});
      idbDel(draftKey(from, d.path)).catch(() => {});
    }
    carried = { from, to: branch };
  } else {
    const entries = await idbEntries(draftPrefix(branch));
    drafts = Object.fromEntries(entries.map(([, d]) => [d.path, d]));
    carried = null;
    replaced.clear();
    taken.clear();
    for (const d of Object.values(drafts)) if (d.content != null) taken.set(d.path, { sha: d.baseSha ?? null, text: d.content });
  }
  cache = new Map();
  inflight = new Map();
  sessionStorage.setItem('neoflix-studio-branch', branch);
  ws.set((s) => ({ branch, head, files, drafts, rev: s.rev + 1, save: { status: Object.keys(drafts).length ? 'dirty' : 'idle', at: null, error: null, conflicts: null } }));
  if (!quiet && branch !== ws.get().live) {
    const cr = ws.get().crs.find((c) => c.branch === branch);
    toast(`Now editing ${cr ? quote(cr.title) : branch}`);
  }
}

/** Re-read the branch from the backend (someone else may have saved). */
export async function refresh() {
  if (ws.get().reauth) return; // signed out: every call would only say so again
  if (saving) await saving.catch(() => {});
  const { branch, head } = ws.get();
  const now = await backend.head(branch);
  if (now !== head) {
    const files = await backend.listTree(branch, STUDIO.docsRoot);
    if (ws.get().branch !== branch || saving) return; // moved on meanwhile
    cache = new Map();
    inflight = new Map();
    ws.set((s) => ({ head: now, files, rev: s.rev + 1 }));
  }
  refreshChangeRequests();
  refreshThreads();
}

// ---------------------------------------------------------------------------
// reading
// ---------------------------------------------------------------------------

async function loadBase(path) {
  if (cache.has(path)) return cache.get(path);
  if (inflight.has(path)) return inflight.get(path);
  const { branch } = ws.get();
  const map = cache;
  const p = backend
    .readFile(branch, path)
    .then((r) => {
      const entry = r ? { content: r.content, sha: r.sha } : { content: null, sha: null };
      inflight.delete(path);
      // A save may have landed while this read was in flight: its entry is
      // newer than what we just fetched, so never overwrite it.
      if (map !== cache) return entry;
      if (!cache.has(path)) cache.set(path, entry);
      return cache.get(path);
    })
    .catch((e) => {
      inflight.delete(path);
      throw e;
    });
  inflight.set(path, p);
  return p;
}

/** The branch's copy, ignoring drafts. null if the file doesn't exist. */
export async function readBase(path) {
  return (await loadBase(path)).content;
}

/** What the Studio shows: the draft if there is one, else the branch copy. */
export async function readText(path) {
  const d = ws.get().drafts[path];
  if (d) return d.delete ? null : d.content ?? null;
  return readBase(path);
}

/**
 * What the Studio shows, plus the version of the file it's based on —
 * editors hand that back with their writes, so a draft always records the
 * version its writer actually saw.
 */
export async function readVersion(path) {
  const d = ws.get().drafts[path];
  if (d) return { text: d.delete ? null : d.content ?? null, baseSha: d.baseSha ?? null };
  const base = await loadBase(path);
  return { text: base.content, baseSha: base.sha };
}

/** Synchronous peek (undefined = not loaded yet). */
export function peekText(path) {
  const d = ws.get().drafts[path];
  if (d) return d.delete ? null : d.content;
  return cache.get(path)?.content;
}

/** Text of many files at once (search, health checks, media usage). */
export async function readMany(paths, { concurrency = 8 } = {}) {
  const out = {};
  const queue = [...paths];
  const worker = async () => {
    while (queue.length) {
      const p = queue.shift();
      try {
        out[p] = await readText(p);
      } catch {
        out[p] = null;
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, queue.length || 1) }, worker));
  return out;
}

/** Files under docsRoot as the Studio sees them (drafts overlaid). */
export function listFiles(state = ws.get()) {
  const byPath = new Map(state.files.map((f) => [f.path, { ...f }]));
  for (const d of Object.values(state.drafts)) {
    if (!d.path.startsWith(`${STUDIO.docsRoot}/`)) continue;
    if (d.delete) byPath.delete(d.path);
    else byPath.set(d.path, { path: d.path, sha: null, size: d.base64 ? Math.round((d.base64.length * 3) / 4) : (d.content || '').length, draft: true });
  }
  return [...byPath.values()].sort((a, b) => a.path.localeCompare(b.path));
}

export function useFiles() {
  return useWs((s) => listFiles(s));
}

/** A URL an <img>/<video> can show — drafts become data: URLs (CSP-safe). */
export function assetUrl(path) {
  const d = ws.get().drafts[path];
  if (d?.base64) return `data:${mimeFor(path)};base64,${d.base64}`;
  return backend ? backend.rawUrl(ws.get().branch, path) : '';
}

// ---------------------------------------------------------------------------
// drafts
// ---------------------------------------------------------------------------

let persistTimers = new Map();
function persist(branch, draft) {
  clearTimeout(persistTimers.get(draft.path));
  persistTimers.set(
    draft.path,
    setTimeout(() => {
      persistTimers.delete(draft.path);
      idbSet(draftKey(branch, draft.path), draft).catch(() => {});
    }, 250),
  );
}

function putDraft(draft) {
  const { branch } = ws.get();
  ws.set((s) => ({ drafts: { ...s.drafts, [draft.path]: draft }, save: { ...s.save, status: 'dirty', error: null } }));
  persist(branch, draft);
  scheduleAutosave();
}

function dropDraft(path) {
  const { branch } = ws.get();
  clearTimeout(persistTimers.get(path));
  idbDel(draftKey(branch, path)).catch(() => {});
  ws.set((s) => {
    const drafts = { ...s.drafts };
    delete drafts[path];
    return { drafts, save: { ...s.save, status: Object.keys(drafts).length ? s.save.status : 'idle' } };
  });
}

// Versions of a file that this tab's own saves replaced. An editor hears of a
// save a moment after it is done: a letter typed in that moment still names
// the version before it, and would be a conflict of hers with herself.
const replaced = new Map(); // path → { was: Set(sha, or null for a new file), now: sha }
const sinceSaved = (path, sha) => (replaced.get(path)?.was.has(sha) ? replaced.get(path).now : sha);
function rememberSaved(path, was, now) {
  if (!now) return replaced.delete(path);
  // What a colleague saved in between isn't in what she has on her screen.
  const known = new Set(replaced.get(path)?.now === was ? replaced.get(path).was : null).add(was ?? null);
  known.delete(now); // back to the text of before
  return replaced.set(path, { was: known, now });
}

/**
 * Record new text for a file. Writing the branch's own text clears the draft.
 *
 *   branch   the branch the writer's text belongs to (an editor still
 *            flushing after a switch); a write for another branch is kept
 *            as that branch's draft and doesn't touch this one
 *   baseSha  the version the writer's text was derived from; null = "this
 *            is a new file" (so an existing one is a conflict, not
 *            something to overwrite). Default: the branch's current copy.
 */
export async function writeText(path, content, { branch, baseSha } = {}) {
  const no = notTheirs(path, true);
  if (no) throw no;
  const target = () => (branch && carried && branch === carried.from && ws.get().branch === carried.to ? carried.to : branch);
  if (target() && target() !== ws.get().branch) return stash(target(), path, content, baseSha);
  // An edit on top of an edit: keep it at once, and only then ask the network
  // for the branch's text. The tab may be closing.
  const had = ws.get().drafts[path];
  // The writer knows best which version these words were typed in: the draft
  // may stand on a colleague's since.
  const from = (draft) => (baseSha !== undefined ? sinceSaved(path, baseSha) : draft?.baseSha);
  if (had && had.content != null && !cache.has(path) && had.content !== content) putDraft({ path, content, baseSha: from(had), updatedAt: Date.now() });
  let loaded = null;
  try {
    loaded = await loadBase(path);
  } catch (e) {
    // offline or rate-limited: keep the words if we know what they're based on
    if (baseSha === undefined && !ws.get().drafts[path]) throw e;
  }
  if (target() && target() !== ws.get().branch) return stash(target(), path, content, baseSha);
  // Re-read after the await: a save that finished meanwhile moved the base.
  const base = cache.get(path) ?? loaded;
  const prev = ws.get().drafts[path];
  // While a save of this file is in flight, its text is about to become the
  // branch's: typing back to the old text (undo) is an edit, not a no-op.
  if (base && base.content === content && !inSave?.has(path)) {
    if (prev) dropDraft(path);
    return;
  }
  if (prev && !prev.delete && prev.content === content) return;
  putDraft({ path, content, baseSha: from(prev || { baseSha: base ? base.sha : null }), updatedAt: Date.now() });
}

/** A write for a branch we've left: it becomes that branch's draft. */
async function stash(branch, path, content, baseSha) {
  const key = draftKey(branch, path);
  const prev = await idbGet(key).catch(() => null);
  await idbSet(key, { path, content, baseSha: prev ? prev.baseSha : baseSha ?? null, updatedAt: Date.now() });
}

/**
 * The branch's blob sha for a file, without downloading it when the tree
 * listing already knows it — a replaced or deleted video can be tens of MB.
 * null when the file doesn't exist on the branch.
 */
async function baseShaOf(path) {
  if (cache.has(path)) return cache.get(path).sha;
  const listed = ws.get().files.find((f) => f.path === path);
  if (listed) return listed.sha;
  if (ws.get().files.length && path.startsWith(`${STUDIO.docsRoot}/`)) return null;
  return (await loadBase(path).catch(() => ({ sha: null }))).sha;
}

/**
 * Stage a binary file. `baseSha` is the version being replaced when the
 * caller already knows it (a file outside the toolbox, listed with
 * listTree) — reading it here would download the whole file as text.
 */
export async function writeBinary(path, base64, opts = {}) {
  const no = notTheirs(path, true);
  if (no) throw no;
  const baseSha = 'baseSha' in opts ? opts.baseSha : await baseShaOf(path);
  putDraft({ path, base64, baseSha, updatedAt: Date.now() });
}

/** Did someone else change this file since the version her unsaved edit was made from? */
export async function behind(path) {
  const d = ws.get().drafts[path];
  return !!d?.baseSha && !d.delete && d.baseSha !== (await baseShaOf(path));
}

export async function deleteFile(path) {
  const no = !ws.get().drafts[path] && notTheirs(path, false);
  if (no) throw no;
  const there = await baseShaOf(path);
  // (she deletes the version she had: what someone added to it since is asked about)
  const sha = there && (ws.get().drafts[path]?.baseSha ?? there);
  if (sha == null) {
    // New, and being committed right now: dropping the draft wouldn't stop
    // that commit, and the file would stay on the branch after she removed
    // it. The removal waits as a draft on top of the save (which gives it
    // the committed sha, or forgets it if the save fails).
    const saving = inSave?.get(path);
    if (saving && !saving.delete) putDraft({ path, delete: true, baseSha: null, updatedAt: Date.now() });
    else if (ws.get().drafts[path]) dropDraft(path); // never saved: just forget it
    return;
  }
  putDraft({ path, delete: true, baseSha: sha, updatedAt: Date.now() });
}

export function discard(path) {
  undoDraft(path);
  ws.set((s) => ({ rev: s.rev + 1 }));
}

export function discardAll() {
  for (const p of Object.keys(ws.get().drafts)) undoDraft(p);
  ws.set((s) => ({ rev: s.rev + 1, save: Object.keys(s.drafts).length ? s.save : { status: 'idle', at: null, error: null, conflicts: null } }));
}

// Throwing a draft away while it is being saved can't stop the commit; it
// becomes a new draft that puts the file back the way it was, which the
// next save commits. (A binary has no text to put back: History can.)
function undoDraft(path) {
  const saved = inSave?.get(path);
  if (!saved) return dropDraft(path);
  const before = cache.get(path);
  if (!before || (before.content == null && before.sha != null)) {
    toast('That change was already being saved — use History to restore the earlier version.', { tone: 'error' });
    return;
  }
  putDraft(before.content == null ? { path, delete: true, baseSha: saved.baseSha, updatedAt: Date.now() } : { path, content: before.content, baseSha: saved.baseSha, updatedAt: Date.now() });
}

export const isDirty = (path) => !!ws.get().drafts[path];

// ---------------------------------------------------------------------------
// the Studio in more than one tab
// ---------------------------------------------------------------------------

// A tab that opens takes the unsaved edits of this device along, and so holds
// the same ones as the tab they were typed in. Whichever saves first says so;
// the others go along to the change request it made, without what is saved
// now. Otherwise each would save them again, in a change request of its own.
let tabs = null;
function meetTabs() {
  if (tabs || typeof BroadcastChannel === 'undefined') return;
  tabs = new BroadcastChannel('neoflix-studio-saved');
  tabs.unref?.(); // Node, in the tests
  let after = Promise.resolve();
  tabs.onmessage = ({ data }) => (after = after.then(() => savedElsewhere(data)).catch((e) => console.warn('[studio] saved in another tab', e)));
}
const tellTabs = (from, to, files) => tabs?.postMessage({ scope: scope(), from, to, files });

/** Another tab saved `files` ([{ path, sha }], sha null for a removal), edited on `from`, to the branch `to`. */
async function savedElsewhere({ scope: whose, from, to, files }) {
  const mine = () => ws.get().phase === 'ready' && whose === scope() && ws.get().branch === from;
  if (!mine()) return;
  await flushEditors();
  if (saving) await saving.catch(() => {});
  if (!mine()) return; // it saved to a change request of its own meanwhile
  if (to === from) await refresh();
  else await whileSwitching(() => enterBranch(to, { quiet: true, carry: true }));
  for (const { path, sha } of files) {
    const d = ws.get().drafts[path];
    if (!d) continue;
    const same = d.delete ? sha === null : sha === (await gitBlobSha(d.base64 != null ? base64ToBytes(d.base64) : d.content));
    if (ws.get().drafts[path] !== d) continue; // typed on
    if (same) {
      rememberSaved(path, d.baseSha, sha);
      dropDraft(path);
    } else if (taken.get(path)?.sha === d.baseSha) typedOn.set(path, taken.get(path));
  }
  if (to === from) return;
  ws.set((s) => ({ rev: s.rev + 1 }));
  if (Object.keys(ws.get().drafts).length) scheduleAutosave();
  await refreshChangeRequests();
  const cr = ws.get().crs.find((c) => c.branch === to);
  toast(`You saved in another tab. This one goes on in the same change request${cr ? `, ${quote(cr.title)}` : ''}.`, { timeout: 7000 });
}

// The unsaved edits this tab began with: path → { sha, text }. What another tab
// saved of the same page is compared with these, or the words both tabs had
// would be a change of each, and clash with themselves.
const taken = new Map();

// ---------------------------------------------------------------------------
// saving
// ---------------------------------------------------------------------------

let autosaveTimer = null;
function scheduleAutosave() {
  clearTimeout(autosaveTimer);
  const st = settings.get();
  if (!st.autosave || ws.get().reauth) return; // signed out: drafts wait on this device
  const secs = st.autosaveSeconds ?? (ws.get().kind === 'local' ? 4 : 30);
  autosaveTimer = setTimeout(() => save({ auto: true }).catch(() => {}), secs * 1000);
}

const BINARY = /\.(png|jpe?g|gif|webp|svg|avif|mp4|webm|pdf|woff2?)$/i;

// When a save put her words together with a colleague's, and she typed on
// meanwhile: what she typed on. Compared with the older version, her own
// words would be a change of hers and of theirs, and clash with themselves.
const typedOn = new Map(); // path → { sha: the version her text was made from, text }

/** A file's text at a version it had, or null where that can't be read. */
async function textOf(path, sha) {
  if (!sha) return null;
  if (cache.get(path)?.sha === sha) return cache.get(path).content;
  return (await backend.readVersionOf?.(sha).catch(() => null)) ?? null;
}

/**
 * The files these drafts were edited from: path → { content, sha }. What
 * isn't in memory (another version was opened, or the drafts were kept
 * from last time) is read from `branch`.
 */
async function basesOf(drafts, branch) {
  const bases = new Map();
  await Promise.all(
    drafts.map(async (d) => {
      const known = cache.get(d.path);
      if (known && known.sha === (d.baseSha ?? null)) return bases.set(d.path, known);
      if (d.baseSha == null) return null; // a new file
      if (d.base64 != null || BINARY.test(d.path)) return bases.set(d.path, { content: null, sha: d.baseSha });
      const text = await textOf(d.path, d.baseSha);
      if (text != null) return bases.set(d.path, { content: text, sha: d.baseSha });
      const read = known || (await backend.readFile(branch, d.path).catch(() => null));
      return read && bases.set(d.path, read);
    }),
  );
  return bases;
}

/** What these drafts change, read against the versions they were edited from. */
function summaryOf(drafts, bases) {
  const files = drafts.map((d) => {
    const was = bases.get(d.path);
    const binary = d.base64 != null || BINARY.test(d.path);
    const before = was ? (was.content ?? (was.sha ? 'binary' : null)) : null;
    const after = d.delete ? null : binary ? 'binary' : d.content;
    return { path: d.path, before, after, binary };
  });
  return summarize(files, { siteUrl: STUDIO.siteUrl });
}

/** A title for these drafts (a commit's first line, a new change request's title). */
async function describe(drafts, branch) {
  return summaryOf(drafts, await basesOf(drafts, branch)).title;
}

/**
 * A change request as the Studio shows it: `description` is the editor's
 * own words; the summary the Studio writes after them on GitHub (see
 * core/changeSummary.js) is kept apart, with the title it gave.
 */
/** Someone who keeps certain pages has no business in anyone else's. */
const asCRs = (list) => {
  const { user } = ws.get();
  return list.map(asCR).filter((c) => !user?.pages || c.author?.name === user.name);
};
function asCR(cr) {
  if (!cr) return cr;
  const { description, summary, title } = splitSummary(cr.description);
  return { ...cr, description, summary, summaryTitle: title };
}

/**
 * Write a change request's summary again, from everything it changes
 * compared with live. Its title follows too, unless someone renamed it.
 */
const summarising = new Map(); // branch → running
// Her words on a change request and the Studio's summary are one text at
// GitHub: they are written one after the other, each over the latest.
let writingRequest = Promise.resolve();
const oneByOne = (write) => (writingRequest = writingRequest.catch(() => {}).then(write));

async function refreshSummary(branch) {
  if (summarising.get(branch)) return summarising.get(branch);
  const run = (async () => {
    const { live } = ws.get();
    const open = () => ws.get().crs.find((c) => c.branch === branch && c.status === 'open' && c.id != null);
    if (!open()) return;
    const { files } = await backend.compare(live, branch);
    const read = async (ref, path) => ((await backend.readFile(ref, path).catch(() => null))?.content ?? null);
    const pairs = await Promise.all(
      files.slice(0, 40).map(async (f) => {
        const binary = BINARY.test(f.path);
        const from = f.previousPath || f.path;
        const before = f.status === 'added' ? null : binary ? 'binary' : await read(live, from);
        const after = f.status === 'removed' ? null : binary ? 'binary' : await read(branch, f.path);
        return { path: f.path, previousPath: f.previousPath, before, after, binary };
      }),
    );
    const { title, summary } = summarize(pairs, { siteUrl: STUDIO.siteUrl });
    await oneByOne(async () => {
      const cr = open(); // as it is now: she may have given it another title meanwhile
      if (!cr) return;
      const auto = cr.summaryTitle && cr.title === cr.summaryTitle;
      const nextTitle = auto ? title : cr.title;
      if (summary === cr.summary && nextTitle === cr.title) return;
      const updated = asCR(await backend.updateChangeRequest(cr.id, { title: nextTitle, description: joinSummary(cr.description, summary, auto ? title : '') }));
      ws.set((s) => ({ crs: s.crs.map((c) => (c.id === updated.id ? updated : c)) }));
    });
  })().finally(() => summarising.delete(branch));
  summarising.set(branch, run);
  return run;
}

let saving = null;
let inSave = null; // path → the draft being committed right now

/**
 * Commit every draft on the current branch as one commit.
 * On the live branch, in change-request mode, a change request is opened
 * first (GitBook's flow: editing starts a change request).
 */
export function save(opts = {}) {
  if (ws.get().reauth) {
    // Signed out: the edits are safe on this device; saving needs her back.
    if (!opts.auto) showReauth();
    return Promise.reject(new StudioError('auth', 'Sign in again to save. Your edits are kept on this device.'));
  }
  if (switching) return Promise.resolve(null);
  if (saving) return saving.then(() => (Object.keys(ws.get().drafts).length ? save(opts) : null));
  saving = doSave(opts)
    .catch((e) => {
      notSaved(e, opts);
      throw e;
    })
    .finally(() => {
      saving = null;
    });
  return saving;
}

/** A save that didn't work, whatever it was doing by then, always says so. */
function notSaved(e, { auto = false }) {
  if (e.code === 'conflict' && e.detail?.conflicts) return; // the banner asks what to keep
  const signedOut = !!ws.get().reauth; // <Reauth> says it
  const why = whyNotSaved(e, navigator.onLine);
  ws.set({ save: { status: signedOut ? 'dirty' : 'error', at: null, error: signedOut ? null : why, conflicts: null } });
  if (!auto && !signedOut) toast(why, { tone: 'error', timeout: 9000 });
}

const beforeSave = new Set();
const flushEditors = () => Promise.all([...beforeSave].map((fn) => Promise.resolve().then(fn).catch(() => {})));
/** Let editors write what they're still holding (before editing the same file from elsewhere). */
export const flushEdits = flushEditors;
/**
 * Editors register a flush here, so a save includes keystrokes they are
 * still debouncing. The function may return a promise (a pending write).
 */
export function onBeforeSave(fn) {
  beforeSave.add(fn);
  return () => beforeSave.delete(fn);
}

/** The toolbox files visitors have now, or null when that can't be read. */
export async function liveDocs() {
  const { branch, live, files } = ws.get();
  const list = branch === live ? files : await backend.listTree(live, STUDIO.docsRoot).catch(() => null);
  return list && new Set(list.map((f) => f.path));
}

/** A page was made, moved or deleted: leave no redirect the build would refuse, and no public address unanswered. */
async function settleAddresses() {
  const drafts = Object.values(ws.get().drafts);
  const isPage = (d) => d.path.startsWith(`${STUDIO.docsRoot}/`) && d.path.endsWith('.md');
  if (!drafts.some((d) => ADDRESS_FILES.includes(d.path) || (isPage(d) && (d.delete || d.baseSha == null)))) return;
  const [movedText, legacyText, live] = [await readText(MOVED), await readText(LEGACY), await liveDocs()];
  if (movedText == null || legacyText == null) return;
  const rel = (path) => path.slice(STUDIO.docsRoot.length + 1);
  const next = settle({
    movedText,
    legacyText,
    pages: listFiles().map((f) => rel(f.path)),
    gone: drafts.filter((d) => d.delete && isPage(d) && (!live || live.has(d.path))).map((d) => rel(d.path)),
  });
  if (next.movedText !== movedText) await writeText(MOVED, next.movedText);
  if (next.legacyText !== legacyText) await writeText(LEGACY, next.legacyText);
}

const openPages = new Map(); // path → async (renames) => whether links followed
/** The page editor changes links on the page she has open itself: a write from here would make it afresh, and her cursor would be gone. */
export function onLinksFollow(path, fn) {
  openPages.set(path, fn);
  return () => openPages.get(path) === fn && openPages.delete(path);
}

// What a page said when its links last followed, newest first; behind it the
// text in which a heading that has no successor yet still stood (she may
// have emptied it to write another).
const followed = new Map(); // path → [text]

/** Headings that got other words: the links to them go along, on every page she may change. → { went, stay } links. */
async function linksFollow() {
  const isPage = (path) => path.startsWith(`${STUDIO.docsRoot}/`) && path.endsWith('.md') && path !== STUDIO.summaryPath;
  const rel = (path) => path.slice(STUDIO.docsRoot.length + 1);
  const count = { went: 0, stay: 0 };
  const renames = new Map();
  for (const d of Object.values(ws.get().drafts)) {
    const known = followed.get(d.path) || [];
    if (!isPage(d.path) || d.delete || d.baseSha == null || d.content == null || known[0] === d.content) continue;
    const texts = [...new Set([(await textOf(d.path, d.baseSha)) ?? (await readBase(d.path)), ...known])].filter((t) => t != null && t !== d.content);
    const found = new Map();
    const still = []; // these name a heading that is gone, and nothing came for it
    for (const text of texts) {
      const to = renamedHeadings(text, d.content, rel(d.path));
      for (const [id, h] of to) if (!found.has(id)) found.set(id, h);
      const has = new Set(headingsOf(d.content, rel(d.path)).map((h) => h.id));
      if (headingsOf(text, rel(d.path)).some((h) => !has.has(h.id) && !to.has(h.id))) still.push(text);
    }
    followed.set(d.path, [d.content, ...still].slice(0, 3));
    if (found.size) renames.set(rel(d.path), found);
  }
  if (!renames.size) return count;
  const texts = await readMany(listFiles().map((f) => f.path).filter(isPage));
  for (const [path, text] of Object.entries(texts)) {
    if (text == null) continue;
    const next = relinkHeadings(text, rel(path), renames);
    if (!next.links) continue;
    if (notTheirs(path, true)) count.stay += next.links;
    else if (openPages.has(path)) count.went += (await openPages.get(path)(renames)) ? next.links : 0;
    else {
      await writeText(path, next.text);
      count.went += next.links;
    }
  }
  return count;
}

/** The same until nothing she typed meanwhile is left behind, and in words. */
async function followHeadings() {
  const all = { went: 0, stay: 0 };
  for (let i = 0; i < 4; i++) {
    const before = ws.get().drafts;
    const { went, stay } = await linksFollow();
    all.went = Math.max(all.went, went);
    all.stay = Math.max(all.stay, stay);
    if (ws.get().drafts === before) break;
  }
  const links = (n) => (n === 1 ? '1 link' : `${n} links`);
  const goes = (n) => (n === 1 ? 'goes' : 'go');
  if (all.went) toast(`You renamed a heading: ${links(all.went)} to it ${goes(all.went)} along`);
  if (all.stay) toast(`You renamed a heading. ${links(all.stay)} to it on pages you don’t look after still ${goes(all.stay)} to the old words: tell an admin`, { timeout: 9000 });
}
// Never keeps words from being saved: Site health finds the links that are left.
/**
 * She writes in a page that someone else gave another address meanwhile: her
 * words go to the page where it is now, instead of making a second one at the
 * old address. A page that was deleted leaves a redirect as well, to the one
 * above it; that one doesn't have this page's text, and is left alone.
 */
async function goAlongWithMoves() {
  const mine = Object.values(ws.get().drafts).filter((d) => isDocPath(d.path) && d.path !== STUDIO.summaryPath && !d.delete && d.content != null && d.baseSha);
  const { branch, head, files } = ws.get();
  if (!mine.length || ((await backend.head(branch)) === head && mine.every((d) => files.some((f) => f.path === d.path)))) return;
  const list = await backend.listTree(branch, STUDIO.docsRoot);
  const there = new Set(list.map((f) => f.path));
  const gone = mine.filter((d) => !there.has(d.path));
  if (!gone.length) return;
  const now = movedSince([...there].filter(isDocPath).map(docRel), readMoved((await backend.readFile(branch, MOVED))?.content || ''));
  const lines = (t) => t.split('\n').map((l) => l.trim()).filter(Boolean);
  let went = 0;
  for (const { path } of gone) {
    const to = now.get(docRel(path));
    const at = to && `${STUDIO.docsRoot}/${to}`;
    const d = ws.get().drafts[path];
    if (!at || !d || ws.get().drafts[at]) continue;
    const [was, theirs] = [await textOf(path, d.baseSha), (await backend.readFile(branch, at))?.content];
    if (was == null || theirs == null) continue;
    const here = (t) => relink(t, docRel(path), to, now);
    const kept = new Set(lines(theirs));
    const old = lines(here(was));
    if (old.filter((l) => kept.has(l)).length < old.length / 2) continue;
    // What she changed is read against the text she had, as it stands at the new address.
    typedOn.set(at, { sha: d.baseSha, text: here(was) });
    putDraft({ ...d, path: at, content: here(ws.get().drafts[path].content), updatedAt: Date.now() });
    dropDraft(path);
    went++;
  }
  if (!went) return;
  cache = new Map();
  inflight = new Map();
  ws.set((s) => ({ files: list, rev: s.rev + 1 }));
  toast(`Someone else gave ${went === 1 ? 'a page you were writing in' : 'pages you were writing in'} another address. Your words are on ${went === 1 ? 'the page' : 'the pages'} where ${went === 1 ? 'it is' : 'they are'} now`, { timeout: 9000 });
}

const headingsFollow = () => followHeadings().catch((e) => console.warn('[studio] links to headings', e));

async function doSave({ message, auto = false, crTitle } = {}) {
  clearTimeout(autosaveTimer);
  await flushEditors();
  await goAlongWithMoves();
  await headingsFollow();
  await settleAddresses();
  await flushPersist();
  let { branch, live } = ws.get();
  const from = branch;
  let list = Object.values(ws.get().drafts);
  if (!list.length) return null;
  const crMode = viaChangeRequests();
  let opened = null; // a change request this save started

  // A change request someone already merged or closed takes no more edits:
  // they'd sit on its branch and never reach the site.
  if (branch !== live && !ws.get().pending[branch]) {
    const crs = await backend.listChangeRequests().then(asCRs, () => null);
    const cr = crs?.find((c) => c.branch === branch);
    if (crs) ws.set({ crs });
    if (cr && cr.status !== 'open') {
      toast(`${quote(cr.title)} was already ${cr.status === 'merged' ? 'merged' : 'closed'} — ${crMode ? 'your edits go into a new change request' : 'saving your edits to live'}`);
      if (crMode) {
        opened = await openChangeRequest(crTitle || (await describe(list, branch)), { carryDrafts: true, fromSave: true, autoTitle: !crTitle });
        branch = opened.branch;
      }
      else {
        await enterBranch(live, { quiet: true, carry: true });
        branch = live;
      }
      list = Object.values(ws.get().drafts); // carried in memory, with anything typed meanwhile
    }
  }

  if (branch === live && crMode) {
    opened = await openChangeRequest(crTitle || (await describe(list, branch)), { carryDrafts: true, fromSave: true, autoTitle: !crTitle });
    branch = opened.branch;
    list = Object.values(ws.get().drafts);
  }

  if (opened) {
    await headingsFollow(); // she typed on while it was made
    list = Object.values(ws.get().drafts);
  }

  ws.set((s) => ({ save: { ...s.save, status: 'saving', error: null } }));
  inSave = new Map(list.map((d) => [d.path, d]));
  try {
    const typed = inSave;
    let res, sum, combined, moved;
    ({ res, sum, list, combined, moved } = await commitWithRebase(branch, message, list));
    if (moved || combined.size) {
      // Someone else's work is in this version too: read it anew.
      cache = new Map();
      inflight = new Map();
    }
    const entries = await Promise.all(
      list.map(async (d) => {
        if (d.delete) return { content: null, sha: null };
        if (d.base64 != null) return { content: null, sha: await gitBlobSha(base64ToBytes(d.base64)) };
        return { content: d.content, sha: await gitBlobSha(d.content) };
      }),
    );
    list.forEach((d, i) => {
      const entry = entries[i];
      cache.set(d.path, entry);
      rememberSaved(d.path, d.baseSha, entry.sha);
      if (combined.has(d.path)) typedOn.set(d.path, { sha: typed.get(d.path).baseSha, text: typed.get(d.path).content });
      else typedOn.delete(d.path);
      // Only clear drafts that weren't edited again while we were saving;
      // one that was is now an edit on top of what we just committed.
      const cur = ws.get().drafts[d.path];
      if (cur && cur.updatedAt === d.updatedAt) dropDraft(d.path);
      else if (cur && !cur.delete && cur.content === entry.content) dropDraft(d.path);
      else if (cur && cur.delete && entry.sha == null) dropDraft(d.path); // removing what is now gone
      // (after a colleague's words came in with this save, it still is one on the version before)
      else if (cur && cur.baseSha !== entry.sha && !combined.has(d.path)) putDraft({ ...cur, baseSha: entry.sha });
    });
    inSave = null;
    if (ws.get().pending[branch]) {
      // From here on its branch holds saved work: never just delete it.
      const meta = { ...ws.get().pending[branch], saved: true };
      await idbSet(pendingKey(branch), meta).catch(() => {});
      ws.set((s) => ({ pending: { ...s.pending, [branch]: meta } }));
      await promotePending(branch, sum).catch((e) => toast(`Saved, but the change request couldn’t be opened for review (${e.message}). Your work is safe on its branch — use “Open for review” to try again.`, { tone: 'error' }));
    } else if (branch !== live) refreshSummary(branch).catch((e) => console.warn('[studio] summary', e));
    if (combined.size) toast(`Someone else changed ${combined.size === 1 ? 'the same page' : 'the same pages'} meanwhile. Both your changes are in it now`, { tone: 'success', timeout: 9000 });
    if (opened) toast(`Saved as a new change request, ${quote(opened.title)} — nothing is live until it’s merged`);
    const files = await backend.listTree(branch, STUDIO.docsRoot).catch(() => ws.get().files);
    ws.set((s) => ({
      head: res.sha,
      files,
      rev: moved || combined.size ? s.rev + 1 : s.rev,
      save: { status: Object.keys(s.drafts).length ? 'dirty' : 'saved', at: Date.now(), error: null, conflicts: null },
    }));
    if (Object.keys(ws.get().drafts).length) scheduleAutosave();
    tellTabs(from, branch, list.map((d, i) => ({ path: d.path, sha: entries[i].sha })));
    if (branch === live) published();
    return res;
  } catch (e) {
    inSave = null;
    // A removal queued on top of a file this save was adding: nothing was added, so nothing to remove.
    for (const d of list) {
      const cur = ws.get().drafts[d.path];
      if (cur?.delete && cur.baseSha == null) dropDraft(d.path);
    }
    if (e.code === 'conflict' && e.detail?.conflicts) {
      ws.set({ save: { status: 'conflict', at: null, error: e.message, conflicts: e.detail.conflicts } });
    }
    throw e;
  }
}

/**
 * Commit on the branch exactly as it is now. First: does every draft still
 * sit on the version it was edited from? Then commit with that head as the
 * expected parent, so nothing can land in between unchecked; if something
 * did, check again on top of it.
 */
async function commitWithRebase(branch, message, drafts) {
  let list = drafts;
  const combined = new Set();
  const before = ws.get().head;
  for (let attempt = 0; attempt < 3; attempt++) {
    const head = await backend.head(branch);
    const conflicts = [];
    for (const c of await changedUnderneath(branch, list)) {
      const d = list.find((x) => x.path === c.path);
      const both = await putTogether(c, d);
      if (both.text === undefined) conflicts.push({ ...c, pieces: both.pieces, by: (await backend.history(branch, c.path, { limit: 1 }).catch(() => []))[0] || null });
      else {
        list = list.map((x) => (x === d ? { ...d, content: both.text, baseSha: c.theirSha } : x));
        combined.add(c.path);
      }
    }
    for (const d of list) {
      const { text, pieces, live } = conflicts.length ? {} : await inTodaysCode(branch, d);
      if (pieces) conflicts.push({ path: d.path, theirs: live, theirSha: d.baseSha, mine: d.content, pieces, binary: false, deleted: false, by: null });
      if (text === undefined) continue;
      list = list.map((x) => (x === d ? { ...d, content: text } : x));
      combined.add(d.path);
    }
    if (conflicts.length) {
      throw new StudioError('conflict', `Someone else changed ${conflicts.length === 1 ? 'this file' : `${conflicts.length} of these files`} while you were editing.`, { conflicts, head });
    }
    // Read against the versions they stand on, before the save replaces them.
    const sum = summaryOf(list, await basesOf(list, branch));
    const changes = list.map((d) => (d.delete ? { path: d.path, delete: true } : d.base64 != null ? { path: d.path, base64: d.base64 } : { path: d.path, content: d.content }));
    try {
      const res = await backend.commit(branch, { message: message || (sum.summary ? `${sum.title}\n\n${sum.summary}` : sum.title), changes, expectedHead: head });
      ws.set({ head: res.sha });
      return { res, sum, list, combined, moved: !!before && head !== before };
    } catch (e) {
      if (e.code !== 'conflict' || e.detail?.conflicts) throw e;
    }
  }
  throw new StudioError('conflict', 'The branch keeps moving — try again in a moment.');
}

/**
 * A file with the site's words that she kept whole after the site itself got
 * a new version: that is her words in the code of then. The server lets only
 * words through, so it would hold up every save that follows. → { text }: her
 * words in today's file, compared with the version she started from, or
 * { pieces, live } where both changed the same words; {} for any other draft.
 */
async function inTodaysCode(branch, d) {
  if (!namesIn(d.path) || typeof d.content !== 'string' || !d.baseSha) return {};
  const live = await textOf(d.path, d.baseSha);
  if (live == null || onlyWords(d.path, live, d.content)) return {};
  const versions = (await backend.history?.(branch, d.path, { limit: 20 }).catch(() => [])) || [];
  for (const v of versions) {
    const base = (await backend.readFileAt(v.sha, d.path).catch(() => null))?.content;
    if (base == null || !onlyWords(d.path, base, d.content)) continue;
    const { text, pieces } = combineFile({ path: d.path, base, mine: d.content, live });
    return { text, pieces, live };
  }
  return {};
}

/** What she and someone else made of one file → { text } when they changed different things, else { pieces } to choose from, or {} for one or the other whole. */
async function putTogether(c, d) {
  if (c.binary || c.mine == null || c.theirs == null) return {};
  const since = typedOn.get(c.path);
  const base = BINARY.test(c.path) ? null : since && since.sha === d.baseSha ? since.text : await textOf(c.path, d.baseSha);
  return base == null ? {} : combineFile({ path: c.path, base, mine: c.mine, live: c.theirs });
}

/** Drafts whose file no longer is the version they were edited from. Read errors propagate. */
async function changedUnderneath(branch, list) {
  const dirs = list.map((d) => d.path.split('/').slice(0, -1));
  let common = dirs[0] || [];
  for (const d of dirs) {
    let i = 0;
    while (i < common.length && common[i] === d[i]) i++;
    common = common.slice(0, i);
  }
  const now = new Map((await backend.listTree(branch, common.join('/'))).map((f) => [f.path, f.sha]));
  const out = [];
  for (const d of list) {
    const theirSha = now.get(d.path) ?? null;
    if (theirSha === (d.baseSha ?? null)) continue;
    if (d.delete && theirSha == null) continue; // already gone
    // Both sides arrived at the same text: nothing to decide.
    if (!d.delete && d.base64 == null && theirSha && theirSha === (await gitBlobSha(d.content))) continue;
    const binary = d.base64 != null || /\.(png|jpe?g|gif|webp|svg|mp4|webm|pdf|woff2?)$/i.test(d.path);
    const theirs = theirSha && !binary ? ((await backend.readFile(branch, d.path))?.content ?? null) : null;
    out.push({ path: d.path, theirs, theirSha, mine: d.delete || d.base64 != null ? null : d.content, binary, deleted: !!d.delete });
  }
  return out;
}

/** Resolve a save conflict for one file: keep 'mine', take 'theirs', or a list with 'mine' | 'live' | 'both' for each of its `pieces`. */
export async function resolveConflict(path, choice) {
  const c = ws.get().save.conflicts?.find((x) => x.path === path);
  if (!c) return;
  cache.delete(path);
  const d = ws.get().drafts[path];
  if (choice === 'theirs') dropDraft(path);
  else if (Array.isArray(choice)) {
    // (words added since she was asked: the save puts it together again, and asks what is left)
    if (d?.content === c.mine) putDraft({ ...d, content: finish(c.pieces, choice), baseSha: c.theirSha, updatedAt: Date.now() });
  } else if (d) {
    // The text on her screen now stands on theirs: her next letter isn't asked about again.
    if (d.baseSha !== c.theirSha) replaced.set(path, { was: new Set([d.baseSha ?? null]), now: c.theirSha });
    putDraft({ ...d, baseSha: c.theirSha });
  }
  const rest = ws.get().save.conflicts.filter((x) => x.path !== path);
  ws.set((s) => ({ rev: s.rev + 1, save: { ...s.save, conflicts: rest.length ? rest : null, status: rest.length ? 'conflict' : 'dirty' } }));
  if (!rest.length) {
    ws.set({ head: await backend.head(ws.get().branch) });
    await save().catch(() => {});
  }
}

async function flushPersist() {
  const { branch, drafts } = ws.get();
  const pending = [...persistTimers.keys()];
  for (const p of pending) {
    clearTimeout(persistTimers.get(p));
    persistTimers.delete(p);
    if (drafts[p]) await idbSet(draftKey(branch, p), drafts[p]).catch(() => {});
  }
}

// ---------------------------------------------------------------------------
// change requests
// ---------------------------------------------------------------------------

export async function refreshChangeRequests() {
  try {
    ws.set({ crs: asCRs(await backend.listChangeRequests()) });
  } catch (e) {
    console.warn('[studio] change requests', e);
  }
}

/**
 * Start a change request from live. `carryDrafts`: move live's drafts into it.
 *
 * Only the branch is created here. The pull request itself is opened by the
 * first save (GitHub refuses a PR with no commits); until then the CR is
 * "pending" — it has a title and a branch, and shows as a draft.
 */
export async function openChangeRequest(title, { description = '', carryDrafts = false, fromSave = false, autoTitle = false } = {}) {
  if (!fromSave) {
    // (a save that opens one has already flushed, and is the save in flight)
    await flushEditors();
    if (saving) await saving.catch(() => {});
  }
  const { live } = ws.get();
  const name = branchForTitle(title);
  await backend.createBranch(name, live);
  const meta = { branch: name, title, description, autoTitle: !!autoTitle, createdAt: new Date().toISOString() };
  await idbSet(pendingKey(name), meta);
  ws.set((s) => ({ pending: { ...s.pending, [name]: meta } }));
  const enter = () => enterBranch(name, { quiet: true, carry: carryDrafts });
  await (fromSave ? enter() : whileSwitching(enter));
  // (a save that opens one says so itself, once the save has gone through)
  if (!fromSave) toast(`Change request ${quote(title)} started — it opens for review when you first save`);
  return { ...meta, status: 'draft', id: null };
}

/** After a save: a pending change request becomes a real one. */
async function promotePending(branch, sum = null) {
  const meta = ws.get().pending[branch];
  if (!meta) return;
  // The title is the summary's own until someone changes it: then it is theirs.
  const description = sum?.summary ? joinSummary(meta.description, sum.summary, meta.autoTitle ? meta.title : '') : meta.description;
  const cr = asCR(await backend.createChangeRequest({ title: meta.title, description, branch }));
  await idbDel(pendingKey(branch));
  ws.set((s) => {
    const pending = { ...s.pending };
    delete pending[branch];
    return { pending, crs: [cr, ...s.crs.filter((c) => c.id !== cr.id)] };
  });
}

/** A saved change request whose pull request couldn't be opened: try again. */
export async function openForReview(branch) {
  await promotePending(branch);
  toast('Opened for review', { tone: 'success' });
}

/** Throw away a change request that was never saved (its branch too). */
export async function discardPending(branch) {
  if (ws.get().pending[branch]?.saved) {
    throw new StudioError('invalid', 'This change request already has saved work on it, so it can’t just be thrown away. Open it for review, then close it there if you don’t want it.');
  }
  await idbDel(pendingKey(branch));
  for (const [k] of await idbEntries(draftPrefix(branch))) await idbDel(k);
  ws.set((s) => {
    const pending = { ...s.pending };
    delete pending[branch];
    return { pending };
  });
  if (ws.get().branch === branch) await whileSwitching(() => enterBranch(ws.get().live, { quiet: true }));
  await backend.deleteBranch(branch).catch(() => {});
}

export async function updateChangeRequest(id, patch) {
  if (id == null) {
    // pending: just metadata for now
    const { branch } = ws.get();
    const meta = { ...ws.get().pending[branch], ...patch };
    if (patch.title !== undefined) meta.autoTitle = false; // her title now
    await idbSet(pendingKey(branch), meta);
    ws.set((s) => ({ pending: { ...s.pending, [branch]: meta } }));
    return { ...meta, status: 'draft', id: null };
  }
  return oneByOne(async () => {
    // Her description goes before the Studio's summary, which is kept.
    const was = ws.get().crs.find((c) => c.id === id);
    const body = patch.description !== undefined && was ? { ...patch, description: joinSummary(patch.description, was.summary, was.summaryTitle) } : patch;
    const cr = asCR(await backend.updateChangeRequest(id, body));
    ws.set((s) => ({ crs: s.crs.map((c) => (c.id === cr.id ? cr : c)) }));
    return cr;
  });
}

export async function mergeChangeRequest(cr) {
  const editing = ws.get().branch === cr.branch;
  if (editing) {
    await flushEditors();
    if (Object.keys(ws.get().drafts).length) await save();
  } else {
    // Its unsaved edits would be stranded behind a merged change request.
    const unsaved = (await idbEntries(draftPrefix(cr.branch))).length;
    if (unsaved) throw new StudioError('invalid', `${quote(cr.title)} has ${unsaved === 1 ? 'an unsaved edit' : `${unsaved} unsaved edits`}. Open it to save or discard ${unsaved === 1 ? 'it' : 'them'} first.`);
  }
  // Publish exactly the version that was reviewed: if more was saved to it
  // meanwhile, the merge is refused rather than publishing it unseen.
  const sha = editing ? ws.get().head : cr.headSha;
  // The commit on live says what changed, as the change request did.
  const message = `${cr.title} (#${cr.number ?? cr.id})${cr.summary ? `\n\n${cr.summary}` : ''}`;
  const merged = asCR(
    await backend.mergeChangeRequest(cr.id, { message, sha }).catch((e) => {
      // An admin changed this since the Studio was opened.
      if (e.detail?.github?.reason !== 'asks-first') throw e;
      ws.set((s) => ({ user: { ...s.user, publishes: false } }));
      throw new StudioError('invalid', 'An admin of this site puts your work live now. Your change request is saved and waiting for them.');
    })
  );
  ws.set((s) => ({ crs: s.crs.map((c) => (c.id === merged.id ? merged : c)) }));
  if (ws.get().branch === cr.branch) await switchBranch(ws.get().live, { quiet: true });
  else if (ws.get().branch === ws.get().live) {
    cache = new Map();
    await refresh();
  }
  toast(`Merged ${quote(cr.title)} — ${ws.get().kind === 'github' ? 'on the site in a minute or two' : 'it’s live'}`, { tone: 'success' });
  published();
  return merged;
}

export async function closeChangeRequest(cr) {
  // (reopened later, it doesn't still ask to be published)
  const closed = await updateChangeRequest(cr.id, { status: 'closed', ...((cr.asked || cr.back) && { ask: {} }) });
  if (ws.get().branch === cr.branch) await switchBranch(ws.get().live, { quiet: true });
  return closed;
}

/**
 * Bring what was published since into a change request. GitHub does it
 * unless both changed the same lines; then the Studio works it out
 * (core/combining.js), and asks about what only a person can say.
 * → true when it is done, false when there is something to choose
 * (ws.combine, shown by CombineDialog).
 */
export async function updateFromLive(cr) {
  try {
    await backend.updateFromBase(cr.branch, ws.get().live);
  } catch (e) {
    if (e.code !== 'conflict') throw e;
    return combineWithLive(cr);
  }
  await broughtIn(cr);
  return true;
}

async function combineWithLive(cr) {
  const { live } = ws.get();
  if (ws.get().branch === cr.branch) {
    await flushEditors();
    if (Object.keys(ws.get().drafts).length) await save();
  }
  const [mineSha, liveSha, { base }] = await Promise.all([backend.head(cr.branch), backend.head(live), backend.compare(live, cr.branch)]);
  if (!base) throw new StudioError('conflict', 'This change request and the live site have nothing in common to compare.');
  const at = { base, mine: mineSha, live: liveSha };
  const trees = {};
  for (const [side, sha] of Object.entries(at)) trees[side] = new Map((await backend.listTree(sha)).map((f) => [f.path, f.sha]));
  const { take, files } = await combining(trees, async (side, path) => (await backend.readFileAt(at[side], path))?.content ?? null);
  const open = files.filter((f) => f.text === undefined);
  const combine = { cr, mineSha, liveSha, take, files };
  if (!open.length) {
    await finishCombining({}, combine);
    return true;
  }
  // Who published what it clashes with, and when.
  await Promise.all(
    open.map(async (f) => {
      f.by = (await backend.history(liveSha, f.path, { limit: 1 }).catch(() => []))[0] || null;
    })
  );
  ws.set({ combine });
  return false;
}

/** Her choices ({ path: ['mine' | 'live' | 'both', …] }) made into one commit that has live in it. */
export async function finishCombining(chosen, combine = ws.get().combine) {
  const { cr, mineSha, liveSha } = combine;
  await backend.commit(cr.branch, { message: 'Bring in live changes', changes: changesFor(combine, chosen), expectedHead: mineSha, onto: liveSha });
  ws.set({ combine: null });
  await broughtIn(cr, 'Put together with what is live. Look it over, then merge');
  refreshSummary(cr.branch).catch(() => {});
}

async function broughtIn(cr, said = 'Brought in the latest live changes') {
  // It has a new last commit, which is what a merge asks for.
  await refreshChangeRequests();
  if (ws.get().branch === cr.branch) {
    cache = new Map();
    await refresh();
    ws.set((s) => ({ rev: s.rev + 1 }));
  }
  toast(said);
}

export const currentCR = (s = ws.get()) =>
  s.crs.find((c) => c.branch === s.branch) || (s.pending[s.branch] ? { ...s.pending[s.branch], id: null, status: 'draft' } : null);

// ---------------------------------------------------------------------------
// comments
// ---------------------------------------------------------------------------

export async function refreshThreads() {
  try {
    const threads = await backend.listThreads();
    ws.set({ threads: await threadsNow(threads) });
  } catch (e) {
    console.warn('[studio] comments', e);
  }
}

/** Comments name the page's file as it was when they were written; a page that moved keeps them. */
async function threadsNow(threads) {
  const here = new Map(listFiles().map((f) => [slugOf(f.path), f.path]));
  if (threads.every((t) => !t.path?.startsWith(`${STUDIO.docsRoot}/`) || here.has(slugOf(t.path)))) return threads;
  const moved = readMoved((await readText(MOVED)) ?? '');
  const top = `${STUDIO.docsRoot}/`;
  return threads.map((t) => {
    if (!t.path?.startsWith(top) || here.has(slugOf(t.path))) return t;
    const to = moved[slugOf(t.path.slice(top.length))];
    return { ...t, path: (to && here.get(top + to)) || t.path };
  });
}

function upsertThread(t) {
  ws.set((s) => ({ threads: s.threads.some((x) => x.id === t.id) ? s.threads.map((x) => (x.id === t.id ? t : x)) : [...s.threads, t] }));
  return t;
}

export async function createThread(input) {
  const cr = currentCR();
  return upsertThread(await backend.createThread({ ...input, cr: input.cr ?? cr?.id ?? null }));
}
export async function replyThread(id, body) {
  return upsertThread(...(await threadsNow([await backend.reply(id, body)])));
}
export async function resolveThread(id, resolved = true) {
  return upsertThread(...(await threadsNow([await backend.setResolved(id, resolved)])));
}

// ---------------------------------------------------------------------------
// misc
// ---------------------------------------------------------------------------

const movedNow = async () => readMoved((await readText(MOVED).catch(() => null)) || '');

/** A file's saved versions, newest first; a toolbox page's also from before it moved (`at`: its path then). */
export async function history(path, opts) {
  const { branch } = ws.get();
  if (!isDocPath(path)) return backend.history(branch, path, opts);
  const versions = await pastOf({ rel: docRel(path), moved: await movedNow(), limit: opts?.limit, list: (rel) => backend.history(branch, `${STUDIO.docsRoot}/${rel}`, opts) });
  return versions.map((v) => ({ ...v, at: `${STUDIO.docsRoot}/${v.at}` }));
}

/** The text a page had at `sha`, when it was the file `at`, with its links leading to where those pages are now. */
export async function readAsNow(text, path, at) {
  if (text == null || !isDocPath(path)) return text;
  return relink(text, docRel(at), docRel(path), movedSince(listFiles().map((f) => f.path).filter(isDocPath).map(docRel), await movedNow()));
}

export async function readAt(sha, path) {
  return (await backend.readFileAt(sha, path))?.content ?? null;
}

/** Remember small UI facts per repo (last page opened, etc.). */
export const memo = {
  get: (k) => idbGet(`memo:${k}`),
  set: (k, v) => idbSet(`memo:${k}`, v),
};

/** Everything she typed is in IndexedDB, and no save is running: safe to reload (lib/staleChunk.js). */
export async function settleDrafts() {
  await flushEditors();
  await flushPersist();
  await saving?.catch(() => {});
}

// Going, or put away (a phone may never bring it back): keep what was typed,
// to the last key. The browser asks first only when that isn't enough: a save
// is on its way, or nothing can be kept here (a private window in some browsers).
if (typeof window !== 'undefined') {
  let lasts = true;
  idbLasts().then((yes) => (lasts = yes));
  const keep = () => void flushEditors().then(flushPersist);
  window.addEventListener('pagehide', keep);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && keep());
  window.addEventListener('beforeunload', (e) => {
    keep();
    if (saving || (!lasts && (persistTimers.size || Object.keys(ws.get().drafts).length))) {
      e.preventDefault();
      e.returnValue = '';
    }
  });
}
