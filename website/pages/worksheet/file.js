/**
 * file.js — a worksheet as a file on someone's own computer. What comes back
 * is a stranger's text: each sheet takes from it, with these, what it knows
 * and nothing else (session/plan.js, proposal/plan.js).
 */
export const LINE = 200;
export const LONG = 3000;
export const ROWS = 40;

export const writeSheet = (kind, plan) => `${JSON.stringify({ kind, version: 1, plan }, null, 2)}\n`;

/** The plan in a saved file of this kind, unchecked; or null. */
export function planIn(kind, text) {
  let file;
  try {
    file = JSON.parse(text);
  } catch {
    return null;
  }
  const plan = file?.kind === kind && file.plan;
  return plan && typeof plan === 'object' ? plan : null;
}

export const str = (v, max = LINE) => (typeof v === 'string' ? v.slice(0, max) : '');
export const rows = (v, make) => (Array.isArray(v) ? v : []).filter((r) => r && typeof r === 'object').slice(0, ROWS).map((r, i) => ({ id: `f${i + 1}`, ...make(r) }));
export const picked = (v, make) =>
  Object.fromEntries(
    Object.entries(v && typeof v === 'object' && !Array.isArray(v) ? v : {})
      .filter(([k]) => /^[a-z][\w-]{0,40}$/i.test(k))
      .slice(0, ROWS)
      .map(([k, x]) => [k, make(x)]),
  );
