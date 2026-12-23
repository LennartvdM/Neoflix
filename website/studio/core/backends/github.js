/**
 * github.js — the hosted Studio's storage: the GitHub REST API.
 *
 * Implements the Backend interface in contract.js (read that first; this
 * file only adds the GitHub-specific "how"). Everything goes through the
 * same-origin proxy at /studio-api/github/* (Netlify forwards it to
 * https://api.github.com), so the site's CSP needs no exception and the
 * token never leaves this origin except towards GitHub.
 *
 * How each contract concept maps onto GitHub
 *
 *   files            Git Data API. A Studio save is ONE commit, built by
 *                    hand: blobs → tree (on top of the branch's tree) →
 *                    commit → move the branch ref with force:false. If
 *                    someone else moved the branch meanwhile, GitHub
 *                    refuses the ref update and we report 'conflict'
 *                    instead of silently overwriting their work.
 *   change request   a pull request from a `studio/<slug>` branch into the
 *                    default branch. Netlify builds a deploy preview for it
 *                    and reports the URL as a commit status, which
 *                    previewUrl() reads back. Publishing = squash merge.
 *   comment thread   an issue labelled `studio-comment`. Its anchor (page
 *                    path, quoted passage, CR id) rides in the issue body
 *                    as an invisible first line:
 *                      <!-- studio:{"path":"…","quote":"…","cr":"12"} -->
 *                    followed by the opening comment's text. Issues never
 *                    touch the repo, so comments never trigger a build.
 *
 * Through the Google sign-in gate (server/gate.js) the same calls go to
 * /studio-api/gate instead, with a Studio session instead of a GitHub
 * token, and GitHub sees the server's identity. The gate puts the editor's
 * name back: as commit author, as `"by"` in the studio: header of issues,
 * comments and pull request descriptions, and as a `Studio-Editor:` line on
 * merges. This file reads those names back (authorOf, editorOf), so the
 * Studio shows who did the work, not the server's account.
 *
 * Rate limits: an authenticated token gets 5,000 requests/hour. GETs carry
 * the ETag of the previous identical response (If-None-Match); GitHub
 * answers an unchanged resource with 304, which does not count against the
 * limit. That cache is in memory, per backend instance, and always
 * revalidates — it can never serve stale data, only save quota.
 * Writes are sent one at a time, as GitHub asks of API clients, to stay
 * clear of its secondary (abuse) rate limits.
 */

import { StudioError, CR_PREFIX, textToBase64, base64ToText } from './contract.js';
import { askOf, nextAsk } from '../asking.js';

const COMMENT_LABEL = 'studio-comment';
const META_RE = /^<!--\s*studio:(.*?)\s*-->[ \t]*(?:\r?\n)?/;
const SHA_RE = /^[0-9a-f]{40}$/i;
const ETAG_CACHE_MAX = 500; // entries; oldest dropped first
const LIST_PAGE_LIMIT = 10; // ×100 items: how far back list endpoints look

/** 'docs/a b.md' → 'docs/a%20b.md' — encode each segment, keep the slashes. */
const encodePath = (p) => String(p).split('/').map(encodeURIComponent).join('/');

export class GitHubBackend {
  kind = 'github';

  /** Last-seen rate-limit headers, for a UI that wants to show them. */
  rateLimit = { limit: null, remaining: null, resetAt: null };

  #owner;
  #repo;
  #token;
  #onSession;
  #onUnauthorized;
  #apiBase;
  #rawBase;
  #fetch;
  #defaultBranch = null;
  #name = null; // who is signed in
  #etags = new Map(); // url → { etag, text }

  /**
   * `onSession(token)`: the gate renews a Google session now and then; the
   * new token is used from then on and handed here to be stored.
   * `onUnauthorized(said)`: a call came back 401 — the sign-in has stopped
   * working (expired, withdrawn, revoked). `said` is the server's own
   * sentence when it has one. The call still throws as usual.
   */
  constructor({ owner, repo, token, apiBase = '/studio-api/github', rawBase = '/studio-api/raw', fetch = globalThis.fetch.bind(globalThis), onSession = null, onUnauthorized = null } = {}) {
    if (!owner || !repo) throw new StudioError('invalid', 'GitHubBackend needs an owner and a repo.');
    this.#owner = owner;
    this.#repo = repo;
    this.#token = token || null;
    this.#onSession = onSession;
    this.#onUnauthorized = onUnauthorized;
    this.#apiBase = String(apiBase).replace(/\/+$/, '');
    this.#rawBase = String(rawBase).replace(/\/+$/, '');
    this.#fetch = fetch;
  }

  // ===========================================================================
  // HTTP plumbing
  // ===========================================================================

