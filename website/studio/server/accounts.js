/**
 * accounts.js (server) — the people an admin has invited into the Studio:
 * its moderators. Kept in Netlify Blobs, one document, reached only
 * through the gate (gate.js).
 *
 * Two kinds of account, and the line between them is the point:
 *
 *   admin       an address in STUDIO_EDITORS, a Netlify setting only the
 *               site's owner can change. May invite and remove moderators.
 *   moderator   an address an admin invited here. Edits like an admin, but
 *               can never invite, remove or list anyone, and nothing in the
 *               Studio can make one an admin: there is no code that writes
 *               STUDIO_EDITORS. An admin chooses for each whether what
 *               they write goes live by their own hand, or waits in its
 *               change request until an admin merges it (`publishes: false`).
 *               An admin can also give someone certain pages and nothing
 *               else (`pages`, core/grants.js). Whoever has only those never
 *               publishes: merging puts everything in a change request live.
 *
 * So an admin whose Google account is taken over can let others in, but
 * only as moderators, and every one of them can be shown the door from
 * here (or all at once: STUDIO_INVITES=off in Netlify). To keep that damage
 * small and visible, the gate asks for a fresh Google sign-in before an
 * invitation, invitations are capped (INVITES_PER_DAY each admin, at most
 * MAX_MODERATORS in all), and every invitation and removal is written to a
 * log that nothing here can edit or shorten other than by age.
 *
 * Addresses live only here (Netlify Blobs, private), never in the public
 * repository.
 */
import { dayOf } from './visits.js';
import { tidyPages } from '../core/grants.js';

const KEY = 'accounts';
export const MAX_MODERATORS = 25;
export const INVITES_PER_DAY = 5;
const MAX_LOG = 500;

export const emailOk = (e) => typeof e === 'string' && e.length <= 254 && /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(e);
const empty = () => ({ v: 1, moderators: {}, log: [] });

export class AccountsError extends Error {
  constructor(reason, message) {
    super(message);
    this.reason = reason;
  }
}

export function createAccounts({ store, now = () => Date.now(), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), random = Math.random }) {
  async function read() {
    const d = await store.get(KEY, { type: 'json' });
    return d && typeof d === 'object' && d.moderators && typeof d.moderators === 'object' ? { ...empty(), ...d } : empty();
  }

  /** One conditional read-change-write, retried when another write got there first. */
  async function change(fn) {
    for (let attempt = 0; attempt < 12; attempt++) {
      const cur = await store.getWithMetadata(KEY, { type: 'json' });
      const base = cur?.data && typeof cur.data === 'object' && cur.data.moderators ? { ...empty(), ...cur.data } : empty();
      const next = fn(structuredClone(base));
      next.log = next.log.slice(-MAX_LOG);
      const res = cur ? await store.setJSON(KEY, next, { onlyIfMatch: cur.etag }) : await store.setJSON(KEY, next, { onlyIfNew: true });
      if (!res || res.modified !== false) return next;
      await sleep(10 + random() * 30 * 1.5 ** attempt);
    }
    throw new AccountsError('busy', 'The list of accounts was busy; try again.');
  }

  /** The moderator with this address, or null. */
  async function moderator(email) {
    return (await read()).moderators[email] || null;
  }

  /** An admin (`by`, how the log names them) invites `email`. */
  function invite({ email, name, by, publishes = true, pages = null }) {
    const at = new Date(now()).toISOString();
    const day = dayOf(now());
    return change((d) => {
      if (d.moderators[email]) throw new AccountsError('already', `${email} can already sign in.`);
      if (Object.keys(d.moderators).length >= MAX_MODERATORS) throw new AccountsError('full', `There are already ${MAX_MODERATORS} moderators. Remove someone first.`);
      const today = d.log.filter((e) => e.what === 'invited' && e.by === by && dayOf(Date.parse(e.at)) === day).length;
      if (today >= INVITES_PER_DAY) throw new AccountsError('limit', `That’s ${INVITES_PER_DAY} invitations today, the most one person can send in a day. Try again tomorrow.`);
      d.moderators[email] = { name: name || null, by, at, ...(publishes && !pages ? {} : { publishes: false }), ...(pages && { pages: tidyPages(pages) }) };
      d.log.push({ at, what: 'invited', email, by, ...(pages && { pages: tidyPages(pages) }) });
      return d;
    });
  }

  /** An admin (`by`) decides whether the moderator `email` may put work live. */
  function setPublishes({ email, by, publishes }) {
    const at = new Date(now()).toISOString();
    return change((d) => {
      const m = d.moderators[email];
      if (!m) throw new AccountsError('missing', `${email} isn’t a moderator.`);
      if (publishes && m.pages) throw new AccountsError('pages', 'Someone who keeps certain pages has an admin put them live.');
      if ((m.publishes !== false) === publishes) return d;
      if (publishes) delete m.publishes;
      else m.publishes = false;
      d.log.push({ at, what: publishes ? 'may-publish' : 'asks-first', email, by });
      return d;
    });
  }

  /** An admin (`by`) gives the moderator `email` these pages and nothing else, or with null the whole site. Who publishes stays: an admin, until one says otherwise. */
  function setPages({ email, by, pages }) {
    const at = new Date(now()).toISOString();
    return change((d) => {
      const m = d.moderators[email];
      if (!m) throw new AccountsError('missing', `${email} isn’t a moderator.`);
      const next = tidyPages(pages);
      if (JSON.stringify(m.pages || null) === JSON.stringify(next)) return d;
      if (next) Object.assign(m, { pages: next, publishes: false });
      else delete m.pages;
      d.log.push({ at, what: next ? 'pages' : 'whole-site', email, by, ...(next && { pages: next }) });
      return d;
    });
  }

  /** Pages of `email` that stand somewhere else now (server/movedGrants.js): Map(old → new). Nobody decided this, so the log says the page did. */
  function movePages({ email, moved }) {
    const at = new Date(now()).toISOString();
    return change((d) => {
      const m = d.moderators[email];
      if (!m?.pages?.some((p) => moved.has(p))) return d;
      m.pages = tidyPages(m.pages.map((p) => moved.get(p) || p));
      d.log.push({ at, what: 'page-moved', email, by: null, pages: m.pages });
      return d;
    });
  }

  /** An admin (`by`) removes the moderator `email`. */
  function remove({ email, by }) {
    const at = new Date(now()).toISOString();
    return change((d) => {
      if (!d.moderators[email]) throw new AccountsError('missing', `${email} isn’t a moderator.`);
      delete d.moderators[email];
      d.log.push({ at, what: 'removed', email, by });
      return d;
    });
  }

  return { read, moderator, invite, setPublishes, setPages, movePages, remove };
}
