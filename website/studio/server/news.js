/**
 * news.js (server) — is there a newer Studio than this site has? For its
 * admins only (gate.js, /studio-api/news).
 *
 * studio/news.json is a list, newest first, of what a person would notice,
 * and it travels with the shared code. So what stands in the list where
 * updates come from and not in this site's own is what a new version
 * brings; the Studio compares the two (core/news.js). Where updates come
 * from is in the site's record (scripts/lib/update-plan.mjs). A site
 * without a record, like Neoflix itself, takes none and is told nothing.
 *
 * The list comes from another repository: only plain text of a decent
 * length gets through, and it is shown as text.
 */
export const RECORD_AT = 'website/shared-code.json';
export const NEWS_AT = 'website/studio/news.json';
const MOST = 50;

/** 'https://github.com/owner/name' → 'owner/name'; null for anything else. */
export function sourceOf(from) {
  const m = /^https:\/\/github\.com\/([A-Za-z0-9][A-Za-z0-9-]{0,38})\/([A-Za-z0-9._-]{1,100}?)(?:\.git)?\/?$/.exec(String(from || ''));
  return m && !/^\.+$/.test(m[2]) ? `${m[1]}/${m[2]}` : null;
}

export function cleanNews(list) {
  if (!Array.isArray(list)) return null;
  return list
    .slice(0, MOST)
    .filter((e) => e && ['id', 'on', 'what'].every((k) => typeof e[k] === 'string') && /^[a-z0-9-]{1,60}$/.test(e.id) && /^\d{4}-\d\d-\d\d$/.test(e.on) && e.what.trim())
    .map(({ id, on, what }) => ({ id, on, what: what.replace(/\s+/g, ' ').trim().slice(0, 300) }));
}

/** `read(repo, path)` → the file on its default branch as text, or null when it isn't there. */
export async function readNews({ repo, read }) {
  const record = await read(repo, RECORD_AT);
  const from = record && sourceOf(JSON.parse(record).from);
  if (!from) return { news: null };
  const list = await read(from, NEWS_AT);
  return { news: list && cleanNews(JSON.parse(list)) };
}
