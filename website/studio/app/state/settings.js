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
  preview: 'off',             // 'off' | 'split'
  width: 'normal',            // 'normal' | 'wide'
  spellcheck: true,
  outline: true,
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
