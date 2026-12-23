/** ui.js — app-level UI state shared across distant components. */
import { createStore, useStore } from './store.js';

const narrow = () => typeof window !== 'undefined' && window.innerWidth <= 860;

export const ui = createStore({
  palette: false, // command palette (⌘K)
  paletteMode: 'search', // 'search' | 'actions' (alias: 'commands') — actions-only list
  sidebar: narrow() ? 'closed' : 'open',
  rightPanel: null, // null | 'comments' | 'history' | 'info'
  shortcuts: false,
  word: null, // where the pages of a Word file go: { where } (components/WordDialog.jsx)
  inside: null, // what else is in a document: { name, found, author, closed, answer? } (components/InsideDialog.jsx)
  corrections: null, // a page's Word file that came back: { rel, file? } (components/CorrectionsDialog.jsx)
  qr: null, // the page whose QR code is open: { title, path } (components/QrDialog.jsx)
  spot: null, // what she is working on, for the preview: { page, at } ('offer', 'kept-for/vienna')
  tour: null, // null | the stop the tour is on (components/Welcome.jsx)
  focusThread: null,
});

export const useUi = (sel) => useStore(ui, sel);
export const openPalette = (mode = 'search') => ui.set({ palette: true, paletteMode: mode });
export const closePalette = () => ui.set({ palette: false });
export const toggleSidebar = () => ui.set((s) => ({ sidebar: s.sidebar === 'open' ? 'closed' : 'open' }));
export const closeSidebarOnNarrow = () => narrow() && ui.set({ sidebar: 'closed' });
export const setRightPanel = (p) => ui.set((s) => ({ rightPanel: s.rightPanel === p ? null : p }));
