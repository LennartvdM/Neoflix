/**
 * asking.js — "Ask to publish": how a writer whose work an admin puts live
 * lets the admins know, and what an admin answers. Pure; the gate
 * (server/gate.js) and the GitHub backend use the same rules.
 *
 * It is kept with the change request, in the line that says who opened it:
 *
 *   asked  { by, at }              it waits for an admin
 *   back   { by, at, note, to }    an admin: not yet, because …; `to` asked
 *
 * One of the two, or neither. Merging or closing ends it by itself.
 */
export const NOTE_MAX = 500;

const said = (x) => (x && typeof x === 'object' && !Array.isArray(x) && typeof x.by === 'string' && typeof x.at === 'string' ? x : null);

/** What a change request's line says of it: { asked } or { back } or {}. */
export function askOf(meta) {
  const asked = said(meta?.asked);
  if (asked) return { asked: { by: asked.by, at: asked.at } };
  const back = said(meta?.back);
  if (back) return { back: { by: back.by, at: back.at, note: String(back.note || ''), to: String(back.to || '') } };
  return {};
}

/**
 * The line after an edit. `want` is what the Studio sent: the same as it
 * was, `asked` set to ask, `back.note` to answer, nothing to take it back.
 * Who and when are filled in here and never taken from what was sent.
 */
export function nextAsk(meta, want, { by, now, mayAnswer }) {
  const was = askOf(meta);
  if (want?.asked) return was.asked ? was : { asked: { by, at: now } };
  if (want?.back) {
    if (was.back) return was;
    if (was.asked && mayAnswer) return { back: { by, at: now, note: String(want.back.note || '').trim().slice(0, NOTE_MAX), to: was.asked.by } };
    return was;
  }
  return {};
}
