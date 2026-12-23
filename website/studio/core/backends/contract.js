/**
 * contract.js — what a Studio storage backend must do.
 *
 * The Studio never touches files directly. It talks to a Backend, and
 * there are two:
 *
 *   LocalBackend  (local.js)   the Vite dev server's /__studio/api:
 *                              files on this machine, git on the CLI.
 *                              `npm run studio`.
 *   GitHubBackend (github.js)  the GitHub REST API, reached through the
 *                              same-origin proxy /studio-api/github/*
 *                              (see netlify.toml) so the site's strict
 *                              CSP needs no exception. The hosted Studio.
 *
 * Vocabulary
 *   path    repo-relative POSIX path: 'docs-content/SUMMARY.md'
 *   ref     a branch name. The live site is `repo.defaultBranch`.
 *   change request (CR)
 *           GitBook's word, kept because the owner knows it. A CR is a
 *           branch named `studio/<slug>` plus metadata (title,
 *           description, status). On GitHub the metadata is a pull
 *           request, so Netlify posts a deploy preview for it; locally it
 *           is a JSON file in .studio/ (gitignored).
 *   comment thread
 *           A conversation anchored to a page (and optionally a quoted
 *           passage). On GitHub: an issue labelled `studio-comment`;
 *           locally: .studio/comments.json. Comments never commit to the
 *           repo, so they never trigger a site build.
 *
 * Every method is async and throws a StudioError on failure. Text files
 * are UTF-8 strings; binary files travel as base64.
 *
 * interface Backend {
 *   kind: 'local' | 'github'
 *
 *   init(): Promise<{
 *     user: { login, name, avatarUrl },
 *     repo: { owner, name, defaultBranch, htmlUrl },
 *   }>
 *
 *   // --- files -----------------------------------------------------------
 *   listTree(ref, prefix?): Promise<Array<{ path, sha, size }>>
 *       every file (blobs only) under `prefix` (default: whole repo), recursive
 *   readFile(ref, path): Promise<{ content: string, sha } | null>
 *   readBinary(ref, path): Promise<{ base64: string, sha } | null>
 *   readVersionOf?(sha): Promise<string>
 *       the text of a file by its own sha, however long ago (GitHub only)
 *   rawUrl(ref, path): string
 *       a URL an <img>/<video> can load directly
 *   commit(ref, { message, changes, expectedHead?, onto? }): Promise<{ sha }>
 *       ONE atomic commit on branch `ref`.
 *       changes: Array<{ path, content?: string, base64?: string, sha?: string, delete?: true }>
 *       (sha: a file's content that is in the repository already)
 *       onto: a commit of the live branch to bring in; the changes then stand
 *       on its files (core/combine.js).
 *       expectedHead: if given and the branch has moved on, throw
 *       StudioError('conflict') instead of committing.
 *   head(ref): Promise<string>                         current commit sha
 *
 *   // --- branches ---------------------------------------------------------
 *   listBranches(prefix?): Promise<Array<{ name, sha }>>
 *   createBranch(name, fromRef): Promise<{ name, sha }>
 *   deleteBranch(name): Promise<void>
 *   compare(base, head): Promise<{
 *     aheadBy, behindBy, base (the commit where the two parted),
 *     files: Array<{ path, status: 'added'|'modified'|'removed'|'renamed', previousPath? }>,
 *   }>
 *   mergeInto(head, base, { message }): Promise<{ sha }>
 *       merge branch `head` into `base` (publishing a CR). Throws
 *       StudioError('conflict') when git can't merge cleanly.
 *   updateFromBase(head, base): Promise<{ sha }>
 *       bring `base`'s new commits into `head`. Throws 'conflict'.
 *
 *   // --- history ----------------------------------------------------------
 *   history(ref, path?, { limit? }): Promise<Array<{
 *     sha, message, date, author: { name, login?, avatarUrl? },
 *   }>>
 *   readFileAt(sha, path): Promise<{ content: string } | null>
 *
 *   // --- change requests ----------------------------------------------------
 *   listChangeRequests(): Promise<CR[]>
 *   createChangeRequest({ title, description, branch }): Promise<CR>
 *   updateChangeRequest(id, { title?, description?, status?, ask? }): Promise<CR>
 *       status: 'open' | 'closed'   (merging goes through mergeChangeRequest)
 *       ask: { asked: true } asks an admin to publish it, { back: { note } } is
 *            an admin's "not yet", {} takes either away (core/asking.js)
 *   mergeChangeRequest(id, { message? }): Promise<CR>
 *   previewUrl(cr): Promise<string | null>
 *       the Netlify deploy preview for the CR's latest commit, if built
 *
 *   CR = { id, number?, title, description, branch, status: 'open'|'merged'|'closed',
 *          author: { name, login?, avatarUrl? }, createdAt, updatedAt, url?,
 *          asked?: { by, at }, back?: { by, at, note, to } }
 *
 *   // --- comments -----------------------------------------------------------
 *   listThreads(): Promise<Thread[]>
 *   createThread({ path, quote?, body, cr? }): Promise<Thread>
 *   reply(threadId, body): Promise<Thread>
 *   setResolved(threadId, resolved: boolean): Promise<Thread>
 *
 *   Thread = { id, path, quote, cr, resolved, createdAt,
 *              comments: Array<{ id, body, createdAt, author: { name, login?, avatarUrl? } }> }
 * }
 */

export class StudioError extends Error {
  /**
   * code: 'auth' | 'not-found' | 'conflict' | 'network' | 'rate-limit' | 'invalid' | 'unknown'
   */
  constructor(code, message, detail) {
    super(message);
    this.name = 'StudioError';
    this.code = code;
    this.detail = detail;
  }
}

export const CR_PREFIX = 'studio/';

/** 'Update consent chapter' → 'studio/update-consent-chapter-k3f9' */
export function branchForTitle(title) {
  const slug = String(title || 'draft')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'draft';
  return `${CR_PREFIX}${slug}-${Math.random().toString(36).slice(2, 6)}`;
}

/** Base64 ⇄ UTF-8 text, in browsers and Node alike. */
export function textToBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

export function base64ToText(b64) {
  const bin = atob(String(b64).replace(/\s+/g, ''));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}