  /** `/repos/{owner}/{repo}` + rest — every repo-scoped endpoint starts here. */
  #repoPath(rest = '') {
    return `/repos/${encodeURIComponent(this.#owner)}/${encodeURIComponent(this.#repo)}${rest}`;
  }

  /**
   * One REST call. Returns { status, data, headers }; throws StudioError for
   * anything that isn't 2xx/304. `query` values that are null/undefined are
   * skipped. GETs go through the ETag cache.
   */
  async #request(method, path, { query, body } = {}) {
    let url = this.#apiBase + path;
    if (query) {
      const qs = new URLSearchParams();
      for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
      const s = qs.toString();
      if (s) url += `?${s}`;
    }

    const headers = {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    };
    if (this.#token) headers.Authorization = `Bearer ${this.#token}`;
    if (body !== undefined) headers['Content-Type'] = 'application/json';

    // Keyed by URL alone: a backend serves one person, and her gate session
    // is renewed (a new token) every day.
    const cacheKey = method === 'GET' ? url : null;
    const cached = cacheKey ? this.#etags.get(cacheKey) : null;
    if (cached) headers['If-None-Match'] = cached.etag;

    let res;
    try {
      res = await this.#fetch(url, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        // Our ETag cache is the only cache: the browser's HTTP cache would
        // happily replay GitHub's `max-age=60` responses after a commit.
        cache: 'no-store',
      });
    } catch (err) {
      throw new StudioError('network', `Could not reach GitHub (${method} ${path}): ${err?.message || err}`, { method, path, cause: err });
    }
    this.#noteRateLimit(res.headers);
    const renewed = res.headers.get('x-studio-session');
    if (renewed && renewed !== this.#token) {
      this.#token = renewed;
      this.#onSession?.(renewed);
    }

    if (res.status === 304 && cached) {
      // Refresh LRU position.
      this.#etags.delete(cacheKey);
      this.#etags.set(cacheKey, cached);
      return { status: 200, data: parseBody(cached.text), headers: res.headers, fromCache: true };
    }

    const text = res.status === 204 || res.status === 304 ? '' : await res.text();
    if (!res.ok) {
      const said = parseBody(text);
      if (res.status === 401) this.#onUnauthorized?.(typeof said?.message === 'string' ? said.message : null);
      throw httpError(res, method, path, said);
    }

    if (cacheKey) {
      const etag = res.headers.get('etag');
      if (etag && res.status === 200) {
        this.#etags.delete(cacheKey);
        this.#etags.set(cacheKey, { etag, text });
        if (this.#etags.size > ETAG_CACHE_MAX) this.#etags.delete(this.#etags.keys().next().value);
      } else {
        this.#etags.delete(cacheKey);
      }
    }
    return { status: res.status, data: parseBody(text), headers: res.headers };
  }

  async #get(path, query) {
    return (await this.#request('GET', path, { query })).data;
  }

  #noteRateLimit(h) {
    const remaining = h.get('x-ratelimit-remaining');
    if (remaining === null) return;
    const reset = Number(h.get('x-ratelimit-reset'));
    this.rateLimit = {
      limit: Number(h.get('x-ratelimit-limit')) || null,
      remaining: Number(remaining),
      resetAt: reset ? new Date(reset * 1000).toISOString() : null,
    };
  }

  /** Fetch every page of a `per_page=100` list endpoint (bounded). */
  async #getAllPages(path, query) {
    const out = [];
    for (let page = 1; page <= LIST_PAGE_LIMIT; page++) {
      const items = await this.#get(path, { ...query, per_page: 100, page: page > 1 ? page : undefined });
      if (!Array.isArray(items)) break;
      out.push(...items);
      if (items.length < 100) break;
    }
    return out;
  }

  async #ensureDefaultBranch() {
    if (!this.#defaultBranch) {
      const r = await this.#get(this.#repoPath());
      this.#defaultBranch = r.default_branch;
    }
    return this.#defaultBranch;
  }

  // ===========================================================================
  // init
  // ===========================================================================

  async init() {
    const [u, r] = await Promise.all([this.#get('/user'), this.#get(this.#repoPath())]);
    this.#defaultBranch = r.default_branch;
    this.#name = u.name || u.login;
    return {
      // Through the gate, `login` is an opaque id and the address comes
      // separately: it is for showing her, never for anything sent to GitHub.
      user: { login: u.login, name: u.name || u.login, avatarUrl: u.avatar_url || null, via: u.studio_via || 'github', role: u.studio_role || null, publishes: u.studio_publishes !== false, ...(u.studio_pages && { pages: u.studio_pages }), ...(u.studio_via ? { email: u.email || null } : {}) },
      repo: { owner: r.owner?.login || this.#owner, name: r.name, defaultBranch: r.default_branch, htmlUrl: r.html_url },
    };
  }

  /**
   * A call to the Studio's own server (server/gate.js), not GitHub, signed
   * in the same way, so a renewed session and a lapsed one are handled as
   * for every other call. `path` is beside the API base, whichever it is:
   * /studio-api/github with a GitHub token, /studio-api/gate with a Google
   * session (the gate's repository routes would refuse /gate/visits as
   * "not its own repository"). Throws StudioError: 'not-found' where
   * nothing answers (a local preview), 'auth' when she may not see it.
   * `ok(body)` says whether an answer is the real thing: anything else (an
   * HTML page) means the server isn't there.
   */
  async #ownServer(path, { method = 'GET', body, ok }) {
    const url = `${this.#apiBase.replace(/\/(github|gate)$/, '')}${path}`;
    const headers = { ...(this.#token ? { Authorization: `Bearer ${this.#token}` } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) };
    let res;
    try {
      res = await this.#fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined, cache: 'no-store' });
    } catch (err) {
      throw new StudioError('network', `Could not reach the Studio's server: ${err?.message || err}`, { cause: err });
    }
    const renewed = res.headers.get('x-studio-session');
    if (renewed && renewed !== this.#token) {
      this.#token = renewed;
      this.#onSession?.(renewed);
    }
    const said = parseBody(await res.text());
    if (!res.ok) {
      if (res.status === 401) this.#onUnauthorized?.(typeof said?.message === 'string' ? said.message : null);
      const code = res.status === 401 || res.status === 403 ? 'auth' : res.status === 404 || res.status === 503 ? 'not-found' : 'unknown';
      throw new StudioError(code, (typeof said?.message === 'string' && said.message) || `The Studio's server answered ${res.status}.`, { status: res.status, reason: typeof said?.reason === 'string' ? said.reason : null });
    }
    if (!said || typeof said !== 'object' || !ok(said)) throw new StudioError('not-found', 'The Studio’s server isn’t here.', { status: res.status });
    return said;
  }

  /** The site's visitor numbers for the last `days` days (server/visits.js `report`). */
  visitorNumbers(days = 30, { year } = {}) {
    return this.#ownServer(year ? `/visits?year=${encodeURIComponent(year)}` : `/visits?days=${encodeURIComponent(days)}`, { ok: (r) => Array.isArray(r.days) });
  }

  /** Site health's diary (core/diary.js), shared by every editor. */
  readDiary() {
    return this.#ownServer('/diary', { ok: (d) => d.problems && typeof d.problems === 'object' });
  }

  /** Add what the watch just saw on the live site; → the diary as it now stands. */
  noteDiary(findings) {
    return this.#ownServer('/diary', { method: 'POST', body: { findings }, ok: (d) => d.problems && typeof d.problems === 'object' });
  }

  /**
   * Who may sign in (server/accounts.js): the admins, the moderators they
   * invited, and the log. Admins only; anyone else gets 'auth' with
   * detail.reason 'not-admin'.
   */
  readAccounts() {
    return this.#ownServer('/accounts', { ok: (d) => Array.isArray(d.moderators) });
  }

  /** Invite a moderator. Needs a recent Google sign-in (detail.reason 'fresh-sign-in'). */
  inviteAccount(email, name, publishes = true, pages = null) {
    return this.#ownServer('/accounts', { method: 'POST', body: { email, name, publishes, pages }, ok: (d) => Array.isArray(d.moderators) });
  }

  /** Whether a moderator puts their own work live, or an admin does. Letting them needs a recent sign-in. */
  setAccountPublishes(email, publishes) {
    return this.#ownServer('/accounts', { method: 'PATCH', body: { email, publishes }, ok: (d) => Array.isArray(d.moderators) });
  }

  /** The pages a moderator may change and nothing else, or null for the whole site. Giving more needs a recent sign-in. */
  setAccountPages(email, pages) {
    return this.#ownServer('/accounts', { method: 'PATCH', body: { email, pages }, ok: (d) => Array.isArray(d.moderators) });
  }

  /** Remove a moderator. */
  removeAccount(email) {
    return this.#ownServer('/accounts', { method: 'DELETE', body: { email }, ok: (d) => Array.isArray(d.moderators) });
  }

  /** What is new in the Studio where this site's updates come from (server/news.js). Admins only. */
  readNews() {
    return this.#ownServer('/news', { ok: (d) => 'news' in d });
  }

  /** → { waiting, asked }: what visitors sent in and no editor has dealt with yet, and who asked to hear about theirs (server/contributions.js). */
  async readSentIn() {
    return this.#ownServer('/contributions', { ok: (d) => Array.isArray(d.waiting) });
  }

  /** `what`: 'take' (it is in a change now), 'live' (it is on the site), 'remove' (turned down); for who asked to hear: 'told' (about `of`, ids) or 'forget'. */
  async clearSentIn(id, what, of) {
    return this.#ownServer('/contributions', { method: 'POST', body: { id, do: what, of }, ok: (d) => typeof d.found === 'boolean' });
  }

  /** What the server can check about who holds the site (server/holders.js). Admins only. */
  readHolders() {
    return this.#ownServer('/holders', { ok: (d) => !!d.settings && !!d.repository });
  }

  // ===========================================================================
  // files
  // ===========================================================================

  async listTree(ref, prefix = '') {
    ref = ref || (await this.#ensureDefaultBranch());
    const dir = String(prefix || '').replace(/^\/+|\/+$/g, '');
    const under = (p) => !dir || p === dir || p.startsWith(`${dir}/`);

    const res = await this.#get(this.#repoPath(`/git/trees/${encodePath(ref)}`), { recursive: 1 });
    if (!res.truncated) {
      return res.tree.filter((e) => e.type === 'blob' && under(e.path)).map(({ path, sha, size }) => ({ path, sha, size }));
    }
    // The recursive listing is capped (100k entries / 7 MB). Walk the tree one
    // level at a time instead, descending only into directories that can
    // contain `prefix`.
    const out = [];
    const walk = async (treeSha, base) => {
      const { tree } = await this.#get(this.#repoPath(`/git/trees/${treeSha}`));
      for (const e of tree) {
        const p = base ? `${base}/${e.path}` : e.path;
        if (e.type === 'blob' && under(p)) out.push({ path: p, sha: e.sha, size: e.size });
        else if (e.type === 'tree' && (under(p) || dir.startsWith(`${p}/`))) await walk(e.sha, p);
      }
    };
    await walk(res.sha, '');
    return out;
  }

  /** Contents API, with the git/blobs fallback for files over 1 MB. null on 404. */
  async #readBase64(ref, path) {
    let file;
    try {
      file = await this.#get(this.#repoPath(`/contents/${encodePath(path)}`), { ref: ref || (await this.#ensureDefaultBranch()) });
    } catch (err) {
      if (err.code === 'not-found') return null;
      throw err;
    }
    if (Array.isArray(file) || file.type === 'dir') throw new StudioError('invalid', `${path} is a directory, not a file.`);
    if (file.encoding === 'base64' && (file.content || file.size === 0)) {
      return { base64: String(file.content || '').replace(/\s+/g, ''), sha: file.sha };
    }
    // Files over 1 MB come back with encoding "none" and no content.
    const blob = await this.#get(this.#repoPath(`/git/blobs/${file.sha}`));
    return { base64: String(blob.content || '').replace(/\s+/g, ''), sha: file.sha };
  }

  async readFile(ref, path) {
    const r = await this.#readBase64(ref, path);
    return r && { content: base64ToText(r.base64), sha: r.sha };
  }

  /** A file's text by its own sha: a version nothing points to any more. */
  async readVersionOf(sha) {
    const blob = await this.#get(this.#repoPath(`/git/blobs/${sha}`));
    return base64ToText(String(blob.content || '').replace(/\s+/g, ''));
  }

  async readBinary(ref, path) {
    return this.#readBase64(ref, path);
  }

  rawUrl(ref, path) {
    // raw.githubusercontent.com reads `refs/heads/<branch>/<path>`
    // unambiguously even when the branch name has slashes (studio/…).
    return `${this.#rawBase}/${this.#owner}/${this.#repo}/refs/heads/${encodePath(ref)}/${encodePath(path)}`;
  }

  async head(ref) {
    const r = await this.#get(this.#repoPath(`/git/ref/heads/${encodePath(ref)}`));
    return r.object.sha;
  }

  /** The newest version on a branch: { sha, date, message }. */
  async newestVersion(ref) {
    const sha = await this.head(ref);
    const c = await this.#get(this.#repoPath(`/git/commits/${sha}`));
    return { sha: c.sha, date: c.committer?.date || c.author?.date || null, message: c.message };
  }

  /** The build of a version that failed, as far as GitHub was told: { url }, else null. */
  async failedBuild(sha) {
    const { check_runs: runs = [] } = await this.#get(this.#repoPath(`/commits/${sha}/check-runs`), { per_page: 100 });
    const bad = runs.find((r) => /^(failure|timed_out)$/.test(r.conclusion || '') && (r.name === 'build' || /netlify/i.test(r.app?.slug || '')));
    return bad ? { url: bad.details_url || bad.html_url || null } : null;
  }

  async commit(ref, { message, changes, expectedHead, onto } = {}) {
    if (!ref) throw new StudioError('invalid', 'commit() needs a branch.');
    if (!message || !String(message).trim()) throw new StudioError('invalid', 'A commit needs a message.');
    if (!Array.isArray(changes) || (changes.length === 0 && !onto)) throw new StudioError('invalid', 'Nothing to commit: no changes given.');
    for (const c of changes) validateChange(c);

    // 1. Where is the branch now? Refuse early if it moved since the editor loaded it.
    const headSha = await this.head(ref);
    if (expectedHead && expectedHead !== headSha) {
      throw new StudioError('conflict', `${ref} has new commits since you started editing. Reload to see them before saving.`, { expectedHead, actualHead: headSha });
    }
    // `onto`: the live commit this one brings in. The changes then stand on
    // live's files, and the commit has both as parents.
    const parent = await this.#get(this.#repoPath(`/git/commits/${onto || headSha}`));

    // 2. Upload contents as blobs (serially — see the header on secondary limits).
    const entries = [];
    for (const c of changes) {
      if (c.delete) {
        entries.push({ path: c.path, mode: '100644', type: 'blob', sha: null });
        continue;
      }
      if (c.sha) {
        entries.push({ path: c.path, mode: '100644', type: 'blob', sha: c.sha });
        continue;
      }
      const content = c.base64 !== undefined ? String(c.base64).replace(/\s+/g, '') : textToBase64(c.content);
      const { data: blob } = await this.#request('POST', this.#repoPath('/git/blobs'), { body: { content, encoding: 'base64' } });
      entries.push({ path: c.path, mode: '100644', type: 'blob', sha: blob.sha });
    }

    // 3. New tree on top of the parent's, then the commit.
    const tree = entries.length ? (await this.#request('POST', this.#repoPath('/git/trees'), { body: { base_tree: parent.tree.sha, tree: entries } })).data : parent.tree;
    if (!onto && tree.sha === parent.tree.sha) return { sha: headSha }; // the edits changed nothing; don't make an empty commit
    const { data: commit } = await this.#request('POST', this.#repoPath('/git/commits'), {
      body: { message, tree: tree.sha, parents: onto ? [headSha, onto] : [headSha] },
    });

    // 4. Move the branch — only as a fast-forward, so a concurrent save is never lost.
    await this.#request('PATCH', this.#repoPath(`/git/refs/heads/${encodePath(ref)}`), { body: { sha: commit.sha, force: false } });
    return { sha: commit.sha };
  }

  // ===========================================================================
  // branches
  // ===========================================================================

  async listBranches(prefix = '') {
    const refs = await this.#get(prefix ? this.#repoPath(`/git/matching-refs/heads/${encodePath(prefix)}`) : this.#repoPath('/git/matching-refs/heads'));
    return refs.map((r) => ({ name: r.ref.replace(/^refs\/heads\//, ''), sha: r.object.sha }));
  }

  async createBranch(name, fromRef) {
    const sha = SHA_RE.test(fromRef || '') ? fromRef : await this.head(fromRef || (await this.#ensureDefaultBranch()));
    try {
      await this.#request('POST', this.#repoPath('/git/refs'), { body: { ref: `refs/heads/${name}`, sha } });
    } catch (err) {
      if (err.code === 'invalid' && /already exists/i.test(err.message)) {
        throw new StudioError('conflict', `A branch named ${name} already exists.`, err.detail);
      }
      throw err;
    }
    return { name, sha };
  }

  /** Idempotent: deleting a branch that is already gone succeeds. */
  async deleteBranch(name) {
    if (name === (await this.#ensureDefaultBranch())) {
      throw new StudioError('invalid', `Refusing to delete the live branch (${name}).`);
    }
    try {
      await this.#request('DELETE', this.#repoPath(`/git/refs/heads/${encodePath(name)}`));
    } catch (err) {
      // GitHub answers 422 "Reference does not exist" (or 404) — e.g. after a
      // merge when the repo auto-deletes head branches.
      if (err.code === 'not-found' || (err.code === 'invalid' && /does not exist/i.test(err.message))) return;
      throw err;
    }
  }

  async compare(base, head) {
    const r = await this.#get(this.#repoPath(`/compare/${encodePath(base)}...${encodePath(head)}`));
    const files = [];
    for (const f of r.files || []) {
      const status = { added: 'added', removed: 'removed', modified: 'modified', renamed: 'renamed', copied: 'added', changed: 'modified' }[f.status];
      if (!status) continue; // 'unchanged'
      const entry = { path: f.filename, status };
      if (status === 'renamed' && f.previous_filename) entry.previousPath = f.previous_filename;
      files.push(entry);
    }
    return { aheadBy: r.ahead_by, behindBy: r.behind_by, base: r.merge_base_commit?.sha || null, files };
  }

  /** POST /merges, shared by mergeInto and updateFromBase. */
  async #merge(base, head, message) {
    let res;
    try {
      res = await this.#request('POST', this.#repoPath('/merges'), { body: { base, head, commit_message: message } });
    } catch (err) {
      if (err.code === 'conflict') {
        throw new StudioError('conflict', `${head} and ${base} contain conflicting edits; they can't be merged automatically.`, err.detail);
      }
      throw err;
    }
    if (res.status === 204) return { sha: await this.head(base) }; // already contains everything
    return { sha: res.data.sha };
  }

  async mergeInto(head, base, { message } = {}) {
    return this.#merge(base, head, message || `Merge ${head} into ${base}`);
  }

  async updateFromBase(head, base) {
    return this.#merge(head, base, `Update ${head} with the latest from ${base}`);
  }

  // ===========================================================================
  // history
  // ===========================================================================

  async history(ref, path, { limit = 30 } = {}) {
    ref = ref || (await this.#ensureDefaultBranch());
    const perPage = Math.max(1, Math.min(100, limit));
    const out = [];
    for (let page = 1; out.length < limit && page <= LIST_PAGE_LIMIT; page++) {
      const items = await this.#get(this.#repoPath('/commits'), { sha: ref, path, per_page: perPage, page: page > 1 ? page : undefined });
      out.push(...items);
      if (items.length < perPage) break;
    }
    return out.slice(0, limit).map((c) => ({
      sha: c.sha,
      message: c.commit.message,
      date: c.commit.author?.date || c.commit.committer?.date,
      author: editorOf(c.commit.message) || {
        name: c.commit.author?.name || c.author?.login || 'unknown',
        login: c.author?.login,
        avatarUrl: c.author?.avatar_url,
      },
    }));
  }

  async readFileAt(sha, path) {
    const r = await this.readFile(sha, path);
    return r && { content: r.content };
  }

  // ===========================================================================
  // change requests (pull requests from studio/* branches)
  // ===========================================================================

  #toCR(pr) {
    const { meta, text } = parseThreadBody(pr.body);
    return {
      id: String(pr.number),
      number: pr.number,
      title: pr.title,
      description: text,
      branch: pr.head.ref,
      status: pr.merged_at ? 'merged' : pr.state === 'closed' ? 'closed' : 'open',
      author: authorOf(meta, pr.user),
      ...askOf(meta),
      createdAt: pr.created_at,
      updatedAt: pr.updated_at,
      url: pr.html_url,
      headSha: pr.head.sha,
    };
  }

  #isStudioPR(pr) {
    if (!pr.head?.ref?.startsWith(CR_PREFIX)) return false;
    // A fork could carry a studio/* branch too; only our own repo's count.
    const full = pr.head.repo?.full_name;
    return !full || full.toLowerCase() === `${this.#owner}/${this.#repo}`.toLowerCase();
  }

  async listChangeRequests() {
    const prs = await this.#getAllPages(this.#repoPath('/pulls'), { state: 'all' });
    return prs.filter((pr) => this.#isStudioPR(pr)).map((pr) => this.#toCR(pr));
  }

  async createChangeRequest({ title, description = '', branch } = {}) {
    if (!title || !String(title).trim()) throw new StudioError('invalid', 'A change request needs a title.');
    if (!branch || !branch.startsWith(CR_PREFIX)) {
      throw new StudioError('invalid', `A change request's branch must start with "${CR_PREFIX}" (got "${branch}").`);
    }
    const base = await this.#ensureDefaultBranch();
    const { data } = await this.#request('POST', this.#repoPath('/pulls'), { body: { title, body: description, head: branch, base } });
    return this.#toCR(data);
  }

  async updateChangeRequest(id, { title, description, status, ask } = {}) {
    const body = {};
    if (title !== undefined) body.title = title;
    if (description !== undefined || ask !== undefined) {
      // Keep the header naming who opened it (see the top of this file), and
      // whether it waits for an admin (core/asking.js).
      const { meta, text } = parseThreadBody((await this.#get(this.#repoPath(`/pulls/${prNumber(id)}`))).body);
      const head = {
        ...(meta.by && { by: meta.by }),
        ...(ask === undefined ? askOf(meta) : nextAsk(meta, ask, { by: this.#name, now: new Date().toISOString(), mayAnswer: true })),
      };
      const words = description ?? text;
      body.body = Object.keys(head).length ? formatThreadBody(head, words) : words;
    }
    if (status !== undefined) {
      if (status !== 'open' && status !== 'closed') {
        throw new StudioError('invalid', `status must be 'open' or 'closed' (merge with mergeChangeRequest), got "${status}".`);
      }
      body.state = status;
    }
    const { data } = await this.#request('PATCH', this.#repoPath(`/pulls/${prNumber(id)}`), { body });
    return this.#toCR(data);
  }

  async mergeChangeRequest(id, { message, sha } = {}) {
    const n = prNumber(id);
    const body = { merge_method: 'squash' };
    if (message) body.commit_title = message; // otherwise GitHub uses "<title> (#n)"
    if (sha) body.sha = sha; // only if the branch is still exactly what was reviewed
    try {
      await this.#request('PUT', this.#repoPath(`/pulls/${n}/merge`), { body });
    } catch (err) {
      // 405: not mergeable (conflict, closed, or blocked); 409: head moved under us.
      if (err.detail?.status === 409 && sha) {
        throw new StudioError('conflict', 'More was saved to this change request since you opened it. Look over the latest version, then merge again.', { ...err.detail, moved: true });
      }
      if (err.detail?.status === 405 || err.code === 'conflict') {
        throw new StudioError('conflict', `This change request can't be published: ${err.detail?.github?.message || err.message}`, err.detail);
      }
      throw err;
    }
    return this.#toCR(await this.#get(this.#repoPath(`/pulls/${n}`)));
  }

  async previewUrl(cr) {
    let sha = cr?.headSha;
    if (!sha) {
      if (!cr?.id) return null;
      sha = (await this.#get(this.#repoPath(`/pulls/${prNumber(cr.id)}`))).head.sha;
    }
    const statuses = await this.#get(this.#repoPath(`/commits/${sha}/statuses`), { per_page: 100 });
    // Newest first. Netlify's context is "netlify/<site>/deploy-preview".
    const hit = statuses.find((s) => s.state === 'success' && /deploy-preview/.test(s.context || '') && s.target_url);
    if (hit) return hit.target_url;
    // Newer Netlify installs report through the Checks API instead.
    const checks = await this.#get(this.#repoPath(`/commits/${sha}/check-runs`), { per_page: 100 }).catch(() => null);
    const run = (checks?.check_runs || []).find(
      (r) => r.conclusion === 'success' && /netlify/i.test(`${r.app?.slug || ''} ${r.name || ''}`) && /deploy-preview/.test(r.details_url || r.html_url || ''),
    );
    return run ? run.details_url || null : null;
  }

  // ===========================================================================
  // comment threads (issues labelled studio-comment)
  // ===========================================================================

  async #toThread(issue) {
    const comments = issue.comments > 0 ? await this.#getAllPages(this.#repoPath(`/issues/${issue.number}/comments`)) : [];
    const { meta, text } = parseThreadBody(issue.body);
    return {
      id: String(issue.number),
      number: issue.number,
      path: meta.path ?? null,
      quote: meta.quote ?? null,
      cr: meta.cr ?? null,
      resolved: issue.state === 'closed',
      createdAt: issue.created_at,
      url: issue.html_url,
      comments: [
        { id: `issue-${issue.number}`, body: text, createdAt: issue.created_at, author: authorOf(meta, issue.user) },
        ...comments.map((c) => {
          const own = parseThreadBody(c.body);
          return { id: String(c.id), body: own.text, createdAt: c.created_at, author: authorOf(own.meta, c.user) };
        }),
      ],
    };
  }

  async listThreads() {
    const issues = await this.#getAllPages(this.#repoPath('/issues'), { labels: COMMENT_LABEL, state: 'all' });
    // The issues endpoint also returns pull requests; those are never threads.
    return mapLimit(issues.filter((i) => !i.pull_request), 4, (i) => this.#toThread(i));
  }

  async createThread({ path, quote = null, body, cr = null } = {}) {
    if (!path) throw new StudioError('invalid', 'A comment thread needs a page path.');
    if (!body || !String(body).trim()) throw new StudioError('invalid', 'A comment needs some text.');
    const { data } = await this.#request('POST', this.#repoPath('/issues'), {
      body: {
        title: `Comment on ${path}`,
        body: formatThreadBody({ path, quote: quote || null, cr: cr == null ? null : String(cr) }, body),
        labels: [COMMENT_LABEL],
      },
    });
    return this.#toThread(data);
  }

  async reply(threadId, body) {
    if (!body || !String(body).trim()) throw new StudioError('invalid', 'A reply needs some text.');
    const n = issueNumber(threadId);
    await this.#request('POST', this.#repoPath(`/issues/${n}/comments`), { body: { body } });
    return this.#toThread(await this.#get(this.#repoPath(`/issues/${n}`)));
  }

  async setResolved(threadId, resolved) {
    const { data } = await this.#request('PATCH', this.#repoPath(`/issues/${issueNumber(threadId)}`), {
      body: { state: resolved ? 'closed' : 'open' },
    });
    return this.#toThread(data);
  }
}

// =============================================================================
// helpers
// =============================================================================

function parseBody(text) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/**
 * Turn a non-2xx response into a StudioError. GitHub's own message (and any
 * per-field `errors`) goes into the text, so the UI can show something
 * specific.
 */
function httpError(res, method, path, body) {
  const status = res.status;
  const ghMessage = (body && typeof body === 'object' && body.message) || (typeof body === 'string' && body.slice(0, 200)) || res.statusText || '';
  const fieldErrors = Array.isArray(body?.errors)
    ? body.errors.map((e) => (typeof e === 'string' ? e : e.message || [e.resource, e.field, e.code].filter(Boolean).join(' '))).filter(Boolean)
    : [];
  const said = [ghMessage, ...fieldErrors].filter(Boolean).join(' — ');
  const detail = { status, method, path, github: body };

  let code = 'unknown';
  if (status === 401) code = 'auth';
  else if (status === 403 || status === 429) {
    const limited = res.headers.get('x-ratelimit-remaining') === '0' || status === 429 || /rate limit/i.test(ghMessage);
    code = limited ? 'rate-limit' : 'auth';
    if (limited) {
      const reset = Number(res.headers.get('x-ratelimit-reset'));
      const retry = Number(res.headers.get('retry-after'));
      if (reset) detail.resetAt = new Date(reset * 1000).toISOString();
      if (retry) detail.retryAfterSeconds = retry;
    }
  } else if (status === 404) code = 'not-found';
  else if (status === 409) code = 'conflict';
  else if (status === 422) code = /fast[- ]forward/i.test(said) ? 'conflict' : 'invalid';
  else if (status === 502 || status === 503 || status === 504) code = 'network';

  const lead = {
    auth: status === 401 ? 'GitHub did not accept the sign-in' : 'GitHub refused this action for your account',
    'rate-limit': 'GitHub rate limit reached',
    'not-found': 'Not found on GitHub',
    conflict: 'Someone else changed this first',
    invalid: 'GitHub rejected the request',
    network: 'GitHub is unreachable right now',
    unknown: 'GitHub returned an error',
  }[code];
  return new StudioError(code, `${lead} (${status} on ${method} ${path})${said ? `: ${said}` : ''}`, detail);
}

function validateChange(c) {
  if (!c || typeof c.path !== 'string' || !c.path) throw new StudioError('invalid', 'Every change needs a path.');
  if (c.path.startsWith('/') || c.path.split('/').some((s) => s === '' || s === '.' || s === '..')) {
    throw new StudioError('invalid', `Not a repo-relative path: "${c.path}".`);
  }
  const kinds = [c.delete === true, typeof c.content === 'string', typeof c.base64 === 'string', SHA_RE.test(c.sha || '')].filter(Boolean).length;
  if (kinds !== 1) throw new StudioError('invalid', `Change to ${c.path} must have exactly one of content, base64, sha or delete.`);
}

function userOf(u) {
  if (!u) return { name: 'unknown' };
  return { name: u.name || u.login, login: u.login, avatarUrl: u.avatar_url };
}

/** Who wrote an issue, comment or pull request: the gate's "by", else the GitHub account. */
function authorOf(meta, u) {
  return typeof meta?.by === 'string' && meta.by ? { name: meta.by } : userOf(u);
}

/** The editor the gate named on a commit GitHub made for it (a merge). */
function editorOf(message) {
  const m = /^Studio-Editor: (.+)$/m.exec(String(message || ''));
  return m ? { name: m[1].trim() } : null;
}

function prNumber(id) {
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) throw new StudioError('invalid', `Not a change request id: "${id}".`);
  return n;
}
const issueNumber = prNumber;

/**
 * Thread metadata lives in an HTML comment, so `<` and `>` inside the JSON
 * are escaped — a quoted passage containing "-->" must not end it early.
 */
function formatThreadBody(meta, text) {
  const json = JSON.stringify(meta).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
  return `<!-- studio:${json} -->\n${text}`;
}

function parseThreadBody(body) {
  const s = String(body || '');
  const m = s.match(META_RE);
  if (!m) return { meta: {}, text: s };
  let meta = {};
  try {
    meta = JSON.parse(m[1]) || {};
  } catch {
    /* hand-edited issue: treat as unanchored */
  }
  return { meta, text: s.slice(m[0].length) };
}

/** Promise.all with at most `limit` in flight, results in input order. */
async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i], i);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}
