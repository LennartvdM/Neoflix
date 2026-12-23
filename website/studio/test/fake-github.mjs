/**
 * fake-github.mjs — an in-process stand-in for GitHub, for testing
 * GitHubBackend (core/backends/github.js) and githubAuth.js without a network
 * or a token.
 *
 * One node:http server plays three hosts, under three prefixes:
 *
 *   /api/*    api.github.com            — exactly the REST endpoints github.js
 *                                         calls, nothing more
 *   /login/*  github.com/login/*        — the OAuth device flow
 *   /raw/*    raw.githubusercontent.com — what rawUrl() points at
 *
 * Behind it is a small but real git object store: blobs, nested trees and
 * commits are serialised the way git does and named by the SHA-1 of that, so
 * ids look (and behave) like the real thing and identical content dedupes.
 * Merges (POST /merges, squash-merging a pull) are a three-way merge: merge
 * base found by walking parents; a file changed on both sides is merged by
 * git itself (git merge-file), so only the same lines conflict.
 *
 * Fidelity details the backend depends on, mirrored deliberately:
 *   - GETs send ETags and answer a matching If-None-Match with 304, which
 *     (like GitHub) does not decrement x-ratelimit-remaining;
 *   - the contents API leaves `content` empty for files over 1 MB
 *     (`contentsLimit`), forcing the git/blobs fallback;
 *   - a non-fast-forward ref update is 422 "Update is not a fast forward";
 *   - device-flow errors come back as HTTP 200 with an `error` field.
 *
 * Usage:
 *   const gh = await startFakeGitHub({ files: { 'README.md': '# Hi\n' } });
 *   const backend = new GitHubBackend({ owner: gh.owner, repo: gh.repo,
 *     token: gh.token, apiBase: gh.apiBase, rawBase: gh.rawBase });
 *   ...
 *   await gh.close();
 *
 * Test levers on the returned object: commitFiles(), fileAt(), head(),
 * addStatus(), failNext(), onRequest, contentsLimit, truncateTrees,
 * device.script, log / clearLog().
 */

