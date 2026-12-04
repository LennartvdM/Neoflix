/**
 * toast.js — transient notices (rendered by <Toasts/> in ui.jsx).
 *
 * A toast leaves with an exit animation (`leaving`, then removed), and the
 * clock stops while the pointer rests on the stack — so a notice someone
 * is reading, or about to click "Undo" on, doesn't vanish under them.
 */
import { createStore } from '../state/store.js';

export const toasts = createStore({ list: [] });
let n = 0;
const timers = new Map(); // id → { left, start, t }
let paused = false;

function arm(id, ms) {
  const entry = { left: ms, start: Date.now(), t: null };
  if (!paused) entry.t = setTimeout(() => dismissToast(id), ms);
  timers.set(id, entry);
}

export function toast(message, { tone = 'info', timeout = 4200, action } = {}) {
  const id = ++n;
  toasts.set((s) => ({ list: [...s.list.slice(-3), { id, message, tone, action }] }));
  if (timeout) arm(id, timeout);
  return id;
}

export function dismissToast(id) {
  const entry = timers.get(id);
  if (entry) clearTimeout(entry.t);
  timers.delete(id);
  if (!toasts.get().list.some((t) => t.id === id && !t.leaving)) return;
  toasts.set((s) => ({ list: s.list.map((t) => (t.id === id ? { ...t, leaving: true } : t)) }));
  setTimeout(() => toasts.set((s) => ({ list: s.list.filter((t) => t.id !== id) })), 180);
}

/** Take every notice down at once (signing out: they were about a Studio that is no longer on screen). */
export function clearToasts() {
  for (const entry of timers.values()) clearTimeout(entry.t);
  timers.clear();
  toasts.set({ list: [] });
}

export function pauseToasts() {
  if (paused) return;
  paused = true;
  const now = Date.now();
  for (const entry of timers.values()) {
    clearTimeout(entry.t);
    entry.left = Math.max(0, entry.left - (now - entry.start));
  }
}

export function resumeToasts() {
  if (!paused) return;
  paused = false;
  for (const [id, entry] of timers) {
    entry.start = Date.now();
    // after reading, give it a moment before it goes
    entry.t = setTimeout(() => dismissToast(id), Math.max(entry.left, 1500));
  }
}
