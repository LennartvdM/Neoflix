/**
 * localApi.js — the Studio's storage backend on this machine.
 *
 * Implements the Backend contract (../core/backends/contract.js) with the
 * git CLI against the repository the dev server runs in. The browser half
 * is ../core/backends/local.js; the Vite plugin that wires the two
 * together is ./devApi.js. Runs only under `vite serve` — production
 * builds never contain it.
 *
 * How branches behave
 *   The checked-out branch is "live" (`repo.defaultBranch`). Reading it
 *   reads the working tree, so the Studio sees exactly what the dev server
 *   is serving, uncommitted edits included. Committing to it writes the
 *   files and commits ONLY those paths — anything else you had staged or
 *   modified is left exactly as it was.
 *
 *   Every other branch (change requests are `studio/*`) is read and written
 *   with git plumbing and a throwaway index, so the working tree never
 *   switches branch under the dev server's feet.
 *
 *   Merging uses `git merge-tree --write-tree` (git ≥ 2.38): the merge is
 *   computed without a working tree, and only a clean result is applied.
 *   Into the checked-out branch it lands with `merge --ff-only`, which
 *   refuses rather than overwrite a local edit.
 *
 * Change requests and comment threads are JSON in <repo>/.studio/
 * (gitignored) — they are conversation, not content, and never commit.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import fss from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { StudioError, CR_PREFIX } from '../core/backends/contract.js';

// --------------------------------------------------------------------------
// git plumbing helpers
// --------------------------------------------------------------------------

function run(cwd, args, { input, env, binary = false, okCodes = [0] } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn('git', args, {
      cwd,
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0', LC_ALL: 'C', ...env },
    });
    const out = [];
    const err = [];
    child.stdout.on('data', (d) => out.push(d));
    child.stderr.on('data', (d) => err.push(d));
    child.on('error', reject);
    child.on('close', (code) => {
      const stdout = Buffer.concat(out);
      const stderr = Buffer.concat(err).toString('utf8');
      if (!okCodes.includes(code)) {
        const e = new Error(`git ${args.join(' ')} → ${code}: ${stderr.trim()}`);
        e.code = code;
        e.stderr = stderr;
        e.stdout = stdout.toString('utf8');
        reject(e);
        return;
      }
      resolve({ code, stdout: binary ? stdout : stdout.toString('utf8'), stderr });
    });
    if (input != null) child.stdin.end(input);
    else child.stdin.end();
  });
}

/** One write at a time: git's own lock files would otherwise race. */
function makeQueue() {
  let tail = Promise.resolve();
  return (fn) => {
    const next = tail.then(fn, fn);
    tail = next.catch(() => {});
    return next;
  };
}

function checkPath(p) {
  const s = String(p || '');
  if (!s || s.startsWith('/') || s.includes('\\') || s.includes('\0')) throw new StudioError('invalid', `Bad path: ${s}`);
  const parts = s.split('/');
  if (parts.some((x) => x === '..' || x === '.' || x === '') || parts[0] === '.git' || parts[0] === '.studio') {
    throw new StudioError('invalid', `Bad path: ${s}`);
  }
  return s;
}

const now = () => new Date().toISOString();

// --------------------------------------------------------------------------

