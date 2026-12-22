/**
 * setup.js (server) — how far this site's sign-in is set up, for the guide
 * at the Studio's door (app/components/Setup.jsx). Not only whether a
 * setting is there: whether it works, by using it.
 *
 * Anyone can ask, because until it works nobody can sign in. So the answer
 * is a state and a reason per step: no value, id or address, and nobody's
 * name (test/setup.test.mjs looks for all of them).
 *
 *   state   'todo'   nothing filled in yet
 *           'part'   some of it; `why` says what is missing
 *           'wrong'  filled in, and refused; `why` says how
 *           'unsure' filled in, and the other side didn't answer
 *           'done'
 */

/** What the App must be allowed to do in the repository (gate.js, ROUTES). */
export const APP_MAY = { contents: 'write', pull_requests: 'write', issues: 'write', statuses: 'read', checks: 'read' };

const done = { state: 'done' };
const wrong = (why, more) => ({ state: 'wrong', why, ...more });

/** Google answers a made-up code with "that code is no good" only to a client it knows. */
async function google({ id, secret, tried }) {
  if (!id && !secret) return { state: 'todo' };
  if (!id || !secret) return { state: 'part', why: id ? 'no-secret' : 'no-id' };
  if (!/^[\w-]+\.apps\.googleusercontent\.com$/.test(id)) return wrong('id-form');
  const error = await tried();
  if (error === 'invalid_client' || error === 'unauthorized_client' || error === 'deleted_client') return wrong('refused');
  return error === 'invalid_grant' ? done : { state: 'unsure' };
}

async function github({ appId, appKey, readable, token, app, installation, repository }) {
  if (token) {
    const res = await repository();
    if (res.status === 401) return wrong('token-refused');
    if (res.status === 404 || res.status === 403) return wrong('no-repository');
    if (!res.ok) return { state: 'unsure' };
    return (await res.json()).permissions?.push ? done : wrong('may-not-write');
  }
  if (!appId && !appKey) return { state: 'todo' };
  if (!appId || !appKey) return { state: 'part', why: appId ? 'no-key' : 'no-app-id' };
  if (!readable) return wrong('key-unreadable');
  try {
    await app();
  } catch (e) {
    return e.status === 401 || e.status === 404 ? wrong('key-refused') : { state: 'unsure' };
  }
  let here;
  try {
    here = await installation();
  } catch (e) {
    return e.status === 404 ? { state: 'part', why: 'not-installed' } : { state: 'unsure' };
  }
  const may = here?.permissions || {};
  const lacks = Object.keys(APP_MAY).filter((k) => may[k] !== 'write' && may[k] !== APP_MAY[k]);
  return lacks.length ? wrong('may-not', { lacks }) : done;
}

export async function readSetup({ googleClient, githubWork, editors, secret }) {
  const attempt = (p) => p.catch(() => ({ state: 'unsure' }));
  const [g, h] = await Promise.all([attempt(google(googleClient)), attempt(github(githubWork))]);
  return {
    google: g,
    github: h,
    admins: !editors.given ? { state: 'todo' } : editors.count ? done : wrong('no-address'),
    secret: !secret ? { state: 'todo' } : secret.length < 32 ? wrong('too-short') : done,
  };
}
