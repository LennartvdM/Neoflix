/**
 * idb.js — a minimal key/value store on IndexedDB, for drafts and caches.
 * Falls back to memory when IndexedDB is unavailable (private windows in
 * some browsers): the Studio still works, drafts just don't survive a
 * reload there.
 */
const DB = 'neoflix-studio';
const STORE = 'kv';
let dbp = null;
const memory = new Map();

function open() {
  if (dbp) return dbp;
  dbp = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbp;
}

function tx(db, mode, fn) {
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const st = t.objectStore(STORE);
    const req = fn(st);
    // Said outright, a write is finished even when the tab closes this instant.
    if (mode === 'readwrite') t.commit?.();
    t.oncomplete = () => resolve(req?.result);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error);
  });
}

/** False when nothing outlives this tab (see above). */
export const idbLasts = async () => !!(await open());

export async function idbGet(key) {
  const db = await open();
  if (!db) return memory.get(key);
  return tx(db, 'readonly', (s) => s.get(key));
}

export async function idbSet(key, value) {
  const db = await open();
  if (!db) return void memory.set(key, value);
  await tx(db, 'readwrite', (s) => s.put(value, key));
}

export async function idbDel(key) {
  const db = await open();
  if (!db) return void memory.delete(key);
  await tx(db, 'readwrite', (s) => s.delete(key));
}

/** All [key, value] pairs whose key starts with `prefix`. */
export async function idbEntries(prefix) {
  const db = await open();
  if (!db) return [...memory.entries()].filter(([k]) => k.startsWith(prefix));
  const range = IDBKeyRange.bound(prefix, `${prefix}￿`);
  const [keys, values] = await Promise.all([
    tx(db, 'readonly', (s) => s.getAllKeys(range)),
    tx(db, 'readonly', (s) => s.getAll(range)),
  ]);
  return keys.map((k, i) => [k, values[i]]);
}
