/**
 * contributions.js (server) — takes what visitors send in
 * (site.contributions.js) and keeps it, unseen by the public, until an
 * editor has put it on its page or turned it down.
 *
 * A visitor's browser posts to CONTRIBUTE_PATH; the Studio reads the list
 * and clears it through the gate (gate.js, /studio-api/contributions),
 * editors only. One document each, in Netlify Blobs, under the day it came
 * in: { id, kind, on, to, item, email, taken }. `to` is what an answer answers, `item` is what may go on the
 * page. The address is only there when someone gave it, is shown to editors
 * alone, and goes when the rest does. No IP address, browser or cookie is
 * kept or asked for.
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
export const MAX_WAITING = 300;
export const MAX_A_DAY = 40;
const MAX_BODY = 40 * 1024;
const PREFIX = 'waiting/';
const ID = /^[a-z][a-z-]{0,30}-[a-z0-9]{10}$/;

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export function createContributions({ store, kinds = openKinds(), now = () => Date.now(), random = (n) => crypto.getRandomValues(new Uint8Array(n)), log = (line) => console.warn(line) }) {
  const keys = async () => ((await store.list({ prefix: PREFIX }))?.blobs || []).map((b) => b.key);
  const newId = (one) => `${one.toLowerCase().replace(/[^a-z]+/g, '-')}-${[...random(10)].map((b) => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('')}`;

  /** POST { kind, item, email, agreed, website, to } → 200 { ok }, or why not. */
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
    const { item, email, faults, to } = checkSent(kind, body);
    if (Object.keys(faults).length) return json(400, { message: 'Something isn’t right yet.', faults });
    try {
      const day = dayOf(now());
      const all = await keys();
      if (all.length >= MAX_WAITING || all.filter((k) => k.startsWith(`${PREFIX}${day}/`)).length >= MAX_A_DAY) {
        log('contributions: the waiting list is full');
        return json(503, { message: 'So much has come in that nothing more fits right now. Try again tomorrow.' });
      }
      const id = newId(kind.one);
      await store.setJSON(`${PREFIX}${day}/${id}`, { id, kind: kind.id, on: day, ...(to && { to }), item, ...(email && { email }) }, { onlyIfNew: true });
      return json(200, { ok: true });
    } catch (e) {
      log(`contributions: couldn't keep one: ${e.message}`);
      return json(500, { message: 'Something went wrong on our side.' });
    }
  }

  const keyOf = async (id) => (ID.test(id) ? (await keys()).find((k) => k.endsWith(`/${id}`)) : undefined);

  /** Everything that waits, newest first. What has waited longer than KEEP_DAYS is deleted. */
  async function list() {
    const oldest = dayOf(now() - KEEP_DAYS * 86400000);
    const all = await keys();
    const old = all.filter((k) => k.slice(PREFIX.length, PREFIX.length + 10) < oldest);
    await Promise.all(old.map((k) => store.delete(k)));
    const docs = await Promise.all(all.filter((k) => !old.includes(k)).map((k) => store.get(k, { type: 'json' })));
    return docs.filter((d) => d?.id && d.item).sort((a, b) => b.on.localeCompare(a.on) || a.id.localeCompare(b.id));
  }

  /** An editor put it in a change: said to the others, so it isn't done twice. → false when it is gone. */
  async function take(id, by) {
    const key = await keyOf(id);
    const doc = key && (await store.get(key, { type: 'json' }));
    if (!doc) return false;
    await store.setJSON(key, { ...doc, taken: { by, on: dayOf(now()) } });
    return true;
  }

  /** It is on the page, or was turned down: nothing of it stays here. */
  async function remove(id) {
    const key = await keyOf(id);
    if (key) await store.delete(key);
    return !!key;
  }

  return { send, list, take, remove };
}
