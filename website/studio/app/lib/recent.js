/**
 * recent.js — the pages the writer opened most recently, for the command
 * palette's "Recent" group. Tracked from startup (main.jsx), so pages
 * opened from the sidebar count before the palette is ever opened.
 * Per-browser convenience only: lives in localStorage, never synced.
 */
import { parseHash } from './router.js';

const RECENT_KEY = 'neoflix-studio-recent';
const RECENT_MAX = 8;

export function readRecent() {
  try {
    const v = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function pushRecent(key) {
  if (!key) return;
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify([key, ...readRecent().filter((k) => k !== key)].slice(0, RECENT_MAX)));
  } catch {
    /* private mode or storage full: recents just don't stick */
  }
}

export const routeKey = (r) => (r.view === 'docs' && r.rest ? `docs:${r.rest}` : r.view === 'site' ? `site:${r.rest || 'home'}` : null);

let tracking = false;
export function trackRecent() {
  if (tracking || typeof window === 'undefined') return;
  tracking = true;
  pushRecent(routeKey(parseHash()));
  window.addEventListener('hashchange', () => pushRecent(routeKey(parseHash())));
}
