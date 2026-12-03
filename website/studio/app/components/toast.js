/** toast.js — transient notices (rendered by <Toasts/> in ui.jsx). */
import { createStore } from '../state/store.js';

export const toasts = createStore({ list: [] });
let n = 0;

export function toast(message, { tone = 'info', timeout = 4200, action } = {}) {
  const id = ++n;
  toasts.set((s) => ({ list: [...s.list.slice(-3), { id, message, tone, action }] }));
  if (timeout) setTimeout(() => dismissToast(id), timeout);
  return id;
}

export function dismissToast(id) {
  toasts.set((s) => ({ list: s.list.filter((t) => t.id !== id) }));
}
