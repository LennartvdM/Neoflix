/**
 * settings.js — per-browser preferences (localStorage; nothing leaves the
 * machine). Not content: changing one never touches the repository.
 */
import { createStore, useStore } from './store.js';

const KEY = 'neoflix-studio-settings';

export const DEFAULT_SETTINGS = {
  theme: 'system',            // 'system' | 'light' | 'dark'
  effects: 'full',            // 'full' | 'calm' — blur and motion around overlays
  publishMode: 'change-requests', // 'change-requests' | 'direct'
  autosave: true,
  autosaveSeconds: null,      // null = backend default (local 4s, GitHub 30s)
  preview: 'off',             // 'off' | 'split' | 'min' (folded to the side) — the toolbox page beside its editor
  previewWidth: 50,           // its share of the width, in percent (components/PreviewDock.jsx)
  frameDocs: 'fill',          // how that preview draws it: 'fill' | 'laptop' | 'tablet' | 'phone'
  sitePreview: 'split',       // 'off' | 'split' | 'min' — the site's pages beside their editors
  sitePreviewWidth: 50,       // …and its share of the width
  frameSite: 'laptop',        // …drawn as 'laptop' | 'tablet' | 'phone'
  width: 'normal',            // 'normal' | 'wide'
  spellcheck: true,
  outline: true,
  firstSteps: true,           // the first steps on a new site's overview; 'started' once shown, false when put away
  newsAway: null,             // the newest news about the Studio that was put away on the overview (components/News.jsx)
  peeks: true,                // a small copy of a page when the mouse rests on it in the tree
};

function load() {
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export const settings = createStore(load());

settings.subscribe(() => {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings.get()));
  } catch {
    /* private mode: preferences last for this tab */
  }
  applyTheme();
});

export function useSettings(selector) {
  return useStore(settings, selector);
}

export function setSetting(key, value) {
  settings.set({ [key]: value });
}

let media;
export function applyTheme() {
  if (typeof document === 'undefined') return;
  const pref = settings.get().theme;
  media = media || window.matchMedia('(prefers-color-scheme: dark)');
  const dark = pref === 'dark' || (pref === 'system' && media.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.dataset.effects = settings.get().effects === 'calm' ? 'calm' : 'full';
}

if (typeof window !== 'undefined') {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);
}
