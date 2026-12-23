/**
 * saveError.js — why a save didn't work, for someone who writes a website.
 *
 * The backend's own words name an address and a number ("Could not reach
 * GitHub (POST /repos/…): Failed to fetch"): right for a log, no use to an
 * editor. Those that already say what to do pass as they are.
 */
const KEPT = 'Your words are kept in this browser.';

/** `online`: what the browser says about its connection. */
export function whyNotSaved(error, online = true) {
  const { code, message } = error || {};
  if (code === 'network' && !online) return `No internet, so nothing was saved yet. ${KEPT} Save again once you’re back online.`;
  if (code === 'network') return `The place this site is kept didn’t answer. ${KEPT} Try again in a minute.`;
  if (code === 'rate-limit') return `Too much was asked of GitHub at once. ${KEPT} Try again in a few minutes.`;
  // Refused by the Studio's own server, which says why in plain words (GitHub adds a link to its manual).
  const said = error?.detail?.github;
  if (error?.detail?.status === 403 && said?.message && !said.documentation_url) return said.message;
  return message || String(error);
}
