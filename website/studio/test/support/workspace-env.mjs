// The real workspace (app/state/workspace.js), signed in to the in-memory
// fake GitHub, with the browser globals it touches. One per process: run
// each scenario in its own (see workspace-safety.test.mjs).
const mem = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), clear: () => m.clear() };
};
globalThis.sessionStorage = mem();
globalThis.localStorage = mem();
globalThis.__ENV = { DEV: false };

const W = new URL('../../', import.meta.url).href;
const { startFakeGitHub } = await import(`${W}test/fake-github.mjs`);

export async function setup(files, { publishMode = 'direct' } = {}) {
  const gh = await startFakeGitHub({ files, owner: 'LennartvdM', repo: 'Neoflix' });
  const realFetch = globalThis.fetch;
  globalThis.fetch = (url, init) => realFetch(String(url).replace(/^\/studio-api\/github/, gh.apiBase).replace(/^\/studio-api\/raw/, gh.rawBase), init);
  const wsm = await import(`${W}app/state/workspace.js`);
  const { settings } = await import(`${W}app/state/settings.js`);
  const idb = await import(`${W}app/state/idb.js`);
  settings.set({ autosave: false, publishMode });
  await wsm.signInWithToken(gh.token);
  return { gh, wsm, settings, idb, ws: wsm.ws };
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const text = (gh, ref, p) => gh.fileAt(ref, p)?.toString('utf8') ?? null;

/** Hold the next API request matching `re` until release(). */
export function hold(gh, re) {
  let release;
  const gate = new Promise((r) => (release = r));
  let hit;
  const reached = new Promise((r) => (hit = r));
  let armed = true;
  gh.onRequest = async ({ method, path }) => {
    if (armed && re.test(`${method} ${path}`)) {
      armed = false;
      hit();
      await gate;
    }
  };
  return { reached, release: () => release() };
}