import http from 'node:http';
import { spawnSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const sha1 = (buf) => createHash('sha1').update(buf).digest('hex');
const toBuf = (v) => (typeof v === 'string' ? Buffer.from(v, 'utf8') : Buffer.from(v));
const wrap64 = (buf) => buf.toString('base64').replace(/(.{60})/g, '$1\n');

class HttpError extends Error {
  constructor(status, message, extra = {}, headers = {}) {
    super(message);
    this.status = status;
    this.extra = extra;
    this.headers = headers;
  }
}

export async function startFakeGitHub(options = {}) {
  const fake = new FakeGitHub(options);
  const server = http.createServer((req, res) => {
    fake.handle(req, res).catch((err) => {
      res.writeHead(500, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ message: `fake-github crashed: ${err.stack || err}` }));
    });
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${server.address().port}`;
  fake.url = url;
  fake.apiBase = `${url}/api`;
  fake.loginBase = `${url}/login`;
  fake.rawBase = `${url}/raw`;
  fake.close = () =>
    new Promise((resolve) => {
      server.closeAllConnections?.();
      server.close(() => resolve());
    });
  return fake;
}

export class FakeGitHub {
  constructor({
    files = {},
    owner = 'neoflix',
    repo = 'site',
    defaultBranch = 'main',
    token = 'gho_faketoken',
    clientId = 'Iv1.fakeclient',
    user = { id: 1, login: 'owner', name: 'Site Owner' },
  } = {}) {
    Object.assign(this, { owner, repo, defaultBranch, token, clientId });
    this.user = { ...user, avatar_url: `https://avatars.example/u/${user.id}` };

    this.objects = new Map(); // sha → { type: 'blob'|'tree'|'commit', ... }
    this.refs = new Map(); // 'refs/heads/main' → commit sha
    this.pulls = new Map(); // number → pr record
    this.issues = new Map(); // number → issue record
    this.comments = new Map(); // issue number → [comment]
    this.statuses = new Map(); // commit sha → [status], oldest first
    this.checkRuns = new Map(); // commit sha → [check run]
    this.nextNumber = 1; // issues and pulls share a counter, as on GitHub
    this.nextId = 1000;
    this.clock = Date.parse('2026-01-01T00:00:00Z');

    // --- levers for tests ---
    this.contentsLimit = 1024 * 1024; // bytes; bigger files have no inline content
    this.truncateTrees = false; // recursive tree listings report truncated:true
    this.onRequest = null; // async ({ method, path }) => void, before routing
    this.failures = []; // queued forced responses, see failNext()
    this.log = []; // { method, path, status } per API request
    this.rateRemaining = 5000;
    this.device = { script: ['token'], interval: 5, issued: null, codeRequests: [], polls: [] };

    this.commitFiles(defaultBranch, files, 'Initial commit');
  }

  // ===========================================================================
  // git object store
  // ===========================================================================

  #put(type, body, record) {
    const sha = sha1(Buffer.concat([Buffer.from(`${type} ${body.length}\0`), body]));
    if (!this.objects.has(sha)) this.objects.set(sha, { type, ...record });
    return sha;
  }

  putBlob(content) {
    const data = toBuf(content);
    return this.#put('blob', data, { data });
  }

  /** entries: [{ name, mode, type: 'blob'|'tree', sha }] */
  putTree(entries) {
    // git orders entries bytewise, comparing a directory as if it had a trailing '/'
    const key = (e) => Buffer.from(e.type === 'tree' ? `${e.name}/` : e.name);
    const sorted = [...entries].sort((a, b) => Buffer.compare(key(a), key(b)));
    const body = Buffer.concat(
      sorted.flatMap((e) => [Buffer.from(`${e.type === 'tree' ? '40000' : e.mode} ${e.name}\0`), Buffer.from(e.sha, 'hex')]),
    );
    return this.#put('tree', body, { entries: sorted });
  }

  putCommit({ tree, parents = [], message, author }) {
    this.clock += 60_000;
    const date = new Date(this.clock).toISOString();
    const who = { name: author.name, email: author.email || `${author.login || 'fixture'}@users.noreply.example`, date };
    const stamp = `${who.name} <${who.email}> ${Math.floor(this.clock / 1000)} +0000`;
    const body = Buffer.from(
      `tree ${tree}\n${parents.map((p) => `parent ${p}\n`).join('')}author ${stamp}\ncommitter ${stamp}\n\n${message}`,
    );
    return this.#put('commit', body, { tree, parents, message, author: who, committer: who, login: author.login || null });
  }

  /** tree sha → Map(path → { sha, mode }) of every blob, recursively */
  flatten(treeSha, base = '', out = new Map()) {
    for (const e of this.objects.get(treeSha).entries) {
      const p = base ? `${base}/${e.name}` : e.name;
      if (e.type === 'tree') this.flatten(e.sha, p, out);
      else out.set(p, { sha: e.sha, mode: e.mode });
    }
    return out;
  }

  /** Map(path → { sha, mode }) → root tree sha, writing nested trees */
  buildTree(flat) {
    const root = new Map();
    for (const [path, entry] of flat) {
      const parts = path.split('/');
      let dir = root;
      for (const part of parts.slice(0, -1)) {
        if (!dir.has(part)) dir.set(part, new Map());
        dir = dir.get(part);
        if (!(dir instanceof Map)) throw new HttpError(422, `tree conflict: ${path} is under a file`);
      }
      if (dir.get(parts.at(-1)) instanceof Map) throw new HttpError(422, `tree conflict: ${path} is a directory`);
      dir.set(parts.at(-1), entry);
    }
    const write = (dir) =>
      this.putTree(
        [...dir].map(([name, v]) =>
          v instanceof Map ? { name, mode: '040000', type: 'tree', sha: write(v) } : { name, mode: v.mode, type: 'blob', sha: v.sha },
        ),
      );
    return write(root);
  }

  /** The tree entry at `path` ({ name, mode, type, sha }) or null. '' = root. */
  lookup(treeSha, path) {
    if (!path) return { name: '', mode: '040000', type: 'tree', sha: treeSha };
    let entry = null;
    let tree = treeSha;
    for (const part of path.split('/')) {
      if (!tree) return null;
      entry = this.objects.get(tree).entries.find((e) => e.name === part) || null;
      if (!entry) return null;
      tree = entry.type === 'tree' ? entry.sha : null;
    }
    return entry;
  }

  /** branch name or commit sha → commit sha, or null */
  resolveCommit(ref) {
    if (!ref) return null;
    if (this.objects.get(ref)?.type === 'commit') return ref;
    return this.refs.get(`refs/heads/${ref}`) || null;
  }

  ancestors(sha) {
    const seen = new Set();
    const queue = [sha];
    while (queue.length) {
      const s = queue.shift();
      if (seen.has(s)) continue;
      seen.add(s);
      queue.push(...this.objects.get(s).parents);
    }
    return seen;
  }

  isAncestor(a, b) {
    return this.ancestors(b).has(a);
  }

  /** best common ancestor, as git has it: one no other common ancestor comes after. The first from b, if there are more */
  mergeBase(a, b) {
    const fromA = this.ancestors(a);
    const common = [...this.ancestors(b)].filter((s) => fromA.has(s));
    return common.find((s) => !common.some((t) => t !== s && this.isAncestor(s, t))) || null;
  }

  /** A file both sides changed: git's own merge of it, or null for a conflict. */
  #mergeFile(base, ours, theirs) {
    if (!base || !ours || !theirs) return null;
    const dir = mkdtempSync(join(tmpdir(), 'fake-github-'));
    try {
      const paths = [ours, base, theirs].map((x, i) => {
        const p = join(dir, String(i));
        writeFileSync(p, this.objects.get(x.sha).data);
        return p;
      });
      const r = spawnSync('git', ['merge-file', '-p', ...paths], { maxBuffer: 1 << 28 });
      return r.status === 0 ? { ...ours, sha: this.putBlob(r.stdout) } : null;
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }

  /** Three-way merge of commits → { tree } or { conflicts: [paths] } */
  threeWay(baseSha, oursSha, theirsSha) {
    const flat = (c) => (c ? this.flatten(this.objects.get(c).tree) : new Map());
    const [b, o, t] = [flat(baseSha), flat(oursSha), flat(theirsSha)];
    const out = new Map();
    const conflicts = [];
    for (const path of new Set([...b.keys(), ...o.keys(), ...t.keys()])) {
      const [bs, os, ts] = [b.get(path)?.sha, o.get(path)?.sha, t.get(path)?.sha];
      let pick;
      if (os === ts) pick = o.get(path);
      else if (os === bs) pick = t.get(path);
      else if (ts === bs) pick = o.get(path);
      else {
        pick = this.#mergeFile(b.get(path), o.get(path), t.get(path));
        if (!pick) {
          conflicts.push(path);
          continue;
        }
      }
      if (pick) out.set(path, pick);
    }
    return conflicts.length ? { conflicts } : { tree: this.buildTree(out) };
  }

  // ===========================================================================
  // test helpers
  // ===========================================================================

  /**
   * Commit straight onto a branch, bypassing the API — "someone else pushed".
   * files: { path: string | Buffer | null }  (null deletes)
   */
  commitFiles(branch, files, message = 'Fixture commit', { author = { name: 'Fixture Bot', email: 'bot@example.com' } } = {}) {
    const parent = this.refs.get(`refs/heads/${branch}`);
    const flat = parent ? this.flatten(this.objects.get(parent).tree) : new Map();
    for (const [path, content] of Object.entries(files)) {
      if (content === null) flat.delete(path);
      else flat.set(path, { sha: this.putBlob(content), mode: '100644' });
    }
    const sha = this.putCommit({ tree: this.buildTree(flat), parents: parent ? [parent] : [], message, author });
    this.refs.set(`refs/heads/${branch}`, sha);
    return sha;
  }

  head(branch) {
    return this.refs.get(`refs/heads/${branch}`) || null;
  }

  /** File contents (Buffer) on a branch or at a commit, or null. */
  fileAt(ref, path) {
    const c = this.resolveCommit(ref);
    const e = c && this.lookup(this.objects.get(c).tree, path);
    return e && e.type === 'blob' ? this.objects.get(e.sha).data : null;
  }

  /** Every file on a branch as { path: utf8 string }. */
  filesAt(ref) {
    const c = this.resolveCommit(ref);
    const out = {};
    for (const [p, e] of this.flatten(this.objects.get(c).tree)) out[p] = this.objects.get(e.sha).data.toString('utf8');
    return out;
  }

  /** What Netlify does when a deploy preview finishes (or starts). */
  addStatus(sha, { state, context, target_url = null, description = '' }) {
    const list = this.statuses.get(sha) || [];
    this.clock += 1000;
    list.push({ id: this.nextId++, state, context, target_url, description, created_at: new Date(this.clock).toISOString(), updated_at: new Date(this.clock).toISOString() });
    this.statuses.set(sha, list);
  }

  /**
   * Make the next API request (optionally: the next one whose "METHOD /path"
   * matches `match`) fail with this status/message/headers.
   */
  failNext({ status, message, headers = {}, match = null }) {
    this.failures.push({ status, message, headers, match });
  }

  clearLog() {
    this.log.length = 0;
  }

  // ===========================================================================
  // JSON shapes (the subset of GitHub's fields the backend reads, plus a few
  // for realism)
  // ===========================================================================

  #userJSON(u = this.user) {
    return u ? { login: u.login, id: u.id, avatar_url: u.avatar_url, type: 'User' } : null;
  }

  #gitCommitJSON(sha) {
    const c = this.objects.get(sha);
    return {
      sha,
      author: c.author,
      committer: c.committer,
      message: c.message,
      tree: { sha: c.tree },
      parents: c.parents.map((p) => ({ sha: p })),
    };
  }

  #restCommitJSON(sha) {
    const c = this.objects.get(sha);
    const login = c.login ? (c.login === this.user.login ? this.#userJSON() : { login: c.login, id: 99, avatar_url: `https://avatars.example/u/${c.login}` }) : null;
    return {
      sha,
      commit: { message: c.message, author: c.author, committer: c.committer, tree: { sha: c.tree } },
      author: login,
      committer: login,
      parents: c.parents.map((p) => ({ sha: p })),
      html_url: `https://github.com/${this.owner}/${this.repo}/commit/${sha}`,
    };
  }

  #refJSON(name) {
    return { ref: `refs/heads/${name}`, object: { sha: this.refs.get(`refs/heads/${name}`), type: 'commit' } };
  }

  #prJSON(pr) {
    const live = pr.state === 'open' ? this.head(pr.head) : null;
    if (live) pr.headSha = live;
    return {
      id: 50_000 + pr.number,
      number: pr.number,
      state: pr.state,
      title: pr.title,
      body: pr.body,
      user: this.#userJSON(pr.user),
      created_at: pr.created_at,
      updated_at: pr.updated_at,
      closed_at: pr.closed_at,
      merged_at: pr.merged_at,
      merge_commit_sha: pr.merge_commit_sha,
      merged: Boolean(pr.merged_at),
      html_url: `https://github.com/${this.owner}/${this.repo}/pull/${pr.number}`,
      head: { ref: pr.head, sha: pr.headSha, label: `${this.owner}:${pr.head}`, repo: { full_name: `${this.owner}/${this.repo}` } },
      base: { ref: pr.base, sha: this.head(pr.base) },
    };
  }

  #issueJSON(issue) {
    return {
      id: 70_000 + issue.number,
      number: issue.number,
      title: issue.title,
      body: issue.body,
      state: issue.state,
      labels: issue.labels.map((name, i) => ({ id: i + 1, name })),
      user: this.#userJSON(issue.user),
      comments: (this.comments.get(issue.number) || []).length,
      created_at: issue.created_at,
      updated_at: issue.updated_at,
      closed_at: issue.closed_at,
      html_url: `https://github.com/${this.owner}/${this.repo}/issues/${issue.number}`,
    };
  }

  #now() {
    this.clock += 1000;
    return new Date(this.clock).toISOString();
  }

  // ===========================================================================
  // HTTP
  // ===========================================================================

  async handle(req, res) {
    const url = new URL(req.url, 'http://fake');
    const raw = await new Promise((resolve) => {
      const chunks = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', () => resolve(Buffer.concat(chunks)));
    });

    if (url.pathname.startsWith('/login/')) return this.#handleLogin(req, res, url, raw);
    if (url.pathname.startsWith('/raw/')) return this.#handleRaw(req, res, url);
    if (!url.pathname.startsWith('/api/')) return send(res, 404, { message: 'Not Found' });

    const method = req.method;
    const path = url.pathname.slice('/api'.length);
    const entry = { method, path: path + url.search, status: 0 };
    this.log.push(entry);

    let status = 200;
    let body = null;
    let headers = {};
    try {
      const i = this.failures.findIndex((f) => !f.match || f.match.test(`${method} ${path}`));
      if (i >= 0) {
        const f = this.failures.splice(i, 1)[0];
        throw new HttpError(f.status, f.message, {}, f.headers);
      }
      const auth = req.headers.authorization;
      if (!auth) throw new HttpError(401, 'Requires authentication');
      if (auth !== `Bearer ${this.token}` && auth !== `token ${this.token}`) throw new HttpError(401, 'Bad credentials');

      if (this.onRequest) await this.onRequest({ method, path });

      let json = null;
      if (raw.length) {
        try {
          json = JSON.parse(raw.toString('utf8'));
        } catch {
          throw new HttpError(400, 'Problems parsing JSON');
        }
      }
      ({ status = 200, body = null } = (await this.#route(method, path, url.searchParams, json || {})) || {});
    } catch (err) {
      if (!(err instanceof HttpError)) throw err;
      status = err.status;
      body = { message: err.message, documentation_url: 'https://docs.github.com/rest', ...err.extra };
      headers = err.headers;
    }

    const text = status === 204 ? '' : JSON.stringify(body);
    headers = {
      'x-ratelimit-limit': '5000',
      'x-ratelimit-reset': '1767225600',
      ...headers,
    };
    if (method === 'GET' && status === 200) {
      const etag = `"${sha1(text)}"`;
      headers.etag = etag;
      if (req.headers['if-none-match'] === etag) {
        // Conditional hit: free, like on GitHub.
        entry.status = 304;
        res.writeHead(304, { ...headers, 'x-ratelimit-remaining': String(this.rateRemaining) });
        return res.end();
      }
    }
    if (headers['x-ratelimit-remaining'] === undefined) {
      this.rateRemaining = Math.max(0, this.rateRemaining - 1);
      headers['x-ratelimit-remaining'] = String(this.rateRemaining);
    }
    entry.status = status;
    if (status === 204) {
      res.writeHead(204, headers);
      return res.end();
    }
    send(res, status, body, headers);
  }

  async #route(method, path, q, body) {
    if (method === 'GET' && path === '/user') return { body: { ...this.#userJSON(), name: this.user.name } };

    const m = path.match(/^\/repos\/([^/]+)\/([^/]+)(\/.*)?$/);
    if (!m) throw new HttpError(404, 'Not Found');
    const [owner, repo] = [decodeURIComponent(m[1]), decodeURIComponent(m[2])];
    if (owner.toLowerCase() !== this.owner.toLowerCase() || repo.toLowerCase() !== this.repo.toLowerCase()) throw new HttpError(404, 'Not Found');
    const rest = m[3] || '';

    for (const [verb, re, fn] of this.#routes) {
      if (verb !== method) continue;
      const hit = rest.match(re);
      if (hit) return fn.call(this, hit.slice(1).map((g) => (g === undefined ? g : decodeURIComponent(g))), q, body);
    }
    throw new HttpError(404, 'Not Found');
  }

  // [method, pattern on the path after /repos/{owner}/{repo}, handler(groups, query, body)]
  #routes = [
    ['GET', /^$/, function () {
      return {
        body: {
          id: 4242,
          name: this.repo,
          full_name: `${this.owner}/${this.repo}`,
          owner: { login: this.owner },
          private: false,
          default_branch: this.defaultBranch,
          html_url: `https://github.com/${this.owner}/${this.repo}`,
          permissions: { admin: true, push: true, pull: true },
        },
      };
    }],

    // --- git data -------------------------------------------------------------
    ['GET', /^\/git\/trees\/(.+)$/, function ([ref], q) {
      const obj = this.objects.get(ref);
      const tree = obj?.type === 'tree' ? ref : obj?.type === 'commit' ? obj.tree : this.objects.get(this.resolveCommit(ref) || '')?.tree;
      if (!tree) throw new HttpError(404, 'Not Found');
      const entryJSON = (e, path) => ({
        path,
        mode: e.mode,
        type: e.type,
        sha: e.sha,
        ...(e.type === 'blob' ? { size: this.objects.get(e.sha).data.length } : {}),
      });
      const recursive = q.has('recursive') && q.get('recursive') !== '0' && q.get('recursive') !== 'false';
      const top = this.objects.get(tree).entries.map((e) => entryJSON(e, e.name));
      if (!recursive) return { body: { sha: tree, tree: top, truncated: false } };
      if (this.truncateTrees) return { body: { sha: tree, tree: top, truncated: true } };
      const all = [];
      const walk = (t, base) => {
        for (const e of this.objects.get(t).entries) {
          const p = base ? `${base}/${e.name}` : e.name;
          all.push(entryJSON(e, p));
          if (e.type === 'tree') walk(e.sha, p);
        }
      };
      walk(tree, '');
      return { body: { sha: tree, tree: all, truncated: false } };
    }],

    ['GET', /^\/contents\/(.+)$/, function ([path], q) {
      const ref = q.get('ref') || this.defaultBranch;
      const commit = this.resolveCommit(ref);
      if (!commit) throw new HttpError(404, `No commit found for the ref ${ref}`);
      const e = this.lookup(this.objects.get(commit).tree, path);
      if (!e) throw new HttpError(404, 'Not Found');
      if (e.type === 'tree') {
        return {
          body: this.objects.get(e.sha).entries.map((c) => ({
            type: c.type === 'tree' ? 'dir' : 'file',
            name: c.name,
            path: `${path}/${c.name}`,
            sha: c.sha,
            size: c.type === 'blob' ? this.objects.get(c.sha).data.length : 0,
          })),
        };
      }
      const data = this.objects.get(e.sha).data;
      const big = data.length > this.contentsLimit;
      return {
        body: {
          type: 'file',
          name: path.split('/').at(-1),
          path,
          sha: e.sha,
          size: data.length,
          encoding: big ? 'none' : 'base64',
          content: big ? '' : wrap64(data),
        },
      };
    }],

    ['GET', /^\/git\/blobs\/([0-9a-f]{40})$/, function ([sha]) {
      const b = this.objects.get(sha);
      if (b?.type !== 'blob') throw new HttpError(404, 'Not Found');
      return { body: { sha, size: b.data.length, encoding: 'base64', content: wrap64(b.data) } };
    }],

    ['POST', /^\/git\/blobs$/, function (_, q, { content, encoding = 'utf-8' }) {
      if (typeof content !== 'string') throw new HttpError(422, 'Invalid request.', { errors: ['content is not a string'] });
      if (encoding === 'base64' && !/^[A-Za-z0-9+/\s]*={0,2}\s*$/.test(content)) throw new HttpError(422, 'Invalid request.', { errors: ['content is not valid Base64'] });
      const sha = this.putBlob(encoding === 'base64' ? Buffer.from(content, 'base64') : Buffer.from(content, 'utf8'));
      return { status: 201, body: { sha } };
    }],

    ['POST', /^\/git\/trees$/, function (_, q, { base_tree, tree }) {
      if (!Array.isArray(tree)) throw new HttpError(422, 'Invalid tree info');
      let flat = new Map();
      if (base_tree) {
        if (this.objects.get(base_tree)?.type !== 'tree') throw new HttpError(422, 'base_tree is not a valid tree oid');
        flat = this.flatten(base_tree);
      }
      for (const e of tree) {
        if (e.type !== 'blob') throw new HttpError(422, 'fake-github only supports blob entries');
        if (e.sha === null) {
          flat.delete(e.path); // deleting a missing path is a no-op here
        } else if (typeof e.content === 'string') {
          flat.set(e.path, { sha: this.putBlob(e.content), mode: e.mode });
        } else {
          if (this.objects.get(e.sha)?.type !== 'blob') throw new HttpError(422, `tree.sha ${e.sha} is not a valid blob`);
          flat.set(e.path, { sha: e.sha, mode: e.mode });
        }
      }
      const sha = this.buildTree(flat);
      return { status: 201, body: { sha, truncated: false } };
    }],

    ['GET', /^\/git\/commits\/([0-9a-f]{40})$/, function ([sha]) {
      if (this.objects.get(sha)?.type !== 'commit') throw new HttpError(404, 'Not Found');
      return { body: this.#gitCommitJSON(sha) };
    }],

    ['POST', /^\/git\/commits$/, function (_, q, { message, tree, parents = [], author }) {
      if (!message) throw new HttpError(422, 'Invalid request.', { errors: ['message is missing'] });
      if (this.objects.get(tree)?.type !== 'tree') throw new HttpError(422, 'Tree SHA does not exist');
      for (const p of parents) if (this.objects.get(p)?.type !== 'commit') throw new HttpError(422, 'Parent SHA does not exist or is not a commit object');
      // Like GitHub: an explicit author is used as given (and the token's
      // account is only linked when it is that account's own address).
      const who = author?.name && author?.email ? { name: author.name, email: author.email } : { name: this.user.name, login: this.user.login };
      const sha = this.putCommit({ tree, parents, message, author: who });
      return { status: 201, body: this.#gitCommitJSON(sha) };
    }],

    ['GET', /^\/git\/ref\/heads\/(.+)$/, function ([name]) {
      if (!this.head(name)) throw new HttpError(404, 'Not Found');
      return { body: this.#refJSON(name) };
    }],

    ['GET', /^\/git\/matching-refs\/heads(?:\/(.*))?$/, function ([prefix = '']) {
      const names = [...this.refs.keys()]
        .map((r) => r.slice('refs/heads/'.length))
        .filter((n) => n.startsWith(prefix))
        .sort();
      return { body: names.map((n) => this.#refJSON(n)) };
    }],

    ['POST', /^\/git\/refs$/, function (_, q, { ref, sha }) {
      if (typeof ref !== 'string' || !/^refs\/heads\/[^\s~^:?*[\\]+$/.test(ref) || ref.endsWith('/')) throw new HttpError(422, 'Reference name is not valid');
      if (this.refs.has(ref)) throw new HttpError(422, 'Reference already exists');
      if (this.objects.get(sha)?.type !== 'commit') throw new HttpError(422, 'Object does not exist');
      this.refs.set(ref, sha);
      return { status: 201, body: this.#refJSON(ref.slice('refs/heads/'.length)) };
    }],

    ['PATCH', /^\/git\/refs\/heads\/(.+)$/, function ([name], q, { sha, force = false }) {
      const current = this.head(name);
      if (!current) throw new HttpError(422, 'Reference does not exist');
      if (this.objects.get(sha)?.type !== 'commit') throw new HttpError(422, 'Object does not exist');
      if (!force && !this.isAncestor(current, sha)) throw new HttpError(422, 'Update is not a fast forward');
      this.refs.set(`refs/heads/${name}`, sha);
      return { body: this.#refJSON(name) };
    }],

    ['DELETE', /^\/git\/refs\/heads\/(.+)$/, function ([name]) {
      if (!this.head(name)) throw new HttpError(422, 'Reference does not exist');
      this.refs.delete(`refs/heads/${name}`);
      return { status: 204 };
    }],

    // --- comparing, merging, history -------------------------------------------
    ['GET', /^\/compare\/(.+)$/, function ([basehead], q) {
      const [baseRef, headRef] = basehead.split('...');
      const base = this.resolveCommit(baseRef);
      const head = this.resolveCommit(headRef);
      if (!base || !head) throw new HttpError(404, 'Not Found');
      const mb = this.mergeBase(base, head);
      const [A, B] = [this.ancestors(head), this.ancestors(base)];
      const ahead = [...A].filter((s) => !B.has(s));
      const behind = [...B].filter((s) => !A.has(s));

      const before = mb ? this.flatten(this.objects.get(mb).tree) : new Map();
      const after = this.flatten(this.objects.get(head).tree);
      const added = [...after.keys()].filter((p) => !before.has(p));
      const removed = [...before.keys()].filter((p) => !after.has(p));
      const files = [...after.keys()]
        .filter((p) => before.has(p) && before.get(p).sha !== after.get(p).sha)
        .map((p) => ({ filename: p, status: 'modified', sha: after.get(p).sha }));
      for (const p of added) {
        // exact-content rename detection (GitHub also does similarity; not needed here)
        const from = removed.find((r) => before.get(r).sha === after.get(p).sha);
        if (from) {
          removed.splice(removed.indexOf(from), 1);
          files.push({ filename: p, status: 'renamed', previous_filename: from, sha: after.get(p).sha });
        } else files.push({ filename: p, status: 'added', sha: after.get(p).sha });
      }
      for (const p of removed) files.push({ filename: p, status: 'removed', sha: before.get(p).sha });
      files.sort((a, b) => (a.filename < b.filename ? -1 : 1));

      return {
        body: {
          status: ahead.length && behind.length ? 'diverged' : ahead.length ? 'ahead' : behind.length ? 'behind' : 'identical',
          ahead_by: ahead.length,
          behind_by: behind.length,
          total_commits: ahead.length,
          merge_base_commit: mb ? this.#restCommitJSON(mb) : null,
          commits: (q.get('per_page') ? ahead.slice((q.get('page') - 1) * q.get('per_page'), q.get('page') * q.get('per_page')) : ahead).map((s) => this.#restCommitJSON(s)),
          files,
        },
      };
    }],

    ['POST', /^\/merges$/, function (_, q, { base, head, commit_message }) {
      const baseSha = this.head(base);
      if (!baseSha) throw new HttpError(404, 'Base does not exist');
      const headSha = this.resolveCommit(head);
      if (!headSha) throw new HttpError(404, 'Head does not exist');
      if (this.isAncestor(headSha, baseSha)) return { status: 204 };
      const merged = this.threeWay(this.mergeBase(baseSha, headSha), baseSha, headSha);
      if (merged.conflicts) throw new HttpError(409, 'Merge conflict');
      const sha = this.putCommit({
        tree: merged.tree,
        parents: [baseSha, headSha],
        message: commit_message || `Merge ${head} into ${base}`,
        author: { name: this.user.name, login: this.user.login },
      });
      this.refs.set(`refs/heads/${base}`, sha);
      return { status: 201, body: this.#restCommitJSON(sha) };
    }],

    ['GET', /^\/commits$/, function (_, q) {
      const start = this.resolveCommit(q.get('sha') || this.defaultBranch);
      if (!start) throw new HttpError(404, 'Not Found');
      const path = q.get('path');
      const perPage = Math.min(100, Number(q.get('per_page')) || 30);
      const page = Number(q.get('page')) || 1;
      // newest first, like `git log`; with a path, only commits that changed it
      const at = (c) => (path ? this.lookup(this.objects.get(c).tree, path)?.sha : null);
      const out = [];
      const seen = new Set();
      const frontier = [start];
      while (frontier.length) {
        frontier.sort((a, b) => Date.parse(this.objects.get(b).committer.date) - Date.parse(this.objects.get(a).committer.date));
        const s = frontier.shift();
        if (seen.has(s)) continue;
        seen.add(s);
        const c = this.objects.get(s);
        const touched = !path || (c.parents.length ? c.parents.every((p) => at(p) !== at(s)) : at(s) !== undefined);
        if (touched) out.push(s);
        frontier.push(...c.parents.filter((p) => !seen.has(p)));
      }
      return { body: out.slice((page - 1) * perPage, page * perPage).map((s) => this.#restCommitJSON(s)) };
    }],

    ['GET', /^\/commits\/([^/]+)\/check-runs$/, function ([ref]) {
      const sha = this.resolveCommit(ref);
      if (!sha) throw new HttpError(404, 'Not Found');
      const list = this.checkRuns.get(sha) || [];
      return { body: { total_count: list.length, check_runs: list } };
    }],

    ['GET', /^\/commits\/([^/]+)\/statuses$/, function ([ref]) {
      const sha = this.resolveCommit(ref);
      if (!sha) throw new HttpError(404, 'Not Found');
      return { body: [...(this.statuses.get(sha) || [])].reverse() };
    }],

    // --- pull requests ---------------------------------------------------------
    ['GET', /^\/pulls$/, function (_, q) {
      const state = q.get('state') || 'open';
      const all = [...this.pulls.values()].filter((p) => state === 'all' || p.state === state).sort((a, b) => b.number - a.number);
      return { body: paginate(all, q).map((p) => this.#prJSON(p)) };
    }],

    ['POST', /^\/pulls$/, function (_, q, { title, body = '', head, base }) {
      if (!title) throw new HttpError(422, 'Validation Failed', { errors: [{ resource: 'PullRequest', field: 'title', code: 'missing_field' }] });
      const headSha = this.head(head);
      const baseSha = this.head(base);
      if (!headSha) throw new HttpError(422, 'Validation Failed', { errors: [{ resource: 'PullRequest', field: 'head', code: 'invalid' }] });
      if (!baseSha) throw new HttpError(422, 'Validation Failed', { errors: [{ resource: 'PullRequest', field: 'base', code: 'invalid' }] });
      if (this.isAncestor(headSha, baseSha)) {
        throw new HttpError(422, 'Validation Failed', { errors: [{ resource: 'PullRequest', code: 'custom', message: `No commits between ${base} and ${head}` }] });
      }
      if ([...this.pulls.values()].some((p) => p.state === 'open' && p.head === head)) {
        throw new HttpError(422, 'Validation Failed', { errors: [{ resource: 'PullRequest', code: 'custom', message: `A pull request already exists for ${this.owner}:${head}.` }] });
      }
      const now = this.#now();
      const pr = { number: this.nextNumber++, title, body, head, base, headSha, state: 'open', user: this.user, created_at: now, updated_at: now, closed_at: null, merged_at: null, merge_commit_sha: null };
      this.pulls.set(pr.number, pr);
      return { status: 201, body: this.#prJSON(pr) };
    }],

    ['GET', /^\/pulls\/(\d+)$/, function ([n]) {
      const pr = this.pulls.get(Number(n));
      if (!pr) throw new HttpError(404, 'Not Found');
      return { body: this.#prJSON(pr) };
    }],

    ['PATCH', /^\/pulls\/(\d+)$/, function ([n], q, { title, body, state }) {
      const pr = this.pulls.get(Number(n));
      if (!pr) throw new HttpError(404, 'Not Found');
      if (state && pr.merged_at) throw new HttpError(422, 'Validation Failed', { errors: [{ resource: 'PullRequest', code: 'custom', message: 'Cannot change state of a merged pull request' }] });
      if (state && state !== 'open' && state !== 'closed') throw new HttpError(422, 'Validation Failed', { errors: [{ resource: 'PullRequest', field: 'state', code: 'invalid' }] });
      if (title !== undefined) pr.title = title;
      if (body !== undefined) pr.body = body;
      if (state) {
        if (state === 'closed' && pr.state === 'open') pr.headSha = this.head(pr.head) || pr.headSha;
        pr.state = state;
        pr.closed_at = state === 'closed' ? this.#now() : null;
      }
      pr.updated_at = this.#now();
      return { body: this.#prJSON(pr) };
    }],

    ['PUT', /^\/pulls\/(\d+)\/merge$/, function ([n], q, { merge_method = 'merge', commit_title, commit_message, sha }) {
      const pr = this.pulls.get(Number(n));
      if (!pr) throw new HttpError(404, 'Not Found');
      if (pr.state !== 'open') throw new HttpError(405, 'Pull Request is not mergeable');
      const headSha = this.head(pr.head);
      const baseSha = this.head(pr.base);
      if (!headSha) throw new HttpError(405, 'Pull Request is not mergeable');
      if (sha && sha !== headSha) throw new HttpError(409, 'Head branch was modified. Review and try the merge again.');
      const merged = this.threeWay(this.mergeBase(baseSha, headSha), baseSha, headSha);
      if (merged.conflicts) throw new HttpError(405, 'Pull Request is not mergeable');
      const title = commit_title || `${pr.title} (#${pr.number})`;
      const commit = this.putCommit({
        tree: merged.tree,
        parents: merge_method === 'squash' || merge_method === 'rebase' ? [baseSha] : [baseSha, headSha],
        message: commit_message ? `${title}\n\n${commit_message}` : title,
        author: { name: this.user.name, login: this.user.login },
      });
      this.refs.set(`refs/heads/${pr.base}`, commit);
      const now = this.#now();
      Object.assign(pr, { state: 'closed', headSha, merged_at: now, closed_at: now, updated_at: now, merge_commit_sha: commit });
      return { body: { sha: commit, merged: true, message: 'Pull Request successfully merged' } };
    }],

    // --- issues ----------------------------------------------------------------
    ['GET', /^\/issues$/, function (_, q) {
      const state = q.get('state') || 'open';
      const labels = (q.get('labels') || '').split(',').filter(Boolean);
      const all = [...this.issues.values()]
        .filter((i) => state === 'all' || i.state === state)
        .filter((i) => labels.every((l) => i.labels.includes(l)))
        .sort((a, b) => b.number - a.number);
      return { body: paginate(all, q).map((i) => this.#issueJSON(i)) };
    }],

    ['POST', /^\/issues$/, function (_, q, { title, body = '', labels = [] }) {
      if (!title) throw new HttpError(422, 'Validation Failed', { errors: [{ resource: 'Issue', field: 'title', code: 'missing_field' }] });
      const now = this.#now();
      const issue = { number: this.nextNumber++, title, body, labels: labels.map(String), state: 'open', user: this.user, created_at: now, updated_at: now, closed_at: null };
      this.issues.set(issue.number, issue);
      return { status: 201, body: this.#issueJSON(issue) };
    }],

    ['GET', /^\/issues\/(\d+)$/, function ([n]) {
      const issue = this.issues.get(Number(n));
      if (!issue) throw new HttpError(404, 'Not Found');
      return { body: this.#issueJSON(issue) };
    }],

    ['PATCH', /^\/issues\/(\d+)$/, function ([n], q, { state, title, body }) {
      const issue = this.issues.get(Number(n));
      if (!issue) throw new HttpError(404, 'Not Found');
      if (title !== undefined) issue.title = title;
      if (body !== undefined) issue.body = body;
      if (state) {
        if (state !== 'open' && state !== 'closed') throw new HttpError(422, 'Validation Failed', { errors: [{ resource: 'Issue', field: 'state', code: 'invalid' }] });
        issue.state = state;
        issue.closed_at = state === 'closed' ? this.#now() : null;
      }
      issue.updated_at = this.#now();
      return { body: this.#issueJSON(issue) };
    }],

    ['GET', /^\/issues\/(\d+)\/comments$/, function ([n], q) {
      if (!this.issues.has(Number(n))) throw new HttpError(404, 'Not Found');
      return { body: paginate(this.comments.get(Number(n)) || [], q) };
    }],

    ['POST', /^\/issues\/(\d+)\/comments$/, function ([n], q, { body }) {
      const issue = this.issues.get(Number(n));
      if (!issue) throw new HttpError(404, 'Not Found');
      if (!body) throw new HttpError(422, 'Validation Failed', { errors: [{ resource: 'IssueComment', field: 'body', code: 'missing_field' }] });
      const now = this.#now();
      const comment = { id: this.nextId++, body, user: this.#userJSON(), created_at: now, updated_at: now };
      const list = this.comments.get(issue.number) || [];
      list.push(comment);
      this.comments.set(issue.number, list);
      issue.updated_at = now;
      return { status: 201, body: comment };
    }],
  ];

  // --- github.com/login: the OAuth device flow --------------------------------
  #handleLogin(req, res, url, raw) {
    const form = Object.fromEntries(new URLSearchParams(raw.toString('utf8')));
    const reply = (data) => {
      // GitHub answers form-encoded unless asked for JSON.
      if (/json/.test(req.headers.accept || '')) return send(res, 200, data);
      res.writeHead(200, { 'content-type': 'application/x-www-form-urlencoded' });
      res.end(new URLSearchParams(data).toString());
    };
    if (req.method !== 'POST') return send(res, 404, { error: 'Not Found' });

    if (url.pathname === '/login/device/code') {
      this.device.codeRequests.push({ form, contentType: req.headers['content-type'] });
      if (form.client_id !== this.clientId) return reply({ error: 'incorrect_client_credentials', error_description: 'The client_id is incorrect.' });
      this.device.issued = `dc_${randomBytes(8).toString('hex')}`;
      return reply({
        device_code: this.device.issued,
        user_code: 'WDJB-MJHT',
        verification_uri: 'https://github.com/login/device',
        expires_in: 900,
        interval: this.device.interval,
      });
    }

    if (url.pathname === '/login/oauth/access_token') {
      this.device.polls.push(form);
      if (form.grant_type !== 'urn:ietf:params:oauth:grant-type:device_code') return reply({ error: 'unsupported_grant_type' });
      if (form.client_id !== this.clientId) return reply({ error: 'incorrect_client_credentials' });
      if (form.device_code !== this.device.issued) return reply({ error: 'incorrect_device_code' });
      // Each poll consumes the next scripted outcome; the last one repeats.
      const step = this.device.script.length > 1 ? this.device.script.shift() : this.device.script[0];
      if (step === 'token') return reply({ access_token: this.token, token_type: 'bearer', scope: 'repo' });
      if (step === 'slow_down') {
        this.device.interval += 5;
        return reply({ error: 'slow_down', error_description: 'Too many requests.', interval: this.device.interval });
      }
      return reply({ error: step, error_description: `fake ${step}` });
    }
    return send(res, 404, { error: 'Not Found' });
  }

  // --- raw.githubusercontent.com ----------------------------------------------
  #handleRaw(req, res, url) {
    // '/raw/{owner}/{repo}/{ref}/{path…}', or '/raw/{owner}/{repo}/refs/heads/{branch with slashes}/{path…}'
    const parts = url.pathname.split('/').slice(2).map(decodeURIComponent);
    const [owner, repo, ...rest] = parts;
    let data = null;
    if (owner === this.owner && repo === this.repo) {
      if (rest[0] === 'refs' && rest[1] === 'heads') {
        const tail = rest.slice(2);
        for (let k = tail.length - 1; k >= 1 && !data; k--) data = this.fileAt(tail.slice(0, k).join('/'), tail.slice(k).join('/'));
      } else data = this.fileAt(rest[0], rest.slice(1).join('/'));
    }
    if (!data) {
      res.writeHead(404, { 'content-type': 'text/plain' });
      return res.end('404: Not Found');
    }
    res.writeHead(200, { 'content-type': 'application/octet-stream', 'content-length': data.length });
    res.end(data);
  }
}

function paginate(list, q) {
  const perPage = Math.min(100, Number(q.get('per_page')) || 30);
  const page = Number(q.get('page')) || 1;
  return list.slice((page - 1) * perPage, page * perPage);
}

function send(res, status, body, headers = {}) {
  const text = JSON.stringify(body);
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', ...headers });
  res.end(text);
}