export function createLocalApi({ repoRoot }) {
  const root = path.resolve(repoRoot);
  const git = (args, opts) => run(root, args, opts);
  const queue = makeQueue();
  const stateDir = path.join(root, '.studio');

  async function checkRef(ref) {
    const r = String(ref || '');
    try {
      await git(['check-ref-format', '--branch', r]);
    } catch {
      throw new StudioError('invalid', `Bad branch name: ${r}`);
    }
    return r;
  }

  async function currentBranch() {
    const { stdout } = await git(['symbolic-ref', '--quiet', '--short', 'HEAD'], { okCodes: [0, 1] });
    return stdout.trim() || null;
  }

  async function isCheckedOut(ref) {
    return (await currentBranch()) === ref;
  }

  const isCommitId = (ref) => /^[0-9a-f]{40}$/.test(ref);

  /** A branch's commit; a commit id is itself. */
  async function revParse(ref) {
    try {
      const { stdout } = await git(['rev-parse', '--verify', '--quiet', `${isCommitId(ref) ? ref : `refs/heads/${ref}`}^{commit}`]);
      return stdout.trim();
    } catch {
      throw new StudioError('not-found', `No branch ${ref}`);
    }
  }

  async function author() {
    const name = (await git(['config', 'user.name'], { okCodes: [0, 1] })).stdout.trim() || os.userInfo().username;
    return { name, login: name, avatarUrl: null };
  }

  // ---- JSON state (.studio/) ---------------------------------------------
  async function readState(name, fallback) {
    try {
      return JSON.parse(await fs.readFile(path.join(stateDir, name), 'utf8'));
    } catch {
      return fallback;
    }
  }
  async function writeState(name, value) {
    await fs.mkdir(stateDir, { recursive: true });
    const tmp = path.join(stateDir, `.${name}.${process.pid}.tmp`);
    await fs.writeFile(tmp, JSON.stringify(value, null, 2) + '\n');
    await fs.rename(tmp, path.join(stateDir, name));
  }

  // ---- reading -------------------------------------------------------------
  async function blobAt(rev, p) {
    const spec = `${rev}:${p}`;
    const exists = await git(['cat-file', '-e', spec], { okCodes: [0, 1, 128] });
    if (exists.code !== 0) return null;
    const [{ stdout: content }, { stdout: sha }] = await Promise.all([
      git(['cat-file', 'blob', spec], { binary: true }),
      git(['rev-parse', spec]),
    ]);
    return { buf: content, sha: sha.trim() };
  }

  async function readWorking(p) {
    const abs = path.join(root, p);
    let buf;
    try {
      buf = await fs.readFile(abs);
    } catch {
      return null;
    }
    const { stdout } = await git(['hash-object', '--', p]);
    return { buf, sha: stdout.trim() };
  }

  async function readAny(ref, p) {
    checkPath(p);
    await checkRef(ref);
    if (await isCheckedOut(ref)) return readWorking(p);
    await revParse(ref);
    return blobAt(`refs/heads/${ref}`, p);
  }

  // ---- committing ------------------------------------------------------------
  async function commitWorking(ref, { message, changes }) {
    const add = [];
    const del = [];
    for (const c of changes) {
      const p = checkPath(c.path);
      const abs = path.join(root, p);
      if (c.delete) {
        await fs.rm(abs, { force: true });
        del.push(p);
      } else {
        await fs.mkdir(path.dirname(abs), { recursive: true });
        await fs.writeFile(abs, c.base64 != null ? Buffer.from(c.base64, 'base64') : String(c.content ?? ''));
        add.push(p);
      }
    }
    if (add.length) await git(['add', '--', ...add]);
    // A file git never tracked (a page created by hand, never committed) is
    // just gone once removed; naming it to `git commit` would fail the whole
    // commit, after the other files were already written.
    const tracked = del.length ? (await git(['ls-files', '-z', '--', ...del])).stdout.split('\0').filter(Boolean) : [];
    const headTracked = del.length ? (await git(['ls-tree', '-r', '-z', '--name-only', 'HEAD', '--', ...del], { okCodes: [0, 128] })).stdout.split('\0').filter(Boolean) : [];
    const known = del.filter((p) => tracked.includes(p) || headTracked.includes(p));
    if (known.length) await git(['rm', '--cached', '--quiet', '--ignore-unmatch', '--', ...known]);
    const paths = [...add, ...known];
    if (!paths.length) return { sha: await revParse(ref), unchanged: true };
    // Did anything actually change? (Saving an untouched page is a no-op.)
    const { stdout: diff } = await git(['diff', '--cached', '--name-only', 'HEAD', '--', ...paths]);
    if (!diff.trim()) return { sha: await revParse(ref), unchanged: true };
    // `--only` + pathspec: commit exactly these paths, leave the rest of the
    // index (whatever the owner had staged by hand) untouched.
    await git(['commit', '--quiet', '--no-verify', '--only', '-m', message, '--', ...paths]);
    return { sha: await revParse(ref) };
  }

  async function writeTreeWith(baseRev, changes) {
    const tmpIndex = path.join(os.tmpdir(), `studio-index-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}`);
    const env = { GIT_INDEX_FILE: tmpIndex };
    try {
      await git(['read-tree', baseRev], { env });
      for (const c of changes) {
        const p = checkPath(c.path);
        if (c.delete) {
          await git(['update-index', '--force-remove', '--', p], { env });
          continue;
        }
        const data = c.base64 != null ? Buffer.from(c.base64, 'base64') : Buffer.from(String(c.content ?? ''), 'utf8');
        const { stdout: blob } = c.sha ? { stdout: c.sha } : await git(['hash-object', '-w', '--stdin'], { input: data });
        const { stdout: ls } = await git(['ls-files', '-s', '--', p], { env });
        const mode = ls.split(' ')[0] || '100644';
        await git(['update-index', '--add', '--cacheinfo', `${mode},${blob.trim()},${p}`], { env });
      }
      const { stdout: tree } = await git(['write-tree'], { env });
      return tree.trim();
    } finally {
      fss.rmSync(tmpIndex, { force: true });
    }
  }

  async function commitTree(tree, parents, message) {
    const args = ['commit-tree', tree];
    for (const p of parents) args.push('-p', p);
    args.push('-m', message);
    const { stdout } = await git(args);
    return stdout.trim();
  }

  async function moveRef(ref, sha, oldSha) {
    if (await isCheckedOut(ref)) {
      // Brings index + working tree along; refuses to clobber local edits.
      try {
        await git(['merge', '--ff-only', '--quiet', sha]);
      } catch (e) {
        throw new StudioError('conflict', 'Your working copy has unsaved changes to the same files. Commit or stash them first.', e.stderr);
      }
      return;
    }
    try {
      await git(['update-ref', `refs/heads/${ref}`, sha, oldSha]);
    } catch (e) {
      throw new StudioError('conflict', `${ref} moved while saving — reload and try again.`, e.stderr);
    }
  }

  /** Compute a merge of `theirs` into `ours` without a working tree. */
  async function mergeCommit(ours, theirs, message) {
    const oursSha = await revParse(ours);
    const theirsSha = await revParse(theirs);
    const { code, stdout } = await git(['merge-tree', '--write-tree', '--name-only', '--messages', oursSha, theirsSha], { okCodes: [0, 1] });
    if (code === 1) {
      const lines = stdout.split('\n');
      const files = [];
      for (const l of lines.slice(1)) {
        if (!l.trim()) break;
        files.push(l.trim());
      }
      throw new StudioError('conflict', `Both sides changed the same lines in ${files.length} file(s).`, { files });
    }
    const tree = stdout.split('\n')[0].trim();
    const sha = await commitTree(tree, [oursSha, theirsSha], message);
    return { sha, oursSha };
  }

  async function isAncestor(a, b) {
    const { code } = await git(['merge-base', '--is-ancestor', a, b], { okCodes: [0, 1] });
    return code === 0;
  }

  // --------------------------------------------------------------------------
  // The contract
  // --------------------------------------------------------------------------
  const api = {
    kind: 'local',

    async init() {
      const branch = await currentBranch();
      if (!branch) throw new StudioError('invalid', 'The repository is in detached HEAD state — check out a branch first.');
      const { stdout: remote } = await git(['remote', 'get-url', 'origin'], { okCodes: [0, 2, 128] });
      const m = remote.trim().match(/github\.com[:/]([^/]+)\/(.+?)(?:\.git)?$/);
      return {
        user: await author(),
        repo: {
          owner: m ? m[1] : 'local',
          name: m ? m[2] : path.basename(root),
          defaultBranch: branch,
          htmlUrl: m ? `https://github.com/${m[1]}/${m[2]}` : null,
        },
      };
    },

    async listTree(ref, prefix = '') {
      if (!isCommitId(ref)) await checkRef(ref);
      const pre = prefix ? String(prefix).replace(/\/?$/, '/') : '';
      if (pre) checkPath(pre.slice(0, -1));
      if (await isCheckedOut(ref)) {
        const args = ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--deduplicate'];
        if (pre) args.push('--', pre);
        const { stdout } = await git(args);
        const files = stdout.split('\0').filter(Boolean);
        const { stdout: staged } = await git(['ls-files', '-z', '-s', ...(pre ? ['--', pre] : [])]);
        const indexSha = new Map();
        for (const rec of staged.split('\0').filter(Boolean)) {
          const tab = rec.indexOf('\t');
          indexSha.set(rec.slice(tab + 1), rec.split(' ')[1]);
        }
        const { stdout: dirty } = await git(['diff', '-z', '--name-only', ...(pre ? ['--', pre] : [])]);
        const stale = new Set(dirty.split('\0').filter(Boolean));
        const out = [];
        const needHash = [];
        for (const f of files) {
          let st;
          try {
            st = await fs.stat(path.join(root, f));
          } catch {
            continue; // deleted in the working tree
          }
          if (!st.isFile()) continue;
          const entry = { path: f, sha: stale.has(f) ? null : indexSha.get(f) || null, size: st.size };
          if (!entry.sha) needHash.push(entry);
          out.push(entry);
        }
        if (needHash.length) {
          const { stdout: hashes } = await git(['hash-object', '--stdin-paths'], { input: needHash.map((e) => e.path).join('\n') + '\n' });
          hashes.trim().split('\n').forEach((h, i) => (needHash[i].sha = h));
        }
        return out.sort((a, b) => a.path.localeCompare(b.path));
      }
      const args = ['ls-tree', '-r', '-z', '--long', await revParse(ref)];
      if (pre) args.push('--', pre);
      const { stdout } = await git(args);
      return stdout
        .split('\0')
        .filter(Boolean)
        .map((rec) => {
          const tab = rec.indexOf('\t');
          const [, type, sha, size] = rec.slice(0, tab).trim().split(/\s+/);
          return type === 'blob' ? { path: rec.slice(tab + 1), sha, size: Number(size) } : null;
        })
        .filter(Boolean);
    },

    async readFile(ref, p) {
      const r = await readAny(ref, p);
      return r ? { content: r.buf.toString('utf8'), sha: r.sha } : null;
    },

    async readBinary(ref, p) {
      const r = await readAny(ref, p);
      return r ? { base64: r.buf.toString('base64'), sha: r.sha } : null;
    },

    rawUrl(ref, p) {
      return `/__studio/raw?ref=${encodeURIComponent(ref)}&path=${encodeURIComponent(p)}`;
    },

    /** Used by the raw-file route in devApi.js. */
    async readRaw(ref, p) {
      return readAny(ref, p);
    },

    commit(ref, { message, changes, expectedHead, onto } = {}) {
      return queue(async () => {
        await checkRef(ref);
        if (!Array.isArray(changes) || (!changes.length && !onto)) throw new StudioError('invalid', 'Nothing to commit.');
        if (!message || !String(message).trim()) throw new StudioError('invalid', 'A commit needs a message.');
        const head = await revParse(ref);
        if (expectedHead && expectedHead !== head) {
          throw new StudioError('conflict', `${ref} has new changes since you opened it.`, { expectedHead, head });
        }
        if (onto) {
          // brings the live commit `onto` in: its files, with these changes
          const sha = await commitTree(await writeTreeWith(onto, changes), [head, await revParse(onto)], message);
          await moveRef(ref, sha, head);
          return { sha };
        }
        if (await isCheckedOut(ref)) return commitWorking(ref, { message, changes });
        const tree = await writeTreeWith(head, changes);
        const { stdout: oldTree } = await git(['rev-parse', `${head}^{tree}`]);
        if (tree === oldTree.trim()) return { sha: head, unchanged: true };
        const sha = await commitTree(tree, [head], message);
        await moveRef(ref, sha, head);
        return { sha };
      });
    },

    async head(ref) {
      await checkRef(ref);
      return revParse(ref);
    },

    async listBranches(prefix = '') {
      const { stdout } = await git(['for-each-ref', '--format=%(refname:lstrip=2)%09%(objectname)', 'refs/heads/']);
      return stdout
        .split('\n')
        .filter(Boolean)
        .map((l) => {
          const [name, sha] = l.split('\t');
          return { name, sha };
        })
        .filter((b) => b.name.startsWith(prefix));
    },

    createBranch(name, fromRef) {
      return queue(async () => {
        await checkRef(name);
        const from = await revParse(await checkRef(fromRef));
        const exists = await git(['rev-parse', '--verify', '--quiet', `refs/heads/${name}`], { okCodes: [0, 1] });
        if (exists.code === 0) throw new StudioError('conflict', `A branch called ${name} already exists.`);
        await git(['update-ref', `refs/heads/${name}`, from, '0'.repeat(40)]);
        return { name, sha: from };
      });
    },

    deleteBranch(name) {
      return queue(async () => {
        await checkRef(name);
        if (await isCheckedOut(name)) throw new StudioError('invalid', 'That branch is checked out in your working copy.');
        await git(['branch', '-D', '--quiet', name], { okCodes: [0, 1] });
      });
    },

    async compare(base, head) {
      const b = await revParse(await checkRef(base));
      const h = await revParse(await checkRef(head));
      const { stdout: counts } = await git(['rev-list', '--left-right', '--count', `${b}...${h}`]);
      const [behindBy, aheadBy] = counts.trim().split(/\s+/).map(Number);
      const { stdout: mb } = await git(['merge-base', b, h], { okCodes: [0, 1] });
      const files = [];
      if (mb.trim()) {
        const { stdout } = await git(['diff', '-z', '--name-status', '-M', mb.trim(), h]);
        const parts = stdout.split('\0').filter((x) => x !== '');
        for (let i = 0; i < parts.length; ) {
          const st = parts[i++];
          const code = st[0];
          if (code === 'R' || code === 'C') {
            const prev = parts[i++];
            const cur = parts[i++];
            files.push({ path: cur, status: code === 'R' ? 'renamed' : 'added', previousPath: prev });
          } else {
            const p = parts[i++];
            files.push({ path: p, status: code === 'A' ? 'added' : code === 'D' ? 'removed' : 'modified' });
          }
        }
      }
      return { aheadBy, behindBy, base: mb.trim() || null, files };
    },

    mergeInto(head, base, { message } = {}) {
      return queue(async () => {
        await checkRef(head);
        await checkRef(base);
        const { sha, oursSha } = await mergeCommit(base, head, message || `Merge ${head} into ${base}`);
        await moveRef(base, sha, oursSha);
        return { sha };
      });
    },

    updateFromBase(head, base) {
      return queue(async () => {
        await checkRef(head);
        await checkRef(base);
        const headSha = await revParse(head);
        const baseSha = await revParse(base);
        if (await isAncestor(baseSha, headSha)) return { sha: headSha, unchanged: true };
        const { sha, oursSha } = await mergeCommit(head, base, `Update ${head} with ${base}`);
        await moveRef(head, sha, oursSha);
        return { sha };
      });
    },

    async history(ref, p, { limit = 50 } = {}) {
      await checkRef(ref);
      await revParse(ref);
      const args = ['log', `--max-count=${Math.max(1, Math.min(500, Number(limit) || 50))}`, '--format=%H%x1f%an%x1f%aI%x1f%s%x1e', `refs/heads/${ref}`];
      if (p) args.push('--', checkPath(p));
      const { stdout } = await git(args);
      return stdout
        .split('\x1e')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((rec) => {
          const [sha, name, date, message] = rec.split('\x1f');
          return { sha, message, date, author: { name, login: null, avatarUrl: null } };
        });
    },

    async readFileAt(sha, p) {
      checkPath(p);
      if (!/^[0-9a-f]{4,64}$/i.test(String(sha))) throw new StudioError('invalid', 'Bad commit id.');
      const r = await blobAt(sha, p);
      return r ? { content: r.buf.toString('utf8') } : null;
    },

    // ---- change requests ------------------------------------------------------
    async listChangeRequests() {
      const crs = await readState('change-requests.json', []);
      // A CR whose branch has vanished (deleted by hand) is closed.
      const { stdout } = await git(['for-each-ref', '--format=%(refname:lstrip=2)', `refs/heads/${CR_PREFIX}`]);
      const live = new Set(stdout.split('\n').filter(Boolean));
      const out = [];
      for (const cr of crs) {
        if (cr.status === 'open' && !live.has(cr.branch)) out.push({ ...cr, status: 'closed' });
        else out.push(cr.status === 'open' ? { ...cr, headSha: await revParse(cr.branch) } : cr);
      }
      return out.sort((a, b) => b.number - a.number);
    },

    createChangeRequest({ title, description = '', branch }) {
      return queue(async () => {
        await checkRef(branch);
        await revParse(branch);
        const crs = await readState('change-requests.json', []);
        const number = crs.reduce((n, c) => Math.max(n, c.number), 0) + 1;
        const cr = {
          id: String(number),
          number,
          title: String(title || 'Untitled change request'),
          description: String(description || ''),
          branch,
          status: 'open',
          author: await author(),
          createdAt: now(),
          updatedAt: now(),
          url: null,
        };
        crs.push(cr);
        await writeState('change-requests.json', crs);
        return cr;
      });
    },

    updateChangeRequest(id, patch = {}) {
      return queue(async () => {
        const crs = await readState('change-requests.json', []);
        const cr = crs.find((c) => c.id === String(id));
        if (!cr) throw new StudioError('not-found', `No change request ${id}`);
        if (patch.title != null) cr.title = String(patch.title);
        if (patch.description != null) cr.description = String(patch.description);
        if (patch.status === 'open' || patch.status === 'closed') {
          if (cr.status === 'merged') throw new StudioError('invalid', 'A merged change request can’t be reopened.');
          cr.status = patch.status;
        }
        cr.updatedAt = now();
        await writeState('change-requests.json', crs);
        return cr;
      });
    },

    async mergeChangeRequest(id, { message, sha } = {}) {
      const crs = await readState('change-requests.json', []);
      const cr = crs.find((c) => c.id === String(id));
      if (!cr) throw new StudioError('not-found', `No change request ${id}`);
      if (cr.status !== 'open') throw new StudioError('invalid', `Change request #${cr.number} is ${cr.status}.`);
      if (sha && (await revParse(cr.branch)) !== sha) {
        throw new StudioError('conflict', 'More was saved to this change request since you opened it. Look over the latest version, then merge again.', { moved: true });
      }
      const base = await currentBranch();
      await api.mergeInto(cr.branch, base, { message: message || `Merge change request #${cr.number}: ${cr.title}` });
      return queue(async () => {
        const fresh = await readState('change-requests.json', []);
        const c = fresh.find((x) => x.id === String(id));
        c.status = 'merged';
        c.updatedAt = now();
        c.mergedAt = now();
        await writeState('change-requests.json', fresh);
        return c;
      });
    },

    async previewUrl() {
      // Locally the Studio's own preview pane renders any branch; there is
      // no separate deploy to link to.
      return null;
    },

    // ---- comments ---------------------------------------------------------------
    async listThreads() {
      return readState('comments.json', []);
    },

    createThread({ path: p, quote = '', body, cr = null }) {
      return queue(async () => {
        checkPath(p);
        if (!String(body || '').trim()) throw new StudioError('invalid', 'A comment needs some text.');
        const threads = await readState('comments.json', []);
        const id = `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
        const thread = {
          id,
          path: p,
          quote: String(quote || ''),
          cr: cr == null ? null : String(cr),
          resolved: false,
          createdAt: now(),
          comments: [{ id: `${id}c0`, body: String(body), createdAt: now(), author: await author() }],
        };
        threads.push(thread);
        await writeState('comments.json', threads);
        return thread;
      });
    },

    reply(threadId, body) {
      return queue(async () => {
        if (!String(body || '').trim()) throw new StudioError('invalid', 'A reply needs some text.');
        const threads = await readState('comments.json', []);
        const t = threads.find((x) => x.id === threadId);
        if (!t) throw new StudioError('not-found', 'That thread no longer exists.');
        t.comments.push({ id: `${t.id}c${t.comments.length}`, body: String(body), createdAt: now(), author: await author() });
        await writeState('comments.json', threads);
        return t;
      });
    },

    setResolved(threadId, resolved) {
      return queue(async () => {
        const threads = await readState('comments.json', []);
        const t = threads.find((x) => x.id === threadId);
        if (!t) throw new StudioError('not-found', 'That thread no longer exists.');
        t.resolved = !!resolved;
        await writeState('comments.json', threads);
        return t;
      });
    },
  };

  return api;
}

/** Methods the browser may call over HTTP (everything but the raw helper). */
export const RPC_METHODS = new Set([
  'init', 'listTree', 'readFile', 'readBinary', 'commit', 'head',
  'listBranches', 'createBranch', 'deleteBranch', 'compare', 'mergeInto', 'updateFromBase',
  'history', 'readFileAt',
  'listChangeRequests', 'createChangeRequest', 'updateChangeRequest', 'mergeChangeRequest', 'previewUrl',
  'listThreads', 'createThread', 'reply', 'setResolved',
]);
