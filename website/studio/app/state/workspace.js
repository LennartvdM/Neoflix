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
 * Conflicts: a save carries the head it was based on. If someone else
 * committed meanwhile, the workspace checks the files it is saving: if
 * none of them changed upstream it simply retries on the new head; if one
 * did, the save stops and the UI asks whose version wins, per file.
 */
import { createStore, useStore } from './store.js';
import { settings } from './settings.js';
import { idbEntries, idbSet, idbDel, idbGet } from './idb.js';
import { gitBlobSha, base64ToBytes, mimeFor } from '../lib/gitsha.js';
import { STUDIO } from '../config.js';
import { StudioError, branchForTitle } from '../../core/backends/contract.js';
import { LocalBackend } from '../../core/backends/local.js';
import { GitHubBackend } from '../../core/backends/github.js';
import { loadToken, saveToken, clearToken } from '../../core/backends/githubAuth.js';
import { toast } from '../components/toast.js';
import { quote } from '../lib/quote.js';

export const ws = createStore({
  phase: 'boot', // 'boot' | 'signin' | 'ready' | 'fatal'
  error: null,
  kind: null,
  user: null,
  repo: null,
  live: null, // live branch name
  branch: null, // branch being edited
  head: null, // head of `branch` our cache is based on
  files: [], // [{ path, sha, size }] under docsRoot on `branch`
  drafts: {}, // path → Draft (current branch only)
  save: { status: 'idle', at: null, error: null, conflicts: null },
  crs: [],
  pending: {}, // branch → { title, description } for change requests not yet saved
  threads: [],
  rev: 0, // bumps whenever cached file content changes (re-read signal)
});

export const useWs = (selector) => useStore(ws, selector);

let backend = null;
export const getBackend = () => backend;

// path → { content?, base64?, sha } for the current branch (outside React state)
let cache = new Map();
let inflight = new Map();

const draftKey = (branch, path) => `draft:${branch}:${path}`;

// ---------------------------------------------------------------------------
// boot & sign-in
// ---------------------------------------------------------------------------

export async function boot() {
  ws.set({ phase: 'boot', error: null });
  try {
    // Only `npm run studio` (the Vite dev server) serves the local API.
    if (import.meta.env.DEV && (await LocalBackend.available())) {
      return await connect(new LocalBackend());
    }
    const token = loadToken();
    if (!token) return ws.set({ phase: 'signin', kind: 'github' });
    await connect(new GitHubBackend({ owner: STUDIO.repo.owner, repo: STUDIO.repo.name, token }));
  } catch (e) {
    if (e?.code === 'auth') {
      clearToken();
      return ws.set({ phase: 'signin', kind: 'github', error: e.message });
    }
    ws.set({ phase: 'fatal', error: e?.message || String(e) });
  }
}

export async function signInWithToken(token, { remember = false } = {}) {
  const b = new GitHubBackend({ owner: STUDIO.repo.owner, repo: STUDIO.repo.name, token });
  await connect(b); // throws on a bad token, before we store it
  saveToken(token, { remember });
}

export function signOut() {
  clearToken();
  backend = null;
  cache = new Map();
  ws.set({ phase: 'signin', user: null, repo: null, drafts: {}, crs: [], threads: [] });
}

async function connect(b) {
  const { user, repo } = await b.init();
  backend = b;
  const remembered = sessionStorage.getItem('neoflix-studio-branch');
  const pendingEntries = await idbEntries('pendingcr:');
  ws.set({ kind: b.kind, user, repo, live: repo.defaultBranch, pending: Object.fromEntries(pendingEntries.map(([, v]) => [v.branch, v])) });
  let branch = repo.defaultBranch;
  if (remembered && remembered !== branch) {
    try {
      await b.head(remembered);
      branch = remembered;
    } catch {
      /* the CR was merged or deleted meanwhile */
    }
  }
  await switchBranch(branch, { quiet: true });
  ws.set({ phase: 'ready' });
  refreshChangeRequests();
  refreshThreads();
}

// ---------------------------------------------------------------------------
// branches
// ---------------------------------------------------------------------------

export async function switchBranch(branch, { quiet = false } = {}) {
  const head = await backend.head(branch);
  cache = new Map();
  inflight = new Map();
  const entries = await idbEntries(`draft:${branch}:`);
  const drafts = Object.fromEntries(entries.map(([, d]) => [d.path, d]));
  const files = await backend.listTree(branch, STUDIO.docsRoot);
  sessionStorage.setItem('neoflix-studio-branch', branch);
  ws.set((s) => ({ branch, head, files, drafts, rev: s.rev + 1, save: { status: Object.keys(drafts).length ? 'dirty' : 'idle', at: null, error: null, conflicts: null } }));
  if (!quiet && branch !== ws.get().live) {
    const cr = ws.get().crs.find((c) => c.branch === branch);
    toast(`Now editing ${cr ? quote(cr.title) : branch}`);
  }
}

