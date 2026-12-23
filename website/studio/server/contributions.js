/**
 * contributions.js (server) — takes what visitors send in
 * (site.contributions.js) and keeps it, unseen by the public, until an
 * editor has put it on its page or turned it down.
 *
 * A visitor's browser posts to CONTRIBUTE_PATH; the Studio reads the list
 * and clears it through the gate (gate.js, /studio-api/contributions),
 * editors only. One document each, in Netlify Blobs, under the day it came
 * in: { id, kind, on, to, page, item, email, taken }. `to` is what an answer answers, `page` what a remark is about, `item` is what may go on the
 * page. The address is only there when someone gave it, is shown to editors
 * alone, and goes when the rest does. No IP address, browser or cookie is
 * kept or asked for.
 *
 * Unless they asked to hear what becomes of it (`tell`). Then the address
 * stays once it is on the site: { id, kind, on, email, told }, `on` the day
 * that was, `told` the ids of what an editor wrote to them about. It goes
 * when nothing more can come, when they ask, or after KEEP_DAYS; for
 * something with a day (`until`), AFTER_DAYS after that day. Nothing is
 * mailed from here: an editor writes, from their own mail.
 *
 * The site itself never reads this: what is on a page is in the
 * repository, put there by an editor in a change like any other.
 *
 * Web-standard Request/Response and an injected store, as in visits.js.
 */
import { checkSent, openKinds } from '../../shared/contributions.js';
import { dayOf } from './visits.js';

export const CONTRIBUTE_PATH = '/api/contribute';
export const KEEP_DAYS = 365; // unanswered after a year: gone
export const AFTER_DAYS = 14;
export const MAX_WAITING = 300;
export const MAX_A_DAY = 40;
const MAX_BODY = 40 * 1024;
const PREFIX = 'waiting/';
const ASKED = 'asked/';
const ID = /^[a-z][a-z-]{0,30}-[a-z0-9]{10}$/;

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export function createContributions({ store, kinds = openKinds(), now = () => Date.now(), random = (n) => crypto.getRandomValues(new Uint8Array(n)), log = (line) => console.warn(line) }) {
  const keys = async (prefix = PREFIX) => ((await store.list({ prefix }))?.blobs || []).map((b) => b.key);
  const newId = (one) => `${one.toLowerCase().replace(/[^a-z]+/g, '-')}-${[...random(10)].map((b) => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('')}`;

  /** POST { kind, item, email, tell, agreed, website, to, page } → 200 { ok }, or why not. */
  async function send(req) {
    if (!kinds.length) return json(404, { message: 'Nothing can be sent in here.' });
    if (req.method !== 'POST') return json(405, { message: 'POST only.' });
    // Only the site's own form: a browser says where a request comes from.
    const site = req.headers.get('sec-fetch-site');
    if (site ? site !== 'same-origin' : req.headers.get('origin') !== new URL(req.url).origin) return json(403, { message: 'Use the form on the site.' });
    let body;
    try {
      const text = await req.text();
      if (text.length > MAX_BODY) return json(413, { message: 'That is too long to send.' });
      body = JSON.parse(text);
    } catch {
      body = null;
    }
    const kind = kinds.find((k) => k.id === body?.kind);
    if (!kind) return json(400, { message: 'That can’t be sent in here.' });
    // A field people don't see. Whoever fills it in is told all went well.
    if (body.website) return json(200, { ok: true });
    const { item, email, faults, to, page, tell } = checkSent(kind, body);
    if (Object.keys(faults).length) return json(400, { message: 'Something isn’t right yet.', faults });
    try {
      const day = dayOf(now());
      const all = await keys();
      if (all.length >= MAX_WAITING || all.filter((k) => k.startsWith(`${PREFIX}${day}/`)).length >= MAX_A_DAY) {
        log('contributions: the waiting list is full');
        return json(503, { message: 'So much has come in that nothing more fits right now. Try again tomorrow.' });
      }
      const id = newId(kind.one);
      await store.setJSON(`${PREFIX}${day}/${id}`, { id, kind: kind.id, on: day, ...(to && { to }), ...(kind.onPages && { page }), item, ...(email && { email }), ...(tell && { tell }) }, { onlyIfNew: true });
      return json(200, { ok: true });
    } catch (e) {
      log(`contributions: couldn't keep one: ${e.message}`);
      return json(500, { message: 'Something went wrong on our side.' });
    }
  }

  const keyOf = async (id, prefix) => (ID.test(id) ? (await keys(prefix)).find((k) => k.endsWith(`/${id}`)) : undefined);

  /** The documents under `prefix`, newest first. What is older than KEEP_DAYS is deleted. */
  async function read(prefix) {
    const oldest = dayOf(now() - KEEP_DAYS * 86400000);
    const all = await keys(prefix);
    const old = all.filter((k) => k.slice(prefix.length, prefix.length + 10) < oldest);
    await Promise.all(old.map((k) => store.delete(k)));
    const docs = await Promise.all(all.filter((k) => !old.includes(k)).map((k) => store.get(k, { type: 'json' })));
    const over = docs.filter((d) => d?.until && d.until < dayOf(now() - AFTER_DAYS * 86400000));
    await Promise.all(over.map((d) => store.delete(`${prefix}${d.on}/${d.id}`)));
    return docs.filter((d) => d?.id && !over.includes(d)).sort((a, b) => b.on.localeCompare(a.on) || a.id.localeCompare(b.id));
  }

  /** Everything that waits. */
  const list = async () => (await read(PREFIX)).filter((d) => d.item);

  /** Who asked to hear about what they sent, and it is on the site. */
  const asked = () => read(ASKED);

  /** An editor put it in a change: said to the others, so it isn't done twice. → false when it is gone. */
  async function take(id, by) {
    const key = await keyOf(id);
    const doc = key && (await store.get(key, { type: 'json' }));
    if (!doc) return false;
    await store.setJSON(key, { ...doc, taken: { by, on: dayOf(now()) } });
    return true;
  }

  /** It is on the site: the waiting copy goes. The address stays for who asked to hear about it. */
  async function live(id) {
    const key = await keyOf(id);
    const doc = key && (await store.get(key, { type: 'json' }));
    if (!doc) return false;
    const on = dayOf(now());
    const until = doc.item[kinds.find((k) => k.id === doc.kind)?.until];
    if (doc.tell && doc.email) await store.setJSON(`${ASKED}${on}/${id}`, { id, kind: doc.kind, on, email: doc.email, ...(until && { until }), told: [] }, { onlyIfNew: true });
    await store.delete(key);
    return true;
  }

  /** An editor wrote to them about these. When no answer can follow, that was the last of it. */
  async function told(id, of) {
    const key = await keyOf(id, ASKED);
    const doc = key && (await store.get(key, { type: 'json' }));
    if (!doc) return false;
    if (!kinds.some((k) => k.answers === doc.kind)) await store.delete(key);
    else await store.setJSON(key, { ...doc, told: [...new Set([...doc.told, ...of])] });
    return true;
  }

  /** They don't want to hear any more, or it is off the site. */
  async function forget(id) {
    const key = await keyOf(id, ASKED);
    if (key) await store.delete(key);
    return !!key;
  }

  /** It was turned down, or passed on: nothing of it stays here. */
  async function remove(id) {
    const key = await keyOf(id);
    if (key) await store.delete(key);
    return !!key;
  }

  return { send, list, asked, take, live, remove, told, forget };
}
