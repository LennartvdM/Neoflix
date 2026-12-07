/**
 * contentVersion.js — redraw when the site's own words change under a page.
 *
 * For a visitor they never do: the words are the published modules, and
 * this number stays 0. The one exception is the Studio's preview
 * (pages/toolbox/previewChannel.js), where pages/draftContent.js puts
 * the editor's working words in place of the published ones and calls
 * bumpContent(). Components that draw those words call
 * useContentVersion(), so they draw again; a hook that memoises from
 * them lists the version among its dependencies.
 *
 * Tiny on purpose: it ships to every visitor.
 */
import { useSyncExternalStore } from 'react';

let version = 0;
const listeners = new Set();

export const watchContent = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
export const contentVersion = () => version;

export function bumpContent() {
  version += 1;
  for (const fn of listeners) fn();
}

export const useContentVersion = () => useSyncExternalStore(watchContent, contentVersion, contentVersion);