/** Re-read the branch from the backend (someone else may have saved). */
export async function refresh() {
  const { branch, head } = ws.get();
  const now = await backend.head(branch);
  if (now !== head) {
    cache = new Map();
    inflight = new Map();
    const files = await backend.listTree(branch, STUDIO.docsRoot);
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

/** Record new text for a file. Writing the branch's own text clears the draft. */
export async function writeText(path, content) {
  const loaded = await loadBase(path);
  // Re-read after the await: a save that finished meanwhile moved the base.
  const base = cache.get(path) ?? loaded;
  const prev = ws.get().drafts[path];
  if (base.content === content) {
    if (prev) dropDraft(path);
    return;
  }
  if (prev && !prev.delete && prev.content === content) return;
  putDraft({ path, content, baseSha: prev ? prev.baseSha : base.sha, updatedAt: Date.now() });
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

export async function writeBinary(path, base64) {
  putDraft({ path, base64, baseSha: await baseShaOf(path), updatedAt: Date.now() });
}

export async function deleteFile(path) {
  const sha = await baseShaOf(path);
  if (sha == null) {
    if (ws.get().drafts[path]) dropDraft(path); // never saved: just forget it
    return;
  }
  putDraft({ path, delete: true, baseSha: sha, updatedAt: Date.now() });
}

export function discard(path) {
  dropDraft(path);
  ws.set((s) => ({ rev: s.rev + 1 }));
}

export function discardAll() {
  for (const p of Object.keys(ws.get().drafts)) dropDraft(p);
  ws.set((s) => ({ rev: s.rev + 1, save: { status: 'idle', at: null, error: null, conflicts: null } }));
}

export const isDirty = (path) => !!ws.get().drafts[path];

// ---------------------------------------------------------------------------
// saving
// ---------------------------------------------------------------------------

let autosaveTimer = null;
function scheduleAutosave() {
  clearTimeout(autosaveTimer);
  const st = settings.get();
  if (!st.autosave) return;
  const secs = st.autosaveSeconds ?? (ws.get().kind === 'local' ? 4 : 30);
  autosaveTimer = setTimeout(() => save({ auto: true }).catch(() => {}), secs * 1000);
}

function describe(drafts) {
  const pages = drafts.filter((d) => d.path.endsWith('.md') && d.path !== STUDIO.summaryPath);
  const titleOf = (d) => (!d.delete && d.content?.match(/^#\s+(.+?)\s*$/m)?.[1]) || d.path.split('/').pop().replace(/\.md$/, '').replace(/[-_]/g, ' ');
  const names = pages.map(titleOf);
  const parts = [];
  if (names.length === 1) parts.push(`${drafts.find((d) => d === pages[0])?.delete ? 'Delete' : 'Update'} “${names[0]}”`);
  else if (names.length > 1) parts.push(`Update ${names.length} pages`);
  if (drafts.some((d) => d.path === STUDIO.summaryPath)) parts.push(parts.length ? 'reorder table of contents' : 'Reorder table of contents');
  const media = drafts.filter((d) => d.base64).length;
  if (media) parts.push(`${parts.length ? 'add' : 'Add'} ${media} file${media > 1 ? 's' : ''}`);
  const site = drafts.filter((d) => d.path.startsWith('website/')).length;
  if (site) parts.push(`${parts.length ? 'edit' : 'Edit'} site copy`);
  return parts.join(', ') || 'Studio edits';
}

let saving = null;

/**
 * Commit every draft on the current branch as one commit.
 * On the live branch, in change-request mode, a change request is opened
 * first (GitBook's flow: editing starts a change request).
 */
export function save(opts = {}) {
  if (saving) return saving.then(() => (Object.keys(ws.get().drafts).length ? save(opts) : null));
  saving = doSave(opts).finally(() => {
    saving = null;
  });
  return saving;
}

const beforeSave = new Set();
/**
 * Editors register a flush here, so a save includes keystrokes they are
 * still debouncing. The function may return a promise (a pending write).
 */
export function onBeforeSave(fn) {
  beforeSave.add(fn);
  return () => beforeSave.delete(fn);
}

async function doSave({ message, auto = false, crTitle } = {}) {
  clearTimeout(autosaveTimer);
  await Promise.all([...beforeSave].map((fn) => Promise.resolve().then(fn).catch(() => {})));
  await flushPersist();
  let { branch, live, drafts } = ws.get();
  const list = Object.values(drafts);
  if (!list.length) return null;

  if (branch === live && settings.get().publishMode === 'change-requests') {
    const title = crTitle || describe(list);
    const cr = await openChangeRequest(title, { carryDrafts: true, fromSave: true });
    branch = cr.branch;
  }

  ws.set((s) => ({ save: { ...s.save, status: 'saving', error: null } }));
  const changes = list.map((d) =>
    d.delete ? { path: d.path, delete: true } : d.base64 != null ? { path: d.path, base64: d.base64 } : { path: d.path, content: d.content },
  );
  const msg = message || describe(list);
  try {
    const res = await commitWithRebase(branch, msg, changes, list);
    for (const d of list) {
      let entry;
      if (d.delete) entry = { content: null, sha: null };
      else if (d.base64 != null) entry = { content: null, sha: await gitBlobSha(base64ToBytes(d.base64)) };
      else entry = { content: d.content, sha: await gitBlobSha(d.content) };
      cache.set(d.path, entry);
      // Only clear drafts that weren't edited again while we were saving;
      // one that was is now an edit on top of what we just committed.
      const cur = ws.get().drafts[d.path];
      if (cur && cur.updatedAt === d.updatedAt) dropDraft(d.path);
      else if (cur && !cur.delete && cur.content === entry.content) dropDraft(d.path);
      else if (cur && cur.baseSha !== entry.sha) putDraft({ ...cur, baseSha: entry.sha });
    }
    if (ws.get().pending[branch]) await promotePending(branch).catch((e) => toast(`Saved, but the change request couldn’t be opened: ${e.message}`, { tone: 'error' }));
    const files = await backend.listTree(branch, STUDIO.docsRoot).catch(() => ws.get().files);
    ws.set((s) => ({
      head: res.sha,
      files,
      save: { status: Object.keys(s.drafts).length ? 'dirty' : 'saved', at: Date.now(), error: null, conflicts: null },
    }));
    if (Object.keys(ws.get().drafts).length) scheduleAutosave();
    return res;
  } catch (e) {
    if (e.code === 'conflict' && e.detail?.conflicts) {
      ws.set({ save: { status: 'conflict', at: null, error: e.message, conflicts: e.detail.conflicts } });
    } else {
      ws.set({ save: { status: 'error', at: null, error: e.message, conflicts: null } });
      if (!auto) toast(e.message, { tone: 'error' });
    }
    throw e;
  }
}

async function commitWithRebase(branch, message, changes, list) {
  let expectedHead = ws.get().head;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await backend.commit(branch, { message, changes, expectedHead });
    } catch (e) {
      if (e.code !== 'conflict') throw e;
      const now = await backend.head(branch);
      // Which of OUR files did someone else change?
      const conflicts = [];
      for (const d of list) {
        const theirs = await backend.readFile(branch, d.path).catch(() => null);
        const theirSha = theirs?.sha ?? null;
        if (theirSha !== (d.baseSha ?? null)) conflicts.push({ path: d.path, theirs: theirs?.content ?? null, theirSha });
      }
      if (conflicts.length) throw new StudioError('conflict', `Someone else changed ${conflicts.length === 1 ? 'this file' : `${conflicts.length} of these files`} while you were editing.`, { conflicts, head: now });
      expectedHead = now; // they changed other files: just go again on top
      ws.set({ head: now });
    }
  }
  throw new StudioError('conflict', 'The branch keeps moving — try again in a moment.');
}

/** Resolve a save conflict for one file: keep 'mine' or take 'theirs'. */
export async function resolveConflict(path, choice) {
  const c = ws.get().save.conflicts?.find((x) => x.path === path);
  if (!c) return;
  cache.delete(path);
  if (choice === 'theirs') dropDraft(path);
  else {
    const d = ws.get().drafts[path];
    if (d) putDraft({ ...d, baseSha: c.theirSha });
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
    ws.set({ crs: await backend.listChangeRequests() });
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
export async function openChangeRequest(title, { description = '', carryDrafts = false, fromSave = false } = {}) {
  const { live, drafts } = ws.get();
  const name = branchForTitle(title);
  await backend.createBranch(name, live);
  const meta = { branch: name, title, description, createdAt: new Date().toISOString() };
  await idbSet(`pendingcr:${name}`, meta);
  if (carryDrafts) {
    for (const d of Object.values(drafts)) {
      await idbSet(draftKey(name, d.path), d);
      await idbDel(draftKey(live, d.path));
    }
  }
  ws.set((s) => ({ pending: { ...s.pending, [name]: meta } }));
  await switchBranch(name, { quiet: true });
  if (fromSave) toast(`Saved as a new change request, ${quote(title)} — nothing is live until it’s merged`);
  else toast(`Change request ${quote(title)} started — it opens for review when you first save`);
  return { ...meta, status: 'draft', id: null };
}

/** After a save: a pending change request becomes a real one. */
async function promotePending(branch) {
  const meta = ws.get().pending[branch];
  if (!meta) return;
  const cr = await backend.createChangeRequest({ title: meta.title, description: meta.description, branch });
  await idbDel(`pendingcr:${branch}`);
  ws.set((s) => {
    const pending = { ...s.pending };
    delete pending[branch];
    return { pending, crs: [cr, ...s.crs.filter((c) => c.id !== cr.id)] };
  });
}

/** Throw away a change request that was never saved (its branch too). */
export async function discardPending(branch) {
  await idbDel(`pendingcr:${branch}`);
  for (const [k] of await idbEntries(`draft:${branch}:`)) await idbDel(k);
  ws.set((s) => {
    const pending = { ...s.pending };
    delete pending[branch];
    return { pending };
  });
  if (ws.get().branch === branch) await switchBranch(ws.get().live, { quiet: true });
  await backend.deleteBranch(branch).catch(() => {});
}

export async function updateChangeRequest(id, patch) {
  if (id == null) {
    // pending: just metadata for now
    const { branch } = ws.get();
    const meta = { ...ws.get().pending[branch], ...patch };
    await idbSet(`pendingcr:${branch}`, meta);
    ws.set((s) => ({ pending: { ...s.pending, [branch]: meta } }));
    return { ...meta, status: 'draft', id: null };
  }
  const cr = await backend.updateChangeRequest(id, patch);
  ws.set((s) => ({ crs: s.crs.map((c) => (c.id === cr.id ? cr : c)) }));
  return cr;
}

export async function mergeChangeRequest(cr) {
  if (ws.get().branch === cr.branch && Object.keys(ws.get().drafts).length) await save();
  const merged = await backend.mergeChangeRequest(cr.id, { message: `${cr.title} (#${cr.number ?? cr.id})` });
  ws.set((s) => ({ crs: s.crs.map((c) => (c.id === merged.id ? merged : c)) }));
  if (ws.get().branch === cr.branch) await switchBranch(ws.get().live, { quiet: true });
  else if (ws.get().branch === ws.get().live) {
    cache = new Map();
    await refresh();
  }
  toast(`Merged ${quote(cr.title)} — ${ws.get().kind === 'github' ? 'live on the site after the next deploy (a minute or two)' : 'it’s live'}`, { tone: 'success' });
  return merged;
}

export async function closeChangeRequest(cr) {
  const closed = await updateChangeRequest(cr.id, { status: 'closed' });
  if (ws.get().branch === cr.branch) await switchBranch(ws.get().live, { quiet: true });
  return closed;
}

export async function updateFromLive(cr) {
  await backend.updateFromBase(cr.branch, ws.get().live);
  if (ws.get().branch === cr.branch) {
    cache = new Map();
    await refresh();
    ws.set((s) => ({ rev: s.rev + 1 }));
  }
  toast('Brought in the latest live changes');
}

export const currentCR = (s = ws.get()) =>
  s.crs.find((c) => c.branch === s.branch) || (s.pending[s.branch] ? { ...s.pending[s.branch], id: null, status: 'draft' } : null);

// ---------------------------------------------------------------------------
// comments
// ---------------------------------------------------------------------------

export async function refreshThreads() {
  try {
    ws.set({ threads: await backend.listThreads() });
  } catch (e) {
    console.warn('[studio] comments', e);
  }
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
  return upsertThread(await backend.reply(id, body));
}
export async function resolveThread(id, resolved = true) {
  return upsertThread(await backend.setResolved(id, resolved));
}

// ---------------------------------------------------------------------------
// misc
// ---------------------------------------------------------------------------

export async function history(path, opts) {
  return backend.history(ws.get().branch, path, opts);
}

export async function readAt(sha, path) {
  return (await backend.readFileAt(sha, path))?.content ?? null;
}

/** Remember small UI facts per repo (last page opened, etc.). */
export const memo = {
  get: (k) => idbGet(`memo:${k}`),
  set: (k, v) => idbSet(`memo:${k}`, v),
};

// Warn before closing a tab with unsaved drafts that aren't in IndexedDB yet.
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', (e) => {
    if (persistTimers.size || saving) {
      e.preventDefault();
      e.returnValue = '';
    }
  });
}
