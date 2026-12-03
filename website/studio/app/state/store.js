/**
 * store.js — a tiny external store for React (no dependency).
 *
 *   const s = createStore({ count: 0 });
 *   s.set({ count: 1 });            // shallow merge
 *   s.set((st) => ({ count: st.count + 1 }));
 *   const count = useStore(s, (st) => st.count);
 *
 * Selectors may return derived objects: the result is cached per state
 * object, so a selector that builds `{a, b}` doesn't loop React forever.
 */
import { useCallback, useRef, useSyncExternalStore } from 'react';

export function createStore(initial) {
  let state = initial;
  const subs = new Set();
  return {
    get: () => state,
    set(patch) {
      const next = typeof patch === 'function' ? patch(state) : patch;
      if (!next) return;
      state = { ...state, ...next };
      subs.forEach((f) => f());
    },
    subscribe(f) {
      subs.add(f);
      return () => subs.delete(f);
    },
  };
}

const identity = (s) => s;

export function useStore(store, selector = identity, isEqual = shallowEqual) {
  const cache = useRef({ state: undefined, selector: undefined, value: undefined });
  const get = useCallback(() => {
    const st = store.get();
    const c = cache.current;
    // Keyed on the selector too: one that closes over a prop (a route's
    // path or id) must be re-run when that prop changes, not only when
    // the store does.
    if (c.state === st && c.selector === selector) return c.value;
    const value = selector(st);
    if (c.state !== undefined && isEqual(c.value, value)) {
      c.state = st;
      c.selector = selector;
      return c.value;
    }
    cache.current = { state: st, selector, value };
    return value;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store, selector]);
  return useSyncExternalStore(store.subscribe, get, get);
}

export function shallowEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every((k) => Object.is(a[k], b[k]));
}
