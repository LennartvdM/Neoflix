/**
 * goneLive.js — is what was published last on the site yet?
 *
 * Publishing puts a change on the live branch. The host then builds the site
 * from it, a minute or two, and only then do visitors see it. A build can fail,
 * and a host can be paused. The site says itself which version it is
 * (/studio/version.json, written by scripts/build-route-html.mjs), so the
 * Studio compares that with the newest version published. It needs no
 * account at the host, and works for any.
 *
 * Pure; app/lib/goneLive.js asks the questions.
 */

/** How long a build may take before she is told that it is late. */
export const LATE_AFTER = 10 * 60_000;

/** What the site says of itself, or null: an older build, a preview, or an answer that is no answer. */
export function readVersion(text) {
  try {
    const v = JSON.parse(text);
    if (!/^[0-9a-f]{40}$/.test(v?.commit || '') || (v.context && v.context !== 'production')) return null;
    return { commit: v.commit, builtAt: Number.isNaN(Date.parse(v.builtAt)) ? null : v.builtAt };
  } catch {
    return null;
  }
}

/** A version the host was told to leave alone never arrives: [skip ci], [skip netlify]. */
const skipped = (message) => /\[(skip ci|ci skip|skip netlify)\]/i.test(message || '');

/**
 * version  what readVersion gave
 * newest   { sha, date, message }: the newest version on the live branch
 * failed   { url } when its build is known to have failed
 * → { state: 'live' | 'building' | 'failed' | 'late', since, shows, url } or null when it can't be told.
 */
export function whereIsIt({ version, newest, failed = null, now = Date.now() }) {
  if (!version || !newest?.sha) return null;
  const facts = { sha: newest.sha, since: newest.date || null, shows: version.builtAt };
  if (version.commit === newest.sha) return { state: 'live', ...facts };
  if (skipped(newest.message)) return null;
  if (failed) return { state: 'failed', ...facts, url: failed.url || null };
  const age = now - Date.parse(newest.date);
  return { state: age >= LATE_AFTER ? 'late' : 'building', ...facts };
}
