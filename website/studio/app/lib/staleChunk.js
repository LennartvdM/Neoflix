/**
 * staleChunk.js — when a deploy has replaced the Studio's own files.
 *
 * The Studio loads most of its views on demand (React.lazy). Every Netlify
 * deploy swaps all the hashed files under /assets/ — and merging a change
 * request starts a deploy — so a Studio tab opened before it asks for a
 * file that is gone: Netlify answers with the 404 page, the import fails,
 * and with nothing to catch it the whole Studio went blank (Back didn't
 * help: there was nothing left to redraw).
 *
 * `lazyView` is React.lazy that recognises that failure and reloads the
 * tab onto the new deploy instead — the Studio's page is never cached
 * (netlify.toml), so the reload gets the new file names. It waits until
 * her drafts are in IndexedDB first, and reloads at most once a minute:
 * if the file is still missing after a reload, the error goes on to
 * ErrorBoundary.jsx, which shows it with a button rather than looping.
 */
import { lazy } from 'react';
import { draftsSettled } from '../state/workspace.js';

const KEY = 'neoflix-studio-reloaded-for-deploy';
const AGAIN_AFTER_MS = 60_000;

/** Chrome, Firefox and Safari's words for "that module isn't there (any more)". */
export function isStaleChunk(error) {
  const m = String(error?.message || error || '');
  return /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS|is not a valid JavaScript MIME type/i.test(m);
}

let reloading = false;

/**
 * Reload onto the new deploy, once her drafts are stored. False when it
 * already did so in the last minute (the reload didn't help).
 */
export function reloadForNewDeploy() {
  if (reloading) return true;
  let last = 0;
  try {
    last = Number(sessionStorage.getItem(KEY)) || 0;
  } catch {
    /* storage blocked: reload anyway, once per page */
  }
  if (Date.now() - last < AGAIN_AFTER_MS) return false;
  reloading = true;
  try {
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    /* ignore */
  }
  const started = Date.now();
  const go = () => {
    // Drafts are written 250ms after the last keystroke; give it up to 10s.
    if (!draftsSettled() && Date.now() - started < 10_000) return setTimeout(go, 200);
    setTimeout(() => window.location.reload(), 150);
  };
  go();
  return true;
}

/**
 * React.lazy for a Studio view: reloads onto a new deploy instead of
 * failing. `quiet` is for extras drawn on hover (a page's thumbnail): a
 * reload there would come out of nowhere, so a missing one draws nothing
 * and the next click on a page does the reloading.
 */
export function lazyView(load, { quiet = false } = {}) {
  return lazy(() =>
    load().catch((error) => {
      if (!isStaleChunk(error)) throw error;
      if (quiet) return { default: () => null };
      // Never resolves: the Suspense spinner stays until the reload.
      if (reloadForNewDeploy()) return new Promise(() => {});
      throw error;
    })
  );
}

// Vite's own preloading of a chunk's CSS and imports reports the same failure here.
if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (e) => {
    if (reloadForNewDeploy()) e.preventDefault();
  });
}
